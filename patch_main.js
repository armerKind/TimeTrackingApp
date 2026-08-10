const fs = require('fs');

let content = fs.readFileSync('main.js', 'utf8');

// 1. Add column to time_entries table
content = content.replace(
  /CREATE TABLE IF NOT EXISTS time_entries \([^)]+FOREIGN KEY \(project_id\) REFERENCES projects \(id\)\n    \);/m,
  (match) => {
    return match.replace(
      'type TEXT,',
      'type TEXT,\n      comment TEXT,'
    );
  }
);

// 1.5 Add migrations for existing DB
const migrationBlock = `    if (!hasDeletedAtColumn) {
      database.exec(\`ALTER TABLE projects ADD COLUMN deleted_at DATETIME NULL\`);
    }`;

const newMigrationBlock = `${migrationBlock}

    // Add comment column to time_entries
    const timeEntriesResult = database.prepare("PRAGMA table_info(time_entries)").all();
    const hasCommentColumn = timeEntriesResult.some(column => column.name === 'comment');
    if (!hasCommentColumn) {
      database.exec(\`ALTER TABLE time_entries ADD COLUMN comment TEXT DEFAULT ''\`);
    }`;

content = content.replace(migrationBlock, newMigrationBlock);

// 2. Update add-time-entry handler
content = content.replace(
  /handleIpc\('db-add-time-entry', \(event, entry\) => \{\n    const stmt = db.prepare\('INSERT INTO time_entries \(project_id, project_name, project_color, date, duration, type\) VALUES \(\?, \?, \?, \?, \?, \?\)'\);\n    const result = stmt.run\(entry.projectId, entry.projectName, entry.projectColor, entry.date, entry.duration, entry.type\);\n    return \{ ...entry, id: result.lastInsertRowid \};\n  \}\);/,
  `handleIpc('db-add-time-entry', (event, entry) => {
    const comment = entry.comment || '';
    const stmt = db.prepare('INSERT INTO time_entries (project_id, project_name, project_color, date, duration, type, comment) VALUES (?, ?, ?, ?, ?, ?, ?)');
    const result = stmt.run(entry.projectId, entry.projectName, entry.projectColor, entry.date, entry.duration, entry.type, comment);
    return { ...entry, id: result.lastInsertRowid, comment };
  });`
);


// 3. Update update-time-entry handler
content = content.replace(
  /handleIpc\('db-update-time-entry', \(event, id, updates\) => \{\n    const stmt = db.prepare\('UPDATE time_entries SET project_id = \?, project_name = \?, project_color = \?, duration = \? WHERE id = \?'\);\n    stmt.run\(updates.projectId, updates.projectName, updates.projectColor, updates.duration, id\);\n    return true;\n  \}\);/,
  `handleIpc('db-update-time-entry', (event, id, updates) => {
    // Legacy support for updates without comments
    if (updates.comment === undefined) {
      const stmt = db.prepare('UPDATE time_entries SET project_id = ?, project_name = ?, project_color = ?, duration = ? WHERE id = ?');
      stmt.run(updates.projectId, updates.projectName, updates.projectColor, updates.duration, id);
    } else {
      const stmt = db.prepare('UPDATE time_entries SET project_id = ?, project_name = ?, project_color = ?, duration = ?, comment = ? WHERE id = ?');
      stmt.run(updates.projectId, updates.projectName, updates.projectColor, updates.duration, updates.comment, id);
    }
    return true;
  });`
);

// 4. Add new db-update-time-entries-comment handler
const insertPoint = `handleIpc('db-delete-time-entry', (event, id) => {
    db.prepare('DELETE FROM time_entries WHERE id = ?').run(id);
    return true;
  });`;

content = content.replace(
  insertPoint,
  `${insertPoint}

  // Update comments in bulk
  handleIpc('db-update-time-entries-comment', (event, ids, comment) => {
    if (!Array.isArray(ids) || ids.length === 0) return true;
    const placeholders = ids.map(() => '?').join(',');
    const stmt = db.prepare(\`UPDATE time_entries SET comment = ? WHERE id IN (\${placeholders})\`);
    stmt.run(comment, ...ids);
    return true;
  });`
);

fs.writeFileSync('main.js', content);

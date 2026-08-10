const fs = require('fs');
let content = fs.readFileSync('src/renderer.js', 'utf8');

// 1. Add showComments state
content = content.replace(
  "const [activeTab, setActiveTab] = useState('tracking');",
  "const [activeTab, setActiveTab] = useState('tracking');\n  const [showComments, setShowComments] = useState(false);\n  const [editingCommentGroup, setEditingCommentGroup] = useState(null);"
);

// 2. Extract usedWords
content = content.replace(
  "// Filter active projects",
  `// Extract all unique used words from comments
  const usedWords = useMemo(() => {
    const words = new Set();
    timeEntries.forEach(entry => {
      if (entry.comment) {
        entry.comment.split(/\\s+/).forEach(w => {
          if (w.trim()) words.add(w.trim());
        });
      }
    });
    return words;
  }, [timeEntries]);\n\n  // Filter active projects`
);

// 3. Update weekData useMemo to accumulate by project AND comment
content = content.replace(
  /if \(accumulated\[entry\.project_id\]\) \{\n\s*accumulated\[entry\.project_id\]\.duration \+= entry\.duration;\n\s*\} else \{\n\s*accumulated\[entry\.project_id\] = \{\n\s*projectId: entry\.project_id,\n\s*projectName: entry\.project_name,\n\s*projectColor: entry\.project_color,\n\s*duration: entry\.duration\n\s*\};\n\s*\}/g,
  `const accKey = \`\${entry.project_id}_\${entry.comment || ''}\`;
        if (accumulated[accKey]) {
          accumulated[accKey].duration += entry.duration;
          accumulated[accKey].entryIds.push(entry.id);
        } else {
          accumulated[accKey] = {
            projectId: entry.project_id,
            projectName: entry.project_name,
            projectColor: entry.project_color,
            duration: entry.duration,
            comment: entry.comment || '',
            entryIds: [entry.id]
          };
        }`
);

// 4. Update comment saving handler
content = content.replace(
  "// Data retrieval functions",
  `// Comment update function
  const updateComment = async (entryIds, newComment) => {
    if (window.electronAPI) {
      try {
        await window.electronAPI.updateTimeEntriesComment(entryIds, newComment);
        loadTimeEntries();
      } catch (error) {
        console.error('Error updating comments:', error);
      }
    }
  };\n\n  // Data retrieval functions`
);


fs.writeFileSync('src/renderer.js', content);

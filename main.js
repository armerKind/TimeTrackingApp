const { app, BrowserWindow, globalShortcut, ipcMain, Notification } = require('electron');
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');
const { autoUpdater } = require('electron-updater');

let mainWindow;
let db;
let isInstallingUpdate = false;
let updateCheckInterval = null;

function showNativeNotification(title, body) {
  if (!Notification.isSupported()) {
    return;
  }

  const notification = new Notification({
    title,
    body,
    icon: path.join(__dirname, 'assets/icon.png'),
    silent: false
  });

  notification.show();
}

async function checkForUpdates() {
  try {
    await autoUpdater.checkForUpdates();
  } catch (error) {
    console.error('Failed to check for updates:', error);
    showNativeNotification('Update Check Failed', 'Could not check for updates. Will retry automatically.');
  }
}

function setupAutoUpdater() {
  // Portable target does not support electron-updater on Windows.
  if (process.env.PORTABLE_EXECUTABLE_FILE) {
    console.log('Skipping auto-updater: running portable build');
    return;
  }

  if (!app.isPackaged) {
    console.log('Skipping auto-updater: development mode');
    return;
  }

  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.on('checking-for-update', () => {
    console.log('Checking for updates...');
    showNativeNotification('Time Tracking', 'Checking for updates...');
  });

  autoUpdater.on('update-available', (info) => {
    console.log(`Update available: ${info.version}`);
    showNativeNotification('Update Found', `Version ${info.version} is downloading in the background.`);
  });

  autoUpdater.on('update-not-available', () => {
    console.log('No updates available');
    showNativeNotification('Time Tracking', 'You are on the latest version.');
  });

  autoUpdater.on('error', (error) => {
    console.error('Auto-updater error:', error);
    showNativeNotification('Updater Error', 'Auto-update encountered an error. Retrying shortly.');

    setTimeout(() => {
      checkForUpdates();
    }, 2 * 60 * 1000);
  });

  autoUpdater.on('update-downloaded', (info) => {
    console.log('Update downloaded, preparing to install');
    showNativeNotification('Update Ready', `Version ${info.version} will be installed now.`);
    isInstallingUpdate = true;
    autoUpdater.quitAndInstall(false, true);
  });

  // Initial check shortly after startup, then periodic checks.
  setTimeout(() => {
    checkForUpdates();
  }, 10 * 1000);

  updateCheckInterval = setInterval(() => {
    checkForUpdates();
  }, 60 * 60 * 1000);
}

function ensureDatabaseDirectory() {
  // Use Documents folder instead of userData for OneDrive sync
  const documentsPath = app.getPath('documents');
  const timeTrackingFolder = path.join(documentsPath, 'TimeTracking');
  
  // Create TimeTracking folder if it doesn't exist
  if (!fs.existsSync(timeTrackingFolder)) {
    fs.mkdirSync(timeTrackingFolder, { recursive: true });
  }
  
  return timeTrackingFolder;
}

function runDatabaseMigrations(database) {
  // Enable foreign keys
  database.pragma('foreign_keys = ON');
  
  // Create tables
  database.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      color TEXT NOT NULL,
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      deleted_at DATETIME NULL
    );
    
    CREATE TABLE IF NOT EXISTS time_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id INTEGER,
      project_name TEXT,
      project_color TEXT,
      date TEXT,
      duration INTEGER,
      type TEXT,
      comment TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (project_id) REFERENCES projects (id)
    );
    
    CREATE TABLE IF NOT EXISTS deleted_projects (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      color TEXT NOT NULL,
      deleted_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
  
  // Add status and deleted_at columns if they don't exist
  try {
    const result = database.prepare("PRAGMA table_info(projects)").all();
    const hasStatusColumn = result.some(column => column.name === 'status');
    const hasDeletedAtColumn = result.some(column => column.name === 'deleted_at');
    
    if (!hasStatusColumn) {
      database.exec(`ALTER TABLE projects ADD COLUMN status TEXT DEFAULT 'active'`);
      database.exec(`UPDATE projects SET status = 'active' WHERE status IS NULL`);
    }
    
    if (!hasDeletedAtColumn) {
      database.exec(`ALTER TABLE projects ADD COLUMN deleted_at DATETIME NULL`);
    }

    // Add comment column to time_entries
    const timeEntriesResult = database.prepare("PRAGMA table_info(time_entries)").all();
    const hasCommentColumn = timeEntriesResult.some(column => column.name === 'comment');
    if (!hasCommentColumn) {
      database.exec(`ALTER TABLE time_entries ADD COLUMN comment TEXT DEFAULT ''`);
    }
  } catch (error) {
    // Columns might already exist or table is new
    console.log('Database schema already up to date');
  }
}

// Initialize database
function initDatabase() {
  const timeTrackingFolder = ensureDatabaseDirectory();

  const dbPath = path.join(timeTrackingFolder, 'timetracking.db');
  db = new Database(dbPath);

  runDatabaseMigrations(db);
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 400,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
      webSecurity: true
    },
    icon: path.join(__dirname, 'assets/icon.png'),
    resizable: true,
    minWidth: 350,
    minHeight: 600,
    show: false
  });

  mainWindow.loadFile('src/index.html');
  
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });
  
  // Hide menu bar
  mainWindow.setMenuBarVisibility(false);
}

app.whenReady().then(() => {
  // Set app user model ID for Windows notifications
  if (process.platform === 'win32') {
    app.setAppUserModelId('com.timetracking.app');
  }
  
  initDatabase();
  createWindow();
  setupIpcHandlers();

  // Check for updates once app is ready.
  setupAutoUpdater();

  // Register shortcuts after window is fully loaded
  mainWindow.webContents.once('did-finish-load', () => {
    registerGlobalShortcuts();
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });

  // Security best practices: limit navigation and window creation
  app.on('web-contents-created', (event, contents) => {
    contents.on('will-navigate', (event, navigationUrl) => {
      // Prevent all navigation away from our index.html
      const parsedUrl = new URL(navigationUrl);
      if (parsedUrl.protocol !== 'file:') {
        event.preventDefault();
        console.warn(`Blocked attempt to navigate to: ${navigationUrl}`);
      }
    });

    contents.setWindowOpenHandler(({ url }) => {
      // Deny all new window creations
      console.warn(`Blocked attempt to open new window for url: ${url}`);
      return { action: 'deny' };
    });
  });
});

app.on('before-quit', async (event) => {
  if (isInstallingUpdate) {
    return;
  }

  // Prevent immediate quit to allow timer saving
  event.preventDefault();
  
  try {
    // Ask renderer to save any running timer
    if (mainWindow && !mainWindow.isDestroyed()) {
      const result = await mainWindow.webContents.executeJavaScript(`
        (async function() {
          try {
            // Check if there's a running timer and save it
            if (window.saveRunningTimerOnClose) {
              await window.saveRunningTimerOnClose();
              return { success: true };
            }
            return { success: true, message: 'No timer to save' };
          } catch (error) {
            return { success: false, error: error.message };
          }
        })()
      `);
    }
  } catch (error) {
    // Ignore errors during cleanup
  }
  
  // Now actually quit
  app.exit(0);
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('will-quit', () => {
  if (updateCheckInterval) {
    clearInterval(updateCheckInterval);
    updateCheckInterval = null;
  }

  globalShortcut.unregisterAll();
  if (db) {
    db.close();
  }
});

function registerGlobalShortcuts() {
  for (let i = 1; i <= 9; i++) {
    const shortcut = `CommandOrControl+${i}`;
    
    try {
      const success = globalShortcut.register(shortcut, () => {
        if (mainWindow && !mainWindow.isDestroyed() && mainWindow.webContents) {
          mainWindow.webContents.send('global-shortcut', { key: i.toString() });
        }
      });
      
      // If registration fails, try alternative shortcuts
      if (!success) {
        // Try with Shift modifier as fallback
        const altShortcut = `CommandOrControl+Shift+${i}`;
        globalShortcut.register(altShortcut, () => {
          if (mainWindow && !mainWindow.isDestroyed() && mainWindow.webContents) {
            mainWindow.webContents.send('global-shortcut', { key: i.toString() });
          }
        });
      }
      
    } catch (error) {
      // Silently continue if shortcut registration fails
    }
  }
}

function setupIpcHandlers() {
  const handleIpc = (channel, handler, errorReturnValue) => {
    ipcMain.handle(channel, async (event, ...args) => {
      try {
        return await handler(event, ...args);
      } catch (error) {
        if (channel !== 'show-notification') {
          console.error(`Error in IPC handler for ${channel}:`, error);
        }
        if (errorReturnValue !== undefined) {
          return errorReturnValue;
        }
        // Fail securely: Do not leak stack traces or internal DB paths to renderer
        throw new Error('An internal error occurred during the IPC operation');
      }
    });
  };

  // Notification handler
  handleIpc('show-notification', (event, options) => {
    if (Notification.isSupported()) {
      const notification = new Notification({
        title: options.title,
        body: options.body,
        icon: options.icon || path.join(__dirname, 'assets/icon.png'),
        silent: false
      });

      notification.show();

      // Optional: Handle notification click
      notification.on('click', () => {
        if (mainWindow) {
          if (mainWindow.isMinimized()) mainWindow.restore();
          mainWindow.focus();
        }
      });

      return true;
    }
    return false;
  }, false);

  // App metadata
  handleIpc('app-get-version', () => {
    return app.getVersion();
  }, 'unknown');

  // Get projects - only return active projects
  handleIpc('db-get-projects', () => {
    return db.prepare('SELECT * FROM projects WHERE status = ? ORDER BY id').all('active');
  }, []);
  
  // Get deleted projects - return projects with status 'deleted'
  handleIpc('db-get-deleted-projects', () => {
    // First try to get from projects table with status 'deleted'
    const deletedProjects = db.prepare('SELECT * FROM projects WHERE status = ? ORDER BY deleted_at DESC').all('deleted');

    // Also get from the old deleted_projects table for backwards compatibility
    let oldDeletedProjects = [];
    try {
      oldDeletedProjects = db.prepare('SELECT * FROM deleted_projects ORDER BY deleted_at DESC').all();
    } catch (error) {
      // Table might not exist, ignore
    }

    // Combine both sources, remove duplicates
    const allDeleted = [...deletedProjects, ...oldDeletedProjects];
    const seen = new Set();
    return allDeleted.filter(project => {
      if (seen.has(project.id)) {
        return false;
      }
      seen.add(project.id);
      return true;
    });
  }, []);
  
  // Add project
  handleIpc('db-add-project', async (event, project) => {
    try {
      const stmt = db.prepare('INSERT INTO projects (name, color, status) VALUES (?, ?, ?)');
      const result = stmt.run(project.name, project.color, 'active');
      return { ...project, id: result.lastInsertRowid, status: 'active' };
    } catch (error) {
      console.error('Error adding project:', error);
      throw error;
    }
  });
  
  // Update project
  handleIpc('db-update-project', (event, id, updates) => {
    try {
      const stmt = db.prepare('UPDATE projects SET name = ?, color = ? WHERE id = ?');
      stmt.run(updates.name, updates.color, id);
      return true;
    } catch (error) {
      console.error('Error updating project:', error);
      throw error;
    }
  });
  
  // Delete project - FIXED: Use soft delete (change status instead of deleting)
  handleIpc('db-delete-project', (event, id) => {
    // Soft delete: Just change status to 'deleted' and set deleted_at timestamp
    const stmt = db.prepare('UPDATE projects SET status = ?, deleted_at = CURRENT_TIMESTAMP WHERE id = ?');
    stmt.run('deleted', id);

    console.log(`Project ${id} soft-deleted (status changed to 'deleted')`);
    return true;
  });
  
  // Restore project - FIXED: Change status back to active
  handleIpc('db-restore-project', (event, id) => {
    // Restore: Change status back to 'active' and clear deleted_at
    const stmt = db.prepare('UPDATE projects SET status = ?, deleted_at = NULL WHERE id = ?');
    stmt.run('active', id);

    // Also remove from old deleted_projects table if it exists there
    try {
      db.prepare('DELETE FROM deleted_projects WHERE id = ?').run(id);
    } catch (error) {
      // Table might not exist or record not there, ignore
    }

    console.log(`Project ${id} restored (status changed to 'active')`);
    return true;
  });
  
  // Get time entries
  handleIpc('db-get-time-entries', () => {
    return db.prepare('SELECT * FROM time_entries ORDER BY date DESC, created_at DESC').all();
  }, []);
  
  // Add time entry
  handleIpc('db-add-time-entry', (event, entry) => {
    const comment = entry.comment || '';
    const stmt = db.prepare('INSERT INTO time_entries (project_id, project_name, project_color, date, duration, type, comment) VALUES (?, ?, ?, ?, ?, ?, ?)');
    const result = stmt.run(entry.projectId, entry.projectName, entry.projectColor, entry.date, entry.duration, entry.type, comment);
    return { ...entry, id: result.lastInsertRowid, comment };
  });
  
  // Update time entry
  handleIpc('db-update-time-entry', (event, id, updates) => {
    // Legacy support for updates without comments
    if (updates.comment === undefined) {
      const stmt = db.prepare('UPDATE time_entries SET project_id = ?, project_name = ?, project_color = ?, duration = ? WHERE id = ?');
      stmt.run(updates.projectId, updates.projectName, updates.projectColor, updates.duration, id);
    } else {
      const stmt = db.prepare('UPDATE time_entries SET project_id = ?, project_name = ?, project_color = ?, duration = ?, comment = ? WHERE id = ?');
      stmt.run(updates.projectId, updates.projectName, updates.projectColor, updates.duration, updates.comment, id);
    }
    return true;
  });
  
  // Delete time entry
  handleIpc('db-delete-time-entry', (event, id) => {
    db.prepare('DELETE FROM time_entries WHERE id = ?').run(id);
    return true;
  });

  // Update comments in bulk
  handleIpc('db-update-time-entries-comment', (event, ids, comment) => {
    if (!Array.isArray(ids) || ids.length === 0) return true;
    const placeholders = ids.map(() => '?').join(',');
    const stmt = db.prepare(`UPDATE time_entries SET comment = ? WHERE id IN (${placeholders})`);
    stmt.run(comment, ...ids);
    return true;
  });
}
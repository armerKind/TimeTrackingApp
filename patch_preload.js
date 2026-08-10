const fs = require('fs');
let content = fs.readFileSync('preload.js', 'utf8');

content = content.replace(
  "deleteTimeEntry: (id) => ipcRenderer.invoke('db-delete-time-entry', id),",
  "deleteTimeEntry: (id) => ipcRenderer.invoke('db-delete-time-entry', id),\n  updateTimeEntriesComment: (ids, comment) => ipcRenderer.invoke('db-update-time-entries-comment', ids, comment),"
);

fs.writeFileSync('preload.js', content);

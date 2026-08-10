const fs = require('fs');
let content = fs.readFileSync('src/renderer.js', 'utf8');

// Fix styling of the comment row in renderer.js
const oldStyle = `<div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                  <div
                                    className="w-2 h-2 rounded-full project-color-dot"
                                    style={{ backgroundColor: entry.projectColor }}
                                  ></div>
                                  <span className="truncate">{entry.projectName}</span>
                                  {!activeProjectIds.has(entry.projectId) && (
                                    <span className="text-xs text-gray-400 italic">(deleted)</span>
                                  )}
                                </div>
                                <span className="text-gray-500">{formatHours(entry.duration)}</span>
                              </div>`;

const newStyle = `<div className="flex items-center justify-between mt-1">
                                <div className="flex items-center space-x-2">
                                  <div
                                    className="w-2 h-2 rounded-full project-color-dot"
                                    style={{ backgroundColor: entry.projectColor }}
                                  ></div>
                                  <span className="truncate">{entry.projectName}</span>
                                  {!activeProjectIds.has(entry.projectId) && (
                                    <span className="text-xs text-gray-400 italic">(deleted)</span>
                                  )}
                                </div>
                                <span className="text-gray-500">{formatHours(entry.duration)}</span>
                              </div>`;

content = content.replace(oldStyle, newStyle);

fs.writeFileSync('src/renderer.js', content);

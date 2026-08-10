const fs = require('fs');
let content = fs.readFileSync('src/renderer.js', 'utf8');

// 5. Update Export Data function
content = content.replace(
  "let csvContent = \"Project,Date,Hours,Type\\n\";",
  "let csvContent = \"Project,Date,Hours,Type,Comment\\n\";"
);

content = content.replace(
  /const key = \`\$\{entry\.project_name\}_\$\{dateStr\}\`;/g,
  "const key = `${entry.project_name}_${dateStr}_${entry.comment || ''}`;"
);

content = content.replace(
  /projectName: entry\.project_name,\n\s*date: dateStr,\n\s*hours: entry\.duration \/ 3600,\n\s*types: new Set\(\[entry\.type\]\)/,
  "projectName: entry.project_name,\n            date: dateStr,\n            hours: entry.duration / 3600,\n            types: new Set([entry.type]),\n            comment: entry.comment || ''"
);

content = content.replace(
  /const types = escapeCsvField\(Array\.from\(item\.types\)\.join\('\+'\)\);\n\s*csvContent \+= \`\$\{projectName\},\$\{formattedDate\},\$\{hours\},\$\{types\}\\n\`;/,
  `const types = escapeCsvField(Array.from(item.types).join('+'));
      const comment = escapeCsvField(item.comment);
      csvContent += \`\${projectName},\${formattedDate},\${hours},\${types},\${comment}\\n\`;`
);


// 6. UI: Add Comments Button and Input Logic
const weekOverviewEnd = `              {/* Export Button */}
              <button
                onClick={exportData}
                className="w-full flex items-center justify-center space-x-2 bg-green-500 text-white py-2 px-4 rounded-lg hover:bg-green-600 transition-colors"
              >
                <DownloadIcon />
                <span className="text-sm">Export {getWeekDisplayText()}</span>
              </button>`;

const weekOverviewReplacement = `              {/* Actions Row */}
              <div className="flex space-x-2">
                <button
                  onClick={() => setShowComments(!showComments)}
                  className={\`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-lg transition-colors text-sm \${showComments ? 'bg-blue-100 text-blue-700 hover:bg-blue-200' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}\`}
                >
                  <ChatIcon />
                  <span>Comments</span>
                </button>
                <button
                  onClick={exportData}
                  className="flex-1 flex items-center justify-center space-x-2 bg-green-500 text-white py-2 px-4 rounded-lg hover:bg-green-600 transition-colors"
                >
                  <DownloadIcon />
                  <span className="text-sm">Export</span>
                </button>
              </div>`;

content = content.replace(weekOverviewEnd, weekOverviewReplacement);

const weekEntryMap = `{accumulatedEntries.map((entry, entryIndex) => (
                          <div key={entryIndex} className="flex items-center justify-between text-xs">
                            <div className="flex items-center space-x-2">
                              <div
                                className="w-2 h-2 rounded-full project-color-dot"
                                style={{ backgroundColor: entry.projectColor }}
                              ></div>
                              <span className="truncate">{entry.projectName}</span>
                              {/* Show indicator for deleted projects */}
                              {!activeProjectIds.has(entry.projectId) && (
                                <span className="text-xs text-gray-400 italic">(deleted)</span>
                              )}
                            </div>
                            <span className="text-gray-500">{formatHours(entry.duration)}</span>
                          </div>
                        ))}`;

const weekEntryMapReplacement = `{accumulatedEntries.map((entry, entryIndex) => {
                          const groupKey = \`\${date.getTime()}_\${entry.projectId}_\${entryIndex}\`;
                          const isEditing = editingCommentGroup === groupKey;

                          return (
                            <div key={entryIndex} className="flex flex-col text-xs">
                              <div className="flex items-center justify-between">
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
                              </div>
                              {showComments && (
                                <div className="ml-4 mt-1">
                                  {isEditing ? (
                                    <CommentInput
                                      value={entry.comment}
                                      onChange={(newComment) => updateComment(entry.entryIds, newComment)}
                                      usedWords={usedWords}
                                      onBlur={() => setEditingCommentGroup(null)}
                                    />
                                  ) : (
                                    <div
                                      className="text-gray-500 italic cursor-pointer hover:bg-gray-50 px-1 rounded min-h-[16px]"
                                      onClick={() => setEditingCommentGroup(groupKey)}
                                    >
                                      {entry.comment ? (
                                        <div className="flex items-center space-x-1">
                                          <ChatIcon />
                                          <span>{entry.comment}</span>
                                        </div>
                                      ) : (
                                        <div className="flex items-center space-x-1 opacity-50">
                                          <ChatIcon />
                                          <span>Add comment...</span>
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}`;

content = content.replace(weekEntryMap, weekEntryMapReplacement);

fs.writeFileSync('src/renderer.js', content);

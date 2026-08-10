const fs = require('fs');
let content = fs.readFileSync('src/renderer.js', 'utf8');

const badStyle2 = `<div className="flex flex-col text-xs mt-1 border-t border-gray-100 pt-1">
                              <div className="flex items-center justify-between">`;

const betterStyle2 = `<div className="flex flex-col text-xs mt-2 border-t border-gray-100 pt-2">
                              <div className="flex items-center justify-between">`;

content = content.replace(badStyle2, betterStyle2);

fs.writeFileSync('src/renderer.js', content);

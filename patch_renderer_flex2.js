const fs = require('fs');
let content = fs.readFileSync('src/renderer.js', 'utf8');

const badStyle = `<div className="flex flex-col text-xs">
                              <div className="flex items-center justify-between mt-1">`;

const betterStyle = `<div className="flex flex-col text-xs mt-1 border-t border-gray-100 pt-1">
                              <div className="flex items-center justify-between">`;

content = content.replace(badStyle, betterStyle);

fs.writeFileSync('src/renderer.js', content);

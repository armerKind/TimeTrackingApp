const fs = require('fs');
let content = fs.readFileSync('src/renderer.js', 'utf8');

const chatIconStr = `
const ChatIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
    <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
  </svg>
);
`;

content = content.replace(
  "// Custom Color Picker Component",
  chatIconStr + "\n// Custom Color Picker Component"
);

fs.writeFileSync('src/renderer.js', content);

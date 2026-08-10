const fs = require('fs');
let content = fs.readFileSync('src/renderer.js', 'utf8');

const commentInputStr = `
// Comment Input with Autocomplete
const CommentInput = ({ value, onChange, usedWords, onBlur }) => {
  const [suggestion, setSuggestion] = useState('');
  const [localValue, setLocalValue] = useState(value || '');

  useEffect(() => {
    setLocalValue(value || '');
  }, [value]);

  const handleChange = (e) => {
    const val = e.target.value;
    setLocalValue(val);

    if (val.trim() === '') {
      setSuggestion('');
      return;
    }

    // Find the current word being typed
    const words = val.split(/\\s+/);
    const currentWord = words[words.length - 1];

    if (currentWord) {
      const match = Array.from(usedWords).find(w => w.toLowerCase().startsWith(currentWord.toLowerCase()) && w.toLowerCase() !== currentWord.toLowerCase());
      if (match) {
        // Only suggest the remainder of the word
        const remainder = match.substring(currentWord.length);
        setSuggestion(remainder);
      } else {
        setSuggestion('');
      }
    } else {
      setSuggestion('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Tab' && suggestion) {
      e.preventDefault();
      setLocalValue(localValue + suggestion);
      setSuggestion('');
    } else if (e.key === 'Enter') {
      onChange(localValue);
      if (onBlur) onBlur();
    }
  };

  const handleBlur = () => {
    onChange(localValue);
    if (onBlur) onBlur();
  };

  return (
    <div className="relative inline-block w-full">
      <input
        type="text"
        value={localValue}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        className="w-full bg-transparent border-b border-gray-300 px-1 py-0.5 text-xs focus:outline-none focus:border-blue-500 relative z-10"
        style={{ color: 'inherit' }}
        autoFocus
      />
      {suggestion && (
        <div
          className="absolute left-0 top-0 w-full px-1 py-0.5 text-xs pointer-events-none whitespace-pre"
          style={{ zIndex: 5 }}
        >
          <span className="invisible">{localValue}</span>
          <span className="text-gray-400">{suggestion}</span>
        </div>
      )}
    </div>
  );
};
`;

content = content.replace(
  "const TimeTrackingApp = () => {",
  commentInputStr + "\nconst TimeTrackingApp = () => {"
);

fs.writeFileSync('src/renderer.js', content);

const fs = require('fs');

let file = fs.readFileSync('src/renderer.js', 'utf8');

file = file.replace(/<<<<<<< HEAD\n  \/\/ Group time entries[\s\S]*?>>>>>>> origin\/main\n/g, '  // ⚡ Bolt: Memoize time entries grouped by date to optimize O(N) searches\n');

file = file.replace(/<<<<<<< HEAD\n    return entriesByDate\[dateStr\] \|\| \[\];\n=======\n    return entriesByDate.get\(dateStr\) \|\| \[\];\n>>>>>>> origin\/main/g, '    return entriesByDate.get(dateStr) || [];');

file = file.replace(/<<<<<<< HEAD\n    return weekDates\.reduce\(\(total, date\) => \{\n      return total \+ getTotalTimeForDate\(date\);\n    \}, 0\);\n=======\n    let total = 0;\n    for \(let i = 0; i < weekDates\.length; i\+\+\) \{\n      const dateStr = weekDates\[i\]\.toISOString\(\)\.split\('T'\)\[0\];\n      const entries = entriesByDate\.get\(dateStr\) \|\| \[\];\n      for \(let j = 0; j < entries\.length; j\+\+\) \{\n        total \+= entries\[j\]\.duration;\n      \}\n    \}\n    return total;\n>>>>>>> origin\/main/g, `    let total = 0;
    for (let i = 0; i < weekDates.length; i++) {
      const dateStr = weekDates[i].toISOString().split('T')[0];
      const entries = entriesByDate.get(dateStr) || [];
      for (let j = 0; j < entries.length; j++) {
        total += entries[j].duration;
      }
    }
    return total;`);

fs.writeFileSync('src/renderer.js', file);

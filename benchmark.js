const { performance } = require('perf_hooks');

// Generate large number of projects
const N = 10000;
const deletedProjects = [];
for (let i = 0; i < N; i++) {
  deletedProjects.push({ id: i, name: `Project ${i}` });
}

// Generate some old ones that overlap
const oldDeletedProjects = [];
for (let i = N/2; i < N + N/2; i++) {
  oldDeletedProjects.push({ id: i, name: `Project ${i}` });
}

const allDeleted = [...deletedProjects, ...oldDeletedProjects];

function oldDedupe() {
  const start = performance.now();
  const res = allDeleted.filter((project, index, array) =>
    array.findIndex(p => p.id === project.id) === index
  );
  const end = performance.now();
  return { time: end - start, size: res.length };
}

function newDedupe() {
  const start = performance.now();
  const seen = new Set();
  const res = allDeleted.filter(project => {
    if (seen.has(project.id)) {
      return false;
    }
    seen.add(project.id);
    return true;
  });
  const end = performance.now();
  return { time: end - start, size: res.length };
}

function newDedupeMap() {
  const start = performance.now();
  const map = new Map();
  for (const p of allDeleted) {
    if (!map.has(p.id)) {
      map.set(p.id, p);
    }
  }
  const res = Array.from(map.values());
  const end = performance.now();
  return { time: end - start, size: res.length };
}

const res1 = oldDedupe();
console.log(`Old Dedupe (O(N^2)): ${res1.time.toFixed(2)} ms, size: ${res1.size}`);

const res2 = newDedupe();
console.log(`New Dedupe (Set): ${res2.time.toFixed(2)} ms, size: ${res2.size}`);

const res3 = newDedupeMap();
console.log(`New Dedupe (Map): ${res3.time.toFixed(2)} ms, size: ${res3.size}`);

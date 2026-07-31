const { performance } = require('perf_hooks');

// Setup mock data
const activeProjects = Array.from({ length: 100 }, (_, i) => ({ id: i, status: 'active' }));
const accumulatedEntries = Array.from({ length: 1000 }, (_, i) => ({ projectId: Math.floor(Math.random() * 200) }));

function baseline() {
  let deletedCount = 0;
  for (const entry of accumulatedEntries) {
    if (!activeProjects.find(p => p.id === entry.projectId)) {
      deletedCount++;
    }
  }
  return deletedCount;
}

function optimized() {
  let deletedCount = 0;
  const activeProjectIds = new Set(activeProjects.map(p => p.id));
  for (const entry of accumulatedEntries) {
    if (!activeProjectIds.has(entry.projectId)) {
      deletedCount++;
    }
  }
  return deletedCount;
}

// Warmup
for (let i = 0; i < 100; i++) {
  baseline();
  optimized();
}

// Measure baseline
const startBase = performance.now();
for (let i = 0; i < 1000; i++) {
  baseline();
}
const endBase = performance.now();

// Measure optimized
const startOpt = performance.now();
for (let i = 0; i < 1000; i++) {
  optimized();
}
const endOpt = performance.now();

console.log(`Baseline: ${(endBase - startBase).toFixed(2)}ms`);
console.log(`Optimized: ${(endOpt - startOpt).toFixed(2)}ms`);
const improvement = ((endBase - startBase) / (endOpt - startOpt)).toFixed(2);
console.log(`Improvement: ${improvement}x faster`);

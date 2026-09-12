const base = process.env.STRESS_BASE_URL || "http://localhost:3000";
const requests = Number(process.env.STRESS_REQUESTS || 120);
const concurrency = Number(process.env.STRESS_CONCURRENCY || 20);
const paths = ["/", "/latest", "/sports", "/fan-zone", "/login", "/join", "/scores"];
const timings = [];
let failures = 0;
const failedPaths = {};
let cursor = 0;
async function worker() {
  while (cursor < requests) {
    const index = cursor++;
    const started = performance.now();
    try {
      const response = await fetch(`${base}${paths[index % paths.length]}`, { signal: AbortSignal.timeout(30000) });
      if (!response.ok) { failures++; const key=`${paths[index % paths.length]} (${response.status})`; failedPaths[key]=(failedPaths[key]||0)+1; }
      await response.arrayBuffer();
    } catch { failures++; }
    timings.push(performance.now() - started);
  }
}
await Promise.all(Array.from({ length: concurrency }, worker));
timings.sort((a, b) => a - b);
const percentile = (value) => Math.round(timings[Math.min(timings.length - 1, Math.floor(timings.length * value))]);
console.log(JSON.stringify({ requests, concurrency, failures, failedPaths, p50Ms: percentile(.5), p95Ms: percentile(.95), maxMs: Math.round(timings.at(-1) || 0) }, null, 2));
if (failures) process.exitCode = 1;

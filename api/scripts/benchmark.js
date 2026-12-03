import 'dotenv/config';
import { performance } from 'node:perf_hooks';

const base = (process.env.API_URL || 'http://localhost:4000').replace(/\/$/, '');
const requests = Math.max(5, Math.min(Number(process.env.BENCHMARK_REQUESTS || 30), 200));
const token = process.env.APP_ACCESS_KEY || '';

async function measure(path, headers = {}) {
  const times = [];
  let errors = 0;
  const begin = performance.now();
  for (let i = 0; i < requests; i++) {
    const start = performance.now();
    try {
      const response = await fetch(`${base}${path}`, { headers, signal: AbortSignal.timeout(25000) });
      if (!response.ok) errors++;
      await response.arrayBuffer();
    } catch {
      errors++;
    }
    times.push(performance.now() - start);
  }
  times.sort((a, b) => a - b);
  const mean = times.reduce((a, b) => a + b, 0) / times.length;
  const p95 = times[Math.ceil(times.length * 0.95) - 1];
  const throughput = requests / ((performance.now() - begin) / 1000);
  console.log(JSON.stringify({ ruta: path, solicitudes: requests,
    media_ms: Number(mean.toFixed(2)), p95_ms: Number(p95.toFixed(2)),
    errores: errors, solicitudes_por_segundo: Number(throughput.toFixed(2)) }, null, 2));
  if (errors > 0) process.exitCode = 1;
}

await measure('/api/health');
if (token) await measure('/api/estadisticas', { 'X-Access-Key': token });
else console.log('Para medir estadísticas, configura APP_ACCESS_KEY.');

// Lance la correction dans un Web Worker (repli sur le fil principal si indisponible).
let worker = null;
let seq = 0;
const pending = new Map();

function getWorker() {
  if (worker) return worker;
  try {
    worker = new Worker(new URL('../worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = (e) => {
      const p = pending.get(e.data.n);
      if (!p) return;
      pending.delete(e.data.n);
      clearTimeout(p.t);
      if (e.data.ok) p.resolve(e.data.r); else p.reject(new Error(e.data.message));
    };
    worker.onerror = () => { killWorker(new Error('Le correcteur s’est arrêté.')); };
  } catch {
    worker = null;
  }
  return worker;
}

function killWorker(err) {
  if (worker) worker.terminate();
  worker = null;
  for (const p of pending.values()) { clearTimeout(p.t); p.reject(err); }
  pending.clear();
}

export async function runCheck(ex, code, { strict = false, custom = false } = {}) {
  const seed = (Math.random() * 2 ** 31) | 0;
  const w = getWorker();
  if (!w) {
    const { checkSolution } = await import('../lang/checker.js');
    return checkSolution(code, ex, { seed, strict });
  }
  const n = ++seq;
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => killWorker(new Error('La correction a pris trop de temps (plus de 20 secondes). Ton algorithme est sans doute trop lent ou bloqué dans une boucle.')), 20000);
    pending.set(n, { resolve, reject, t });
    w.postMessage({ n, id: ex.id, code, seed, strict, exData: custom ? { ...ex, gen: undefined } : undefined });
  }).catch(async (err) => {
    if (/Exercice introuvable|module|import/i.test(err.message)) {
      const { checkSolution } = await import('../lang/checker.js');
      return checkSolution(code, ex, { seed, strict });
    }
    throw err;
  });
}

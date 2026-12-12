// Correction dans un fil séparé : l'interface reste fluide même pour des tests lourds.
import { checkSolution } from './lang/checker.js';
import { EXERCISES } from './data/index.js';

self.onmessage = (e) => {
  const { id, code, seed, strict, exData, n } = e.data;
  try {
    const ex = exData || (EXERCISES.get(id) || {}).ex;
    if (!ex) throw new Error('Exercice introuvable : ' + id);
    const r = checkSolution(code, ex, { seed, strict });
    self.postMessage({ n, ok: true, r });
  } catch (err) {
    self.postMessage({ n, ok: false, message: String(err && err.message ? err.message : err) });
  }
};

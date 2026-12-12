// Fabriques de contenu (exercices, questions) pour garder les fichiers de grades lisibles.

// Exercice : énoncé (markdown), solution de référence, entrées de test.
// extra : { hints:[], explain:'', gen:(rnd)=>entrée, random:n, limit, tags:[], starter, shown }
export const ex = (id, title, diff, statement, sol, tests, extra = {}) => ({ id, title, diff, statement, sol: sol.trim(), tests, hints: [], ...extra });

export const qcm = (q, choices, answer, explain = '') => ({ type: 'qcm', q, choices, answer, explain });
export const vf = (q, answer, explain = '') => ({ type: 'qcm', q, choices: ['Vrai', 'Faux'], answer: answer ? 0 : 1, explain });
// « Que va afficher cet algorithme ? » : la bonne réponse est calculée en exécutant le code.
export const predict = (code, explain = '', input = '', q = 'Que va afficher cet algorithme ?') => ({ type: 'predict', q, code: code.trim(), input, explain });

export const lines = (...a) => a.join('\n');
export const nums = (arr, sep = '\n') => arr.join(sep);

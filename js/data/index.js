// Registre des contenus : grades, niveaux, exercices, défis, vitrines.
import novice from './grades/g1-novice.js';
import apprenti from './grades/g2-apprenti.js';
import bronze from './grades/g3-bronze.js';
import argent from './grades/g4-argent.js';
import or from './grades/g5-or.js';
import platine from './grades/g6-platine.js';
import expert from './grades/g7-expert.js';
import diamant from './grades/g8-diamant.js';
import { CHALLENGES as CH, THEMES as TH } from './challenges.js';
import { SHOWCASES as SC } from './showcases.js';

export const GRADES = [novice, apprenti, bronze, argent, or, platine, expert, diamant];
export const CHALLENGES = CH;
export const THEMES = TH;
export const SHOWCASES = SC;

export const GRADE_BY_ID = new Map();
export const LEVELS = new Map();
export const EXERCISES = new Map();

GRADES.forEach((g, gi) => {
  g.n = gi + 1;
  GRADE_BY_ID.set(g.id, g);
  g.levels.forEach((l, li) => {
    l.grade = g;
    l.n = li + 1;
    LEVELS.set(l.id, l);
    for (const ex of l.exercises) EXERCISES.set(ex.id, { ex, kind: 'level', grade: g, level: l });
    if (l.evalCode) EXERCISES.set(l.evalCode.id, { ex: l.evalCode, kind: 'eval', grade: g, level: l });
  });
  for (const ex of g.exam.problems) EXERCISES.set(ex.id, { ex, kind: 'exam', grade: g });
});
for (const c of CHALLENGES) EXERCISES.set(c.id, { ex: c, kind: 'challenge' });

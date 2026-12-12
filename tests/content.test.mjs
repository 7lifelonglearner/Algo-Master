// Vérifie tout le contenu pédagogique : chaque solution de référence passe ses propres tests,
// chaque question est cohérente, chaque exemple de leçon s'exécute.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GRADES, CHALLENGES, EXERCISES } from '../js/data/index.js';
import { buildTests, expectedFor, checkSolution, predictOutput } from '../js/lang/checker.js';
import { parse } from '../js/lang/parser.js';
import { runProgram } from '../js/lang/interpreter.js';

function checkEx(ex, where) {
  assert.ok(ex.id && ex.title && ex.statement && ex.sol, `${where}: champs manquants`);
  for (let seed = 1; seed <= 3; seed++) {
    const tests = buildTests(ex, seed * 977);
    for (const t of tests) {
      const out = expectedFor(ex, t.in);
      assert.ok(out.length > 0, `${ex.id}: sortie vide pour l'entrée ${JSON.stringify(t.in)}`);
    }
  }
  const r = checkSolution(ex.sol, ex, { seed: 42 });
  assert.equal(r.status, 'ok', `${ex.id}: la solution ne passe pas ses tests`);
  if (ex.starter) parse(ex.starter);
}

function lessonBlocks(md, where) {
  const re = /```algo([^\n]*)\n([\s\S]*?)```/g;
  let m;
  while ((m = re.exec(md))) {
    const info = m[1];
    if (/norun/.test(info)) continue;
    const im = /input=(.*)$/.exec(info);
    const input = im ? im[1].trim().split(';').join('\n') : undefined;
    const r = runProgram(m[2], { input: input ?? '', seed: 3 });
    const intended = /Mauvais|Erreur/.test(m[2]);
    if (!r.ok && !intended) assert.fail(`${where}: exemple de leçon en erreur : ${r.error.message} (L${r.error.line})\n${m[2]}`);
  }
}

let count = 0;
for (const g of GRADES) {
  test(`grade ${g.id}`, () => {
    for (const l of g.levels) {
      lessonBlocks(l.lesson, `${l.id} leçon`);
      for (const ex of l.exercises) { checkEx(ex, l.id); count++; }
      if (l.evalCode) { checkEx(l.evalCode, l.id + ' éval'); count++; }
      assert.ok(l.quiz && l.quiz.length >= 4, `${l.id}: quiz trop court`);
      for (const q of l.quiz) {
        if (q.type === 'qcm') assert.ok(q.answer >= 0 && q.answer < q.choices.length, `${l.id}: réponse QCM invalide`);
        if (q.type === 'predict') { const o = predictOutput(q.code, q.input); assert.ok(o.length > 0, `${l.id}: prédiction vide`); }
      }
    }
    for (const ex of g.exam.problems) { checkEx(ex, g.id + ' épreuve'); count++; }
  });
}
test('défis', () => {
  const ids = new Set();
  for (const c of CHALLENGES) {
    assert.ok(!ids.has(c.id), 'doublon ' + c.id);
    ids.add(c.id);
    checkEx(c, 'défi ' + c.id);
    count++;
  }
});
test('identifiants uniques', () => {
  let n = 0;
  for (const g of GRADES) for (const l of g.levels) n += l.exercises.length + (l.evalCode ? 1 : 0);
  for (const g of GRADES) n += g.exam.problems.length;
  n += CHALLENGES.length;
  assert.equal(EXERCISES.size, n, 'des identifiants d’exercices sont en double');
  console.log(`  ${n} exercices vérifiés`);
});

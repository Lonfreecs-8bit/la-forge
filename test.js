// node test.js : clés uniques, liens complets, jours dans l'ordre, anciennes coches d'anatomie et d'Anki conservées.
const assert = require("assert");
const { PLAN, SUB } = require("./plan.js");
const t = PLAN.flatMap(j => j.tasks.map(x => ({ ...x, date: j.date })));
assert.strictEqual(new Set(t.map(x => x.id)).size, t.length, "id en double");
const d = PLAN.map(j => j.date);
assert.deepStrictEqual(d, [...new Set(d)].sort(), "dates en double ou en désordre");
for (const x of t) {
  assert(x.id.startsWith(x.date), x.id);
  assert(SUB[x.s] && x.t, x.id);
  if (x.k !== "libre") assert(x.m > 0, "durée absente " + x.id);
  for (const l of x.l || []) assert(l.length === 3 && Number.isInteger(l[2]), "lien " + x.id);
}
for (const k of ["2026-12-27-anat", "2026-12-27-anki", "2027-01-15-anat"]) assert(t.some(x => x.id === k), "ancienne clé perdue " + k);
console.log("OK :", t.length, "tâches,", PLAN.length, "jours");

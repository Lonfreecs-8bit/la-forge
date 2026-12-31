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
const { LAENDER } = require("./carte.js"), { VERBES, conjugaisons } = require("./temps.js");
assert.strictEqual(new Set(Object.values(LAENDER).map(l => l.c)).size, 16, "16 Länder, 16 capitales");
for (const [v, [, pr, pt]] of Object.entries(VERBES)) assert(pr.split("/").length === 6 && pt.split("/").length === 6, "6 formes : " + v);
for (let i = 0; i < 500; i++) for (const c of conjugaisons(12)) assert(!/undefined/.test(c.join()), c.join());
const { GRAMMAIRE, declinaisons } = require("./grammaire.js");
const gn = declinaisons(100).map(c => c.join(" | "));
for (const [q, r] of [["mit …\nDécline : alt + Mann (der) avec l'article défini.", "dem alten Mann"], ["Ich sehe …\nDécline : alt + Mann (der) avec l'article indéfini.", "einen alten Mann"],
  ["Sujet du verbe\nDécline : klein + Kind (das) avec l'article indéfini.", "ein kleines Kind"], ["wegen …\nDécline : jung + Frau (die) avec aucun déterminant, au pluriel.", "junger Frauen"], ["mit …\nDécline : alt + Freund (der) avec l'article défini, au pluriel.", "den alten Freunden"], ["mit …\nDécline : nett + Kind (das) avec kein, au pluriel.", "keinen netten Kindern"]]) {
  let vu; for (let i = 0; i < 400 && !vu; i++) vu = declinaisons(24).find(c => c[0] === q);
  assert(vu && vu[1].startsWith(r + "\n"), q + " -> " + (vu && vu[1]));
}
assert(!/undefined|NaN/.test(gn.join() + JSON.stringify(GRAMMAIRE)));
console.log("OK :", t.length, "tâches,", PLAN.length, "jours");

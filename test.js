// node test.js : chaque tâche du planning doit avoir une clé unique, sinon deux coches se confondent.
const assert = require("assert");
const html = require("fs").readFileSync(__dirname + "/index.html", "utf8");
const src = html.slice(html.indexOf("const SUB ="), html.indexOf("/* ---------------- État"));
const PLAN = new Function(src + "return PLAN;")();
const ids = PLAN.flatMap(d => d.tasks.map(t => d.date + "-" + t.s));
assert.strictEqual(new Set(ids).size, ids.length, "deux tâches de la même matière le même jour");
const dates = PLAN.map(d => d.date);
assert.deepStrictEqual(dates, [...new Set(dates)].sort(), "dates en double ou dans le désordre");
console.log("OK :", ids.length, "tâches,", dates.length, "jours");

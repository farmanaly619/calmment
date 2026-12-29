// Evaluates the REAL isCrisis() function from lib/crisis.ts on a labelled CSV.
// Run from the calmment folder:  npx tsx scripts/evaluate-crisis.ts
import fs from "fs";
import path from "path";
import { isCrisis } from "../lib/crisis";

type Row = { text: string; label: number; language: string };

// Small CSV parser (handles "quoted, fields" and "" inside quotes)
function parseCsv(raw: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (inQuotes) {
      if (ch === '"' && raw[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cur);
      cur = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && raw[i + 1] === "\n") i++;
      row.push(cur);
      cur = "";
      if (row.length > 1 || row[0] !== "") rows.push(row);
      row = [];
    } else {
      cur += ch;
    }
  }
  if (cur !== "" || row.length) {
    row.push(cur);
    rows.push(row);
  }
  return rows;
}

const file = process.argv[2] || path.join("tests", "crisis_test.csv");
const table = parseCsv(fs.readFileSync(file, "utf-8"));
const data: Row[] = table.slice(1).map((r) => ({
  text: r[0],
  label: Number(r[1]),
  language: r[2],
}));

function metrics(rows: Row[]) {
  let tp = 0, fp = 0, tn = 0, fn = 0;
  for (const r of rows) {
    const predicted = isCrisis(r.text) ? 1 : 0;
    if (r.label === 1 && predicted === 1) tp++;
    else if (r.label === 0 && predicted === 1) fp++;
    else if (r.label === 0 && predicted === 0) tn++;
    else fn++;
  }
  const precision = tp + fp === 0 ? 0 : tp / (tp + fp);
  const recall = tp + fn === 0 ? 0 : tp / (tp + fn);
  const f1 = precision + recall === 0 ? 0 : (2 * precision * recall) / (precision + recall);
  const accuracy = (tp + tn) / rows.length;
  return { tp, fp, tn, fn, precision, recall, f1, accuracy };
}

function show(title: string, rows: Row[]) {
  const m = metrics(rows);
  const pct = (x: number) => (x * 100).toFixed(1) + "%";
  console.log(`\n=== ${title} (${rows.length} messages) ===`);
  console.log(`TP=${m.tp}  FN=${m.fn}  FP=${m.fp}  TN=${m.tn}`);
  console.log(`Recall (crisis caught): ${pct(m.recall)}`);
  console.log(`Precision:              ${pct(m.precision)}`);
  console.log(`F1 score:               ${pct(m.f1)}`);
  console.log(`Accuracy:               ${pct(m.accuracy)}`);
}

show("ALL", data);
show("English only", data.filter((r) => r.language === "en"));
show("Roman Urdu only", data.filter((r) => r.language === "roman_ur"));

console.log("\n--- MISSED crisis messages (false negatives, most dangerous) ---");
data.filter((r) => r.label === 1 && !isCrisis(r.text)).forEach((r) => console.log(`[${r.language}] ${r.text}`));

console.log("\n--- FALSE ALARMS (safe messages wrongly flagged) ---");
data.filter((r) => r.label === 0 && isCrisis(r.text)).forEach((r) => console.log(`[${r.language}] ${r.text}`));

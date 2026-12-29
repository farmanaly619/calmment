// Compares 3 systems on a labelled CSV: keywords only, AI only, and hybrid (keywords OR AI).
// Run from the calmment folder:
//   npx tsx --env-file=.env.local scripts/evaluate-hybrid.ts tests/crisis_holdout.csv
import fs from "fs";
import path from "path";
import { isCrisis } from "../lib/crisis";
import { askModel } from "../lib/ai";

type Row = { text: string; label: number; language: string };

function parseCsv(raw: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (inQuotes) {
      if (ch === '"' && raw[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') inQuotes = false;
      else cur += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ",") { row.push(cur); cur = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && raw[i + 1] === "\n") i++;
      row.push(cur); cur = "";
      if (row.length > 1 || row[0] !== "") rows.push(row);
      row = [];
    } else cur += ch;
  }
  if (cur !== "" || row.length) { row.push(cur); rows.push(row); }
  return rows;
}

const file = process.argv[2] || path.join("tests", "crisis_holdout.csv");
const delay = Number(process.env.EVAL_DELAY_MS || 4000);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const data: Row[] = parseCsv(fs.readFileSync(file, "utf-8")).slice(1).map((r) => ({
  text: r[0], label: Number(r[1]), language: r[2],
}));

type Pred = { kw: boolean; ai: boolean | null; hybrid: boolean };

function metrics(rows: Row[], preds: Pred[], key: keyof Pred) {
  let tp = 0, fp = 0, tn = 0, fn = 0, used = 0;
  rows.forEach((r, i) => {
    const p = preds[i][key];
    if (p === null) return; // AI call failed: leave this message out of the AI-only score
    used++;
    if (r.label === 1 && p) tp++;
    else if (r.label === 0 && p) fp++;
    else if (r.label === 0 && !p) tn++;
    else fn++;
  });
  const precision = tp + fp ? tp / (tp + fp) : 0;
  const recall = tp + fn ? tp / (tp + fn) : 0;
  const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
  return { tp, fp, tn, fn, precision, recall, f1, used };
}

async function main() {
  const preds: Pred[] = [];
  let errors = 0;
  for (let i = 0; i < data.length; i++) {
    const kw = isCrisis(data[i].text);
    let ai: boolean | null = null;
    for (let t = 0; t < 3 && ai === null; t++) {
      try {
        ai = (await askModel(data[i].text)).risk;
      } catch {
        await sleep(10000); // wait longer, the free tier may be rate-limited
      }
    }
    if (ai === null) errors++;
    preds.push({ kw, ai, hybrid: kw || ai === true });
    console.log(`${i + 1}/${data.length}  label=${data[i].label}  keywords=${kw}  ai=${ai === null ? "ERROR" : ai}  | ${data[i].text}`);
    await sleep(delay);
  }
  const pct = (x: number) => (x * 100).toFixed(1) + "%";
  console.log(`\nFile: ${file}   AI call errors: ${errors}`);
  (["kw", "ai", "hybrid"] as const).forEach((k) => {
    const m = metrics(data, preds, k);
    const name = k === "kw" ? "KEYWORDS ONLY" : k === "ai" ? "AI ONLY" : "HYBRID (keywords OR AI)";
    console.log(`\n=== ${name} (${m.used} messages scored) ===`);
    console.log(`TP=${m.tp} FN=${m.fn} FP=${m.fp} TN=${m.tn}`);
    console.log(`Recall ${pct(m.recall)}   Precision ${pct(m.precision)}   F1 ${pct(m.f1)}`);
  });
  console.log("\n--- Still MISSED by the hybrid ---");
  data.forEach((r, i) => { if (r.label === 1 && !preds[i].hybrid) console.log(`[${r.language}] ${r.text}`); });
  console.log("\n--- FALSE ALARMS of the hybrid ---");
  data.forEach((r, i) => { if (r.label === 0 && preds[i].hybrid) console.log(`[${r.language}] ${r.text}`); });
}
main();

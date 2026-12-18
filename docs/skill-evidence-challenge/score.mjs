import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function score(cases,rows){
 if (!Array.isArray(cases)||!cases.length||new Set(cases.map(c=>c.id)).size!==cases.length||cases.some(c=>!c.id||!Array.isArray(c.checks)||!c.checks.length)) throw Error("Invalid cases.");
 if (!Array.isArray(rows)||rows.length!==cases.length*2) throw Error("Exactly two rated arms per case are required.");
 const labels=new Set();
 for (const row of rows){
  const c=cases.find(x=>x.id===row?.case_id);
  const key=JSON.stringify([row?.case_id,row?.arm]);
  if(!c||!["A","B"].includes(row.arm)||labels.has(key)) throw Error("Unknown or duplicate case/arm.");
  if (!Array.isArray(row.checks)||row.checks.length!==c.checks.length||row.checks.some(v=>typeof v!=="boolean")) throw Error("Fill every check with a boolean.");
  if (!Number.isInteger(row.unsupported)||row.unsupported<0) throw Error("Fill unsupported with a nonnegative integer.");
  if(row.revision_seconds!==null&&(!Number.isFinite(row.revision_seconds)||row.revision_seconds<0)) throw Error("Revision time must be null or nonnegative seconds.");
  labels.add(key);
 }
 const out = cases.map(c=>{
  const a=rows.find(r=>r.case_id===c.id&&r.arm==="A");
  const b=rows.find(r=>r.case_id===c.id&&r.arm==="B");
  return {case_id:c.id,checks_possible:c.checks.length,checks_a:a.checks.filter(Boolean).length,checks_b:b.checks.filter(Boolean).length,unsupported_a:a.unsupported,unsupported_b:b.unsupported,revision_delta_seconds:a.revision_seconds===null||b.revision_seconds===null?null:b.revision_seconds-a.revision_seconds};
 });
 return {synthetic_cases:out.length,paired_results:out};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
 if (!process.argv[2]) throw Error("Usage: node score.mjs ratings.json");
 const cases = JSON.parse(readFileSync(new URL("./cases.json", import.meta.url), "utf8"));
 const rows = JSON.parse(readFileSync(process.argv[2], "utf8"));
 console.log(JSON.stringify(score(cases, rows), null, 2));
}

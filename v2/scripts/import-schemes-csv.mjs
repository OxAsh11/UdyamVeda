import fs from 'fs';

const csvPath = process.argv[2];
const url = process.env.SUPABASE_URL;
const key = process.env.V2_SUPABASE_SERVICE_ROLE_KEY;
if (!csvPath || !url || !key) { console.error('missing args/env'); process.exit(2); }

function parseCSV(text) {
  const rows = [];
  let i = 0, field = '', row = [], inQuotes = false;
  while (i < text.length) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i+1] === '"') { field += '"'; i += 2; continue; }
        inQuotes = false; i++; continue;
      }
      field += c; i++; continue;
    } else {
      if (c === '"') { inQuotes = true; i++; continue; }
      if (c === ',') { row.push(field); field = ''; i++; continue; }
      if (c === '\r') { i++; continue; }
      if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; i++; continue; }
      field += c; i++; continue;
    }
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  return rows;
}

const text = fs.readFileSync(csvPath, 'utf8');
const [header, ...dataRows] = parseCSV(text).filter(r => r.length > 1 || (r.length===1 && r[0]!== ''));
const cols = header;
const dropCols = new Set(['page_path','search_text']); // generated columns
const boolCols = new Set(['is_rolling','is_published']);
const arrCols = new Set(['tags','who_can_apply','benefits','how_to_apply']);
const jsonCols = new Set(['documents','faqs']);

function coerce(col, val) {
  if (val === '' || val === undefined) return null;
  if (boolCols.has(col)) return val.toLowerCase() === 'true' || val === '1';
  if (arrCols.has(col)) {
    const s = val.trim();
    if (s.startsWith('{') && s.endsWith('}')) {
      const inner = s.slice(1,-1);
      if (!inner.trim()) return [];
      const items=[]; let cur='',q=false;
      for (let i=0;i<inner.length;i++){
        const ch=inner[i];
        if(q){ if(ch=='"' && inner[i+1]=='"'){cur+='"';i++;continue;} if(ch=='"'){q=false;continue;} cur+=ch; continue; }
        if(ch=='"'){q=true;continue;} if(ch==','){items.push(cur);cur='';continue;} cur+=ch;
      }
      items.push(cur);
      return items;
    }
    if (s.startsWith('[')) { try { return JSON.parse(s); } catch { return []; } }
    return s ? [s] : [];
  }
  if (jsonCols.has(col)) {
    const s = val.trim();
    if (!s) return col === 'documents' || col === 'faqs' ? [] : null;
    try { return JSON.parse(s); } catch { return []; }
  }
  return val;
}

const records = dataRows.map(r => {
  const obj = {};
  for (let i=0;i<cols.length;i++) {
    const col = cols[i];
    if (!col || dropCols.has(col)) continue;
    obj[col] = coerce(col, r[i] ?? '');
  }
  return obj;
}).filter(r => r.slug);

console.log('records', records.length);
const batchSize = 200;
let ok = 0;
for (let i=0;i<records.length;i+=batchSize) {
  const batch = records.slice(i,i+batchSize);
  const res = await fetch(`${url}/rest/v1/schemes?on_conflict=slug`, {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=minimal'
    },
    body: JSON.stringify(batch)
  });
  if (!res.ok) {
    const t = await res.text();
    console.error('batch fail', i, res.status, t.slice(0,1000));
    process.exit(1);
  }
  ok += batch.length;
  console.log('upserted', ok);
}
console.log('DONE', ok);

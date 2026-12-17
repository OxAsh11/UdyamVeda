import fs from 'fs';
import crypto from 'crypto';
import ts from 'typescript'; import {createRequire} from 'module';
const batch=process.argv[2];
if(!batch) throw new Error('usage: node scripts/capture-batch-sources.mjs G-02');
const ROOT=process.cwd();
const readJSON=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const guides=[...readJSON('src/lib/enriched/batch1-guides.json'),...readJSON('src/lib/enriched/gujarat-guides.json'),...readJSON('src/lib/enriched/state-guides.json')];
const bySlug=new Map(); for(const g of guides){ bySlug.set(g.myschemeSlug,g); bySlug.set(g.pathSlug,g); }
const require=createRequire(import.meta.url);
const pilotFile='src/lib/enriched/pilot-guides.ts'; const src=fs.readFileSync(pilotFile,'utf8');
const js=ts.transpileModule(src,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const mod={exports:{}}; const fn=new Function('exports','require','module','__filename','__dirname',js);
fn(mod.exports,require,mod,pilotFile,process.cwd());
for(const g of (mod.exports.PILOT_GUIDES||[])){ bySlug.set(g.myschemeSlug,g); bySlug.set(g.pathSlug,g); }
function parseLine(line){const out=[]; let cur=''; let q=false; for(let i=0;i<line.length;i++){ const c=line[i]; if(q){ if(c==='"'&&line[i+1]==='"'){cur+='"'; i++;} else if(c==='"'){q=false;} else cur+=c; } else { if(c==='"') q=true; else if(c===','){out.push(cur); cur='';} else cur+=c; } } out.push(cur); return out;}
const tracker=fs.readFileSync('docs/content/enrichment-tracker.csv','utf8').trim().split(/\r?\n/).slice(1).map(parseLine);
const rows=tracker.filter(r=>r[1]===batch);
function pickRef(g){ const refs=(g.references||[]).filter(r=>r.url && /^https?:/i.test(r.url)); const score=r=>{ const u=(r.url||'').toLowerCase(); const t=(r.title||'').toLowerCase(); let s=0; if(/guideline|notification|circular|scheme|order|operational/.test(t)) s+=5; if(/\.pdf($|\?)/.test(u)) s+=2; if(/gov\.in|nic\.in/.test(u)) s+=3; if(/myscheme/.test(u)) s-=2; return s; }; refs.sort((a,b)=>score(b)-score(a)); return refs[0]||null; }
function htmlToText(html){ return html.replace(/<script[\s\S]*?<\/script>/gi,' ').replace(/<style[\s\S]*?<\/style>/gi,' ').replace(/<br\s*\/?>/gi,'\n').replace(/<\/(p|div|li|h\d|tr|section|article)>/gi,'\n').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/[ \t]+/g,' ').replace(/\n\s*\n+/g,'\n').trim(); }
const manifest=[];
for(const row of rows){
  const call=(row[5]||'').trim(); const slug=call.split('/').pop();
  const g=bySlug.get(slug) || bySlug.get((row[3]||'').replace(/^guide:/,''));
  if(!g){ manifest.push({slug, status:'missing-guide'}); continue; }
  const ref=pickRef(g);
  const out={slug:g.myschemeSlug, pathSlug:g.pathSlug, name:g.name, url:ref?.url||null, refTitle:ref?.title||null, status:'no-ref', hash:null, note:''};
  if(!ref){ manifest.push(out); continue; }
  try{
    const ctrl=new AbortController(); const t=setTimeout(()=>ctrl.abort(),20000);
    const res=await fetch(ref.url,{signal:ctrl.signal, headers:{'user-agent':'UdyamVeda-content-audit/1.0 (+https://udyamveda.com)'}});
    clearTimeout(t);
    const ct=(res.headers.get('content-type')||'').toLowerCase();
    const buf=Buffer.from(await res.arrayBuffer());
    const hash=crypto.createHash('sha256').update(buf).digest('hex');
    out.hash=hash; out.httpStatus=res.status; out.contentType=ct;
    const isPdf=ct.includes('pdf') || ref.url.toLowerCase().includes('.pdf');
    let text='';
    if(isPdf){ text=`[PDF binary captured metadata only; not parsed in this pass]\nURL: ${ref.url}\nBytes: ${buf.length}\nSHA256: ${hash}\n`; out.status='pdf-not-parsed'; }
    else { text=htmlToText(buf.toString('utf8')).slice(0,20000); out.status=res.ok?'captured':'http-error'; }
    const md=`# Source snapshot: ${g.name}\n\n- Slug: ${g.myschemeSlug}\n- Canonical path: /schemes/${g.scopeSlug}/${g.authoritySlug}/${g.pathSlug}\n- Captured: 2026-12-17\n- URL: ${ref.url}\n- Ref title: ${ref.title||''}\n- HTTP status: ${res.status}\n- Content-Type: ${ct}\n- SHA256: ${hash}\n- Status: ${out.status}\n\n## Extracted text (truncated)\n\n${text}\n`;
    fs.mkdirSync(`docs/content/batches/${batch}/sources`,{recursive:true});
    fs.writeFileSync(`docs/content/batches/${batch}/sources/${g.myschemeSlug}.md`, md);
    if(!isPdf) fs.writeFileSync(`docs/content/batches/${batch}/sources/${g.myschemeSlug}.txt`, text);
    out.note=`saved ${isPdf?'pdf-meta':'text'}`;
  } catch(e){
    out.status='fetch-error'; out.note=String(e&&e.message||e).slice(0,200);
    const md=`# Source snapshot: ${g.name}\n\n- Slug: ${g.myschemeSlug}\n- Captured: 2026-12-17\n- URL: ${ref.url}\n- Ref title: ${ref.title||''}\n- Status: fetch-error\n- Error: ${out.note}\n\nSource not captured in this pass. Overlay drafted from existing enriched record; mark source_limited if not expanded from official source.\n`;
    fs.mkdirSync(`docs/content/batches/${batch}/sources`,{recursive:true});
    fs.writeFileSync(`docs/content/batches/${batch}/sources/${g.myschemeSlug}.md`, md);
  }
  manifest.push(out);
  console.log(out.slug, out.status, out.hash?out.hash.slice(0,12):'-');
}
fs.writeFileSync(`docs/content/batches/${batch}/sources/manifest.json`, JSON.stringify({batch, capturedAt:'2026-12-17', items:manifest},null,2));
console.log('done', manifest.length);

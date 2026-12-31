import {newPlan,newDay,newExercise,exportPlan,importPlan} from './workout-builder-core.js';
import {EXERCISE_GUIDES} from './exercise-guide-names.js';
const $=id=>document.getElementById(id);const key='p2s-workout-builder-v1';
let plan=newPlan(),week=0,latest=null,sourceCandidate=null,storageMessage='',previousImportDraft=null;
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
const button=(text,fn,cls='button button-outline')=>{const e=el('button',text,cls);e.type='button';e.addEventListener('click',fn);return e;};
function status(text){$('draft-status').textContent=text;}
try{const raw=localStorage.getItem(key);if(raw){const p=JSON.parse(raw);if(p.version!==1||!Array.isArray(p.weeks)||!p.weeks.length||p.weeks.length>12||p.weeks.some(w=>!Array.isArray(w.days)||!w.days.length||w.days.length>7||w.days.some(d=>!Array.isArray(d.exercises)||d.exercises.length>40||d.exercises.some(e=>!['name','target','note','weight','rest'].every(k=>typeof e[k]==='string')))))throw Error();plan=p;storageMessage='Your saved draft is restored.';}}catch{storageMessage='Saved draft unavailable. This plan can still be downloaded.';}
function save(){try{localStorage.setItem(key,JSON.stringify(plan));status('Draft saved on this device.');}catch{status('Browser saving unavailable. Download your TXT before leaving.');}}
function changed(){$('import-feedback').hidden=true;latest=null;$('export-section').hidden=true;$('review-custom').checked=false;save();}
function input(label,value,fn,opts={}){const wrap=el('label',label,opts.cls);const field=el('input');field.value=value;field.type=opts.type||'text';for(const [k,v]of Object.entries(opts))if(!['cls','type'].includes(k))field.setAttribute(k,v);field.addEventListener('input',()=>{fn(field.value);changed();});wrap.append(field);return wrap;}
function render(){
 $('plan-name').value=plan.title;$('include-rest').checked=plan.includeRest;$('default-rest').value=plan.defaultRest;$('default-rest-label').hidden=!plan.includeRest;
 $('rest-help').textContent=plan.includeRest?'Use the default or set rest for each exercise. Zero means no timer.':'Exports zero-second rests: no automatic rest countdown. Your saved rest choices are kept if you turn this back on.';
 $('week-select').replaceChildren(...plan.weeks.map((_,i)=>{const o=el('option',`Week ${i+1}`);o.value=i;return o;}));$('week-select').value=week;
 $('remove-week').disabled=plan.weeks.length===1;$('copy-week').disabled=$('add-week').disabled=plan.weeks.length===12;
 const host=$('days-editor');host.replaceChildren();
 plan.weeks[week].days.forEach((d,di)=>{
  const card=el('article',undefined,'day-editor');const top=el('div',undefined,'day-top');
  top.append(input(`Day ${di+1} — workout name`,d.name,v=>d.name=v,{maxlength:100}));
  top.append(button('Remove day',()=>{if(confirm('Remove this day and its exercises?')){plan.weeks[week].days.splice(di,1);changed();render();}}));top.lastChild.disabled=plan.weeks[week].days.length===1;card.append(top);
  d.exercises.forEach((e,ei)=>{
   const row=el('div',undefined,'exercise-editor');row.setAttribute('role','group');row.setAttribute('aria-label',`Exercise ${ei+1}, day ${di+1}`);
   row.append(input('Exercise',e.name,v=>e.name=v,{cls:'exercise-name',list:'movement-names',maxlength:120,placeholder:'e.g. Bench Press'}),input('Sets',e.sets,v=>e.sets=v,{type:'number',min:1,max:12,step:1}),input('Reps / time / distance',e.target,v=>e.target=v,{maxlength:60,placeholder:'8, 30 sec, 2 mi'}));
   row.append(input('Load (optional)',e.weight,v=>e.weight=v,{type:'number',min:0,step:'any',placeholder:'Profile units'}));
   if(plan.includeRest)row.append(input('Rest (sec)',e.rest,v=>e.rest=v,{type:'number',min:0,max:3600,step:1,placeholder:String(plan.defaultRest)}));
   const remove=button('×',()=>{d.exercises.splice(ei,1);changed();render();},'remove-exercise');remove.setAttribute('aria-label',`Remove exercise ${ei+1} from day ${di+1}`);row.append(remove);
   row.append(input('Notes (optional)',e.note,v=>e.note=v,{cls:'exercise-note',maxlength:300,placeholder:'Cues or extra instructions'}));card.append(row);
  });
  const add=button('+ Add exercise',()=>{d.exercises.push(newExercise());changed();render();const fields=host.querySelectorAll('.day-editor')[di].querySelectorAll('.exercise-name input');fields[fields.length-1].focus();});add.disabled=d.exercises.length>=40;card.append(add);host.append(card);
 });
 $('add-day').disabled=plan.weeks[week].days.length===7;
}
$('plan-name').addEventListener('input',e=>{plan.title=e.target.value;changed();});
$('include-rest').addEventListener('change',e=>{plan.includeRest=e.target.checked;changed();render();});
$('default-rest').addEventListener('input',e=>{plan.defaultRest=e.target.value;changed();for(const i of document.querySelectorAll('input[placeholder]'))if(i.closest('label')?.textContent==='Rest (sec)')i.placeholder=e.target.value;});
$('week-select').addEventListener('change',e=>{week=Number(e.target.value);render();});
$('add-week').onclick=()=>{if(plan.weeks.length<12){plan.weeks.push({days:plan.weeks[week].days.map(d=>newDay(d.name))});week=plan.weeks.length-1;changed();render();}};
$('copy-week').onclick=()=>{if(plan.weeks.length<12){plan.weeks.push(structuredClone(plan.weeks[week]));week=plan.weeks.length-1;changed();render();}};
$('remove-week').onclick=()=>{if(plan.weeks.length>1&&confirm('Remove this week and its workouts?')){plan.weeks.splice(week,1);week=Math.min(week,plan.weeks.length-1);changed();render();}};
$('add-day').onclick=()=>{if(plan.weeks[week].days.length<7){plan.weeks[week].days.push(newDay(`Workout ${plan.weeks[week].days.length+1}`));changed();render();}};
$('reset-plan').onclick=()=>{if(confirm('Start a new plan? This replaces the draft saved in this browser.')){plan=newPlan();week=0;changed();render();}};
$('movement-names').replaceChildren(...EXERCISE_GUIDES.map(g=>{const o=el('option');o.value=g.title;return o;}));
function list(host,items,cls){const ul=el('ul',undefined,cls);for(const item of items)ul.append(el('li',item));host.append(ul);}
function track(event){if(typeof window.gtag==='function')window.gtag('event',event,{tool:'workout_builder'});}
function preview(){
 latest=exportPlan(plan);$('review-custom').checked=false;const host=$('export-results');host.replaceChildren();$('export-section').hidden=false;$('export-text').textContent=latest.text;
 if(latest.errors.length){host.append(el('p','Correct these items before downloading:','builder-error'));list(host,latest.errors);}
 else{
  host.append(el('p',`${plan.weeks.length} week(s) · ${latest.parsed.days.length} sessions · ${latest.parsed.days.reduce((n,d)=>n+d.exercises.length,0)} exercises. ${plan.includeRest?'Rest timers included.':'Rest timers off.'}`,'builder-success'));
  for(const d of latest.parsed.days){const a=el('article');a.append(el('h3',d.name));const wrap=el('div',undefined,'preview-table');const table=el('table');const head=el('thead');const hr=el('tr');for(const label of ['Exercise','Sets','Target','Rest','Load'])hr.append(el('th',label));head.append(hr);table.append(head);const body=el('tbody');for(const e of d.exercises){const tr=el('tr');for(const value of [e.name,e.sets,e.target,e.restSeconds?`${e.restSeconds}s`:'Off',e.weight||'—'])tr.append(el('td',value));body.append(tr);if(e.note){const nr=el('tr');const cell=el('td',e.note);cell.colSpan=5;nr.append(cell);body.append(nr);}}table.append(body);wrap.append(table);a.append(wrap);host.append(a);}
 }
 if(latest.warnings.length){host.append(el('h3','Review these items'));list(host,latest.warnings);}
 $('review-label').hidden=!!latest.errors.length||!latest.warnings.length;enableExport();$('export-heading').focus();$('export-section').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});track('workout_builder_preview');
}
function enableExport(){const blocked=!latest||latest.errors.length>0||latest.warnings.length>0&&!$('review-custom').checked;$('download-plan').disabled=$('copy-plan').disabled=!!blocked;$('export-status').textContent=blocked?'Resolve errors and confirm any review items to export.':'Ready to download. Review the same plan in P2S before saving.';}
$('preview-plan').onclick=preview;$('review-custom').onchange=enableExport;
$('download-plan').onclick=()=>{if(!latest||$('download-plan').disabled)return;const url=URL.createObjectURL(new Blob([latest.text],{type:'text/plain;charset=utf-8'}));const a=el('a');a.href=url;a.download=(plan.title.replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'')||'P2S-Workout')+'.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);$('export-status').textContent='TXT downloaded. Save it to Files on iPhone, then choose Upload File in P2S.';track('workout_builder_download');};
$('copy-plan').onclick=async()=>{try{await navigator.clipboard.writeText(latest.text);$('export-status').textContent='Workout text copied.';track('workout_builder_copy');}catch{$('export-text').parentElement.open=true;$('export-status').textContent='Clipboard unavailable. Select the export text manually or download the TXT.';}};
let fileRead=0;
$('source-file').onchange=async()=>{const token=++fileRead;const f=$('source-file').files?.[0];if(!f)return;const host=$('source-review');host.replaceChildren();sourceCandidate=null;if(!/\.txt$/i.test(f.name)||f.size>1000000){host.append(el('p','Choose a plain-text .txt file under 1 MB.','builder-error'));return;}try{const text=await f.text();if(token!==fileRead)return;$('source-text').value=text;host.append(el('p','File loaded. Select Review pasted plan.'));}catch{host.append(el('p','Could not read the file. Paste its text instead.','builder-error'));}};
$('source-text').oninput=()=>{fileRead++;sourceCandidate=null;$('source-review').replaceChildren();};
$('read-source').onclick=()=>{
 const host=$('source-review');host.replaceChildren();sourceCandidate=null;
 try{sourceCandidate=importPlan($('source-text').value);const {plan:p,warnings}=sourceCandidate;host.append(el('h3',`${p.title}: ${p.weeks.length} week(s), ${p.weeks.reduce((n,w)=>n+w.days.length,0)} sessions`));
 for(const w of p.weeks)for(const d of w.days)host.append(el('p',`${d.name}: ${d.exercises.map(e=>`${e.name} (${e.sets} × ${e.target})`).join('; ')}`));
 if(warnings.length){host.append(el('p','Review these source notes and custom exercises before continuing:'));list(host,warnings);}
 host.append(el('p','Loading replaces your browser draft. Exercise loads use your P2S profile units. Read the source and confirm that all workouts and instructions are represented.'));
 host.append(button('Use this plan in builder',()=>{
  if(!sourceCandidate)return;
  previousImportDraft=structuredClone(plan);
  plan=structuredClone(sourceCandidate.plan);week=0;changed();render();
  sourceCandidate=null;
  host.replaceChildren(el('p','Plan loaded into your builder. Edit it above, or review and export the TXT now.','builder-success'));
  host.append(button('Review & export TXT',preview,'button button-primary'));
  const undoImport=()=>{
   if(!previousImportDraft)return;
   plan=previousImportDraft;previousImportDraft=null;week=0;changed();render();
   host.replaceChildren(el('p','Import undone. Your previous draft is restored. Review your pasted plan again to reload it.','builder-success'));
   const feedback=$('import-feedback');feedback.hidden=false;feedback.replaceChildren(el('p','Import undone. Your previous draft is restored.','builder-success'));
   status('Previous draft restored.');$('builder').scrollIntoView({block:'start'});$('plan-name').focus({preventScroll:true});
  };
  host.append(button('Undo import',undoImport));
  const feedback=$('import-feedback');feedback.hidden=false;
  feedback.replaceChildren(el('p','Your plan is loaded. Edit the workouts below, then select Review & export.','builder-success'),button('Undo import',undoImport));
  status('Plan loaded. Edit the workouts below, then choose Review & export.');
  const panel=$('paste-plan').querySelector('details');if(panel)panel.open=false;
  $('builder').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
  $('plan-name').focus({preventScroll:true});track('workout_builder_import');
 },'button button-primary'));
 }catch(e){host.append(el('p',e.message,'builder-error'));}host.focus();
};
$('builder-app').hidden=false;render();if(storageMessage)status(storageMessage);


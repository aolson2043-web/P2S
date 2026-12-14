import {parseWorkoutPlanText} from './p2s-workout-parser.js';
export const newExercise=()=>({name:'',sets:3,target:'8',rest:'',note:'',weight:''});
export const newDay=(name='Workout')=>({name,exercises:[newExercise()]});
export const newPlan=()=>({version:1,title:'My Training Plan',includeRest:true,defaultRest:90,weeks:[{days:[newDay('Monday — Strength')]}]});
const safe=v=>typeof v==='string'&&!/[\t\r\n|]/.test(v)&&v.length<=300;
export function exportPlan(p){
 const errors=[];const warnings=[];
 if(!p||!Array.isArray(p.weeks))return {errors:['This draft is not a workout plan.'],warnings,text:'',parsed:null};
 if(!safe(p.title)||!p.title.trim()||p.title.length>100)errors.push('Give your plan a title of 1–100 characters, without tabs, bars or line breaks.');
 if(!p.weeks.length||p.weeks.length>12)errors.push('Use 1–12 weeks.');
 if(p.includeRest&&(!Number.isInteger(Number(p.defaultRest))||Number(p.defaultRest)<0||Number(p.defaultRest)>3600))errors.push('Default rest must be 0–3600 whole seconds.');
 const rows=[];const lines=[p.title,''];let count=0;
 p.weeks.forEach((w,wi)=>{
  if(!Array.isArray(w.days)||!w.days.length||w.days.length>7){errors.push(`Week ${wi+1}: use 1–7 training days.`);return;}
  if(w.days.length!==p.weeks[0].days.length)errors.push('Use the same number of training days in each week. Leave non-training days out of the plan.');
  lines.push(`Week ${wi+1}`);
  w.days.forEach((d,di)=>{
   const label=`Week ${wi+1}, day ${di+1}`;
   if(!safe(d.name)||!d.name.trim()||/^(?:rest|off|recovery)(?: day)?$/i.test(d.name.trim()))errors.push(`${label}: give the workout a name; leave rest days out.`);
   if(!Array.isArray(d.exercises)||!d.exercises.length||d.exercises.length>40){errors.push(`${label}: use 1–40 exercises.`);return;}
   lines.push(`Day ${di+1} - ${d.name}`,'Exercise\tSets\tReps\tRest\tNotes\tWeight\tWorking Sets');
   d.exercises.forEach((e,ei)=>{
    count++;const at=`${label}, exercise ${ei+1}`;
    const rest=p.includeRest?Number(e.rest===''?p.defaultRest:e.rest):0;
    if(!safe(e.name)||!e.name.trim())errors.push(`${at}: enter a name without tabs, bars or line breaks.`);
    if(!Number.isInteger(Number(e.sets))||Number(e.sets)<1||Number(e.sets)>12)errors.push(`${at}: sets must be 1–12.`);
    if(!safe(e.target)||!e.target.trim())errors.push(`${at}: enter reps, time or distance.`);
    if(!Number.isInteger(rest)||rest<0||rest>3600)errors.push(`${at}: rest must be 0–3600 whole seconds.`);
    if(/\bRPE\b|rate of perceived effort/i.test(e.note))errors.push(`${at}: use Effort instead of RPE in Notes so the importer retains this row.`);
    if(!safe(e.note))errors.push(`${at}: keep notes under 300 characters without tabs, bars or line breaks.`);
    if(e.weight!==''&&(!Number.isFinite(Number(e.weight))||Number(e.weight)<0))errors.push(`${at}: load must be a nonnegative number in your app profile units.`);
    rows.push({...e,sets:Number(e.sets),restSeconds:rest});
    const target=e.target.replace(/\/\s*side/gi,'each side').replace(/–/g,'-');
    const distance=/^\d+(?:\.\d+)?\s*(?:mi|miles?|km|kilometers?|m|meters?|yd|yards?)$/i.test(target.trim());
    const prescription=distance?`sets: ${e.sets} ${target}`:`${e.sets} x ${target}`;
    lines.push([e.name,e.sets,e.target,`${rest} sec`,e.note||'-',e.weight||'-',prescription].join('\t'));
   });lines.push('');
  });
 });
 if(errors.length)return {errors:[...new Set(errors)],warnings,text:'',parsed:null};
 const text=lines.join('\n')+'\n';
 if(text.length>500000)return {errors:['The file is too large. Shorten notes or split the plan.'],warnings,text:'',parsed:null};
 const parsed=parseWorkoutPlanText(text);const actual=parsed.days.flatMap(d=>d.exercises);
 if(parsed.title!==p.title)errors.push('Use a descriptive program title, such as “My Training Plan”, distinct from an exercise or day heading.');
 if(actual.length!==count||parsed.weeks?.length!==p.weeks.length||parsed.days.length!==p.weeks.reduce((n,w)=>n+w.days.length,0))errors.push('The importer could not preserve every exercise, week or day. Check names and targets.');
 rows.forEach((e,i)=>{
  const a=actual[i];if(!a)return;
  if(a.sets!==e.sets||a.restSeconds!==e.restSeconds||a.target==='Complete'||a.weight!==e.weight)errors.push(`${e.name}: prescription cannot be read exactly. Use a rep target (8 or 8–12), AMRAP, time (30 sec), or distance (2 mi).`);
  // Parse the target independently: catch unsupported suffixes and values that vanish during import.
  const t=e.target.trim().replace(/–/g,'-').replace(/\s+/g,' ');
  const normalized=v=>v.replace(/\s*reps?\b/gi,'').replace(/–/g,'-').replace(/\s+/g,'').toLowerCase();
  if(normalized(t)!==normalized(a.target))errors.push(`${e.name}: target changed during import. Use a simple rep, time or distance target.`);
  if(!/^(?:\d+(?:\.\d+)?(?:\s*-\s*\d+)?(?:\s*(?:reps?|sec|secs|seconds|min|mins|minutes|mi|miles?|km|kilometers?|m|meters?|yd|yards?))?(?:\s*\/\s*side)?|AMRAP)$/i.test(t))errors.push(`${e.name}: use a simple rep, time or distance target. Put extra instructions in Notes.`);
  if(a.needsReview)warnings.push(`${a.name}: review this custom exercise in P2S before training.`);
 });
 warnings.push(...parsed.warnings);
 return {errors:[...new Set(errors)],warnings:[...new Set(warnings)],text,parsed};
}
export function importPlan(text){
 if(text.length>500000||/\x00|^\s*\{\\rtf|%PDF-|PK\x03\x04/.test(text))throw Error('Choose a plain-text workout under 500,000 characters.');
 const parsed=parseWorkoutPlanText(text);
 if(!parsed.days.length)throw Error('No workouts found. Include day headings and exercise prescriptions.');
 if(parsed.weekCycle||parsed.frequencyPerWeek&&parsed.frequencyPerWeek>7)throw Error('List each week and training day explicitly before importing this schedule.');
 const groups=parsed.weeks||[parsed.days];
 if(parsed.durationWeeks&&parsed.durationWeeks>groups.length)throw Error('This plan repeats across weeks. List each week explicitly, or import one week and use Copy week.');
 if(groups.some(g=>g.some(d=>d.exercises.some(e=>e.circuitRounds))))throw Error('Expand circuits into individual exercise sets before importing; this builder does not rearrange circuits.');
 const p=newPlan();p.title=parsed.title;p.weeks=groups.map(days=>({days:days.map(d=>({name:d.name.replace(/^Week \d+ • /,'' ).replace(/^Day\s*\d+\s*[-–—:]?\s*/i,'')||'Workout',exercises:d.exercises.map(e=>({name:e.name,sets:e.sets,target:e.target,rest:String(e.restSeconds),note:e.note,weight:e.weight}))}))}));
 const outcome=exportPlan(p);if(outcome.errors.length)throw Error(outcome.errors.slice(0,5).join('\n'));
 return {plan:p,warnings:[...new Set([...parsed.warnings,...(parsed.notes||[]),...outcome.warnings])]};
}

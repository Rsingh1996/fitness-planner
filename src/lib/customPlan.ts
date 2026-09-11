import {exerciseById,Exercise} from '../data/exercises';
import {exerciseConstraintIssues,ExerciseSection,GeneratedExercise,Profile,profileFingerprint,PROGRAM_RULES_VERSION,Program,Workout} from './fitness';

export type CustomProgramType='custom'|'ppl'|'body-part'|'upper-lower'|'full-body';
export type CustomExerciseDraft={
  key:string;
  exerciseId:string;
  section:ExerciseSection;
  sets:number;
  repMin:number;
  repMax:number;
  workType:'reps'|'seconds';
  restSeconds:number;
  rir:number;
};
export type CustomDayDraft={id:string;name:string;focus:string;exercises:CustomExerciseDraft[]};
export type CustomPlanDraft={
  id:string;
  title:string;
  programType:CustomProgramType;
  trainerName:string;
  notes:string;
  days:CustomDayDraft[];
  updatedAt:string;
};
export type CustomPlanValidation={errors:string[];warnings:string[];byDay:Record<string,{errors:string[];warnings:string[]}>};

export const customProgramTypes:Array<{value:CustomProgramType;label:string;detail:string}>=[
  {value:'custom',label:'Blank custom',detail:'Name every day yourself.'},
  {value:'ppl',label:'Push / Pull / Legs',detail:'A familiar PPL or PPL hybrid structure.'},
  {value:'body-part',label:'Body-part pairs',detail:'Chest + Triceps, Back + Biceps and leg-focused days.'},
  {value:'upper-lower',label:'Upper / Lower',detail:'Alternating upper- and lower-body sessions.'},
  {value:'full-body',label:'Full Body',detail:'Full-body days with recovery-aware core sessions above three days.'},
];

export const customSectionOptions:Array<{value:ExerciseSection;label:string}>=[
  {value:'general-warm-up',label:'Warm-up'},
  {value:'mobility',label:'Mobility / activation'},
  {value:'main',label:'Main lift'},
  {value:'accessory',label:'Accessory'},
  {value:'finisher',label:'Finisher'},
  {value:'cool-down',label:'Cooldown'},
];

const sectionRank:Record<ExerciseSection,number>={'general-warm-up':0,mobility:1,main:2,accessory:3,finisher:4,'cool-down':5};
const makeId=(prefix:string)=>`${prefix}-${Date.now()}-${Math.random().toString(36).slice(2,8)}`;
const clampDays=(days:number)=>Math.max(3,Math.min(6,Math.round(days)||3));

function templateDays(type:CustomProgramType,count:number):Array<{name:string;focus:string}>{
  const n=clampDays(count);
  if(type==='ppl'){
    const map:Record<number,Array<[string,string]>>={
      3:[['Push','Push'],['Pull','Pull'],['Legs','Legs']],
      4:[['Push','Push'],['Pull','Pull'],['Legs','Legs'],['Full Body','Full Body']],
      5:[['Push','Push'],['Pull','Pull'],['Legs','Legs'],['Upper','Upper'],['Lower','Lower']],
      6:[['Push A','Push'],['Pull A','Pull'],['Legs A','Legs'],['Push B','Push'],['Pull B','Pull'],['Legs B','Legs']],
    };
    return map[n].map(([name,focus])=>({name,focus}));
  }
  if(type==='body-part'){
    const map:Record<number,Array<[string,string]>>={
      3:[['Chest + Triceps','Chest + Triceps'],['Back + Biceps','Back + Biceps'],['Legs + Shoulders','Legs + Shoulders']],
      4:[['Chest + Triceps','Chest + Triceps'],['Back + Biceps','Back + Biceps'],['Legs + Shoulders','Legs + Shoulders'],['Core / Conditioning','Core / Conditioning']],
      5:[['Chest + Triceps','Chest + Triceps'],['Back + Biceps','Back + Biceps'],['Legs','Legs'],['Shoulders + Core','Shoulders + Core'],['Full Body','Full Body']],
      6:[['Chest + Triceps A','Chest + Triceps'],['Back + Biceps A','Back + Biceps'],['Legs + Shoulders A','Legs + Shoulders'],['Chest + Triceps B','Chest + Triceps'],['Back + Biceps B','Back + Biceps'],['Legs + Shoulders B','Legs + Shoulders']],
    };
    return map[n].map(([name,focus])=>({name,focus}));
  }
  if(type==='upper-lower'){
    const sequence=Array.from({length:n},(_,index)=>{const focus=index%2===0?'Upper':'Lower';const cycle=['A','B','C'][Math.floor(index/2)];return{name:n===3&&index<2?focus:`${focus} ${cycle}`,focus}});
    if(n===3)sequence[2]={name:'Full Body',focus:'Full Body'};
    if(n===5)sequence[4]={name:'Core / Conditioning',focus:'Core / Conditioning'};
    return sequence;
  }
  if(type==='full-body'){
    if(n===3)return ['A','B','C'].map(variant=>({name:`Full Body ${variant}`,focus:'Full Body'}));
    return Array.from({length:n},(_,index)=>index%2===0?{name:`Full Body ${['A','B','C'][Math.floor(index/2)]}`,focus:'Full Body'}:{name:`Core / Conditioning ${['A','B','C'][Math.floor(index/2)]}`,focus:'Core / Conditioning'});
  }
  return Array.from({length:n},(_,index)=>({name:`Day ${index+1}`,focus:'Custom focus'}));
}

export function createCustomPlanDraft(profile?:Profile,type:CustomProgramType='custom',dayCount=profile?.days??3):CustomPlanDraft{
  const days:CustomDayDraft[]=templateDays(type,dayCount).map(day=>({id:makeId('day'),...day,exercises:[] as CustomExerciseDraft[]}));
  return{id:makeId('plan'),title:type==='custom'?'My custom gym plan':`${customProgramTypes.find(item=>item.value===type)?.label} custom plan`,programType:type,trainerName:'',notes:'',days,updatedAt:new Date().toISOString()};
}

export function applyCustomTemplate(draft:CustomPlanDraft,type:CustomProgramType):CustomPlanDraft{
  const templates=templateDays(type,draft.days.length);
  return{...draft,programType:type,days:templates.map((template,index)=>({...draft.days[index],...template})),updatedAt:new Date().toISOString()};
}

export function resizeCustomPlan(draft:CustomPlanDraft,dayCount:number):CustomPlanDraft{
  const templates=templateDays(draft.programType,dayCount);
  const days:CustomDayDraft[]=templates.map((template,index)=>{const existing=draft.days[index];if(!existing)return{id:makeId('day'),...template,exercises:[] as CustomExerciseDraft[]};return draft.programType==='custom'?existing:{...existing,...template}});
  return{...draft,days,updatedAt:new Date().toISOString()};
}

export function suggestedSection(exercise:Exercise):ExerciseSection{
  if(exercise.pattern==='Mobility'||exercise.pattern==='General warm-up')return'mobility';
  if(exercise.pattern==='Cool-down')return'cool-down';
  if(exercise.pattern==='Conditioning')return'finisher';
  if(['Arms','Shoulders','Core','Calves','Knee extension','Knee flexion'].includes(exercise.pattern))return'accessory';
  return'main';
}

export function createCustomExercise(exerciseId:string,profile:Profile,section?:ExerciseSection):CustomExerciseDraft{
  const exercise=exerciseById(exerciseId);if(!exercise)throw new Error(`Unknown exercise: ${exerciseId}`);
  const chosen=section??suggestedSection(exercise);const preparation=chosen==='general-warm-up'||chosen==='mobility';const cooldown=chosen==='cool-down';const finisher=chosen==='finisher';const main=chosen==='main';
  const beginner=profile.experience==='Beginner',advanced=profile.experience==='Advanced';
  const sets=preparation||cooldown?1:main?(beginner?2:advanced?4:3):(beginner?1:advanced?3:2);
  const strength=profile.goal==='strength';const reps=main?(strength?[beginner?5:3,beginner?8:6]:[6,profile.goal==='muscle'?(beginner?12:10):12]):[10,15];
  const timed=cooldown||finisher&&exercise.pattern==='Conditioning';
  return{key:makeId('exercise'),exerciseId,section:chosen,sets,repMin:cooldown?30:preparation?8:timed?30:reps[0],repMax:cooldown?30:preparation?10:timed?45:reps[1],workType:timed?'seconds':'reps',restSeconds:cooldown?20:preparation?30:main?(strength?180:120):finisher?45:75,rir:preparation||cooldown?4:beginner?3:advanced?1:2};
}

export function sortCustomExercises(exercises:CustomExerciseDraft[]){return exercises.map((exercise,index)=>({exercise,index})).sort((a,b)=>sectionRank[a.exercise.section]-sectionRank[b.exercise.section]||a.index-b.index).map(item=>item.exercise)}

function essentialsFor(focus:string):Array<[string,ExerciseSection]>{
  const value=focus.toLowerCase();
  if(value.includes('chest')||value.includes('push'))return[['dynamic-chest-stretch','general-warm-up'],['shoulder-tap','mobility'],['chest-shoulder-stretch','cool-down']];
  if(value.includes('back')||value.includes('pull'))return[['kneeling-lat-stretch','general-warm-up'],['dead-bug','mobility'],['upper-back-stretch','cool-down']];
  if(value.includes('leg')||value.includes('lower'))return[['all-fours-squat-stretch','general-warm-up'],['glute-bridge-march','mobility'],['hip-flexor-quad-stretch','cool-down'],['hamstring-stretch','cool-down']];
  if(value.includes('shoulder'))return[['shoulder-tap','general-warm-up'],['dynamic-chest-stretch','mobility'],['chest-shoulder-stretch','cool-down'],['upper-back-stretch','cool-down']];
  if(value.includes('core'))return[['shoulder-tap','general-warm-up'],['glute-bridge-march','mobility'],['hip-flexor-quad-stretch','cool-down'],['upper-back-stretch','cool-down']];
  return[['shoulder-tap','general-warm-up'],['all-fours-squat-stretch','mobility'],['hip-flexor-quad-stretch','cool-down'],['upper-back-stretch','cool-down']];
}

export function addDayEssentials(draft:CustomPlanDraft,dayId:string,profile:Profile):CustomPlanDraft{
  return{...draft,days:draft.days.map(day=>{if(day.id!==dayId)return day;const existing=new Set(day.exercises.map(item=>item.exerciseId));const additions=essentialsFor(day.focus).filter(([id])=>!existing.has(id)).map(([id,section])=>createCustomExercise(id,profile,section));return{...day,exercises:sortCustomExercises([...day.exercises,...additions])}}),updatedAt:new Date().toISOString()};
}

export function customPlanFingerprint(draft:CustomPlanDraft){return JSON.stringify({title:draft.title.trim(),programType:draft.programType,trainerName:draft.trainerName.trim(),notes:draft.notes.trim(),days:draft.days.map(day=>({name:day.name.trim(),focus:day.focus.trim(),exercises:day.exercises.map(({exerciseId,section,sets,repMin,repMax,workType,restSeconds,rir})=>({exerciseId,section,sets,repMin,repMax,workType,restSeconds,rir}))}))})}

function focusCoverageIssues(focus:string,working:CustomExerciseDraft[]){
  const records=working.map(item=>exerciseById(item.exerciseId)).filter((item):item is Exercise=>Boolean(item));
  const value=focus.toLowerCase();
  const hasPrimary=(...terms:string[])=>records.some(exercise=>exercise.primary.some(muscle=>terms.some(term=>muscle.toLowerCase().includes(term))));
  const hasPattern=(...patterns:Exercise['pattern'][])=>records.some(exercise=>patterns.includes(exercise.pattern));
  const issues:string[]=[];
  if(value==='push'&&!hasPattern('Horizontal push','Vertical push'))issues.push('Add a pressing exercise for this day.');
  if(value.includes('chest')&&!hasPrimary('chest'))issues.push('Add a chest exercise for this day.');
  if(value.includes('triceps')&&!records.some(exercise=>exercise.pattern==='Arms'&&exercise.primary.some(muscle=>muscle.toLowerCase().includes('triceps'))))issues.push('Add direct triceps work for this day.');
  if((value.includes('back')||value==='pull')&&!hasPrimary('back','lat'))issues.push('Add a back or lat exercise for this day.');
  if(value.includes('biceps')&&!records.some(exercise=>exercise.pattern==='Arms'&&exercise.primary.some(muscle=>muscle.toLowerCase().includes('biceps'))))issues.push('Add direct biceps work for this day.');
  if(value.includes('shoulder')&&!hasPrimary('shoulder','delt'))issues.push('Add a shoulder exercise for this day.');
  if(value.includes('core')&&!hasPattern('Core'))issues.push('Add a core exercise for this day.');
  if((value==='legs'||value==='lower'||value.includes('leg'))&&!hasPattern('Squat','Lunge','Knee extension','Knee flexion','Hinge'))issues.push('Add a lower-body exercise for this day.');
  if(value.includes('conditioning')&&!hasPattern('Conditioning'))issues.push('Add a conditioning exercise for this day.');
  if(value.includes('full body')){
    if(!hasPattern('Horizontal push','Vertical push'))issues.push('Full Body needs an upper-body push.');
    if(!hasPattern('Horizontal pull','Vertical pull'))issues.push('Full Body needs an upper-body pull.');
    if(!hasPattern('Squat','Lunge','Knee extension','Knee flexion','Hinge'))issues.push('Full Body needs a lower-body movement.');
  }
  if(value==='upper'){
    if(!hasPattern('Horizontal push','Vertical push'))issues.push('Upper Body needs a push exercise.');
    if(!hasPattern('Horizontal pull','Vertical pull'))issues.push('Upper Body needs a pull exercise.');
  }
  return issues;
}

export function validateCustomPlan(draft:CustomPlanDraft,profile:Profile):CustomPlanValidation{
  const errors:string[]=[];const warnings:string[]=[];const byDay:CustomPlanValidation['byDay']={};
  if(draft.title.trim().length<2)errors.push('Add a program name.');
  if(draft.days.length<3||draft.days.length>6)errors.push('Custom plans must contain 3 to 6 training days.');
  const dayNames=draft.days.map(day=>day.name.trim().toLowerCase()).filter(Boolean);if(new Set(dayNames).size!==dayNames.length)warnings.push('Two or more days use the same name. Add A/B labels when their exercise emphasis differs.');
  for(const day of draft.days){
    const dayErrors:string[]=[];const dayWarnings:string[]=[];byDay[day.id]={errors:dayErrors,warnings:dayWarnings};
    if(!day.name.trim())dayErrors.push('Add a day name.');
    if(!day.focus.trim())dayErrors.push('Add the muscles or focus for this day.');
    const ids=day.exercises.map(item=>item.exerciseId);if(new Set(ids).size!==ids.length)dayErrors.push('Remove duplicate exercises from this day.');
    let prior=-1;for(const item of day.exercises){const rank=sectionRank[item.section];if(rank<prior)dayErrors.push('Exercise phases are out of order. Use Auto arrange.');prior=Math.max(prior,rank);const exercise=exerciseById(item.exerciseId);if(!exercise){dayErrors.push(`Exercise ${item.exerciseId} is no longer in the verified catalog.`);continue}for(const issue of exerciseConstraintIssues(exercise,profile))dayErrors.push(`${exercise.name}: ${issue}.`);if(item.sets<1||item.sets>10)dayErrors.push(`${exercise.name}: sets must be between 1 and 10.`);if(item.repMin<1||item.repMax<item.repMin)dayErrors.push(`${exercise.name}: check the rep/time range.`);if(item.rir<0||item.rir>5)dayErrors.push(`${exercise.name}: RIR must be between 0 and 5.`)}
    const working=day.exercises.filter(item=>['main','accessory','finisher'].includes(item.section));if(day.exercises.length&&!working.length)dayErrors.push('Add working exercises, not only preparation or cooldown.');
    if(working.length<2)dayErrors.push('Add at least two working exercises (main lift, accessory or finisher).');
    if(working.length&&!day.exercises.some(item=>item.section==='main'))dayErrors.push('Mark at least one primary lift for this day.');
    if(working.length&&!day.exercises.some(item=>item.section==='general-warm-up'||item.section==='mobility'))dayErrors.push('Add readiness or mobility work before the working exercises.');
    if(working.length&&!day.exercises.some(item=>item.section==='cool-down'))dayErrors.push('Add a cooldown for the muscles trained today.');
    if(working.length)dayErrors.push(...focusCoverageIssues(day.focus,working));
    const workingSets=working.reduce((sum,item)=>sum+item.sets,0);if(working.length&&workingSets<4)dayErrors.push('Add at least four working sets across this day.');const practicalLimit=Math.max(8,Math.floor(profile.minutes/3));if(workingSets>practicalLimit)dayWarnings.push(`${workingSets} working sets may not fit a ${profile.minutes}-minute session.`);
    errors.push(...dayErrors.map(issue=>`${day.name||'Unnamed day'}: ${issue}`));warnings.push(...dayWarnings.map(issue=>`${day.name||'Unnamed day'}: ${issue}`));
  }
  return{errors:[...new Set(errors)],warnings:[...new Set(warnings)],byDay};
}

export function customDraftFromProgram(program:Program):CustomPlanDraft{
  return{id:makeId('plan'),title:program.split,programType:'custom',trainerName:program.trainerName??'',notes:program.notes??'',updatedAt:new Date().toISOString(),days:program.workouts.map(workout=>({id:makeId('day'),name:workout.name,focus:workout.focus,exercises:workout.exercises.map(exercise=>({key:makeId('exercise'),exerciseId:exercise.id,section:exercise.section,sets:exercise.sets,repMin:exercise.repMin,repMax:exercise.repMax,workType:exercise.workType,restSeconds:exercise.restSeconds,rir:exercise.rir}))}))};
}

function variantForDay(name:string):'A'|'B'|'C'{
  if(/\bC\b/i.test(name))return'C';
  if(/\bB\b/i.test(name))return'B';
  return'A';
}

export function customPlanToProgram(draft:CustomPlanDraft,profile:Profile):Program{
  const validation=validateCustomPlan(draft,profile);if(validation.errors.length)throw new Error(validation.errors.join(' '));
  const workouts:Workout[]=draft.days.map((day,index)=>({id:`custom-workout-${index+1}`,name:day.name.trim(),focus:day.focus.trim(),variant:variantForDay(day.name),warnings:validation.byDay[day.id]?.warnings??[],exercises:day.exercises.map(item=>{const exercise=exerciseById(item.exerciseId)!;const generated:GeneratedExercise={...exercise,...item,reason:`Custom ${item.section.replaceAll('-',' ')} selected by ${draft.trainerName.trim()?draft.trainerName.trim():'you'}.`};delete (generated as GeneratedExercise&{key?:string}).key;return generated})}));
  return{createdAt:new Date().toISOString(),profileFingerprint:profileFingerprint(profile),customDraftFingerprint:customPlanFingerprint(draft),source:'custom',rulesVersion:PROGRAM_RULES_VERSION,split:draft.title.trim(),rationale:`Custom ${customProgramTypes.find(item=>item.value===draft.programType)?.label.toLowerCase()} · ${draft.days.length} days · ${profile.minutes} minutes${draft.trainerName.trim()?` · Prepared with ${draft.trainerName.trim()}`:''}`,trainerName:draft.trainerName.trim()||undefined,notes:draft.notes.trim()||undefined,workouts};
}

export function customPlanText(draft:CustomPlanDraft){const lines=[draft.title.trim(),draft.trainerName.trim()?`Trainer: ${draft.trainerName.trim()}`:'Built by the trainee',draft.notes.trim()?`Notes: ${draft.notes.trim()}`:''];for(const [index,day] of draft.days.entries()){lines.push('',`Day ${index+1}: ${day.name} — ${day.focus}`);for(const item of day.exercises){const exercise=exerciseById(item.exerciseId);lines.push(`- ${exercise?.name??item.exerciseId}: ${item.sets} × ${item.repMin}${item.repMax!==item.repMin?`–${item.repMax}`:''} ${item.workType}; rest ${item.restSeconds}s; RIR ${item.rir} (${item.section})`)}}return lines.filter((line,index)=>line||index>2).join('\n')}

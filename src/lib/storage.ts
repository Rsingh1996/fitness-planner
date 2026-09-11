import {exerciseById} from '../data/exercises';
import {CompletedWorkout,GeneratedExercise,LoadUnit,Profile,Program,SetLog,Workout} from './fitness';
import type {CustomExerciseDraft,CustomPlanDraft} from './customPlan';

const KEY='formwise-data';
const VERSION=4;

export type EquipmentIncrements={dumbbells:number;barbell:number;machines:number;other:number};
export type AppSettings={increments:Record<LoadUnit,EquipmentIncrements>};
export type ActiveWorkout={workoutId:string;programCreatedAt:string;workoutSnapshot:Workout;startedAt:string;exerciseIndex:number;logs:SetLog[];replacements:Record<string,string>};
export type AppData={version:number;profile?:Profile;program?:Program;active?:ActiveWorkout;customDraft?:CustomPlanDraft;history:CompletedWorkout[];notice?:string;settings:AppSettings};

const defaultIncrements:Record<LoadUnit,EquipmentIncrements>={
  kg:{dumbbells:2,barbell:2.5,machines:5,other:2.5},
  lb:{dumbbells:5,barbell:5,machines:10,other:5},
};

export const emptyData=():AppData=>({version:VERSION,history:[],settings:{increments:structuredClone(defaultIncrements)}});

const record=(value:unknown):value is Record<string,unknown>=>Boolean(value&&typeof value==='object'&&!Array.isArray(value));
const text=(value:unknown):value is string=>typeof value==='string';
const finite=(value:unknown):value is number=>typeof value==='number'&&Number.isFinite(value);
const stringArray=(value:unknown):value is string[]=>Array.isArray(value)&&value.every(text);
const allowed=<T extends string>(value:unknown,values:readonly T[]):value is T=>typeof value==='string'&&values.includes(value as T);

function migrateProfile(value:unknown):Profile|undefined{
  if(!record(value))return undefined;
  const split=value.splitStyle==='bro-split'?'body-part':allowed(value.splitStyle,['ppl','body-part','upper-lower','full-body'] as const)?value.splitStyle:'ppl';
  const knownEquipment:Profile['equipment']=['Bodyweight','Pull-up bar','Dumbbells','Barbell','Bench','Resistance bands','Cable machine','Leg machines','Smith machine','Standard commercial gym'];
  const equipment:Profile['equipment']=Array.isArray(value.equipment)?value.equipment.filter((item):item is Profile['equipment'][number]=>typeof item==='string'&&knownEquipment.includes(item as Profile['equipment'][number])):['Bodyweight'];
  const limitationNotes=text(value.limitations)?value.limitations:'';const legacyNotes=limitationNotes.toLowerCase();
  const restrictedAreas=Array.isArray(value.restrictedAreas)?value.restrictedAreas.filter((item):item is NonNullable<Profile['restrictedAreas']>[number]=>allowed(item,['Knee','Lower back','Shoulder','Hip','Elbow','Wrist','Ankle'] as const)):[['Knee','knee'],['Lower back','back'],['Shoulder','shoulder'],['Hip','hip'],['Elbow','elbow'],['Wrist','wrist'],['Ankle','ankle']].filter(([,term])=>legacyNotes.includes(term)).map(([area])=>area as NonNullable<Profile['restrictedAreas']>[number]);
  return{
    goal:allowed(value.goal,['muscle','strength','fat-loss','fitness'] as const)?value.goal:'muscle',
    age:finite(value.age)?Math.max(13,Math.min(100,value.age)):28,
    height:finite(value.height)&&value.height>0?value.height:175,
    weight:finite(value.weight)&&value.weight>0?value.weight:70,
    units:value.units==='imperial'?'imperial':'metric',
    experience:allowed(value.experience,['Beginner','Intermediate','Advanced'] as const)?value.experience:'Beginner',
    experienceYears:finite(value.experienceYears)?Math.max(0,value.experienceYears):0,
    days:Math.max(3,Math.min(6,finite(value.days)?Math.round(value.days):3)),
    minutes:[30,45,60,90].includes(Number(value.minutes))?Number(value.minutes):45,
    equipment:equipment.length?equipment:['Bodyweight'],
    restrictedAreas,
    limitations:limitationNotes,
    avoid:text(value.avoid)?value.avoid:'',
    preferred:text(value.preferred)?value.preferred:'',
    ready:value.ready!==false,
    splitStyle:split,
  };
}

function positive(value:unknown,min=0):value is number{return finite(value)&&value>=min}

function migrateGeneratedExercise(value:unknown):GeneratedExercise|undefined{
  if(!record(value)||!text(value.id))return undefined;
  const canonical=exerciseById(value.id);if(!canonical)return undefined;
  if(!allowed(value.section,['general-warm-up','mobility','main','accessory','finisher','cool-down'] as const)||!positive(value.sets,1)||!positive(value.repMin,1)||!positive(value.repMax,1)||Number(value.repMax)<Number(value.repMin)||!allowed(value.workType,['reps','seconds'] as const)||!positive(value.restSeconds)||!positive(value.rir)||!text(value.reason))return undefined;
  return{...canonical,section:value.section,sets:Number(value.sets),repMin:Number(value.repMin),repMax:Number(value.repMax),workType:value.workType,restSeconds:Number(value.restSeconds),rir:Number(value.rir),reason:value.reason};
}

function migrateWorkout(value:unknown):Workout|undefined{
  if(!record(value)||!text(value.id)||!text(value.name)||!text(value.focus)||!allowed(value.variant,['A','B','C'] as const)||!Array.isArray(value.exercises)||!stringArray(value.warnings))return undefined;
  const exercises=value.exercises.map(migrateGeneratedExercise);if(exercises.some(item=>!item))return undefined;
  return{id:value.id,name:value.name,focus:value.focus,variant:value.variant,exercises:exercises as GeneratedExercise[],warnings:value.warnings};
}

function migrateProgram(value:unknown):Program|undefined{
  if(!record(value)||!text(value.createdAt)||!text(value.profileFingerprint)||!text(value.split)||!text(value.rationale)||!Array.isArray(value.workouts)||!value.workouts.length)return undefined;
  const workouts=value.workouts.map(migrateWorkout);if(workouts.some(item=>!item))return undefined;
  if(value.source!==undefined&&!allowed(value.source,['generated','custom'] as const))return undefined;
  return{createdAt:value.createdAt,profileFingerprint:value.profileFingerprint,split:value.split,rationale:value.rationale,workouts:workouts as Workout[],source:value.source as Program['source'],rulesVersion:finite(value.rulesVersion)?value.rulesVersion:undefined,customDraftFingerprint:text(value.customDraftFingerprint)?value.customDraftFingerprint:undefined,trainerName:text(value.trainerName)?value.trainerName:undefined,notes:text(value.notes)?value.notes:undefined};
}

function migrateSetLog(value:unknown,fallbackUnit:LoadUnit):SetLog|undefined{
  if(!record(value)||!text(value.exerciseId)||!text(value.exerciseName)||!positive(value.set,1)||!positive(value.weight)||!positive(value.reps)||!positive(value.rir)||!allowed(value.quality,['Good','Acceptable','Poor'] as const)||typeof value.pain!=='boolean')return undefined;
  return{exerciseId:value.exerciseId,exerciseName:value.exerciseName,section:allowed(value.section,['general-warm-up','mobility','main','accessory','finisher','cool-down'] as const)?value.section:undefined,set:Number(value.set),weight:Number(value.weight),unit:allowed(value.unit,['kg','lb'] as const)?value.unit:fallbackUnit,reps:Number(value.reps),rir:Number(value.rir),quality:value.quality,pain:value.pain};
}

function migrateHistory(value:unknown,fallbackUnit:LoadUnit):CompletedWorkout[]|undefined{
  if(!Array.isArray(value))return undefined;
  const history=value.map(item=>{
    if(!record(item)||!text(item.id)||!text(item.workoutId)||!text(item.programCreatedAt)||!text(item.name)||!text(item.completedAt)||!positive(item.duration,1)||!Array.isArray(item.sets)||!stringArray(item.decisions))return undefined;
    const sets=item.sets.map(set=>migrateSetLog(set,fallbackUnit));if(sets.some(set=>!set))return undefined;
    return{id:item.id,workoutId:item.workoutId,programCreatedAt:item.programCreatedAt,name:item.name,completedAt:item.completedAt,duration:Number(item.duration),sets:sets as SetLog[],decisions:item.decisions};
  });
  return history.some(item=>!item)?undefined:history as CompletedWorkout[];
}

function migrateCustomExercise(value:unknown):CustomExerciseDraft|undefined{
  if(!record(value)||!text(value.key)||!text(value.exerciseId)||!exerciseById(value.exerciseId)||!allowed(value.section,['general-warm-up','mobility','main','accessory','finisher','cool-down'] as const)||!positive(value.sets,1)||!positive(value.repMin,1)||!positive(value.repMax,1)||!allowed(value.workType,['reps','seconds'] as const)||!positive(value.restSeconds)||!positive(value.rir))return undefined;
  return{key:value.key,exerciseId:value.exerciseId,section:value.section,sets:Number(value.sets),repMin:Number(value.repMin),repMax:Number(value.repMax),workType:value.workType,restSeconds:Number(value.restSeconds),rir:Number(value.rir)};
}

function migrateCustomDraft(value:unknown):CustomPlanDraft|undefined{
  if(!record(value)||!text(value.id)||!text(value.title)||!allowed(value.programType,['custom','ppl','body-part','upper-lower','full-body'] as const)||!text(value.trainerName)||!text(value.notes)||!text(value.updatedAt)||!Array.isArray(value.days))return undefined;
  const days=value.days.map(day=>{if(!record(day)||!text(day.id)||!text(day.name)||!text(day.focus)||!Array.isArray(day.exercises))return undefined;const exercises=day.exercises.map(migrateCustomExercise);if(exercises.some(item=>!item))return undefined;return{id:day.id,name:day.name,focus:day.focus,exercises:exercises as CustomExerciseDraft[]}});
  if(days.some(day=>!day))return undefined;
  return{id:value.id,title:value.title,programType:value.programType,trainerName:value.trainerName,notes:value.notes,updatedAt:value.updatedAt,days:days as CustomPlanDraft['days']};
}

function incrementGroup(value:unknown,fallback:EquipmentIncrements):EquipmentIncrements{
  if(!record(value))return{...fallback};
  const use=(key:keyof EquipmentIncrements)=>positive(value[key])?Number(value[key]):fallback[key];
  return{dumbbells:use('dumbbells'),barbell:use('barbell'),machines:use('machines'),other:use('other')};
}

function migrateSettings(value:unknown):AppSettings{
  if(!record(value)||!record(value.increments))return{increments:structuredClone(defaultIncrements)};
  return{increments:{kg:incrementGroup(value.increments.kg,defaultIncrements.kg),lb:incrementGroup(value.increments.lb,defaultIncrements.lb)}};
}

export function snapshotWorkout(workout:Workout):Workout{return{...workout,warnings:[...workout.warnings],exercises:workout.exercises.map(exercise=>({...exercise,primary:[...exercise.primary],secondary:[...exercise.secondary],requirements:[...exercise.requirements],instructions:[...exercise.instructions],cues:[...exercise.cues],mistakes:[...exercise.mistakes]}))}}

function migrateActive(value:unknown,program:Program|undefined,fallbackUnit:LoadUnit):ActiveWorkout|undefined{
  if(!record(value)||!text(value.workoutId)||!text(value.programCreatedAt)||!text(value.startedAt)||!positive(value.exerciseIndex)||!Array.isArray(value.logs)||!record(value.replacements))return undefined;
  const workoutSnapshot=migrateWorkout(value.workoutSnapshot)??program?.workouts.find(workout=>workout.id===value.workoutId);
  if(!workoutSnapshot)return undefined;
  const logs=value.logs.map(log=>migrateSetLog(log,fallbackUnit));if(logs.some(log=>!log))return undefined;
  const replacements=Object.fromEntries(Object.entries(value.replacements).filter((entry):entry is [string,string]=>typeof entry[1]==='string'));
  return{workoutId:workoutSnapshot.id,programCreatedAt:value.programCreatedAt,workoutSnapshot:snapshotWorkout(workoutSnapshot),startedAt:value.startedAt,exerciseIndex:Math.min(Math.floor(Number(value.exerciseIndex)),Math.max(0,workoutSnapshot.exercises.length-1)),logs:logs as SetLog[],replacements};
}

function normalize(raw:unknown,strict:boolean):AppData{
  if(!record(raw))throw new Error('This file is not a valid Formwise backup.');
  if(strict&&(!finite(raw.version)||Number(raw.version)>VERSION))throw new Error('This backup uses an unsupported data version.');
  const profile=migrateProfile(raw.profile);if(strict&&raw.profile!==undefined&&!profile)throw new Error('The backup contains an invalid profile.');
  const fallbackUnit:LoadUnit=profile?.units==='imperial'?'lb':'kg';
  const history=migrateHistory(raw.history,fallbackUnit);if(!history)throw new Error('The backup contains invalid workout history.');
  const oldGenerator=finite(raw.version)&&Number(raw.version)<3;
  const program=oldGenerator?undefined:migrateProgram(raw.program);if(strict&&!oldGenerator&&raw.program!==undefined&&!program)throw new Error('The backup contains an invalid program.');
  const customDraft=migrateCustomDraft(raw.customDraft);if(strict&&raw.customDraft!==undefined&&!customDraft)throw new Error('The backup contains an invalid custom-plan draft.');
  const active=oldGenerator?undefined:migrateActive(raw.active,program,fallbackUnit);if(strict&&!oldGenerator&&raw.active!==undefined&&!active)throw new Error('The backup contains an invalid active workout.');
  const notice=oldGenerator?'Your previous plan used retired exercise combinations. Your profile and history are safe; review the profile and generate a new program.':text(raw.notice)?raw.notice:undefined;
  return{version:VERSION,profile,program,active,customDraft,history,notice,settings:migrateSettings(raw.settings)};
}

export function loadData():AppData{
  try{const raw=localStorage.getItem(KEY);return raw?normalize(JSON.parse(raw),false):emptyData()}catch{return emptyData()}
}

export function saveData(data:AppData){localStorage.setItem(KEY,JSON.stringify({...data,version:VERSION}))}
export function exportData(){return JSON.stringify(loadData(),null,2)}
export function importData(raw:string):AppData{return normalize(JSON.parse(raw),true)}

export function incrementForRequirements(requirements:string[],settings:AppSettings,unit:LoadUnit){
  const values=settings.increments[unit];
  if(requirements.includes('Dumbbells'))return values.dumbbells;
  if(requirements.includes('Barbell'))return values.barbell;
  if(requirements.some(item=>['Cable machine','Leg machines','Smith machine'].includes(item)))return values.machines;
  return values.other;
}

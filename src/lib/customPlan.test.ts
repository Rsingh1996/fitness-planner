import {describe,expect,it} from 'vitest';
import {exerciseById,mediaUrl} from '../data/exercises';
import {Profile,PROGRAM_RULES_VERSION} from './fitness';
import {addDayEssentials,createCustomExercise,createCustomPlanDraft,customDraftFromProgram,customPlanFingerprint,customPlanToProgram,resizeCustomPlan,sortCustomExercises,validateCustomPlan} from './customPlan';

const profile=(overrides:Partial<Profile>={}):Profile=>({goal:'muscle',age:30,height:175,weight:75,units:'metric',experience:'Intermediate',experienceYears:2,days:3,minutes:60,equipment:['Standard commercial gym'],limitations:'',avoid:'',preferred:'',ready:true,splitStyle:'ppl',...overrides});

function validDraft(){
  const configured=profile({equipment:['Bodyweight']});let draft=createCustomPlanDraft(configured,'ppl',3);
  const working=[['push-up','kneeling-triceps-extension'],['bodyweight-row','bodyweight-biceps-curl'],['split-squat','glute-bridge']];
  draft={...draft,title:'Trainer plan',days:draft.days.map((day,index)=>({...day,exercises:sortCustomExercises(working[index].map((id,itemIndex)=>createCustomExercise(id,configured,itemIndex===0?'main':'accessory')))}))};
  for(const day of draft.days)draft=addDayEssentials(draft,day.id,configured);
  return{draft,configured};
}

describe('custom plan builder model',()=>{
  it('creates and resizes a six-day PPL template with intentional A/B names',()=>{
    const draft=resizeCustomPlan(createCustomPlanDraft(profile(),'ppl',3),6);
    expect(draft.days.map(day=>day.name)).toEqual(['Push A','Pull A','Legs A','Push B','Pull B','Legs B']);
  });

  it('uses experience- and goal-aware defaults for trainer-added exercises',()=>{
    const beginner=createCustomExercise('push-up',profile({experience:'Beginner',goal:'muscle'}),'main');
    const advanced=createCustomExercise('push-up',profile({experience:'Advanced',goal:'strength'}),'main');
    expect(beginner.sets).toBeLessThan(advanced.sets);
    expect(beginner.rir).toBeGreaterThan(advanced.rir);
    expect(advanced.repMax).toBeLessThan(beginner.repMax);
  });

  it('adds focus-specific preparation and cooldown in correct phase order',()=>{
    const configured=profile({equipment:['Bodyweight']});let draft=createCustomPlanDraft(configured,'custom',3);draft={...draft,days:draft.days.map((day,index)=>index===0?{...day,focus:'Legs'}:day)};
    draft=addDayEssentials(draft,draft.days[0].id,configured);
    expect(draft.days[0].exercises.map(item=>item.exerciseId)).toEqual(['all-fours-squat-stretch','glute-bridge-march','hip-flexor-quad-stretch','hamstring-stretch']);
    expect(draft.days[0].exercises.map(item=>item.section)).toEqual(['general-warm-up','mobility','cool-down','cool-down']);
  });

  it('blocks exercises that do not match the saved equipment profile',()=>{
    const configured=profile({equipment:['Bodyweight']});const draft=createCustomPlanDraft(configured,'custom',3);draft.days[0].exercises=[createCustomExercise('barbell-bench-press',configured,'main')];
    expect(validateCustomPlan(draft,configured).errors.join(' ')).toContain('Requires Barbell + Bench');
  });

  it('rejects a day with only one working exercise',()=>{
    const {draft,configured}=validDraft();const day=draft.days[0];const firstWorking=day.exercises.find(item=>item.section==='main')!;
    day.exercises=day.exercises.filter(item=>!['main','accessory','finisher'].includes(item.section)||item.key===firstWorking.key);
    expect(validateCustomPlan(draft,configured).byDay[day.id].errors).toContain('Add at least two working exercises (main lift, accessory or finisher).');
  });

  it('requires the selected focus and all workout phases to be represented',()=>{
    const {draft,configured}=validDraft();const day=draft.days[0];day.name='Full Body';day.focus='Full Body';
    day.exercises=sortCustomExercises([createCustomExercise('push-up',configured,'main'),createCustomExercise('bodyweight-row',configured,'accessory')]);
    const errors=validateCustomPlan(draft,configured).byDay[day.id].errors;
    expect(errors).toContain('Full Body needs a lower-body movement.');
    expect(errors).toContain('Add readiness or mobility work before the working exercises.');
    expect(errors).toContain('Add a cooldown for the muscles trained today.');
  });

  it('converts a valid custom draft into the same Program and Train data contract',()=>{
    const {draft,configured}=validDraft();const program=customPlanToProgram(draft,configured);
    expect(program.source).toBe('custom');
    expect(program.rulesVersion).toBe(PROGRAM_RULES_VERSION);
    expect(program.workouts).toHaveLength(3);
    expect(program.customDraftFingerprint).toBe(customPlanFingerprint(draft));
    const press=program.workouts[0].exercises.find(item=>item.id==='push-up')!;
    expect(mediaUrl(press)).toContain('/pectorals/push-up.gif');
    expect(validateCustomPlan(customDraftFromProgram(program),configured).errors).toEqual([]);
  });

  it('derives A/B/C labels from the day name instead of its position',()=>{
    const {draft,configured}=validDraft();
    draft.days[0].name='Push A';draft.days[1].name='Pull A';draft.days[2].name='Legs B';
    expect(customPlanToProgram(draft,configured).workouts.map(workout=>workout.variant)).toEqual(['A','A','B']);
  });

  it('changes the custom fingerprint when a prescription changes',()=>{
    const {draft}=validDraft();const before=customPlanFingerprint(draft);draft.days[0].exercises[0].sets+=1;expect(customPlanFingerprint(draft)).not.toBe(before);
  });

  it('keeps every selected exercise tied to a canonical record',()=>{
    const {draft}=validDraft();expect(draft.days.flatMap(day=>day.exercises).every(item=>Boolean(exerciseById(item.exerciseId)))).toBe(true);
  });
});

import {describe,expect,it} from 'vitest';
import {alternativesFor,bmi,equipmentMatches,generateProgram,Profile,programRulesCurrent,progressionDecision,remainingWorkingSets,SetLog,splitForDays,validateProgram} from './fitness';
import {exerciseById,exercises,mediaUrl} from '../data/exercises';
import {emptyData,exportData,importData,incrementForRequirements,loadData,saveData,snapshotWorkout} from './storage';
import {createCustomPlanDraft} from './customPlan';

const profile=(overrides:Partial<Profile>={}):Profile=>({goal:'muscle',age:30,height:175,weight:75,units:'metric',experience:'Intermediate',experienceYears:2,days:6,minutes:60,equipment:['Standard commercial gym'],limitations:'',avoid:'',preferred:'',ready:true,splitStyle:'ppl',...overrides});
const workingExercises=(workout:ReturnType<typeof generateProgram>['workouts'][number])=>workout.exercises.filter(x=>['main','accessory','finisher'].includes(x.section));
const trains=(workout:ReturnType<typeof generateProgram>['workouts'][number],muscle:string)=>workingExercises(workout).some(exercise=>[...exercise.primary,...exercise.secondary].some(item=>item.toLowerCase().includes(muscle.toLowerCase())));

describe('validated fitness programming',()=>{
  it('calculates metric BMI',()=>expect(bmi(70,175,'metric')).toBe(22.9));
  it('marks only the current generated ruleset as launchable while preserving custom programs',()=>{
    const current=generateProgram(profile());
    expect(programRulesCurrent(current)).toBe(true);
    expect(programRulesCurrent({...current,rulesVersion:undefined})).toBe(false);
    expect(programRulesCurrent({...current,source:'custom',rulesVersion:undefined})).toBe(true);
  });
  it('exposes the supported split labels',()=>{expect(splitForDays(6,'ppl')).toContain('A/B');expect(splitForDays(4,'body-part')).toContain('Core')});
  it('requires all named equipment for a bench press',()=>{const press=exerciseById('barbell-bench-press')!;expect(equipmentMatches(press,['Bodyweight','Barbell'])).toBe(false);expect(equipmentMatches(press,['Barbell','Bench'])).toBe(true)});
  it('keeps substitutions in the same movement and target-muscle family',()=>{
    expect(alternativesFor('dumbbell-curl',profile()).some(item=>item.primary.includes('Triceps'))).toBe(false);
    expect(alternativesFor('dynamic-chest-stretch',profile()).map(item=>item.id)).not.toContain('all-fours-squat-stretch');
  });
  it('builds distinct A/B sessions for six-day PPL',()=>{const program=generateProgram(profile());expect(program.workouts).toHaveLength(6);expect(program.workouts[0].name).toBe('Push A');expect(program.workouts[3].name).toBe('Push B');const a=program.workouts[0].exercises.filter(x=>x.section==='main').map(x=>x.id);const b=program.workouts[3].exercises.filter(x=>x.section==='main').map(x=>x.id);expect(a).not.toEqual(b)});
  it('repeats every body-part pairing in a balanced six-day A/B rotation',()=>{
    const program=generateProgram(profile({splitStyle:'body-part'}));
    expect(program.workouts.map(workout=>workout.name)).toEqual(['Chest + Triceps A','Back + Biceps A','Legs + Shoulders A','Chest + Triceps B','Back + Biceps B','Legs + Shoulders B']);
  });
  it('keeps each paired body-part focus present in a 45-minute session',()=>{
    const program=generateProgram(profile({splitStyle:'body-part',days:3,minutes:45,experience:'Advanced'}));
    const [chestTriceps,backBiceps,legsShoulders]=program.workouts;
    expect(trains(chestTriceps,'chest')).toBe(true);
    expect(trains(chestTriceps,'triceps')).toBe(true);
    expect(trains(backBiceps,'back')||trains(backBiceps,'lats')).toBe(true);
    expect(trains(backBiceps,'biceps')).toBe(true);
    expect(trains(legsShoulders,'quads')||trains(legsShoulders,'glutes')).toBe(true);
    expect(trains(legsShoulders,'shoulders')||trains(legsShoulders,'delts')).toBe(true);
  });
  it('keeps five-day body-part sessions inside their advertised focus',()=>{
    const program=generateProgram(profile({splitStyle:'body-part',days:5,minutes:60}));
    const chestPatterns=new Set(workingExercises(program.workouts[0]).map(exercise=>exercise.pattern));
    const shoulderCorePatterns=new Set(workingExercises(program.workouts[3]).map(exercise=>exercise.pattern));
    expect([...chestPatterns].every(pattern=>['Horizontal push','Arms','Core'].includes(pattern))).toBe(true);
    expect([...shoulderCorePatterns].every(pattern=>['Vertical push','Shoulders','Core','Conditioning'].includes(pattern))).toBe(true);
    expect(workingExercises(program.workouts[3]).some(exercise=>exercise.primary.includes('Triceps')&&exercise.pattern==='Arms')).toBe(false);
  });
  it('does not put a lower-body hinge into Pull or Back + Biceps',()=>{
    for(const splitStyle of ['ppl','body-part'] as const){
      const workout=generateProgram(profile({splitStyle,days:3,minutes:60})).workouts[1];
      expect(workingExercises(workout).some(exercise=>exercise.pattern==='Hinge')).toBe(false);
      expect(trains(workout,'biceps')).toBe(true);
    }
  });
  it('alternates full-body strength with lower-stress core and conditioning at six days',()=>{
    const program=generateProgram(profile({splitStyle:'full-body'}));
    expect(program.workouts.map(workout=>workout.focus)).toEqual(['Full Body','Core / Conditioning','Full Body','Core / Conditioning','Full Body','Core / Conditioning']);
    for(const workout of program.workouts.filter(item=>item.focus==='Core / Conditioning'))expect(workingExercises(workout).some(exercise=>exercise.pattern==='Conditioning')).toBe(true);
  });
  it('uses focus-specific preparation',()=>{const program=generateProgram(profile({days:3}));const push=program.workouts[0].exercises.slice(0,2).map(x=>x.id);const pull=program.workouts[1].exercises.slice(0,2).map(x=>x.id);const legs=program.workouts[2].exercises.slice(0,2).map(x=>x.id);expect(push).not.toEqual(pull);expect(pull).not.toEqual(legs)});
  it('keeps bodyweight plans equipment-safe and duplicate-free',()=>{const p=profile({equipment:['Bodyweight'],splitStyle:'body-part',days:4,minutes:90});const program=generateProgram(p);expect(validateProgram(program,p)).toEqual([]);for(const workout of program.workouts){const main=workout.exercises.filter(x=>['main','accessory','finisher'].includes(x.section));expect(main.every(x=>x.requirements.every(r=>r==='Bodyweight'))).toBe(true);expect(new Set(main.map(x=>x.id)).size).toBe(main.length)}expect(program.workouts[1].warnings.join(' ')).toContain('limited vertical-pull')});
  it('changes prescription by experience',()=>{const beginner=generateProgram(profile({experience:'Beginner',days:3})).workouts[0].exercises.find(x=>x.section==='main')!;const advanced=generateProgram(profile({experience:'Advanced',days:3})).workouts[0].exercises.find(x=>x.section==='main')!;expect(beginner.sets).toBeLessThan(advanced.sets);expect(beginner.rir).toBeGreaterThan(advanced.rir)});
  it('reduces daily exercise count for beginner high-frequency plans',()=>{
    const beginner=generateProgram(profile({experience:'Beginner'})).workouts[0];
    const advanced=generateProgram(profile({experience:'Advanced'})).workouts[0];
    expect(workingExercises(beginner).length).toBeLessThan(workingExercises(advanced).length);
    expect(beginner.warnings.join(' ')).toContain('Beginner recovery rule');
  });
  it('ranks an eligible preferred movement first',()=>{const program=generateProgram(profile({experience:'Beginner',days:3,preferred:'push up'}));expect(program.workouts[0].exercises.find(x=>x.section==='main')?.id).toBe('push-up')});
  it('excludes explicitly named exercises without interpreting limitation prose',()=>{const program=generateProgram(profile({days:3,avoid:'deadlift'}));expect(program.workouts.flatMap(workout=>workout.exercises).some(exercise=>exercise.name.toLowerCase().includes('deadlift'))).toBe(false)});
  it('halts progression when pain is reported',()=>expect(progressionDecision([{exerciseId:'x',exerciseName:'Test',set:1,weight:1,reps:8,rir:2,quality:'Good',pain:true}],{sets:1,repMax:8})).toContain('pain'));
  it('does not recommend progression when no working sets were logged',()=>expect(progressionDecision([],{sets:3,repMax:10})).toContain('No completed sets'));
  it('turns successful double progression into an exact next-session load',()=>{
    const logs:SetLog[]=[1,2,3].map(set=>({exerciseId:'barbell-bench-press',exerciseName:'Barbell Bench Press',section:'main',set,weight:60,unit:'kg',reps:10,rir:2,quality:'Good',pain:false}));
    expect(progressionDecision(logs,{sets:3,repMax:10},2.5,'kg')).toBe('Increase from 60 kg to 62.5 kg next time.');
  });
  it('uses structured problem areas without guessing from free text',()=>{
    const program=generateProgram(profile({days:3,restrictedAreas:['Knee']}));const legs=program.workouts[2].exercises.filter(x=>['main','accessory','finisher'].includes(x.section));
    expect(legs.some(x=>['Squat','Lunge','Knee extension','Knee flexion'].includes(x.pattern))).toBe(false);
  });

  it('counts every prescribed working set before a workout can finish, including replacements',()=>{
    const workout=generateProgram(profile({days:3})).workouts[0];const working=workingExercises(workout);const total=working.reduce((sum,item)=>sum+item.sets,0);
    expect(remainingWorkingSets(workout,[])).toBe(total);
    const replacements={[working[0].id]:'dumbbell-bench-press'};
    const logs:SetLog[]=working.flatMap(item=>Array.from({length:item.sets},(_,index)=>({exerciseId:replacements[item.id as keyof typeof replacements]??item.id,exerciseName:item.name,set:index+1,weight:20,reps:item.repMax,rir:2,quality:'Good',pain:false})));
    expect(remainingWorkingSets(workout,logs,replacements)).toBe(0);
  });

  it('maps every canonical exercise to a pinned exercise-specific GIF',()=>{
    expect(exercises.every(exercise=>mediaUrl(exercise).startsWith('https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/'))).toBe(true);
    expect(exercises.every(exercise=>mediaUrl(exercise).endsWith('.gif'))).toBe(true);
    expect(mediaUrl(exerciseById('barbell-curl')!)).toContain('/biceps/barbell-curl.gif');
    expect(mediaUrl(exerciseById('arnold-dumbbell-press')!)).toContain('/delts/dumbbell-arnold-press.gif');
    expect(mediaUrl(exerciseById('ab-crunch-machine')!)).toContain('/abs/cable-seated-crunch.gif');
  });

  it('provides exercise-aware coaching instead of one shared cue set',()=>{
    expect(exercises.every(exercise=>exercise.instructions.length>=3&&exercise.cues.length>=3&&exercise.mistakes.length>=3)).toBe(true);
    expect(exerciseById('barbell-bench-press')!.cues).not.toEqual(exerciseById('barbell-high-bar-squat')!.cues);
    expect(exerciseById('dynamic-chest-stretch')!.instructions).not.toEqual(exerciseById('shoulder-tap')!.instructions);
    expect(exerciseById('lat-pulldown')!.mistakes.join(' ')).toContain('behind the neck');
  });

  it('changes rep ranges by goal, not just labels',()=>{
    const strength=generateProgram(profile({goal:'strength',days:3})).workouts[0].exercises.find(x=>x.section==='main')!;
    const muscle=generateProgram(profile({goal:'muscle',days:3})).workouts[0].exercises.find(x=>x.section==='main')!;
    expect(strength.repMax).toBeLessThan(muscle.repMax);
  });

  it('reduces feasible exercise count for a shorter session while preserving sequence order',()=>{
    const short=generateProgram(profile({minutes:30,days:3})).workouts[0];
    const long=generateProgram(profile({minutes:90,days:3})).workouts[0];
    expect(short.exercises.filter(x=>['main','accessory','finisher'].includes(x.section)).length)
      .toBeLessThanOrEqual(long.exercises.filter(x=>['main','accessory','finisher'].includes(x.section)).length);
    expect(short.exercises[0].section).toBe('general-warm-up');
    expect(short.exercises[short.exercises.length-1].section).toBe('cool-down');
  });

  it('matches the cooldown to the muscles trained that day',()=>{
    const program=generateProgram(profile({days:3,splitStyle:'ppl'}));
    const legsCooldown=program.workouts[2].exercises.filter(x=>x.section==='cool-down').map(x=>x.id);
    const pushCooldown=program.workouts[0].exercises.filter(x=>x.section==='cool-down').map(x=>x.id);
    const pullCooldown=program.workouts[1].exercises.filter(x=>x.section==='cool-down').map(x=>x.id);
    expect(pushCooldown).toEqual(['chest-shoulder-stretch']);
    expect(pullCooldown).toEqual(['upper-back-stretch']);
    expect(legsCooldown).toEqual(['hip-flexor-quad-stretch','hamstring-stretch']);
  });

  it('falls back to the verified barbell curl for biceps when no dumbbells are available',()=>{
    const p=profile({equipment:['Barbell'],splitStyle:'ppl',days:3,minutes:90});
    const program=generateProgram(p);
    const pull=program.workouts[1].exercises.filter(x=>['main','accessory','finisher'].includes(x.section));
    expect(pull.every(x=>x.requirements.every(r=>r==='Barbell'||r==='Bodyweight'))).toBe(true);
    expect(pull.some(x=>x.id==='barbell-curl')).toBe(true);
    expect(validateProgram(program,p)).toEqual([]);
  });

  it('keeps the complete split, experience, day-count and equipment matrix safe and duplicate-free',()=>{
    const splitStyles:Profile['splitStyle'][]=['ppl','body-part','upper-lower','full-body'];
    const experienceLevels:Profile['experience'][]=['Beginner','Intermediate','Advanced'];
    const equipmentProfiles:Profile['equipment'][]=[['Bodyweight'],['Dumbbells','Bench'],['Barbell','Bench','Pull-up bar'],['Standard commercial gym']];
    for(const splitStyle of splitStyles)for(const days of [3,4,5,6])for(const experience of experienceLevels)for(const equipment of equipmentProfiles){
      const configured=profile({splitStyle,days,experience,equipment,minutes:45});
      const program=generateProgram(configured);
      expect(program.workouts,`${splitStyle}/${days}/${experience}/${equipment.join('+')}`).toHaveLength(days);
      expect(validateProgram(program,configured),`${splitStyle}/${days}/${experience}/${equipment.join('+')}`).toEqual([]);
      for(const workout of program.workouts){
        const ids=workingExercises(workout).map(exercise=>exercise.id);
        expect(new Set(ids).size,`${splitStyle}/${days}/${workout.name}`).toBe(ids.length);
      }
    }
  });

  it('round-trips a full backup through export and import without data loss',()=>{
    const built=profile({days:4,splitStyle:'body-part'});
    const program=generateProgram(built);
    const customDraft=createCustomPlanDraft(built,'upper-lower',4);
    saveData({version:4,profile:built,program,customDraft,history:[],settings:emptyData().settings});
    const backup=exportData();
    const restored=importData(backup);
    expect(restored.profile?.days).toBe(4);
    expect(restored.program?.workouts.length).toBe(program.workouts.length);
    expect(restored.customDraft?.days.map(day=>day.name)).toEqual(['Upper A','Lower A','Upper B','Lower B']);
    expect(loadData().profile?.splitStyle).toBe('body-part');
  });

  it('rejects a backup file that is not a valid Formwise export',()=>{
    expect(()=>importData('{"not":"a backup"}')).toThrow();
  });
  it('rejects a backup with a malformed nested program',()=>{
    expect(()=>importData(JSON.stringify({version:4,history:[],program:{createdAt:'now',workouts:'broken'}}))).toThrow('invalid program');
  });
  it('freezes a workout snapshot and maps gym equipment to configured increments',()=>{
    const program=generateProgram(profile());const source=program.workouts[0];const snapshot=snapshotWorkout(source);const original=snapshot.exercises[0].name;source.exercises[0].name='Changed later';
    expect(snapshot.exercises[0].name).toBe(original);
    expect(incrementForRequirements(['Barbell'],emptyData().settings,'kg')).toBe(2.5);
    expect(incrementForRequirements(['Cable machine'],emptyData().settings,'lb')).toBe(10);
  });

  it('retires old generated combinations without losing profile or history',()=>{
    const savedProfile=profile({days:5,splitStyle:'body-part'});
    localStorage.setItem('formwise-data',JSON.stringify({version:2,profile:savedProfile,program:generateProgram(savedProfile),active:{workoutId:'workout-1'},history:[{id:'kept',workoutId:'workout-1',programCreatedAt:'old',name:'Old workout',completedAt:new Date().toISOString(),duration:1,sets:[],decisions:[]}],settings:{increments:'old'}}));
    const migrated=loadData();
    expect(migrated.version).toBe(4);
    expect(migrated.profile?.days).toBe(5);
    expect(migrated.history).toHaveLength(1);
    expect(migrated.program).toBeUndefined();
    expect(migrated.active).toBeUndefined();
    expect(migrated.notice).toContain('retired exercise combinations');
  });
});

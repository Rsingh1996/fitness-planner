import {difficultyRank,Equipment,exerciseById,Exercise,exercises,Experience,Goal,MovementPattern} from '../data/exercises';

export type SplitStyle='ppl'|'body-part'|'upper-lower'|'full-body';
export type RestrictionArea='Knee'|'Lower back'|'Shoulder'|'Hip'|'Elbow'|'Wrist'|'Ankle';
export type LoadUnit='kg'|'lb';
export type Profile={goal:Goal;age:number;height:number;weight:number;units:'metric'|'imperial';experience:Experience;experienceYears:number;days:number;minutes:number;equipment:Equipment[];restrictedAreas?:RestrictionArea[];limitations:string;avoid:string;preferred:string;ready:boolean;splitStyle:SplitStyle};
export type ExerciseSection='general-warm-up'|'mobility'|'main'|'accessory'|'finisher'|'cool-down';
export type GeneratedExercise=Exercise&{sets:number;repMin:number;repMax:number;workType:'reps'|'seconds';restSeconds:number;rir:number;reason:string;section:ExerciseSection};
export type Workout={id:string;name:string;focus:string;variant:'A'|'B'|'C';exercises:GeneratedExercise[];warnings:string[]};
export type Program={createdAt:string;profileFingerprint:string;split:string;rationale:string;workouts:Workout[];source?:'generated'|'custom';rulesVersion?:number;customDraftFingerprint?:string;trainerName?:string;notes?:string};
export type SetLog={exerciseId:string;exerciseName:string;section?:ExerciseSection;set:number;weight:number;unit?:LoadUnit;reps:number;rir:number;quality:'Good'|'Acceptable'|'Poor';pain:boolean};
export type CompletedWorkout={id:string;workoutId:string;programCreatedAt:string;name:string;completedAt:string;duration:number;sets:SetLog[];decisions:string[]};

type WorkingSection=Extract<ExerciseSection,'main'|'accessory'|'finisher'>;
type Slot={label:string;pattern:MovementPattern;candidates:string[];section:WorkingSection};
type Prescription={mainSets:number;accessorySets:number;mainMin:number;mainMax:number;accessoryMin:number;accessoryMax:number;rir:number;mainRest:number;accessoryRest:number};

export const START_GUIDANCE='Begin conservatively. Use the lower end of the rep range with controlled technique and finish with the prescribed repetitions in reserve.';
export const PROGRAM_RULES_VERSION=4;
export const equipmentOptions:Equipment[]=['Bodyweight','Pull-up bar','Dumbbells','Barbell','Bench','Resistance bands','Cable machine','Leg machines','Smith machine','Standard commercial gym'];
export const restrictionAreas:RestrictionArea[]=['Knee','Lower back','Shoulder','Hip','Elbow','Wrist','Ankle'];

export const bmi=(weight:number,height:number,units:'metric'|'imperial')=>{const kg=units==='imperial'?weight*0.453592:weight;const metres=units==='imperial'?height*0.0254:height/100;return metres>0?Math.round((kg/(metres*metres))*10)/10:0};
export const profileFingerprint=(profile:Profile)=>JSON.stringify({goal:profile.goal,experience:profile.experience,days:profile.days,minutes:profile.minutes,equipment:[...profile.equipment].sort(),restrictedAreas:[...(profile.restrictedAreas??[])].sort(),limitations:profile.limitations,avoid:profile.avoid,preferred:profile.preferred,splitStyle:profile.splitStyle});
export const programRulesCurrent=(program:Program)=>program.source==='custom'||program.rulesVersion===PROGRAM_RULES_VERSION;

export function splitForDays(days:number,style:SplitStyle='ppl'){
  if(style==='body-part')return days===3?'Chest + Triceps / Back + Biceps / Legs + Shoulders':days===4?'Chest + Triceps / Back + Biceps / Legs + Shoulders / Core':days===6?'Body-part rotation × 2 (A/B variation)':`${days}-day body-part rotation`;
  if(style==='upper-lower')return days===3?'Upper / Lower / Full Body':days===4?'Upper / Lower × 2':days===6?'Upper / Lower × 3 (A/B/C variation)':`${days}-day Upper / Lower hybrid`;
  if(style==='full-body')return days===3?'Full Body A/B/C':`Full Body + Core / Conditioning · ${days} days`;
  return days===3?'Push / Pull / Legs':days===4?'Push / Pull / Legs / Full Body':days===5?'Push / Pull / Legs / Upper / Lower':'Push / Pull / Legs × 2 (A/B variation)';
}

function focusSequence(profile:Profile):Array<{name:string;focus:string;variant:'A'|'B'|'C'}>{
  const n=profile.days;
  if(profile.splitStyle==='body-part'){
    const map:Record<number,Array<{name:string;focus:string;variant:'A'|'B'|'C'}>>={
      3:[{name:'Chest + Triceps',focus:'Chest + Triceps',variant:'A'},{name:'Back + Biceps',focus:'Back + Biceps',variant:'A'},{name:'Legs + Shoulders',focus:'Legs + Shoulders',variant:'A'}],
      4:[{name:'Chest + Triceps',focus:'Chest + Triceps',variant:'A'},{name:'Back + Biceps',focus:'Back + Biceps',variant:'A'},{name:'Legs + Shoulders',focus:'Legs + Shoulders',variant:'A'},{name:'Core / Conditioning',focus:'Core / Conditioning',variant:'A'}],
      5:[{name:'Chest + Triceps',focus:'Chest + Triceps',variant:'A'},{name:'Back + Biceps',focus:'Back + Biceps',variant:'A'},{name:'Legs',focus:'Legs',variant:'A'},{name:'Shoulders + Core',focus:'Shoulders + Core',variant:'B'},{name:'Full Body',focus:'Full Body',variant:'C'}],
      6:[{name:'Chest + Triceps A',focus:'Chest + Triceps',variant:'A'},{name:'Back + Biceps A',focus:'Back + Biceps',variant:'A'},{name:'Legs + Shoulders A',focus:'Legs + Shoulders',variant:'A'},{name:'Chest + Triceps B',focus:'Chest + Triceps',variant:'B'},{name:'Back + Biceps B',focus:'Back + Biceps',variant:'B'},{name:'Legs + Shoulders B',focus:'Legs + Shoulders',variant:'B'}],
    };
    return map[n];
  }
  if(profile.splitStyle==='upper-lower'){
    const map:Record<number,Array<{name:string;focus:string;variant:'A'|'B'|'C'}>>={
      3:[{name:'Upper',focus:'Upper',variant:'A'},{name:'Lower',focus:'Lower',variant:'A'},{name:'Full Body',focus:'Full Body',variant:'B'}],
      4:[{name:'Upper A',focus:'Upper',variant:'A'},{name:'Lower A',focus:'Lower',variant:'A'},{name:'Upper B',focus:'Upper',variant:'B'},{name:'Lower B',focus:'Lower',variant:'B'}],
      5:[{name:'Upper A',focus:'Upper',variant:'A'},{name:'Lower A',focus:'Lower',variant:'A'},{name:'Upper B',focus:'Upper',variant:'B'},{name:'Lower B',focus:'Lower',variant:'B'},{name:'Core / Conditioning',focus:'Core / Conditioning',variant:'C'}],
      6:[{name:'Upper A',focus:'Upper',variant:'A'},{name:'Lower A',focus:'Lower',variant:'A'},{name:'Upper B',focus:'Upper',variant:'B'},{name:'Lower B',focus:'Lower',variant:'B'},{name:'Upper C',focus:'Upper',variant:'C'},{name:'Lower C',focus:'Lower',variant:'C'}],
    };
    return map[n];
  }
  if(profile.splitStyle==='full-body'){
    const map:Record<number,Array<{name:string;focus:string;variant:'A'|'B'|'C'}>>={
      3:[{name:'Full Body A',focus:'Full Body',variant:'A'},{name:'Full Body B',focus:'Full Body',variant:'B'},{name:'Full Body C',focus:'Full Body',variant:'C'}],
      4:[{name:'Full Body A',focus:'Full Body',variant:'A'},{name:'Core / Conditioning',focus:'Core / Conditioning',variant:'A'},{name:'Full Body B',focus:'Full Body',variant:'B'},{name:'Full Body C',focus:'Full Body',variant:'C'}],
      5:[{name:'Full Body A',focus:'Full Body',variant:'A'},{name:'Core / Conditioning A',focus:'Core / Conditioning',variant:'A'},{name:'Full Body B',focus:'Full Body',variant:'B'},{name:'Core / Conditioning B',focus:'Core / Conditioning',variant:'B'},{name:'Full Body C',focus:'Full Body',variant:'C'}],
      6:[{name:'Full Body A',focus:'Full Body',variant:'A'},{name:'Core / Conditioning A',focus:'Core / Conditioning',variant:'A'},{name:'Full Body B',focus:'Full Body',variant:'B'},{name:'Core / Conditioning B',focus:'Core / Conditioning',variant:'B'},{name:'Full Body C',focus:'Full Body',variant:'C'},{name:'Core / Conditioning C',focus:'Core / Conditioning',variant:'C'}],
    };
    return map[n];
  }
  const map:Record<number,Array<{name:string;focus:string;variant:'A'|'B'|'C'}>>={
    3:[{name:'Push',focus:'Push',variant:'A'},{name:'Pull',focus:'Pull',variant:'A'},{name:'Legs',focus:'Legs',variant:'A'}],
    4:[{name:'Push',focus:'Push',variant:'A'},{name:'Pull',focus:'Pull',variant:'A'},{name:'Legs',focus:'Legs',variant:'A'},{name:'Full Body',focus:'Full Body',variant:'B'}],
    5:[{name:'Push',focus:'Push',variant:'A'},{name:'Pull',focus:'Pull',variant:'A'},{name:'Legs',focus:'Legs',variant:'A'},{name:'Upper',focus:'Upper',variant:'B'},{name:'Lower',focus:'Lower',variant:'B'}],
    6:[{name:'Push A',focus:'Push',variant:'A'},{name:'Pull A',focus:'Pull',variant:'A'},{name:'Legs A',focus:'Legs',variant:'A'},{name:'Push B',focus:'Push',variant:'B'},{name:'Pull B',focus:'Pull',variant:'B'},{name:'Legs B',focus:'Legs',variant:'B'}],
  };
  return map[n];
}

const slot=(label:string,pattern:MovementPattern,candidates:string[],section:WorkingSection='main'):Slot=>({label,pattern,candidates,section});

const horizontalPressCandidates=(variant:'A'|'B'|'C')=>variant==='A'
  ?['barbell-bench-press','dumbbell-bench-press','machine-chest-press','push-up','kneeling-push-up']
  :variant==='B'
    ?['dumbbell-incline-bench-press','machine-chest-press','dumbbell-bench-press','wide-hand-push-up','push-up','kneeling-push-up']
    :['machine-chest-press','barbell-bench-press','dumbbell-incline-bench-press','wide-hand-push-up','push-up','kneeling-push-up'];
const secondaryChestCandidates=(variant:'A'|'B'|'C')=>variant==='A'
  ?['dumbbell-incline-bench-press','dumbbell-bench-press','wide-hand-push-up','push-up','kneeling-push-up','machine-chest-press']
  :['dumbbell-bench-press','barbell-bench-press','wide-hand-push-up','push-up','kneeling-push-up','machine-chest-press'];
const chestIsolationCandidates=['cable-middle-fly','pec-deck-fly','wide-hand-push-up','kneeling-push-up','push-up'];
const shoulderPressCandidates=(variant:'A'|'B'|'C')=>variant==='A'
  ?['dumbbell-shoulder-press','arnold-dumbbell-press','pike-cobra-push-up','barbell-overhead-press']
  :variant==='B'
    ?['arnold-dumbbell-press','barbell-overhead-press','dumbbell-shoulder-press','pike-cobra-push-up']
    :['barbell-overhead-press','dumbbell-shoulder-press','arnold-dumbbell-press','pike-cobra-push-up'];
const sideDeltCandidates=['dumbbell-lateral-raise','cable-lateral-raise','barbell-rear-delt-row','pike-cobra-push-up'];
const rearDeltCandidates=['cable-high-reverse-fly','dumbbell-rear-fly','barbell-rear-delt-row','cable-lateral-raise','dumbbell-lateral-raise'];
const tricepsCandidates=(variant:'A'|'B'|'C')=>variant==='A'
  ?['cable-pushdown','bench-dips','kneeling-triceps-extension','close-grip-knee-push-up','diamond-push-up']
  :['cable-overhead-triceps-extension','bench-dips','diamond-push-up','kneeling-triceps-extension','close-grip-knee-push-up','cable-pushdown'];
const rowCandidates=(variant:'A'|'B'|'C')=>variant==='A'
  ?['barbell-row','cable-seated-row','dumbbell-one-arm-row','inverted-row','bodyweight-row','bodyweight-standing-row']
  :variant==='B'
    ?['dumbbell-one-arm-row','cable-seated-row','inverted-row','barbell-row','bodyweight-standing-row','bodyweight-row']
    :['cable-seated-row','dumbbell-one-arm-row','barbell-row','inverted-row','bodyweight-row','bodyweight-standing-row'];
const secondaryBackCandidates=(variant:'A'|'B'|'C')=>variant==='A'
  ?['cable-seated-row','dumbbell-one-arm-row','inverted-row','bodyweight-standing-row','bodyweight-row','barbell-row']
  :['barbell-row','dumbbell-one-arm-row','cable-seated-row','inverted-row','bodyweight-row','bodyweight-standing-row'];
const verticalPullCandidates=(variant:'A'|'B'|'C')=>variant==='B'?['pull-up','lat-pulldown']:['lat-pulldown','pull-up'];
const bicepsCandidates=(variant:'A'|'B'|'C')=>variant==='A'
  ?['dumbbell-curl','barbell-curl','alternate-hammer-curl','bodyweight-biceps-curl']
  :['alternate-hammer-curl','barbell-preacher-curl','dumbbell-incline-curl','barbell-curl','dumbbell-curl','bodyweight-biceps-curl'];

const pushSlots=(variant:'A'|'B'|'C'):Slot[]=>[
  slot('Primary chest press','Horizontal push',horizontalPressCandidates(variant)),
  slot('Primary shoulder press','Vertical push',shoulderPressCandidates(variant)),
  slot('Direct triceps work','Arms',tricepsCandidates(variant),'accessory'),
  slot('Secondary chest angle','Horizontal push',secondaryChestCandidates(variant),'accessory'),
  slot('Side-delt work','Shoulders',sideDeltCandidates,'accessory'),
  slot('Rear-delt balance','Shoulders',rearDeltCandidates,'accessory'),
  slot('Trunk finisher','Core',['reverse-crunch','ab-crunch-machine','dead-bug','shoulder-tap'],'finisher'),
];

const chestTricepsSlots=(variant:'A'|'B'|'C'):Slot[]=>[
  slot('Primary chest press','Horizontal push',horizontalPressCandidates(variant)),
  slot('Second chest angle','Horizontal push',secondaryChestCandidates(variant)),
  slot('First triceps exercise','Arms',tricepsCandidates(variant),'accessory'),
  slot('Second triceps exercise','Arms',tricepsCandidates(variant==='A'?'B':'A'),'accessory'),
  slot('Chest isolation','Horizontal push',chestIsolationCandidates,'accessory'),
  slot('Trunk finisher','Core',['reverse-crunch','dead-bug','ab-crunch-machine'],'finisher'),
];

const backAndBicepsSlots=(variant:'A'|'B'|'C',coreLabel:string):Slot[]=>[
  slot('Primary back row','Horizontal pull',rowCandidates(variant)),
  slot('Vertical lat pull','Vertical pull',verticalPullCandidates(variant)),
  slot('First biceps exercise','Arms',bicepsCandidates(variant),'accessory'),
  slot('Second back angle','Horizontal pull',secondaryBackCandidates(variant),'accessory'),
  slot('Second biceps exercise','Arms',bicepsCandidates(variant==='A'?'B':'A'),'accessory'),
  slot('Rear-delt and upper-back balance','Shoulders',rearDeltCandidates,'accessory'),
  slot(coreLabel,'Core',['reverse-crunch','ab-crunch-machine','dead-bug'],'finisher'),
];

const squatCandidates=(variant:'A'|'B'|'C')=>variant==='A'
  ?['barbell-high-bar-squat','dumbbell-goblet-squat','leg-press','barbell-hack-squat','split-squat']
  :variant==='B'
    ?['leg-press','barbell-hack-squat','dumbbell-goblet-squat','barbell-high-bar-squat','split-squat']
    :['dumbbell-goblet-squat','leg-press','barbell-high-bar-squat','barbell-hack-squat','split-squat'];
const hingeCandidates=(variant:'A'|'B'|'C')=>variant==='A'
  ?['barbell-rdl','barbell-hip-thrust','glute-bridge','single-leg-bridge']
  :['barbell-hip-thrust','barbell-rdl','single-leg-bridge','glute-bridge'];
const unilateralCandidates=(variant:'A'|'B'|'C')=>variant==='A'
  ?['dumbbell-split-squat','barbell-walking-lunge','split-squat','forward-lunge','walking-lunge']
  :['walking-lunge','barbell-walking-lunge','forward-lunge','dumbbell-split-squat','split-squat'];

const legFoundation=(variant:'A'|'B'|'C')=>({
  squat:slot('Primary squat pattern','Squat',squatCandidates(variant)),
  hinge:slot('Primary hip hinge','Hinge',hingeCandidates(variant)),
  unilateral:slot('Unilateral leg work','Lunge',unilateralCandidates(variant)),
});

const legSlots=(variant:'A'|'B'|'C'):Slot[]=>{
  const {squat,hinge,unilateral}=legFoundation(variant);
  const remaining=[
    unilateral,
    slot('Hamstring isolation','Knee flexion',['seated-leg-curl','single-leg-bridge','glute-bridge'],'accessory'),
    slot('Quadriceps isolation','Knee extension',['leg-extension','forward-lunge','walking-lunge','split-squat'],'accessory'),
    slot('Calves','Calves',['bodyweight-calf-raise'],'accessory'),
    slot('Optional glute work','Hinge',['barbell-hip-thrust','single-leg-bridge','glute-bridge'],'accessory'),
  ];
  return variant==='B'?[hinge,squat,...remaining]:[squat,hinge,...remaining];
};

const legsShouldersSlots=(variant:'A'|'B'|'C'):Slot[]=>{
  const {squat,hinge,unilateral}=legFoundation(variant);const [firstLeg,secondLeg]=variant==='B'?[hinge,squat]:[squat,hinge];
  return [
    firstLeg,
    slot('Primary shoulder press','Vertical push',shoulderPressCandidates(variant)),
    secondLeg,
    slot(variant==='B'?'Rear-delt work':'Side-delt work','Shoulders',variant==='B'?rearDeltCandidates:sideDeltCandidates,'accessory'),
    unilateral,
    slot(variant==='B'?'Side-delt work':'Rear-delt work','Shoulders',variant==='B'?sideDeltCandidates:rearDeltCandidates,'accessory'),
    slot('Calves','Calves',['bodyweight-calf-raise'],'accessory'),
  ];
};

const upperSlots=(variant:'A'|'B'|'C'):Slot[]=>[
  slot('Horizontal press','Horizontal push',horizontalPressCandidates(variant)),
  slot('Horizontal row','Horizontal pull',rowCandidates(variant)),
  slot('Vertical lat pull','Vertical pull',verticalPullCandidates(variant)),
  slot('Vertical shoulder press','Vertical push',shoulderPressCandidates(variant)),
  slot('Biceps work','Arms',bicepsCandidates(variant),'accessory'),
  slot('Triceps work','Arms',tricepsCandidates(variant),'accessory'),
  slot('Rear-delt balance','Shoulders',rearDeltCandidates,'accessory'),
];

const shouldersCoreSlots=(variant:'A'|'B'|'C'):Slot[]=>[
  slot('Primary shoulder press','Vertical push',shoulderPressCandidates(variant)),
  slot('Side-delt work','Shoulders',sideDeltCandidates,'accessory'),
  slot('Core stability','Core',['dead-bug','reverse-crunch','ab-crunch-machine','shoulder-tap'],'accessory'),
  slot('Rear-delt balance','Shoulders',rearDeltCandidates,'accessory'),
  slot('Second core angle','Core',['air-bike','hanging-knee-raise','reverse-crunch','ab-crunch-machine','dead-bug'],'accessory'),
  slot('Conditioning finisher','Conditioning',['mountain-climber','burpee'],'finisher'),
];

const coreConditioningSlots=(variant:'A'|'B'|'C'):Slot[]=>[
  slot('Core stability','Core',['dead-bug','reverse-crunch','ab-crunch-machine','shoulder-tap'],'accessory'),
  slot('Low-equipment conditioning','Conditioning',['mountain-climber','burpee'],'finisher'),
  slot('Second core angle','Core',variant==='A'?['reverse-crunch','air-bike','ab-crunch-machine','hanging-knee-raise']:['air-bike','hanging-knee-raise','ab-crunch-machine','reverse-crunch'],'accessory'),
  slot('Unilateral conditioning','Lunge',['walking-lunge','forward-lunge','split-squat'],'accessory'),
  slot('Trunk endurance','Core',['hanging-knee-raise','air-bike','reverse-crunch','dead-bug'],'accessory'),
  slot('Full-body finisher','Conditioning',['burpee','mountain-climber'],'finisher'),
  slot('Calf endurance','Calves',['bodyweight-calf-raise'],'accessory'),
];

const fullBodySlots=(variant:'A'|'B'|'C'):Slot[]=>variant==='A'?[
  slot('Squat pattern','Squat',squatCandidates('A')),
  slot('Horizontal press','Horizontal push',horizontalPressCandidates('A')),
  slot('Horizontal row','Horizontal pull',rowCandidates('A')),
  slot('Hip hinge','Hinge',hingeCandidates('A')),
  slot('Vertical shoulder press','Vertical push',shoulderPressCandidates('A'),'accessory'),
  slot('Core control','Core',['reverse-crunch','dead-bug','ab-crunch-machine'],'finisher'),
  slot('Calves','Calves',['bodyweight-calf-raise'],'accessory'),
]:variant==='B'?[
  slot('Hip hinge','Hinge',hingeCandidates('B')),
  slot('Vertical lat pull','Vertical pull',verticalPullCandidates('B')),
  slot('Incline or alternate press','Horizontal push',horizontalPressCandidates('B')),
  slot('Unilateral legs','Lunge',unilateralCandidates('B')),
  slot('Horizontal row','Horizontal pull',rowCandidates('B')),
  slot('Core control','Core',['air-bike','reverse-crunch','ab-crunch-machine','dead-bug'],'finisher'),
  slot('Side-delt work','Shoulders',sideDeltCandidates,'accessory'),
]:[
  slot('Alternate squat pattern','Squat',squatCandidates('C')),
  slot('Alternate horizontal row','Horizontal pull',rowCandidates('C')),
  slot('Alternate chest press','Horizontal push',horizontalPressCandidates('C')),
  slot('Hamstring or glute work','Knee flexion',['seated-leg-curl','single-leg-bridge','glute-bridge'],'accessory'),
  slot('Shoulder balance','Shoulders',rearDeltCandidates,'accessory'),
  slot('Core control','Core',['hanging-knee-raise','air-bike','reverse-crunch','dead-bug'],'finisher'),
  slot('Conditioning finisher','Conditioning',['mountain-climber','burpee'],'finisher'),
];

function slotsFor(focus:string,variant:'A'|'B'|'C'):Slot[]{
  if(focus==='Push')return pushSlots(variant);
  if(focus==='Chest + Triceps')return chestTricepsSlots(variant);
  if(focus==='Pull')return backAndBicepsSlots(variant,'Trunk control');
  if(focus==='Back + Biceps')return backAndBicepsSlots(variant,'Core finisher');
  if(focus==='Legs'||focus==='Lower')return legSlots(variant);
  if(focus==='Legs + Shoulders')return legsShouldersSlots(variant);
  if(focus==='Shoulders + Core')return shouldersCoreSlots(variant);
  if(focus==='Upper')return upperSlots(variant);
  if(focus==='Core / Conditioning')return coreConditioningSlots(variant);
  return fullBodySlots(variant);
}

const preparationFor=(focus:string)=>focus==='Full Body'?['shoulder-tap','all-fours-squat-stretch']:focus==='Legs + Shoulders'?['all-fours-squat-stretch','shoulder-tap']:focus.includes('Push')||focus.includes('Chest')?['dynamic-chest-stretch','shoulder-tap']:focus.includes('Pull')||focus.includes('Back')?['kneeling-lat-stretch','dead-bug']:focus.includes('Leg')||focus==='Lower'?['all-fours-squat-stretch','glute-bridge-march']:focus.includes('Shoulder')?['shoulder-tap','dynamic-chest-stretch']:focus.includes('Core')?['shoulder-tap','glute-bridge-march']:['dynamic-chest-stretch','kneeling-lat-stretch'];
const cooldownFor=(focus:string)=>focus.includes('Push')||focus.includes('Chest')?['chest-shoulder-stretch']:focus.includes('Pull')||focus.includes('Back')?['upper-back-stretch']:focus.includes('Leg')||focus==='Lower'?['hip-flexor-quad-stretch','hamstring-stretch']:focus.includes('Shoulder')?['chest-shoulder-stretch','upper-back-stretch']:focus.includes('Core')?['hip-flexor-quad-stretch','upper-back-stretch']:focus==='Full Body'?['hip-flexor-quad-stretch','upper-back-stretch']:['chest-shoulder-stretch','upper-back-stretch'];

export function equipmentMatches(exercise:Exercise,available:Equipment[]){if(available.includes('Standard commercial gym'))return true;const owned=new Set<Equipment>(['Bodyweight',...available]);return exercise.requirements.every(item=>owned.has(item));}
const restrictedByArea=(exercise:Exercise,areas:RestrictionArea[])=>areas.some(area=>{
  if(area==='Knee')return ['Squat','Lunge','Knee extension','Knee flexion'].includes(exercise.pattern);
  if(area==='Lower back')return ['Hinge','Horizontal pull','Squat'].includes(exercise.pattern);
  if(area==='Shoulder')return ['Horizontal push','Vertical push','Shoulders'].includes(exercise.pattern);
  if(area==='Hip')return ['Squat','Lunge','Hinge'].includes(exercise.pattern);
  if(area==='Elbow')return ['Arms','Horizontal push','Vertical push','Horizontal pull','Vertical pull'].includes(exercise.pattern);
  if(area==='Wrist')return ['Arms','Horizontal push','Vertical push','Horizontal pull','Vertical pull'].includes(exercise.pattern);
  return area==='Ankle'&&['Squat','Lunge','Calves'].includes(exercise.pattern);
});
const textBlocked=(exercise:Exercise,profile:Profile)=>{if(restrictedByArea(exercise,profile.restrictedAreas??[]))return true;const excluded=profile.avoid.toLowerCase().split(/[,;\n]/).map(term=>term.trim()).filter(Boolean);return excluded.some(term=>exercise.name.toLowerCase().includes(term)||exercise.id.includes(term.replaceAll(' ','-')))};
export function exerciseConstraintIssues(exercise:Exercise,profile:Profile){const issues:string[]=[];if(!equipmentMatches(exercise,profile.equipment))issues.push(`Requires ${exercise.requirements.join(' + ')}`);if(difficultyRank[exercise.difficulty]>difficultyRank[profile.experience])issues.push(`Minimum experience: ${exercise.difficulty}`);if(textBlocked(exercise,profile))issues.push('Conflicts with your limitations or excluded exercises');return issues}
const eligible=(exercise:Exercise,profile:Profile)=>equipmentMatches(exercise,profile.equipment)&&difficultyRank[exercise.difficulty]<=difficultyRank[profile.experience]&&!textBlocked(exercise,profile);

function prescription(profile:Profile):Prescription{
  const beginner=profile.experience==='Beginner',advanced=profile.experience==='Advanced';
  const sets={mainSets:beginner?2:advanced?4:3,accessorySets:beginner?1:advanced?3:2};
  if(profile.goal==='strength')return {...sets,mainMin:beginner?5:3,mainMax:beginner?8:6,accessoryMin:8,accessoryMax:12,rir:beginner?3:advanced?1:2,mainRest:beginner?150:210,accessoryRest:90};
  if(profile.goal==='muscle')return {...sets,mainMin:6,mainMax:beginner?12:10,accessoryMin:10,accessoryMax:15,rir:beginner?3:advanced?1:2,mainRest:beginner?120:150,accessoryRest:75};
  if(profile.goal==='fat-loss')return {...sets,mainMin:8,mainMax:12,accessoryMin:10,accessoryMax:15,rir:beginner?3:2,mainRest:90,accessoryRest:60};
  return {...sets,mainMin:8,mainMax:12,accessoryMin:10,accessoryMax:15,rir:3,mainRest:90,accessoryRest:60};
}

function generated(exercise:Exercise,section:ExerciseSection,profile:Profile,reason:string,index=0):GeneratedExercise{
  const plan=prescription(profile);const preparation=section==='general-warm-up'||section==='mobility';const cooldown=section==='cool-down';const accessory=section==='accessory'||section==='finisher';
  return {...exercise,section,sets:preparation||cooldown?1:accessory?plan.accessorySets:plan.mainSets,repMin:cooldown?30:preparation?8:accessory?plan.accessoryMin:plan.mainMin,repMax:cooldown?30:preparation?10:accessory?plan.accessoryMax:plan.mainMax,workType:cooldown?'seconds':'reps',restSeconds:cooldown?20:preparation?30:accessory?plan.accessoryRest:plan.mainRest,rir:preparation||cooldown?4:plan.rir,reason:index===0&&section==='main'?`${reason} It is placed first while you are fresh.`:reason};
}

export function generateProgram(profile:Profile):Program{
  const baseTarget=profile.minutes<=30?3:profile.minutes<=45?5:profile.minutes<=60?6:7;
  const mainTarget=Math.max(3,baseTarget-(profile.experience==='Beginner'&&profile.days>=5?1:0));
  const preferredTerms=profile.preferred.toLowerCase().split(',').map(term=>term.trim()).filter(Boolean);
  const weeklyUse=new Map<string,number>();
  const focusUse=new Map<string,Set<string>>();
  const workouts:Workout[]=[];
  for(const [dayIndex,day] of focusSequence(profile).entries()){
    const warnings:string[]=[];const prepIds=preparationFor(day.focus);const used=new Set<string>(prepIds);const selected:Array<{exercise:Exercise;slot:Slot}>=[];
    const previouslyUsedForFocus=focusUse.get(day.focus)??new Set<string>();
    for(const slot of slotsFor(day.focus,day.variant)){
      if(selected.length>=mainTarget)break;
      const eligibleCandidates=slot.candidates.map(exerciseById).filter((item):item is Exercise=>Boolean(item&&!used.has(item.id)&&eligible(item,profile)));
      const freshForFocus=eligibleCandidates.filter(item=>!previouslyUsedForFocus.has(item.id));
      const candidatePool=freshForFocus.length?freshForFocus:eligibleCandidates;
      const preferredScore=(exercise:Exercise)=>Number(preferredTerms.some(term=>exercise.name.toLowerCase().includes(term)));
      const ranked=[...candidatePool].sort((a,b)=>preferredScore(b)-preferredScore(a)||slot.candidates.indexOf(a.id)-slot.candidates.indexOf(b.id)||(weeklyUse.get(a.id)??0)-(weeklyUse.get(b.id)??0));
      const match=ranked[0];
      if(match){used.add(match.id);selected.push({exercise:match,slot});}else warnings.push(`No eligible ${slot.label.toLowerCase()} matched the selected equipment, experience and exclusions.`);
    }
    if(profile.equipment.length===1&&profile.equipment[0]==='Bodyweight'&&(day.focus.includes('Pull')||day.focus.includes('Back')))warnings.unshift('Bodyweight-only back training has limited vertical-pull options. A secure pull-up bar expands this session substantially.');
    if(dayIndex===0&&profile.experience==='Beginner'&&profile.days>=5)warnings.unshift('Beginner recovery rule: high-frequency plans use fewer working movements per day. Keep later sessions optional if soreness or performance has not recovered.');
    const usedForFocus=new Set(previouslyUsedForFocus);
    for(const {exercise} of selected){usedForFocus.add(exercise.id);weeklyUse.set(exercise.id,(weeklyUse.get(exercise.id)??0)+1)}
    focusUse.set(day.focus,usedForFocus);
    const prep=prepIds.map((id,index)=>generated(exerciseById(id)!,index===0?'general-warm-up':'mobility',profile,index===0?'Raises readiness using a drill chosen for this session.':'Prepares the joints and movement patterns used today.'));
    const main=selected.map(({exercise,slot},index)=>generated(exercise,slot.section,profile,`${slot.label} for ${day.focus}.`,index));
    const cooldown=cooldownFor(day.focus).map(id=>generated(exerciseById(id)!,'cool-down',profile,'Optional gentle cooldown selected for the muscles trained today.'));
    workouts.push({id:`workout-${dayIndex+1}`,name:day.name,focus:day.focus,variant:day.variant,exercises:[...prep,...main,...cooldown],warnings});
  }
  return {createdAt:new Date().toISOString(),profileFingerprint:profileFingerprint(profile),source:'generated',rulesVersion:PROGRAM_RULES_VERSION,split:splitForDays(profile.days,profile.splitStyle),rationale:`${profile.experience} · ${profile.goal} · ${profile.minutes} minutes · ${profile.equipment.join(', ')}`,workouts};
}

const muscleFamily=(muscle:string)=>{const value=muscle.toLowerCase();if(value.includes('chest'))return'chest';if(value.includes('triceps'))return'triceps';if(value.includes('biceps'))return'biceps';if(value.includes('lat')||value.includes('back'))return'back';if(value.includes('shoulder')||value.includes('delt'))return'shoulders';if(value.includes('quad'))return'quads';if(value.includes('hamstring'))return'hamstrings';if(value.includes('glute'))return'glutes';if(value.includes('core')||value.includes('ab'))return'core';if(value.includes('calf'))return'calves';if(value.includes('hip'))return'hips';return value};
export function alternativesFor(exerciseId:string,profile:Profile){const current=exerciseById(exerciseId);if(!current)return[];const targets=new Set(current.primary.map(muscleFamily));return exercises.filter(item=>item.id!==current.id&&item.pattern===current.pattern&&item.primary.some(muscle=>targets.has(muscleFamily(muscle)))&&eligible(item,profile)).slice(0,4)}
export function validateProgram(program:Program,profile:Profile){const issues:string[]=[];for(const workout of program.workouts){const main=workout.exercises.filter(item=>['main','accessory','finisher'].includes(item.section));for(const exercise of main)if(!equipmentMatches(exercise,profile.equipment))issues.push(`${workout.name}: ${exercise.name} requires unavailable equipment.`);const ids=main.map(item=>item.id);if(new Set(ids).size!==ids.length)issues.push(`${workout.name}: contains an unexplained duplicate exercise.`)}return issues}
export function remainingWorkingSets(workout:Workout,logs:SetLog[],replacements:Record<string,string>={}){return workout.exercises.filter(item=>['main','accessory','finisher'].includes(item.section)).reduce((remaining,item)=>{const loggedId=replacements[item.id]??item.id;const completed=Math.min(item.sets,logs.filter(log=>log.exerciseId===loggedId).length);return remaining+Math.max(0,item.sets-completed)},0)}
const roundedLoad=(value:number)=>Math.round(value*100)/100;
export function progressionDecision(logs:SetLog[],prescribed:{sets:number;repMax:number},increment?:number,unit?:LoadUnit){if(!logs.length)return'No completed sets — no progression recommendation.';if(logs.some(set=>set.pain))return'Hold progression: pain was reported. Stop this movement and seek qualified guidance if symptoms persist.';if(logs.some(set=>set.quality==='Poor'))return'Reduce or hold the load next time: technique quality was not maintained.';const completed=logs.length>=prescribed.sets&&logs.every(set=>set.reps>=prescribed.repMax&&set.rir>=2&&set.quality==='Good');if(!completed)return'Keep the load and build consistent, controlled reps within the prescribed range.';const loaded=[...logs].reverse().find(set=>set.weight>0);if(loaded&&increment&&increment>0){const loadUnit=loaded.unit??unit??'kg';return`Increase from ${loaded.weight} ${loadUnit} to ${roundedLoad(loaded.weight+increment)} ${loadUnit} next time.`}return'Increase by the smallest available increment next time.'}
export function filterExercises(list:Exercise[],filters:{search?:string;muscle?:string;equipment?:string;difficulty?:string;pattern?:string}){return list.filter(item=>!filters.search||item.name.toLowerCase().includes(filters.search.toLowerCase())).filter(item=>!filters.muscle||[...item.primary,...item.secondary].includes(filters.muscle)).filter(item=>!filters.equipment||item.requirements.includes(filters.equipment as Equipment)).filter(item=>!filters.difficulty||item.difficulty===filters.difficulty).filter(item=>!filters.pattern||item.pattern===filters.pattern)}

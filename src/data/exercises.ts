export type Goal = 'muscle' | 'strength' | 'fat-loss' | 'fitness';
export type Experience = 'Beginner' | 'Intermediate' | 'Advanced';
export type Equipment = 'Bodyweight' | 'Pull-up bar' | 'Dumbbells' | 'Barbell' | 'Bench' | 'Resistance bands' | 'Cable machine' | 'Leg machines' | 'Smith machine' | 'Standard commercial gym';
export type MovementPattern = 'General warm-up' | 'Mobility' | 'Horizontal push' | 'Vertical push' | 'Horizontal pull' | 'Vertical pull' | 'Squat' | 'Hinge' | 'Lunge' | 'Knee extension' | 'Knee flexion' | 'Shoulders' | 'Arms' | 'Core' | 'Conditioning' | 'Calves' | 'Cool-down';

export type Exercise = {
  id:string; name:string; description:string; pattern:MovementPattern;
  primary:string[]; secondary:string[]; requirements:Equipment[];
  difficulty:Experience; type:'Compound'|'Isolation'; gifId:string;
  instructions:string[]; cues:string[]; mistakes:string[];
};

type Coaching = Pick<Exercise,'instructions'|'cues'|'mistakes'>;

const exactCoaching:Record<string,Coaching>={
  'shoulder-tap':{
    instructions:['Start in a high-plank position with hands below shoulders and feet slightly wider than hip width.','Brace your abdomen and squeeze your glutes, then lift one hand to tap the opposite shoulder.','Return the hand quietly and alternate sides without letting your hips rotate.'],
    cues:['Push the floor away','Keep hips square to the floor','Move slowly enough to resist rotation'],
    mistakes:['Rocking the hips side to side','Holding the breath','Placing the hands too far ahead of the shoulders'],
  },
  'dynamic-chest-stretch':{
    instructions:['Stand tall with ribs stacked over the pelvis and extend both arms out at shoulder height.','Sweep the arms back until you feel a gentle opening across the chest, without forcing the shoulders.','Bring the arms forward and repeat smoothly through a comfortable range.'],
    cues:['Keep shoulders down from the ears','Move from the shoulder joint','Use a gentle dynamic range'],
    mistakes:['Arching the lower back','Jerking the arms behind the body','Turning a warm-up into a long static hold'],
  },
  'kneeling-lat-stretch':{
    instructions:['Kneel in front of a bench or stable support and place your hands or elbows on it.','Sit the hips back while lowering the chest between the arms.','Pause when the sides of the upper back lengthen, then return without forcing the shoulders.'],
    cues:['Keep the ribs gently tucked','Let the chest sink, not the lower back','Use a pain-free shoulder position'],
    mistakes:['Overarching the lumbar spine','Forcing the elbows too far apart','Holding the breath'],
  },
  'all-fours-squat-stretch':{
    instructions:['Begin on hands and knees with knees comfortably wide and toes turned out.','Keep the spine long as you shift the hips back toward the heels.','Pause in the deepest comfortable hip position, then glide forward and repeat.'],
    cues:['Keep heels and knees relaxed','Sit the hips back evenly','Move only through a pain-free range'],
    mistakes:['Rounding aggressively through the back','Forcing painful hip depth','Bouncing at the end range'],
  },
  'glute-bridge-march':{
    instructions:['Lie on your back with knees bent, feet flat and heels close enough to reach with your fingertips.','Drive through both feet to lift the hips, keeping ribs down.','Without dropping or rotating the pelvis, lift one foot a few centimetres, replace it and alternate.'],
    cues:['Squeeze the glutes before marching','Keep the belt line level','Take small controlled steps'],
    mistakes:['Extending through the lower back','Letting the hips drop on one side','Pushing mainly through the toes'],
  },
  'dead-bug':{
    instructions:['Lie on your back with hips and knees at 90 degrees and arms pointing to the ceiling.','Gently press the lower back toward the floor and brace the abdomen.','Extend the opposite arm and leg only as far as you can keep the trunk still, then return and switch sides.'],
    cues:['Exhale as the limbs move away','Keep the ribs down','Make the range smaller if the back lifts'],
    mistakes:['Arching the lower back','Moving both sides too quickly','Pulling the neck forward'],
  },
  'chest-shoulder-stretch':{
    instructions:['Stand beside a wall or upright and place one palm against it around shoulder height.','Keep the shoulder down and slowly turn the chest away from the planted hand.','Hold a gentle stretch across the chest and front shoulder, then change sides.'],
    cues:['Use light pressure through the hand','Keep the ribs stacked','Stop before shoulder pinching'],
    mistakes:['Twisting forcefully','Shrugging the planted shoulder','Stretching through sharp pain'],
  },
  'upper-back-stretch':{
    instructions:['Clasp the hands in front of the chest at shoulder height.','Reach the hands forward while gently spreading the shoulder blades.','Breathe into the upper back and hold without collapsing the lower back.'],
    cues:['Reach long through the fingertips','Keep shoulders away from ears','Take slow full breaths'],
    mistakes:['Forcing the neck down','Rounding only through the lower back','Holding the breath'],
  },
  'hip-flexor-quad-stretch':{
    instructions:['Take a half-kneeling position and hold the rear foot only if that range is comfortable.','Tuck the pelvis slightly and squeeze the rear-side glute.','Shift forward a little until the front of the hip and thigh lengthen, then change sides.'],
    cues:['Keep the torso tall','Think belt buckle up','Use support for balance'],
    mistakes:['Arching the lower back','Pulling the foot aggressively','Letting the front knee collapse inward'],
  },
  'hamstring-stretch':{
    instructions:['Extend one leg with the heel supported and keep a soft bend in the knee.','Square the hips toward the extended leg.','Hinge forward from the hips with a long spine until the back of the thigh gently lengthens.'],
    cues:['Lead with the chest','Keep the toes relaxed','Use a mild, steady stretch'],
    mistakes:['Rounding hard through the back','Locking the knee painfully','Bouncing to gain range'],
  },
  'arnold-dumbbell-press':{
    instructions:['Sit against an upright bench with the dumbbells in front of the shoulders and palms facing you.','Open the elbows and rotate the palms forward as you press the dumbbells overhead.','Reverse the same smooth path, bringing the elbows forward without letting the ribs flare.'],
    cues:['Rotate and press as one controlled motion','Keep forearms stacked under the dumbbells','Keep the back supported'],
    mistakes:['Arching away from the bench','Forcing rotation through a painful shoulder range','Dropping quickly into the bottom position'],
  },
};

const equipmentText=(requirements:Equipment[])=>requirements.length?requirements.join(' and ').toLowerCase():'available equipment';

function coachingFor(id:string,name:string,pattern:MovementPattern,requirements:Equipment[]):Coaching{
  if(exactCoaching[id])return exactCoaching[id];
  const lower=name.toLowerCase();const equipment=equipmentText(requirements);
  if(pattern==='Horizontal push'){
    if(lower.includes('fly'))return{instructions:[`Adjust the ${equipment} so the handles start level with the mid-chest.`,`With a soft fixed bend in the elbows, bring the arms together in a wide hugging arc for ${name}.`,'Pause as the chest shortens, then open under control until you feel a comfortable stretch.'],cues:['Keep the chest tall','Move the upper arms, not the hands','Keep shoulder blades controlled'],mistakes:['Turning the movement into a press','Letting the shoulders roll forward','Using momentum to close the handles']};
    if(lower.includes('push up'))return{instructions:[`Place the hands for ${name} and form a straight line from head to knees or heels.`,'Brace the trunk and lower the chest between the hands with elbows angled comfortably from the body.','Press the floor away until the elbows straighten without losing the plank position.'],cues:['Chest and hips move together','Screw the hands into the floor','Finish with a strong plank'],mistakes:['Flaring the elbows directly sideways','Letting the hips sag','Shortening the range to chase repetitions']};
    if(lower.includes('bench press')){const load=lower.includes('barbell')?'bar':lower.includes('dumbbell')?'dumbbells':'load';return{instructions:[`Set the bench angle for ${name}, plant the feet and secure your upper back against the pad.`,`Lower the ${load} toward the mid-chest with wrists stacked above the elbows.`,'Press up and slightly back while keeping the shoulder blades supported and the feet firmly planted.'],cues:['Feet firm on the floor','Wrists over elbows','Control the touch or bottom position'],mistakes:['Bouncing the load off the chest','Letting shoulders roll forward','Using a load that changes the bar or handle path']};}
    return{instructions:[`Adjust the seat for ${name} so the handles line up around mid-chest and keep both feet planted.`,'Press the handles forward while the upper back stays supported against the pad.','Stop short of forcefully locking the elbows, then return until the chest is comfortably stretched.'],cues:['Keep wrists over elbows','Press both sides evenly','Control the return to the start'],mistakes:['Setting the seat too high or low','Letting the shoulders roll forward','Allowing the weight stack to crash']};
  }
  if(pattern==='Vertical push')return{instructions:[`Set up for ${name} with the ${equipment}, torso supported or braced and wrists over elbows.`,'Press overhead through a comfortable path while keeping the ribs from flaring.','Finish with the arms overhead, then lower until the elbows are just below shoulder level.'],cues:['Brace before pressing','Keep forearms vertical','Reach overhead without shrugging early'],mistakes:['Leaning back to turn it into an incline press','Dropping too deep for the shoulder','Crashing the weights together overhead']};
  if(pattern==='Shoulders'){
    if(lower.includes('rear')||lower.includes('reverse'))return{instructions:[`Set up for ${name} with the chest supported or torso hinged and spine long.`,'Lead the arms out and back while keeping a soft elbow bend.','Squeeze the rear shoulders briefly, then return without losing torso position.'],cues:['Lead with elbows','Keep shoulders away from ears','Use a small controlled arc'],mistakes:['Turning it into a shrug','Swinging the torso','Pulling far enough to roll the shoulder forward']};
    return{instructions:[`Stand or sit tall with the ${equipment} held by the sides for ${name}.`,'Raise the arms in the shoulder-blade plane with a slight elbow bend.','Stop near shoulder height and lower slowly without resting between repetitions.'],cues:['Lead with elbows','Keep neck relaxed','Use controlled light loads'],mistakes:['Swinging the body','Shrugging toward the ears','Lifting well above a comfortable shoulder range']};
  }
  if(pattern==='Horizontal pull'){
    if(lower.includes('bodyweight')||lower.includes('inverted'))return{instructions:[`Take a secure grip and set the body angle for ${name}.`,'Brace into a straight line, then pull the chest toward the support by driving the elbows back.','Pause with shoulder blades together and lower the body under control.'],cues:['Keep hips and ribs connected','Pull elbows toward back pockets','Own the full lowering phase'],mistakes:['Letting the hips sag','Shrugging to finish the pull','Using a support that is not firmly secured']};
    return{instructions:[`Set a stable torso and neutral spine for ${name} using the ${equipment}.`,'Initiate by drawing the shoulder blades back, then pull the elbows toward the hips.','Pause without leaning farther back, then return until the arms are long and controlled.'],cues:['Keep chest proud and ribs down','Drive elbows, not hands','Hold the torso still'],mistakes:['Jerking with the lower back','Shrugging the shoulders','Shortening the reach at the start']};
  }
  if(pattern==='Vertical pull')return{instructions:[`Take a comfortable overhand or neutral grip for ${name} and set the thighs or body securely.`,'Start by pulling the shoulder blades down, then drive the elbows toward the sides of the ribs.','Finish near the upper chest or with the chin clear of the bar, then return to a controlled full reach.'],cues:['Chest tall, ribs controlled','Pull elbows down','Keep the neck neutral'],mistakes:['Pulling behind the neck','Swinging or leaning far backward','Using only the arms without setting the shoulder blades']};
  if(pattern==='Squat'){
    if(lower.includes('leg press'))return{instructions:['Adjust the seat so the knees can bend deeply without the pelvis curling off the pad.','Place both feet evenly on the platform, release the safeties and lower the sled under control.','Drive through the whole foot to extend the knees and hips without locking them forcefully.'],cues:['Keep hips heavy on the pad','Track knees over toes','Use equal pressure through both feet'],mistakes:['Allowing the lower back to round off the pad','Letting knees collapse inward','Using the hands to push on the knees']};
    return{instructions:[`Set your stance and secure the ${equipment} for ${name}.`,'Brace, sit down between the hips and let the knees track in the direction of the toes.','Drive the floor away to stand while keeping the load balanced over the mid-foot.'],cues:['Brace before descending','Tripod foot: heel, big toe, little toe','Hips and chest rise together'],mistakes:['Knees collapsing inward','Losing balance onto toes or heels','Descending deeper than you can control']};
  }
  if(pattern==='Hinge'){
    if(lower.includes('bridge')||lower.includes('hip thrust'))return{instructions:[`Set the feet and upper-back support for ${name}; keep the chin gently tucked.`,'Brace the ribs down and drive through the heels to extend the hips.','Stop when the hips are fully extended by the glutes, then lower under control.'],cues:['Finish with glutes, not lower back','Keep shins near vertical at the top','Maintain even foot pressure'],mistakes:['Overarching at lockout','Pushing through the toes','Setting the feet too far from the hips']};
    return{instructions:[`Stand close to the ${equipment} and take a balanced grip for ${name}.`,'Brace the trunk, soften the knees and push the hips back while keeping the load close to the legs.','Drive through the floor and extend the hips to stand tall without leaning backward.'],cues:['Keep the load close','Push the hips back','Maintain a long neutral spine'],mistakes:['Rounding to reach the floor','Letting the load drift forward','Hyperextending the back at lockout']};
  }
  if(pattern==='Lunge')return{instructions:[`Set up for ${name} with enough stance length to keep both feet stable.`,'Lower the back knee toward the floor while the front knee tracks over the toes.','Push through the front foot to return, keeping the pelvis level.'],cues:['Use railway-track feet, not a tightrope','Keep the whole front foot down','Control the back knee toward the floor'],mistakes:['Front knee collapsing inward','Taking a stance too short to balance','Bouncing out of the bottom']};
  if(pattern==='Knee extension')return{instructions:['Align the machine pivot with the knee joint and place the pad just above the ankles.','Extend the knees until the quadriceps contract without lifting the hips from the seat.','Pause briefly, then lower the weight stack slowly.'],cues:['Keep hips against the pad','Move smoothly through the knee','Control the last third of the lowering'],mistakes:['Kicking the weight with momentum','Lifting the hips from the seat','Slamming the weight stack']};
  if(pattern==='Knee flexion')return{instructions:['Align the machine pivot with the knee and secure the thigh pad above the knees.','Curl the pad down and back by bending the knees without lifting the hips.','Squeeze the hamstrings, then return slowly to the start.'],cues:['Keep hips heavy in the seat','Pull heels under the seat','Control the return'],mistakes:['Arching to move the load','Using a partial range without reason','Letting the stack crash']};
  if(pattern==='Arms'){
    if(lower.includes('triceps')||lower.includes('pushdown')||lower.includes('dip'))return{instructions:[`Set the shoulders down and elbows in a stable position for ${name}.`,'Straighten the elbows against the resistance while keeping the upper arms controlled.','Squeeze the triceps, then return until the elbows are comfortably bent.'],cues:['Move at the elbow','Keep wrists neutral','Use a full controlled extension'],mistakes:['Swinging the upper arms','Shrugging the shoulders','Using body weight to force the repetition']};
    return{instructions:[`Stand or sit tall with the ${equipment} for ${name}, arms long and palms in the demonstrated grip.`,'Keep the upper arms quiet as you bend the elbows and bring the load toward the shoulders.','Squeeze without lifting the elbows, then lower to a controlled full arm position.'],cues:['Pin elbows near the sides','Keep wrists stacked','Own the lowering phase'],mistakes:['Swinging the torso','Driving elbows forward','Dropping the load from the top']};
  }
  if(pattern==='Core'){
    if(lower.includes('hanging'))return{instructions:[`Take a secure supported hang for ${name} with shoulders active.`,'Exhale and curl the pelvis up as the knees rise toward the chest.','Lower the legs slowly until the trunk is still before the next repetition.'],cues:['Move the pelvis, not only the thighs','Keep the swing quiet','Exhale on the lift'],mistakes:['Using momentum','Shrugging into a passive painful hang','Arching hard as the legs lower']};
    if(lower.includes('air bike'))return{instructions:['Lie on your back with hips and knees bent and hands lightly supporting the head.','Exhale as one shoulder rotates toward the opposite knee while the other leg extends.','Return through the centre and alternate without letting the lower back arch.'],cues:['Rotate through the ribs','Keep elbows wide','Move slowly enough to stay braced'],mistakes:['Pulling on the neck','Cycling the legs without trunk rotation','Rushing until the back lifts']};
    return{instructions:[`Set up on the floor or cable station for ${name} with the ribs stacked over the pelvis.`,'Exhale and shorten the distance between ribs and pelvis without pulling through the neck.','Return slowly while keeping abdominal tension and a controlled spine.'],cues:['Exhale through the effort','Move the ribs toward the pelvis','Keep the neck relaxed'],mistakes:['Yanking the head forward','Using hip momentum','Losing abdominal control at the end range']};
  }
  if(pattern==='Conditioning')return{instructions:[`Clear enough floor space and begin ${name} at a pace you can sustain with good mechanics.`,'Move rhythmically through each position while keeping hands, feet and joints aligned.','Slow down or stop when impact, breathing or technique is no longer controlled.'],cues:['Land softly','Keep breathing rhythmic','Choose quality before speed'],mistakes:['Starting at an unsustainable pace','Letting fatigue collapse the trunk','Continuing through joint pain']};
  if(pattern==='Calves')return{instructions:[`Stand tall for ${name} with the balls of the feet secure and light hand support if needed.`,'Rise as high as comfortable by pressing through the big-toe side of each foot.','Pause at the top and lower the heels slowly through the available range.'],cues:['Keep ankles tracking straight','Pause at the top','Control the stretch at the bottom'],mistakes:['Bouncing through repetitions','Rolling onto the outer feet','Bending the knees to create momentum']};
  return{instructions:[`Set up for ${name} using ${equipment} in a stable, pain-free position.`,'Follow the demonstrated path with a controlled tempo and steady breathing.','Stop the set when technique changes or the target effort is reached.'],cues:['Use the demonstrated joint path','Keep the working area controlled','Choose a pain-free range'],mistakes:['Rushing the movement','Using more resistance than you can control','Training through sharp pain']};
}

const make=(
  id:string,
  name:string,
  pattern:MovementPattern,
  primary:string[],
  requirements:Equipment[],
  difficulty:Experience,
  type:Exercise['type'],
  gifId:string,
  description:string,
  secondary:string[]=[],
  cues:string[]=[],
):Exercise=>{const coaching=coachingFor(id,name,pattern,requirements);return{
  id,name,pattern,primary,secondary,requirements,difficulty,type,gifId,description,
  instructions:coaching.instructions,cues:cues.length?cues:coaching.cues,mistakes:coaching.mistakes,
}};

export const exercises:Exercise[]=[
  make('shoulder-tap','Shoulder Tap','Mobility',['Shoulders','Core'],['Bodyweight'],'Beginner','Isolation','abs/shoulder-tap','A controlled shoulder-stability drill for pressing and core sessions.'),
  make('dynamic-chest-stretch','Dynamic Chest Stretch','Mobility',['Chest','Shoulders'],['Bodyweight'],'Beginner','Isolation','pectorals/dynamic-chest-stretch-male','Dynamic opening for a pressing session.'),
  make('kneeling-lat-stretch','Kneeling Lat Stretch','Mobility',['Lats','Thoracic spine'],['Bodyweight'],'Beginner','Isolation','lats/kneeling-lat-stretch','Gentle lat and upper-back preparation for pulling.'),
  make('all-fours-squat-stretch','All Fours Squat Stretch','Mobility',['Hips','Quads'],['Bodyweight'],'Beginner','Isolation','quads/all-fours-squad-stretch','A lower-body mobility drill before squats and lunges.'),
  make('glute-bridge-march','Glute Bridge March','Mobility',['Glutes','Core'],['Bodyweight'],'Beginner','Isolation','glutes/glute-bridge-march','Activates the hips and trunk before lower-body work.'),
  make('dead-bug','Dead Bug','Core',['Core'],['Bodyweight'],'Beginner','Isolation','abs/dead-bug','A controlled trunk-stability exercise.',['Hip flexors']),
  make('chest-shoulder-stretch','Chest And Front Of Shoulder Stretch','Cool-down',['Chest','Shoulders'],['Bodyweight'],'Beginner','Isolation','pectorals/chest-and-front-of-shoulder-stretch','A gentle post-session stretch for pressing muscles.'),
  make('upper-back-stretch','Upper Back Stretch','Cool-down',['Upper back'],['Bodyweight'],'Beginner','Isolation','upper-back/upper-back-stretch','A gentle post-session stretch for the upper back and shoulder blades.'),
  make('hip-flexor-quad-stretch','Intermediate Hip Flexor And Quad Stretch','Cool-down',['Hip flexors','Quads'],['Bodyweight'],'Beginner','Isolation','quads/intermediate-hip-flexor-and-quad-stretch','A gentle post-session lower-body stretch.'),
  make('hamstring-stretch','Hamstring Stretch','Cool-down',['Hamstrings'],['Bodyweight'],'Beginner','Isolation','hamstrings/hamstring-stretch','A gentle hamstring stretch after lower-body or pulling work.'),

  make('push-up','Push Up','Horizontal push',['Chest','Triceps'],['Bodyweight'],'Beginner','Compound','pectorals/push-up','A foundational bodyweight chest press.',['Shoulders','Core']),
  make('kneeling-push-up','Kneeling Push Up','Horizontal push',['Chest','Triceps'],['Bodyweight'],'Beginner','Compound','pectorals/kneeling-push-up-male','A reduced-load push-up regression for controlled chest volume.',['Shoulders','Core']),
  make('wide-hand-push-up','Wide Hand Push Up','Horizontal push',['Chest'],['Bodyweight'],'Beginner','Compound','pectorals/wide-hand-push-up','A wider-hand push-up variation emphasizing the chest.',['Triceps','Shoulders']),
  make('close-grip-knee-push-up','Close Grip Push Up On Knees','Horizontal push',['Triceps','Chest'],['Bodyweight'],'Beginner','Compound','triceps/close-grip-push-up-on-knees','A beginner-friendly close-grip press for the triceps.',['Shoulders']),
  make('kneeling-triceps-extension','Bodyweight Kneeling Triceps Extension','Arms',['Triceps'],['Bodyweight'],'Beginner','Isolation','triceps/bodyweight-kneeling-triceps-extension','A bodyweight triceps extension performed from the knees.'),
  make('diamond-push-up','Diamond Push Up','Horizontal push',['Triceps','Chest'],['Bodyweight'],'Intermediate','Compound','triceps/diamond-push-up','A close-hand push-up emphasizing the triceps.',['Shoulders']),
  make('pike-cobra-push-up','Pike To Cobra Push Up','Vertical push',['Shoulders','Chest'],['Bodyweight'],'Intermediate','Compound','glutes/pike-to-cobra-push-up','A bodyweight pressing variation with greater shoulder demand.',['Triceps','Core']),
  make('barbell-bench-press','Barbell Bench Press','Horizontal push',['Chest','Triceps'],['Barbell','Bench'],'Intermediate','Compound','pectorals/barbell-bench-press','The standard barbell chest press used in commercial gyms.',['Shoulders']),
  make('dumbbell-bench-press','Dumbbell Bench Press','Horizontal push',['Chest','Triceps'],['Dumbbells','Bench'],'Beginner','Compound','pectorals/dumbbell-bench-press','A chest press using independently moving dumbbells.',['Shoulders']),
  make('dumbbell-incline-bench-press','Dumbbell Incline Bench Press','Horizontal push',['Upper chest','Chest'],['Dumbbells','Bench'],'Beginner','Compound','pectorals/dumbbell-incline-bench-press','A common incline press that gives the upper chest a different angle from flat bench work.',['Triceps','Shoulders']),
  make('machine-chest-press','Machine Chest Press','Horizontal push',['Chest','Triceps'],['Standard commercial gym'],'Beginner','Compound','pectorals/lever-chest-press','A stable selectorized chest press found in most commercial gyms.',['Shoulders']),
  make('cable-middle-fly','Cable Chest Fly','Horizontal push',['Chest'],['Cable machine'],'Beginner','Isolation','pectorals/cable-middle-fly','A cable fly used after pressing for chest isolation through a controlled arc.',['Shoulders']),
  make('pec-deck-fly','Pec Deck Fly','Horizontal push',['Chest'],['Standard commercial gym'],'Beginner','Isolation','pectorals/lever-seated-fly','The seated pec-deck fly commonly used for chest isolation in Indian gyms.',['Shoulders']),
  make('dumbbell-shoulder-press','Dumbbell Seated Shoulder Press','Vertical push',['Shoulders','Triceps'],['Dumbbells','Bench'],'Beginner','Compound','delts/dumbbell-seated-shoulder-press','A stable overhead press commonly used in Indian gyms.'),
  make('barbell-overhead-press','Barbell Seated Overhead Press','Vertical push',['Shoulders','Triceps'],['Barbell','Bench'],'Advanced','Compound','delts/barbell-seated-overhead-press','A heavier overhead pressing option for experienced lifters.'),
  make('dumbbell-lateral-raise','Dumbbell Lateral Raise','Shoulders',['Side delts'],['Dumbbells'],'Beginner','Isolation','delts/dumbbell-lateral-raise','A common shoulder accessory for the side delts.'),
  make('cable-lateral-raise','Cable Lateral Raise','Shoulders',['Side delts'],['Cable machine'],'Beginner','Isolation','delts/cable-lateral-raise','A cable alternative that keeps tension on the side delts.'),
  make('dumbbell-rear-fly','Dumbbell Rear Fly','Shoulders',['Rear delts'],['Dumbbells'],'Beginner','Isolation','delts/dumbbell-rear-fly','A rear-delt isolation movement that balances pressing-heavy shoulder work.',['Upper back']),
  make('cable-high-reverse-fly','Cable High Reverse Fly','Shoulders',['Rear delts','Upper back'],['Cable machine'],'Beginner','Isolation','delts/cable-standing-cross-over-high-reverse-fly','A cable rear-delt movement used as a face-pull-style upper-back accessory.',['Shoulders']),
  make('cable-pushdown','Cable Pushdown','Arms',['Triceps'],['Cable machine'],'Beginner','Isolation','triceps/cable-pushdown','A cable triceps exercise commonly called rope or bar pushdown.'),
  make('cable-overhead-triceps-extension','Cable Overhead Triceps Extension','Arms',['Triceps'],['Cable machine'],'Beginner','Isolation','triceps/cable-overhead-triceps-extension-rope-attachment','An overhead rope extension that complements pushdowns by training the triceps in a lengthened position.'),

  make('bodyweight-row','Bodyweight Squatting Row','Horizontal pull',['Upper back','Lats'],['Bodyweight'],'Beginner','Compound','upper-back/bodyweight-squatting-row','A bodyweight row using a secure support; biceps work secondarily.',['Biceps']),
  make('bodyweight-standing-row','Bodyweight Standing Row','Horizontal pull',['Upper back','Lats'],['Bodyweight'],'Beginner','Compound','upper-back/bodyweight-standing-row','A second bodyweight rowing angle using a secure support.',['Biceps']),
  make('bodyweight-biceps-curl','Bodyweight Side Lying Biceps Curl','Arms',['Biceps'],['Bodyweight'],'Beginner','Isolation','biceps/bodyweight-side-lying-biceps-curl','A limited-equipment biceps movement using controlled body resistance.'),
  make('inverted-row','Inverted Row','Horizontal pull',['Upper back','Lats'],['Bodyweight','Pull-up bar'],'Intermediate','Compound','upper-back/inverted-row','A horizontal bodyweight pull under a secure bar.',['Biceps','Core']),
  make('pull-up','Pull Up','Vertical pull',['Lats','Upper back'],['Bodyweight','Pull-up bar'],'Advanced','Compound','lats/pull-up','A vertical bodyweight pull using a secure pull-up bar.',['Biceps','Core']),
  make('barbell-row','Barbell Bent Over Row','Horizontal pull',['Upper back','Lats'],['Barbell'],'Intermediate','Compound','upper-back/barbell-bent-over-row','A barbell row for the back and biceps.',['Biceps','Core']),
  make('cable-seated-row','Cable Seated Row','Horizontal pull',['Upper back','Lats'],['Cable machine'],'Beginner','Compound','upper-back/cable-seated-row','A stable cable row used in most commercial gyms.',['Biceps']),
  make('dumbbell-one-arm-row','One Arm Dumbbell Row','Horizontal pull',['Lats','Upper back'],['Dumbbells','Bench'],'Beginner','Compound','upper-back/dumbbell-one-arm-bent-over-row','A supported unilateral dumbbell row commonly used to train each side of the back independently.',['Biceps','Core']),
  make('lat-pulldown','Cable Lat Pulldown','Vertical pull',['Lats','Upper back'],['Cable machine'],'Beginner','Compound','lats/cable-lat-pulldown-full-range-of-motion','The common lat pulldown machine movement.',['Biceps']),
  make('dumbbell-curl','Dumbbell Biceps Curl','Arms',['Biceps'],['Dumbbells'],'Beginner','Isolation','biceps/dumbbell-biceps-curl','A standard dumbbell curl.'),
  make('barbell-preacher-curl','Barbell Preacher Curl','Arms',['Biceps'],['Barbell','Bench'],'Intermediate','Isolation','biceps/barbell-preacher-curl','A supported curl that reduces body swing and provides a second biceps angle.',['Forearms']),
  make('dumbbell-incline-curl','Dumbbell Incline Curl','Arms',['Biceps'],['Dumbbells','Bench'],'Intermediate','Isolation','biceps/dumbbell-incline-curl','A lengthened-position biceps curl performed against an incline bench.',['Forearms']),

  make('split-squat','Split Squats','Lunge',['Quads','Glutes'],['Bodyweight'],'Beginner','Compound','quads/split-squats','A stable unilateral bodyweight leg exercise.',['Hamstrings','Core']),
  make('walking-lunge','Walking Lunge','Lunge',['Glutes','Quads'],['Bodyweight'],'Intermediate','Compound','glutes/walking-lunge','A dynamic unilateral lower-body exercise.',['Hamstrings','Core']),
  make('forward-lunge','Forward Lunge','Lunge',['Glutes','Quads'],['Bodyweight'],'Beginner','Compound','glutes/forward-lunge-male','A straightforward unilateral leg exercise.',['Hamstrings','Core']),
  make('glute-bridge','Low Glute Bridge On Floor','Hinge',['Glutes'],['Bodyweight'],'Beginner','Compound','glutes/low-glute-bridge-on-floor','A floor-based hip-hinge pattern.',['Hamstrings','Core']),
  make('single-leg-bridge','Single Leg Bridge With Outstretched Leg','Hinge',['Glutes','Hamstrings'],['Bodyweight'],'Intermediate','Compound','glutes/single-leg-bridge-with-outstretched-leg','A unilateral bodyweight hip extension.'),
  make('bodyweight-calf-raise','Bodyweight Standing Calf Raise','Calves',['Calves'],['Bodyweight'],'Beginner','Isolation','calves/bodyweight-standing-calf-raise','A standing calf exercise requiring no external load.'),
  make('dumbbell-goblet-squat','Dumbbell Goblet Squat','Squat',['Quads','Glutes'],['Dumbbells'],'Beginner','Compound','quads/dumbbell-goblet-squat','A front-loaded squat that is easy to learn.',['Core']),
  make('barbell-high-bar-squat','Barbell High Bar Squat','Squat',['Quads','Glutes'],['Barbell'],'Intermediate','Compound','glutes/barbell-high-bar-squat','A common barbell squat used for strength and muscle.',['Hamstrings','Core']),
  make('barbell-deadlift','Barbell Deadlift','Hinge',['Glutes','Hamstrings'],['Barbell'],'Advanced','Compound','glutes/barbell-deadlift','A high-skill barbell hinge from the floor.',['Back','Core']),
  make('barbell-rdl','Barbell Romanian Deadlift','Hinge',['Hamstrings','Glutes'],['Barbell'],'Intermediate','Compound','glutes/barbell-romanian-deadlift','A Romanian deadlift emphasizing the posterior chain.',['Back','Core']),
  make('dumbbell-split-squat','Dumbbell Single Leg Split Squat','Lunge',['Quads','Glutes'],['Dumbbells'],'Intermediate','Compound','quads/dumbbell-single-leg-split-squat','A loaded unilateral leg movement.'),
  make('leg-press','Sled 45 Leg Press','Squat',['Quads','Glutes'],['Leg machines'],'Beginner','Compound','glutes/sled-45-leg-press','The standard 45-degree leg press found in commercial gyms.'),
  make('leg-extension','Lever Leg Extension','Knee extension',['Quads'],['Leg machines'],'Beginner','Isolation','quads/lever-leg-extension','A machine-based quadriceps isolation exercise.'),
  make('seated-leg-curl','Lever Seated Leg Curl','Knee flexion',['Hamstrings'],['Leg machines'],'Beginner','Isolation','hamstrings/lever-seated-leg-curl','A seated hamstring curl machine exercise.'),

  make('reverse-crunch','Reverse Crunch','Core',['Core'],['Bodyweight'],'Beginner','Isolation','abs/reverse-crunch','A floor-based trunk exercise emphasizing controlled pelvic movement.'),
  make('air-bike','Air Bike (Bicycle Crunch)','Core',['Core'],['Bodyweight'],'Intermediate','Isolation','abs/air-bike','A rotating bodyweight core exercise commonly called bicycle crunches.'),
  make('hanging-knee-raise','Assisted Hanging Knee Raise','Core',['Core'],['Bodyweight','Pull-up bar'],'Intermediate','Isolation','abs/assisted-hanging-knee-raise','A hanging core exercise using a secure pull-up station.',['Hip flexors']),
  make('mountain-climber','Mountain Climber','Conditioning',['Core'],['Bodyweight'],'Beginner','Compound','cardio/mountain-climber','A low-equipment conditioning drill that also challenges trunk control.',['Shoulders','Hip flexors']),
  make('burpee','Burpee','Conditioning',['Full body'],['Bodyweight'],'Intermediate','Compound','cardio/burpee','A higher-impact full-body conditioning drill reserved for experienced, pain-free trainees.',['Chest','Quads','Shoulders']),

  // These records fill equipment gaps common in Indian commercial gyms. Each GIF ID below
  // was matched to the pinned catalog record; no movement uses an approximate fallback image.
  make('barbell-curl','Barbell Curl','Arms',['Biceps'],['Barbell'],'Beginner','Isolation','biceps/barbell-curl','A standard barbell biceps curl; the most common barbell-only arm accessory.',['Forearms']),
  make('alternate-hammer-curl','Dumbbell Hammer Curl','Arms',['Biceps'],['Dumbbells'],'Beginner','Isolation','biceps/dumbbell-hammer-curl','A neutral-grip dumbbell curl used as an alternative to a supinated curl.',['Forearms']),
  make('arnold-dumbbell-press','Dumbbell Arnold Press','Vertical push',['Shoulders'],['Dumbbells','Bench'],'Intermediate','Compound','delts/dumbbell-arnold-press','A rotating dumbbell press with greater shoulder demand than a standard press.',['Triceps']),
  make('bench-dips','Bench Dip (Knees Bent)','Arms',['Triceps'],['Bodyweight','Bench'],'Beginner','Compound','triceps/bench-dip-knees-bent','A bodyweight triceps exercise using a bench for support; useful with minimal equipment.',['Shoulders','Chest']),
  make('barbell-rear-delt-row','Barbell Rear Delt Row','Shoulders',['Side delts'],['Barbell'],'Beginner','Compound','delts/barbell-rear-delt-row','A wide-grip bent-over row emphasizing the rear delts over the lats.',['Upper back','Biceps']),
  make('barbell-hack-squat','Barbell Hack Squat','Squat',['Quads'],['Barbell'],'Intermediate','Compound','glutes/barbell-hack-squat','A barbell squat variation with the bar held behind the body, biasing the quads.',['Hamstrings','Calves']),
  make('barbell-hip-thrust','Barbell Hip Thrust','Hinge',['Glutes'],['Barbell','Bench'],'Intermediate','Compound','glutes/barbell-lying-lifting-on-hip','A barbell hip extension performed with the shoulders supported on a bench.',['Hamstrings']),
  make('barbell-walking-lunge','Barbell Lunge','Lunge',['Quads','Glutes'],['Barbell'],'Intermediate','Compound','glutes/barbell-lunge','A loaded lunge for gyms where a squat rack is available but a leg press is not.',['Hamstrings','Calves']),
  make('ab-crunch-machine','Cable Seated Crunch','Core',['Core'],['Cable machine'],'Intermediate','Isolation','abs/cable-seated-crunch','A seated cable crunch commonly available in Indian commercial gyms.'),
];

export const exerciseById=(id:string)=>exercises.find(exercise=>exercise.id===id);

/** ExerciseGymGifsDB is treated as prototype-only pending a rights review (see README).
 * The release is pinned and every local exercise resolves to its exact catalog GIF ID. */
export const mediaUrl=(exercise:Exercise)=>`https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0/${exercise.gifId}.gif`;
/** @deprecated use {@link mediaUrl}; kept only so any external references do not silently break. */
export const gifUrl=mediaUrl;
export const difficultyRank:Record<Experience,number>={Beginner:0,Intermediate:1,Advanced:2};

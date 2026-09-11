import {useEffect,useMemo,useState} from 'react';
import {exerciseById,exercises,mediaUrl} from '../data/exercises';
import {AppData} from '../lib/storage';
import {exerciseConstraintIssues,ExerciseSection,Profile} from '../lib/fitness';
import {addDayEssentials,applyCustomTemplate,createCustomExercise,createCustomPlanDraft,CustomExerciseDraft,customDraftFromProgram,customPlanText,customPlanToProgram,customProgramTypes,customSectionOptions,resizeCustomPlan,sortCustomExercises,suggestedSection,validateCustomPlan} from '../lib/customPlan';
import ExerciseMedia from './ExerciseMedia';

type Props={data:AppData;update:(next:AppData)=>void;go:(path:string)=>void;initialExerciseId?:string};
const phaseLabel:Record<ExerciseSection,string>={'general-warm-up':'Warm-up',mobility:'Mobility / activation',main:'Main lift',accessory:'Accessory',finisher:'Finisher','cool-down':'Cooldown'};

export default function CustomPlanPage({data,update,go,initialExerciseId}:Props){
  const fallback=useMemo(()=>createCustomPlanDraft(data.profile),[data.profile]);
  const draft=data.customDraft??fallback;
  const [selectedDayId,setSelectedDayId]=useState(draft.days[0]?.id??'');
  const initialExercise=initialExerciseId?exerciseById(initialExerciseId):undefined;
  const [query,setQuery]=useState(initialExercise?.name??'');
  const [addSection,setAddSection]=useState<ExerciseSection>('main');
  const [compatibleOnly,setCompatibleOnly]=useState(true);
  const [copyState,setCopyState]=useState('');
  const profile=data.profile;
  const selectedDay=draft.days.find(day=>day.id===selectedDayId)??draft.days[0];

  useEffect(()=>{if(selectedDay&&!draft.days.some(day=>day.id===selectedDayId))setSelectedDayId(selectedDay.id)},[draft.days,selectedDay,selectedDayId]);
  useEffect(()=>{if(profile&&!data.customDraft)update({...data,customDraft:fallback})},[data,profile,fallback,update]);
  useEffect(()=>{if(!initialExercise)return;setQuery(initialExercise.name);window.requestAnimationFrame(()=>document.querySelector<HTMLElement>('.exercise-picker')?.scrollIntoView?.({block:'start',behavior:'smooth'}))},[initialExerciseId]);

  if(!profile)return <div className="page"><div className="empty"><span>◇</span><h2>Create your training profile first</h2><p>Your equipment, experience, session time and limitations are used to validate every exercise you add.</p><button className="primary" onClick={()=>go('/profile')}>Create profile →</button></div></div>;

  const validation=validateCustomPlan(draft,profile);
  const incompleteDays=draft.days.filter(day=>(validation.byDay[day.id]?.errors.length??0)>0);
  const completeDays=draft.days.length-incompleteDays.length;
  const selectedValidation=validation.byDay[selectedDay.id]??{errors:[],warnings:[]};
  const readinessPercent=Math.round((completeDays/Math.max(1,draft.days.length))*100);
  const reviewFirstIncomplete=()=>{const first=incompleteDays[0];if(!first)return;setSelectedDayId(first.id);window.requestAnimationFrame(()=>document.querySelector<HTMLElement>('.day-builder')?.scrollIntoView({block:'start',behavior:'smooth'}))};
  const commit=(next:typeof draft)=>update({...data,customDraft:{...next,updatedAt:new Date().toISOString()}});
  const updatePlan=<K extends keyof typeof draft>(key:K,value:typeof draft[K])=>commit({...draft,[key]:value});
  const updateDay=(next:typeof selectedDay)=>commit({...draft,days:draft.days.map(day=>day.id===next.id?next:day)});
  const changeDayCount=(count:number)=>{if(count<draft.days.length&&draft.days.slice(count).some(day=>day.exercises.length)&&!window.confirm('Removing days will also remove their exercises from this draft. Continue?'))return;const next=resizeCustomPlan(draft,count);commit(next);setSelectedDayId(next.days[Math.min(count-1,draft.days.findIndex(day=>day.id===selectedDay.id))]?.id??next.days[0].id)};
  const loadCurrent=()=>{if(!data.program)return;if(draft.days.some(day=>day.exercises.length)&&!window.confirm('Replace this draft with the exercises from your current program?'))return;const next=customDraftFromProgram(data.program);commit(next);setSelectedDayId(next.days[0].id)};
  const newBlank=()=>{if(draft.days.some(day=>day.exercises.length)&&!window.confirm('Clear this custom-plan draft and start again?'))return;const next=createCustomPlanDraft(profile,'custom',profile.days);commit(next);setSelectedDayId(next.days[0].id)};
  const addExercise=(exerciseId:string)=>{if(!selectedDay||selectedDay.exercises.some(item=>item.exerciseId===exerciseId))return;const exercise=exerciseById(exerciseId);if(!exercise||exerciseConstraintIssues(exercise,profile).length)return;const item=createCustomExercise(exerciseId,profile,addSection);updateDay({...selectedDay,exercises:sortCustomExercises([...selectedDay.exercises,item])})};
  const patchExercise=(key:string,patch:Partial<CustomExerciseDraft>)=>updateDay({...selectedDay,exercises:sortCustomExercises(selectedDay.exercises.map(item=>item.key===key?{...item,...patch}:item))});
  const removeExercise=(key:string)=>updateDay({...selectedDay,exercises:selectedDay.exercises.filter(item=>item.key!==key)});
  const moveExercise=(key:string,direction:-1|1)=>{const items=[...selectedDay.exercises];const index=items.findIndex(item=>item.key===key);const destination=index+direction;if(index<0||destination<0||destination>=items.length)return;[items[index],items[destination]]=[items[destination],items[index]];updateDay({...selectedDay,exercises:items})};
  const saveProgram=()=>{if(validation.errors.length)return;const syncedProfile:Profile={...profile,days:draft.days.length};const program=customPlanToProgram(draft,syncedProfile);update({...data,profile:syncedProfile,program,customDraft:draft,notice:undefined});go('/program')};
  const copyForTrainer=async()=>{try{await navigator.clipboard.writeText(customPlanText(draft));setCopyState('Copied trainer summary')}catch{setCopyState('Copy unavailable — use the saved draft on this device')}};

  const normalizedQuery=query.trim().toLowerCase();
  const terms=normalizedQuery.split(/\s+/).filter(Boolean);
  const matches=exercises.filter(exercise=>{const haystack=[exercise.name,exercise.pattern,...exercise.primary,...exercise.secondary,...exercise.requirements].join(' ').toLowerCase();return terms.every(term=>haystack.includes(term))}).filter(exercise=>normalizedQuery||suggestedSection(exercise)===addSection).filter(exercise=>!compatibleOnly||exerciseConstraintIssues(exercise,profile).length===0).sort((a,b)=>{const aName=a.name.toLowerCase(),bName=b.name.toLowerCase();const aRank=!normalizedQuery?0:aName===normalizedQuery?0:aName.includes(normalizedQuery)?1:2;const bRank=!normalizedQuery?0:bName===normalizedQuery?0:bName.includes(normalizedQuery)?1:2;return aRank-bRank||Number(exerciseConstraintIssues(a,profile).length>0)-Number(exerciseConstraintIssues(b,profile).length>0)||a.name.localeCompare(b.name)}).slice(0,16);

  return <div className="page custom-plan-page">
    <div className="page-title custom-title"><div><p className="eyebrow">BUILD WITH YOUR TRAINER</p><h1>Create your own<br/><em>training plan.</em></h1><p className="lede">Choose your weekly structure, add exercises in workout order, and enter your trainer's sets, reps and rest times. Every exercise keeps its matching GIF in Train.</p></div><div className="custom-title-actions">{data.program&&<button className="secondary" onClick={loadCurrent}>Use current program</button>}<button className="secondary" onClick={newBlank}>New blank plan</button></div></div>

    <section className="custom-setup">
      <div className="custom-fields"><label>Program name<input value={draft.title} onChange={event=>updatePlan('title',event.target.value)} placeholder="Example: Rahul's 6-day hypertrophy plan"/></label><label>Trainer name <small>optional</small><input value={draft.trainerName} onChange={event=>updatePlan('trainerName',event.target.value)} placeholder="Coach or gym trainer"/></label></div>
      <div className="custom-field-group"><span>Program structure</span><div className="custom-type-grid">{customProgramTypes.map(type=><button key={type.value} aria-pressed={draft.programType===type.value} className={draft.programType===type.value?'chosen':''} onClick={()=>commit(applyCustomTemplate(draft,type.value))}><strong>{type.label}</strong><small>{type.detail}</small></button>)}</div></div>
      <div className="custom-field-group"><span>Training days per week</span><div className="segmented wrap">{[3,4,5,6].map(count=><button key={count} aria-pressed={draft.days.length===count} className={draft.days.length===count?'chosen':''} onClick={()=>changeDayCount(count)}>{count} days</button>)}</div></div>
      <label>Trainer instructions or plan notes<textarea value={draft.notes} onChange={event=>updatePlan('notes',event.target.value)} placeholder="Tempo, weak points, progression instructions, exercises to alternate, or advice from your trainer…"/></label>
    </section>

    <section className={`plan-readiness ${validation.errors.length?'needs-work':'ready'}`} role="status" aria-live="polite"><span className="readiness-mark" aria-hidden="true">{validation.errors.length?'!':'✓'}</span><div className="readiness-copy"><span className="eyebrow">{validation.errors.length?'PLAN INCOMPLETE':'PLAN READY'}</span><strong>{validation.errors.length?`${incompleteDays.length} of ${draft.days.length} training days need attention`:'Every training day meets the plan requirements'}</strong><p>{validation.errors.length?'Choose a highlighted day below to see exactly what is missing. Your draft remains saved while you complete it.':'You can now save this custom plan and start it from the Program page.'}</p><div className="readiness-progress" role="progressbar" aria-label="Training days ready" aria-valuemin={0} aria-valuemax={draft.days.length} aria-valuenow={completeDays}><span style={{width:`${readinessPercent}%`}}/></div><small>{completeDays} of {draft.days.length} days ready · {draft.days.reduce((sum,day)=>sum+day.exercises.length,0)} total exercises</small></div>{validation.errors.length>0&&<button className="secondary compact" onClick={reviewFirstIncomplete}>Review first incomplete day</button>}</section>
    {(validation.errors.length>0||validation.warnings.length>0)&&<details className="custom-validation"><summary>View all plan requirements ({validation.errors.length+validation.warnings.length})</summary><div>{validation.errors.map(error=><p className="validation-error" key={error}>● {error}</p>)}{validation.warnings.map(warning=><p className="validation-warning" key={warning}>△ {warning}</p>)}</div></details>}

    <div className="day-tabs" role="tablist" aria-label="Custom training days">{draft.days.map((day,index)=>{const issues=validation.byDay[day.id]?.errors.length??0;return <button role="tab" aria-selected={day.id===selectedDay.id} aria-label={`${day.name}, ${issues?`${issues} requirement${issues===1?'':'s'} remaining`:'ready'}, ${day.exercises.length} exercises`} className={`${day.id===selectedDay.id?'active ':''}${issues?'has-issues':'is-ready'}`} key={day.id} onClick={()=>setSelectedDayId(day.id)}><span>{String(index+1).padStart(2,'0')}</span><strong>{day.name}</strong><small>{issues?`${issues} to fix`:'✓ Ready'} · {day.exercises.length} moves</small></button>})}</div>

    <div className="custom-builder-grid">
      <section className="day-builder" role="tabpanel" aria-label={`${selectedDay.name} exercises`}>
        <div className="day-builder-head"><div><p className="eyebrow">SELECTED DAY</p><h2>{selectedDay.name}</h2></div><div><button className="secondary compact" onClick={()=>commit(addDayEssentials(draft,selectedDay.id,profile))}>+ Warm-up & cooldown</button><button className="secondary compact" onClick={()=>updateDay({...selectedDay,exercises:sortCustomExercises(selectedDay.exercises)})}>Auto arrange</button></div></div>
        {selectedValidation.errors.length>0&&<div className="day-requirements" role="alert"><div><span>COMPLETE THIS DAY</span><strong>{selectedValidation.errors.length} requirement{selectedValidation.errors.length===1?'':'s'} remaining</strong></div><ul>{selectedValidation.errors.map(error=><li key={error}>{error}</li>)}</ul></div>}
        {selectedValidation.errors.length===0&&<div className="day-requirements complete" role="status"><span aria-hidden="true">✓</span><strong>This day is ready</strong></div>}
        <div className="custom-fields"><label>Day name<input value={selectedDay.name} onChange={event=>updateDay({...selectedDay,name:event.target.value})}/></label><label>Muscles / focus<input value={selectedDay.focus} onChange={event=>updateDay({...selectedDay,focus:event.target.value})} placeholder="Example: Chest + Triceps"/></label></div>
        {!selectedDay.exercises.length?<div className="custom-empty"><strong>No exercises yet</strong><p>Search the verified library and add the main lifts your trainer recommends. Then add the session-specific warm-up and cooldown.</p></div>:<div className="planned-exercises">{selectedDay.exercises.map((item,index)=>{const exercise=exerciseById(item.exerciseId);if(!exercise)return null;return <article className="planned-exercise" key={item.key}>
          <div className="planned-media"><ExerciseMedia src={mediaUrl(exercise)} alt={`${exercise.name} demonstration`} instructions={exercise.instructions} loading="lazy"/></div>
          <div className="planned-content"><div className="planned-heading"><div><span className={`phase-badge ${item.section}`}>{phaseLabel[item.section]}</span><h3>{exercise.name}</h3><p>{exercise.pattern} · {exercise.primary.join(', ')} · {exercise.requirements.join(' + ')}</p></div><div className="order-actions"><button aria-label={`Move ${exercise.name} up`} disabled={index===0} onClick={()=>moveExercise(item.key,-1)}>↑</button><button aria-label={`Move ${exercise.name} down`} disabled={index===selectedDay.exercises.length-1} onClick={()=>moveExercise(item.key,1)}>↓</button><button className="remove" aria-label={`Remove ${exercise.name}`} onClick={()=>removeExercise(item.key)}>×</button></div></div>
            <div className="prescription-grid"><label>Phase<select value={item.section} onChange={event=>patchExercise(item.key,{section:event.target.value as ExerciseSection})}>{customSectionOptions.map(option=><option value={option.value} key={option.value}>{option.label}</option>)}</select></label><label>Sets<input type="number" min="1" max="10" value={item.sets} onChange={event=>patchExercise(item.key,{sets:Number(event.target.value)})}/></label><label>Unit<select value={item.workType} onChange={event=>patchExercise(item.key,{workType:event.target.value as 'reps'|'seconds'})}><option value="reps">Reps</option><option value="seconds">Seconds</option></select></label><label>Minimum<input type="number" min="1" value={item.repMin} onChange={event=>patchExercise(item.key,{repMin:Number(event.target.value)})}/></label><label>Maximum<input type="number" min="1" value={item.repMax} onChange={event=>patchExercise(item.key,{repMax:Number(event.target.value)})}/></label><label>Rest (sec)<input type="number" min="0" step="15" value={item.restSeconds} onChange={event=>patchExercise(item.key,{restSeconds:Number(event.target.value)})}/></label><label>Target RIR<input type="number" min="0" max="5" value={item.rir} onChange={event=>patchExercise(item.key,{rir:Number(event.target.value)})}/></label></div>
          </div></article>})}</div>}
      </section>

      <section className="exercise-picker">
        <div><p className="eyebrow">EXERCISE LIBRARY</p><h2>Add an exercise</h2><p className="muted">Search by the name used in your gym. Every exercise shown here includes its own GIF.</p></div>
        {initialExercise&&<div className="picker-prefill" role="status"><strong>{initialExercise.name} is ready to review</strong><span>Choose the day and phase, then use the Add button below.</span></div>}
        <input aria-label="Search exercises" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Bench press, lat pulldown, leg press…"/>
        <div className="picker-controls"><label>Place in phase<select value={addSection} onChange={event=>setAddSection(event.target.value as ExerciseSection)}>{customSectionOptions.map(option=><option value={option.value} key={option.value}>{option.label}</option>)}</select></label><label className="check"><input type="checkbox" checked={compatibleOnly} onChange={event=>setCompatibleOnly(event.target.checked)}/> Compatible with my profile only</label></div>
        <div className="picker-results">{matches.map(exercise=>{const issues=exerciseConstraintIssues(exercise,profile);const added=selectedDay.exercises.some(item=>item.exerciseId===exercise.id);return <article key={exercise.id} className="picker-card"><div className="picker-gif"><ExerciseMedia src={mediaUrl(exercise)} alt={`${exercise.name} demonstration`} instructions={exercise.instructions} loading="lazy"/></div><div><h3>{exercise.name}</h3><p>{exercise.primary.join(', ')} · {exercise.requirements.join(' + ')}</p>{issues.length>0&&<small className="picker-issue">{issues.join(' · ')}</small>}<button className="secondary compact" aria-label={added?`${exercise.name} already added to ${selectedDay.name}`:`Add ${exercise.name} to ${selectedDay.name}`} disabled={added||issues.length>0} onClick={()=>addExercise(exercise.id)}>{added?'✓ Added':`+ Add to ${selectedDay.name}`}</button></div></article>})}</div>
      </section>
    </div>

    <div className="custom-savebar"><div><strong>{validation.errors.length?'Your draft is saved locally':'Your custom plan is ready'}</strong><p>{validation.errors.length?'Fix the highlighted requirements before replacing the current Program.':'Saving replaces the future Program but never deletes completed workout History.'}</p></div><div><button className="secondary" onClick={copyForTrainer}>Copy trainer summary</button><button className="primary" disabled={validation.errors.length>0} onClick={saveProgram}>Use this program →</button>{copyState&&<small>{copyState}</small>}</div></div>
  </div>;
}

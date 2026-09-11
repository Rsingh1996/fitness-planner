import {Exercise,exercises,mediaUrl} from '../data/exercises';

export type CatalogExercise={
  id:string;
  name:string;
  muscle:string;
  bodyPart:string;
  equipment:string;
  category:string;
  instructions:string[];
  gifUrl:string;
};

export const EXERCISE_CATALOG_API='https://cdn.jsdelivr.net/gh/JahelCuadrado/ExerciseGymGifsDB@v1.1.0';

const text=(value:unknown):value is string=>typeof value==='string'&&value.trim().length>0;

function catalogExercise(value:unknown):CatalogExercise|undefined{
  if(!value||typeof value!=='object')return;
  const item=value as Record<string,unknown>;
  if(!text(item.id)||!text(item.name)||!text(item.muscle)||!text(item.bodyPart)||!text(item.equipment)||!text(item.category)||!text(item.gifUrl))return;
  const instructions=Array.isArray(item.instructions)?item.instructions.filter(text):[];
  return{id:item.id,name:item.name,muscle:item.muscle,bodyPart:item.bodyPart,equipment:item.equipment,category:item.category,instructions,gifUrl:item.gifUrl};
}

export async function loadExerciseCatalog(signal?:AbortSignal):Promise<CatalogExercise[]>{
  const response=await fetch(`${EXERCISE_CATALOG_API}/api/en/exercises.json`,{signal,cache:'force-cache'});
  if(!response.ok)throw new Error(`Catalog request failed (${response.status})`);
  const result=await response.json() as {exercises?:unknown};
  const items=Array.isArray(result.exercises)?result.exercises.map(catalogExercise).filter((item):item is CatalogExercise=>Boolean(item)):[];
  if(!items.length)throw new Error('The exercise catalog returned no valid records.');
  return items;
}

/** Exact identity only: provider ID or the full pinned media URL must agree. */
export function canonicalExerciseForCatalog(item:CatalogExercise):Exercise|undefined{
  return exercises.find(exercise=>exercise.gifId===item.id||mediaUrl(exercise)===item.gifUrl);
}

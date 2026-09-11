import {describe,expect,it} from 'vitest';
import {exerciseById,mediaUrl} from '../data/exercises';
import {canonicalExerciseForCatalog,CatalogExercise} from './exerciseCatalog';

const catalogRecord=(patch:Partial<CatalogExercise>={}):CatalogExercise=>({
  id:'provider/exercise',name:'Provider exercise',muscle:'chest',bodyPart:'upper body',equipment:'barbell',category:'strength',instructions:['Move with control.'],gifUrl:'https://example.test/provider.gif',...patch,
});

describe('exercise catalog identity',()=>{
  it('maps a catalog item only through its exact provider identity',()=>{
    const exercise=exerciseById('barbell-bench-press')!;
    const exact=catalogRecord({id:exercise.gifId,name:exercise.name,gifUrl:mediaUrl(exercise)});
    expect(canonicalExerciseForCatalog(exact)?.id).toBe(exercise.id);
  });

  it('does not map a matching display name when provider identity differs',()=>{
    const exercise=exerciseById('barbell-bench-press')!;
    const approximate=catalogRecord({id:'different/provider-id',name:exercise.name,gifUrl:'https://example.test/different.gif'});
    expect(canonicalExerciseForCatalog(approximate)).toBeUndefined();
  });
});

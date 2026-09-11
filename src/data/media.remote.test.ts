import {describe,expect,it} from 'vitest';
import {exercises,mediaUrl} from './exercises';

const liveIt=import.meta.env.VITE_CHECK_MEDIA==='1'?it:it.skip;

describe('live exercise media audit',()=>{
  liveIt('serves every canonical demonstration as a real GIF',async()=>{
    const failures:string[]=[];
    const queue=[...exercises];
    const workers=Array.from({length:6},async()=>{
      while(queue.length){
        const exercise=queue.shift();
        if(!exercise)break;
        const url=mediaUrl(exercise);
        try{
          const response=await fetch(url,{headers:{Range:'bytes=0-31'}});
          if(!response.ok)throw new Error(`HTTP ${response.status}`);
          const reader=response.body?.getReader();
          const first=await reader?.read();
          await reader?.cancel();
          const signature=new TextDecoder().decode(first?.value?.slice(0,6));
          if(!signature.startsWith('GIF8'))throw new Error(`unexpected signature ${JSON.stringify(signature)}`);
        }catch(error){
          failures.push(`${exercise.id}: ${error instanceof Error?error.message:String(error)}`);
        }
      }
    });
    await Promise.all(workers);
    expect(failures).toEqual([]);
  },120_000);
});

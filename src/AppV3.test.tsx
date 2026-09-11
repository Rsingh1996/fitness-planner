import {act} from 'react';
import {createRoot,Root} from 'react-dom/client';
import {HashRouter} from 'react-router-dom';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import AppV3 from './AppV3';
import {exerciseById,mediaUrl} from './data/exercises';
import {emptyData,saveData} from './lib/storage';
import {Profile} from './lib/fitness';

describe('mobile navigation',()=>{
  let container:HTMLDivElement;
  let root:Root;

  beforeEach(()=>{
    localStorage.clear();
    window.location.hash='#/home';
    container=document.createElement('div');
    document.body.appendChild(container);
    root=createRoot(container);
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT',true);
    vi.stubGlobal('scrollTo',vi.fn());
    vi.stubGlobal('matchMedia',vi.fn().mockReturnValue({matches:false,addEventListener:vi.fn(),removeEventListener:vi.fn()}));
  });

  afterEach(()=>{
    act(()=>root.unmount());
    container.remove();
    vi.unstubAllGlobals();
  });

  it('makes every secondary desktop page reachable from the More sheet',()=>{
    act(()=>root.render(<HashRouter><AppV3/></HashRouter>));
    const more=container.querySelector<HTMLButtonElement>('.bottom-nav button')!;

    act(()=>more.click());

    const dialog=container.querySelector<HTMLElement>('[role="dialog"]');
    expect(dialog).not.toBeNull();
    const labels=[...dialog!.querySelectorAll('nav a strong')].map(item=>item.textContent);
    expect(labels).toEqual(['Profile','Library','History','Progress','Settings']);
    expect(more.getAttribute('aria-expanded')).toBe('true');

    const settings=[...dialog!.querySelectorAll<HTMLAnchorElement>('nav a')].find(link=>link.textContent?.includes('Settings'))!;
    act(()=>settings.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true})));

    expect(window.location.hash).toBe('#/settings');
    expect(container.querySelector('[role="dialog"]')).toBeNull();
  });

  it('opens an exact Library exercise guide and hands it to the custom-plan picker',async()=>{
    const profile:Profile={goal:'muscle',age:28,height:175,weight:70,units:'metric',experience:'Intermediate',experienceYears:2,days:5,minutes:60,equipment:['Bodyweight','Standard commercial gym'],restrictedAreas:[],limitations:'',avoid:'',preferred:'',ready:true,splitStyle:'body-part'};
    saveData({...emptyData(),profile});
    const canonical=exerciseById('shoulder-tap')!;
    vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:true,json:async()=>({exercises:[{id:canonical.gifId,name:'shoulder tap',muscle:'shoulders',bodyPart:'upper body',equipment:'bodyweight',category:'mobility',instructions:['Provider instruction.'],gifUrl:mediaUrl(canonical)}]})}));
    window.location.hash='#/library?q=shoulder';

    act(()=>root.render(<HashRouter><AppV3/></HashRouter>));
    await act(async()=>{await new Promise(resolve=>setTimeout(resolve,0))});
    const guideLink=container.querySelector<HTMLAnchorElement>('.exercise-card')!;
    expect(guideLink.getAttribute('aria-label')).toBe('View form guide for shoulder tap');

    act(()=>guideLink.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true})));

    expect(container.querySelector('.exercise-detail-title h1')?.textContent).toBe('Shoulder Tap');
    expect(container.querySelector<HTMLImageElement>('.exercise-detail-media img')?.src).toBe(mediaUrl(canonical));
    expect(container.textContent).toContain(canonical.instructions[0]);
    const add=[...container.querySelectorAll<HTMLButtonElement>('button')].find(button=>button.textContent?.includes('Add to custom plan'))!;

    act(()=>add.click());
    await act(async()=>{await new Promise(resolve=>setTimeout(resolve,0))});

    expect(window.location.hash).toBe('#/custom?exercise=shoulder-tap');
    expect(container.textContent).toContain('Shoulder Tap is ready to review');
  });
});

import {act} from 'react';
import {createRoot} from 'react-dom/client';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import ExerciseMedia from './ExerciseMedia';

describe('ExerciseMedia',()=>{
  let container:HTMLDivElement;

  beforeEach(()=>{
    container=document.createElement('div');
    document.body.appendChild(container);
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT',true);
    vi.stubGlobal('matchMedia',vi.fn().mockReturnValue({matches:false,addEventListener:vi.fn(),removeEventListener:vi.fn()}));
  });

  afterEach(()=>{
    container.remove();
    vi.unstubAllGlobals();
  });

  it('keeps a loading image renderable so eager and lazy requests can complete',()=>{
    const root=createRoot(container);
    act(()=>root.render(<ExerciseMedia src="https://example.test/exercise.gif" alt="Exercise demonstration"/>));
    const frame=container.querySelector<HTMLElement>('[data-media-status]')!;
    const image=container.querySelector<HTMLImageElement>('img')!;
    expect(frame.dataset.mediaStatus).toBe('loading');
    expect(image.getAttribute('loading')).toBe('eager');
    expect(image.style.display).not.toBe('none');
    act(()=>image.dispatchEvent(new Event('load')));
    expect(frame.dataset.mediaStatus).toBe('loaded');
    expect(image.className).toBe('is-loaded');
    act(()=>root.unmount());
  });

  it('shows an explicit unavailable state instead of another image',()=>{
    const root=createRoot(container);
    act(()=>root.render(<ExerciseMedia src="https://example.test/missing.gif" alt="Missing exercise" instructions={['Use a controlled range.']}/>));
    act(()=>container.querySelector('img')!.dispatchEvent(new Event('error')));
    expect(container.textContent).toContain('Demonstration unavailable');
    expect(container.textContent).toContain('Use a controlled range.');
    expect(container.querySelector('img')).toBeNull();
    act(()=>root.unmount());
  });

  it('does not play an animated GIF when reduced motion is requested',()=>{
    vi.stubGlobal('matchMedia',vi.fn().mockReturnValue({matches:true,addEventListener:vi.fn(),removeEventListener:vi.fn()}));
    const root=createRoot(container);
    act(()=>root.render(<ExerciseMedia src="https://example.test/exercise.gif" alt="Exercise demonstration" instructions={['Set up with control.']}/>));
    expect(container.textContent).toContain('Animation paused');
    expect(container.textContent).toContain('Set up with control.');
    expect(container.querySelector('img')).toBeNull();
    act(()=>root.unmount());
  });
});

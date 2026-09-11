import {describe,expect,it} from 'vitest';

const rgb=(hex:string)=>[1,3,5].map(index=>Number.parseInt(hex.slice(index,index+2),16)/255);
const luminance=(hex:string)=>{
  const [red,green,blue]=rgb(hex).map(channel=>channel<=0.04045?channel/12.92:Math.pow((channel+0.055)/1.055,2.4));
  return 0.2126*red+0.7152*green+0.0722*blue;
};
const contrast=(foreground:string,background:string)=>{
  const foregroundLuminance=luminance(foreground);
  const backgroundLuminance=luminance(background);
  return (Math.max(foregroundLuminance,backgroundLuminance)+0.05)/(Math.min(foregroundLuminance,backgroundLuminance)+0.05);
};

describe('accessible performance-theme colour pairs',()=>{
  it.each([
    ['primary text','#f4f7f2','#080b0c'],
    ['muted text','#c3ceca','#080b0c'],
    ['secondary text','#aab7b2','#111718'],
    ['accent text','#c9ff63','#080b0c'],
    ['primary button label','#101509','#c9ff63'],
    ['warm status text','#e4caa7','#111718'],
  ])('%s has at least 4.5:1 contrast',(_name,foreground,background)=>{
    expect(contrast(foreground,background)).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps control boundaries above the 3:1 non-text contrast target',()=>{
    expect(contrast('#687570','#050809')).toBeGreaterThanOrEqual(3);
  });
});

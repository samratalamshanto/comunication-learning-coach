import { test,expect } from '@playwright/test';
import { audioCatalog } from '../lib/audio-catalog';
import {audioKey} from '../lib/audio-key';
import { readFileSync } from 'node:fs';
const ids: string[]=JSON.parse(readFileSync(new URL('../data/neural-audio.json',import.meta.url),'utf8'));
test('every lesson and vocabulary passage has playable neural narration',async({page})=>{
 test.setTimeout(90000);
 const catalog=audioCatalog().map(entry=>({key:audioKey(entry.text),words:entry.text.trim().split(/\s+/).length}));
 const expected=catalog.map(entry=>entry.key);
 expect(new Set(ids)).toEqual(new Set(expected));
 await page.goto('/');
 for(const id of expected){
  const response=await page.request.get('/neural/'+id+'.mp3');
  expect(response.ok(),id).toBeTruthy();
  expect(Number(response.headers()['content-length']??0),id).toBeGreaterThan(500);
 }
 const invalid=await page.evaluate(async(entries)=>{
  const audio=new AudioContext();
  const failures:string[]=[];
  try{
   for(const {key,words} of entries){
    const response=await fetch('/neural/'+key+'.mp3');
    const buffer=await audio.decodeAudioData(await response.arrayBuffer());
    const channel=buffer.getChannelData(0);
    let peak=0;
    for(const sample of channel)peak=Math.max(peak,Math.abs(sample));
    if(buffer.duration<=0||peak<.001||!Number.isFinite(peak)||buffer.duration<words/5)failures.push(key);
   }
  }finally{await audio.close()}
  return failures;
 },catalog);
 expect(invalid).toEqual([]);
});

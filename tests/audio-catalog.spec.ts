import { test,expect } from '@playwright/test';
import { lessons,vocabulary } from '../data/lessons';
import {audioKey} from '../lib/audio-key';
import { readFileSync } from 'node:fs';
const ids: string[]=JSON.parse(readFileSync(new URL('../data/neural-audio.json',import.meta.url),'utf8'));
test('every lesson and vocabulary passage has playable neural narration',async({page})=>{
 test.setTimeout(90000);
 const texts=[...lessons.flatMap(l=>[[l.title,l.passage,l.scenario,l.after,...l.phrases].join('. '),l.passage,l.after,l.scenario+'. '+l.passage,l.passage+' '+l.after]),...vocabulary.map(v=>v.term)];
 const expected=[...new Set(texts.map(audioKey))];
 expect(new Set(ids)).toEqual(new Set(expected));
 await page.goto('/');
 for(const id of expected){
  const response=await page.request.get('/neural/'+id+'.mp3');
  expect(response.ok(),id).toBeTruthy();
  expect(Number(response.headers()['content-length']??0),id).toBeGreaterThan(500);
 }
 const invalid=await page.evaluate(async(keys)=>{
  const audio=new AudioContext();
  const failures:string[]=[];
  try{
   for(const key of keys){
    const response=await fetch('/neural/'+key+'.mp3');
    const buffer=await audio.decodeAudioData(await response.arrayBuffer());
    const channel=buffer.getChannelData(0);
    let peak=0;
    for(const sample of channel)peak=Math.max(peak,Math.abs(sample));
    if(buffer.duration<=0||peak<.001||!Number.isFinite(peak))failures.push(key);
   }
  }finally{await audio.close()}
  return failures;
 },expected);
 expect(invalid).toEqual([]);
});

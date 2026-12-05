import { mkdir,writeFile,stat,rename,readFile } from 'node:fs/promises';
import { KokoroTTS } from 'kokoro-js';
import { env,StyleTextToSpeech2Model,AutoTokenizer } from '@huggingface/transformers';
import { Mp3Encoder } from '@breezystack/lamejs';
import { phonemize } from 'phonemizer';
import { audioCatalog } from '../../lib/audio-catalog';
import { audioKey } from '../../lib/audio-key';
import { resolve } from 'node:path';
const model='onnx-community/Kokoro-82M-v1.0-ONNX';
env.localModelPath=resolve('codex-workspace/neural-model')+'/';
env.allowRemoteModels=false;
env.useFSCache=false;
const output='public/neural';
const cache='codex-workspace/neural-model/segments-v2';
await Promise.all([mkdir(output,{recursive:true}),mkdir(cache,{recursive:true})]);
const all=audioCatalog();
const args=process.argv.slice(2);
const repair=args.includes('--repair-long');
const positions=args.filter(a=>a!=='--repair-long');
const start=Number(positions[0]??0),end=Number(positions[1]??all.length);
if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||end>all.length||start>=end)throw Error('Invalid generation range');
const runtime=await StyleTextToSpeech2Model.from_pretrained(model,{dtype:'q8',device:'cpu',session_options:{intraOpNumThreads:2,interOpNumThreads:1}});
const tokenizer=await AutoTokenizer.from_pretrained(model);
const tts=new KokoroTTS(runtime,tokenizer);
const ids=new Set(all.map(entry=>audioKey(entry.text)));
if(ids.size!==all.length)throw Error('Duplicate audio key');
async function exists(path:string){try{return (await stat(path)).size>1000}catch(error){if((error as NodeJS.ErrnoException).code==='ENOENT')return false;throw error}}
async function atomicWrite(path:string,data:Buffer){const temp=path+'.'+process.pid+'.tmp';await writeFile(temp,data);await rename(temp,path)}
const counts=new Map<string,number>();
async function tokens(text:string){
 if(!counts.has(text)){const phones=(await phonemize(text,'en-us')).join(' ');counts.set(text,tokenizer(phones,{truncation:false}).input_ids.dims[1])}
 return counts.get(text)!;
}
function chunks(text:string){
 const result:string[]=[];
 let current='';
 for(const word of text.split(/\s+/)){
  if(current&&current.length+word.length+1>180){result.push(current);current=''}
  current+=(current?' ':'')+word;
  if(current.length>=90&&/[.!?]$/.test(word)){result.push(current);current=''}
 }
 if(current)result.push(current);
 return result;
}
async function synth(text:string){
 const key=audioKey(text);
 const segment=cache+'/'+key+'.mp3';
 if(await exists(segment))return readFile(segment);
 const publicPath=output+'/'+key+'.mp3';
 if(await tokens(text)<480&&await exists(publicPath))return readFile(publicPath);
 const pieces=await tokens(text)<480?[text]:chunks(text);
 const buffers:Buffer[]=[];
 for(const piece of pieces){
  const audio=await tts.generate(piece,{voice:'af_heart',speed:1});
  const samples=Int16Array.from(audio.audio,s=>Math.round(Math.max(-1,Math.min(1,s))*32767));
  const encoder=new Mp3Encoder(1,audio.sampling_rate,64);
  for(let pos=0;pos<samples.length;pos+=1152)buffers.push(Buffer.from(encoder.encodeBuffer(samples.subarray(pos,pos+1152))));
  buffers.push(Buffer.from(encoder.flush()));
 }
 const buffer=Buffer.concat(buffers);
 await atomicWrite(segment,buffer);
 return buffer;
}
for(let i=start;i<end;i++){
 const {text,parts}=all[i];
 const path=output+'/'+audioKey(text)+'.mp3';
 const long=await tokens(text)>=480;
 if(await exists(path)&&!(repair&&long)){process.stdout.write(`Cached ${i+1}/${all.length}\n`);continue}
 const buffers:Buffer[]=[];
 for(const part of long?parts:[text])buffers.push(await synth(part));
 await atomicWrite(path,Buffer.concat(buffers));
 process.stdout.write(`Generated ${i+1}/${all.length}: ${audioKey(text)}${long?' (complete segments)':''}\n`);
}
if(start===0&&end===all.length)await writeFile('data/neural-audio.json',JSON.stringify([...ids]));

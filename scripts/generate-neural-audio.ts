import { mkdir,writeFile,stat,rename } from 'node:fs/promises';
import { KokoroTTS } from 'kokoro-js';
import { env,StyleTextToSpeech2Model,AutoTokenizer } from '@huggingface/transformers';
import { Mp3Encoder } from '@breezystack/lamejs';
import { lessons,vocabulary } from '../data/lessons';
import { audioKey } from '../lib/audio-key';
import { resolve } from 'node:path';
const model='onnx-community/Kokoro-82M-v1.0-ONNX';
env.localModelPath=resolve('codex-workspace/neural-model')+'/';
env.allowRemoteModels=false;
env.useFSCache=false;
const output='public/neural';
await mkdir(output,{recursive:true});
const passages=[...lessons.flatMap(l=>[
 [l.title,l.passage,l.scenario,l.after,...l.phrases].join('. '),
 l.passage,l.after,l.scenario+'. '+l.passage,l.passage+' '+l.after
]),...vocabulary.map(v=>v.term)];
const all=[...new Set(passages)];
const start=Number(process.argv[2]??0),end=Number(process.argv[3]??all.length);
if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||end>all.length||start>=end)throw Error('Invalid generation range');
const unique=all.slice(start,end);
const ids=new Set<string>();
const runtime=await StyleTextToSpeech2Model.from_pretrained(model,{dtype:'q8',device:'cpu',session_options:{intraOpNumThreads:2,interOpNumThreads:1}});
const tokenizer=await AutoTokenizer.from_pretrained(model);
const tts=new KokoroTTS(runtime,tokenizer);
for(const [i,text] of unique.entries()){
 const key=audioKey(text);
 if(ids.has(key))throw Error('Duplicate audio key');
 ids.add(key);
 const path=output+'/'+key+'.mp3';
 try{if((await stat(path)).size>1000){process.stdout.write(`Cached ${i+1}/${unique.length}\n`);continue}}catch(error){if((error as NodeJS.ErrnoException).code!=='ENOENT')throw error}
 const audio=await tts.generate(text,{voice:'af_heart',speed:1});
 const samples=Int16Array.from(audio.audio,s=>Math.round(Math.max(-1,Math.min(1,s))*32767));
 const encoder=new Mp3Encoder(1,audio.sampling_rate,64);
 const chunks:Buffer[]=[];
 for(let pos=0;pos<samples.length;pos+=1152)chunks.push(Buffer.from(encoder.encodeBuffer(samples.subarray(pos,pos+1152))));
 chunks.push(Buffer.from(encoder.flush()));
 const temporary=path+'.'+process.pid+'.tmp';
 await writeFile(temporary,Buffer.concat(chunks));
 await rename(temporary,path);
 process.stdout.write(`Generated ${i+1}/${unique.length}: ${key}\n`);
}
if(start===0&&end===all.length)await writeFile('data/neural-audio.json',JSON.stringify([...ids]));

'use client';
import { useEffect,useRef,useState } from 'react';
import { Headphones,Pause,Play,Square } from 'lucide-react';
import { speechBlob } from '@/lib/speech';
import { audioKey } from '@/lib/audio-key';
import neuralIds from '@/data/neural-audio.json';
type Status='idle'|'loading'|'playing'|'paused'|'unavailable';
export default function Audio({text,label='Listen',autoFallback=false}:{text:string,label?:string,autoFallback?:boolean}){
 const [voices,setVoices]=useState<SpeechSynthesisVoice[]>([]);
 const [voice,setVoice]=useState('');
 const neuralAvailable=neuralIds.includes(audioKey(text));
 const [rate,setRate]=useState(1);
 const [state,setState]=useState<Status>('idle');
 const [progress,setProgress]=useState(0);
 const [engine,setEngine]=useState('');
 const utterance=useRef<SpeechSynthesisUtterance|null>(null);
 const player=useRef<HTMLAudioElement|null>(null);
 const url=useRef('');
 const request=useRef(0);
 function release(){
  request.current++;
  if(utterance.current){utterance.current.onend=null;utterance.current.onerror=null;utterance.current=null;window.speechSynthesis.cancel()}
  if(player.current){player.current.onended=null;player.current.ontimeupdate=null;player.current.pause();player.current.removeAttribute('src');player.current=null}
  if(url.current){URL.revokeObjectURL(url.current);url.current=''}
 }
 useEffect(()=>{
  const synth=window.speechSynthesis;
  const refresh=()=>setVoices(synth?.getVoices().filter(v=>v.localService&&v.lang.startsWith('en'))??[]);
  refresh();synth?.addEventListener('voiceschanged',refresh);
  const reset=()=>{release();setState('idle');setProgress(0)};
  window.addEventListener('fluent-audio-start',reset);
  return()=>{window.removeEventListener('fluent-audio-start',reset);synth?.removeEventListener('voiceschanged',refresh);release()};
 },[text]);
 async function recorded(ticket:number){
  setState('loading');setEngine('Natural English · Kokoro');
  try{
   const audio=new window.Audio('/neural/'+audioKey(text)+'.mp3');
   player.current=audio;audio.playbackRate=rate;
   audio.ontimeupdate=()=>{if(audio.duration)setProgress(Math.round(audio.currentTime/audio.duration*100))};
   audio.onended=()=>{release();setState('idle');setProgress(100)};
   await audio.play();
   if(ticket===request.current)setState('playing');
  }catch{if(ticket===request.current){release();setState('unavailable')}}
 }
 async function fallback(ticket:number){
  setState('loading');setEngine('Basic synthetic voice · eSpeak');
  try{
   const blob=await speechBlob(text);
   if(ticket!==request.current)return;
   url.current=URL.createObjectURL(blob);
   const audio=new window.Audio(url.current);
   player.current=audio;
   audio.playbackRate=rate;
   audio.ontimeupdate=()=>{if(audio.duration)setProgress(Math.round(audio.currentTime/audio.duration*100))};
   audio.onended=()=>{release();setState('idle');setProgress(100)};
   await audio.play();
   if(ticket===request.current)setState('playing');
  }catch{if(ticket===request.current){release();setState('unavailable')}}
 }
 async function play(){
  if(state==='paused'){
   const ticket=request.current;
   try{if(player.current)await player.current.play();else window.speechSynthesis.resume();if(ticket===request.current)setState('playing')}catch{if(ticket===request.current){release();setState('unavailable')}}
   return;
  }
  window.dispatchEvent(new Event('fluent-audio-start'));
  const ticket=request.current;
  if(neuralAvailable&&(voice===''||voice==='neural')){await recorded(ticket);return}
  if(voice==='opensource'||(autoFallback&&voice===''&&!voices.length)){await fallback(ticket);return}
  const selected=voices.find(v=>v.voiceURI===voice)??voices[0];
  if(!selected){setState('unavailable');return}
  const synth=window.speechSynthesis;
  synth.cancel();
  const u=new SpeechSynthesisUtterance(text);utterance.current=u;u.rate=rate;u.lang=selected.lang;u.voice=selected;
  u.onend=()=>{utterance.current=null;setState('idle');setProgress(100)};
  u.onerror=()=>{utterance.current=null;if(ticket===request.current)setState('unavailable')};
  u.onboundary=e=>setProgress(Math.round(e.charIndex/text.length*100));
  setEngine(selected.name);setState('playing');synth.speak(u);
 }
 function pause(){if(player.current)player.current.pause();else window.speechSynthesis.pause();setState('paused')}
 const busy=state==='playing'||state==='paused'||state==='loading';
 const available=neuralAvailable||voices.length>0||voice==='opensource'||autoFallback;
 return <div className="audio"><button className="button secondary" disabled={!available||state==='playing'||state==='loading'} onClick={play}><Headphones size={17}/>{state==='loading'?'Preparing audio…':state==='paused'?'Resume':label}</button>{state==='playing'&&<button className="icon" aria-label="Pause audio" onClick={pause}><Pause size={18}/></button>}{state==='paused'&&<button className="icon" aria-label="Resume audio" onClick={play}><Play size={18}/></button>}{busy&&<button className="icon" aria-label="Stop audio" onClick={()=>{release();setState('idle');setProgress(0)}}><Square size={17}/></button>}<select aria-label="Speech speed" value={rate} onChange={e=>{const next=Number(e.target.value);setRate(next);if(player.current)player.current.playbackRate=next}} disabled={state==='loading'||(busy&&engine!=='Natural English · Kokoro'&&engine!=='Basic synthetic voice · eSpeak')}>{[.75,.9,1,1.25,1.5].map(r=><option key={r} value={r}>{r}x</option>)}</select><select aria-label="Voice" value={voice} disabled={busy} onChange={e=>setVoice(e.target.value)}><option value="">{neuralAvailable?'Natural English (US)':autoFallback?'Automatic voice':'Device voice'}</option>{neuralAvailable&&<option value="neural">Natural English · Kokoro</option>}<option value="opensource">Basic English · eSpeak</option>{voices.map(v=><option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>)}</select>{busy&&<progress aria-label="Listening progress" value={progress} max={100}/>}<span role="status" className="muted">{state==='unavailable'?'Selected voice could not play. Choose another voice.':busy?engine:!available?'Natural narration is not ready. Basic voice is optional.':''}</span></div>
}

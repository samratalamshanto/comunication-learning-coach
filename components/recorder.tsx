'use client';
import {useEffect,useRef,useState} from 'react';
import {Mic,Square,Trash2} from 'lucide-react';
export default function Recorder({active}:{active:boolean}){
 const [recording,setRecording]=useState(false);
 const [clip,setClip]=useState('');
 const [error,setError]=useState('');
 const [pending,setPending]=useState(false);
 const stream=useRef<MediaStream|null>(null);
 const recorder=useRef<MediaRecorder|null>(null);
 const url=useRef('');
 const request=useRef(0);
 const timeout=useRef<ReturnType<typeof setTimeout>|null>(null);
 function stop(){if(recorder.current?.state==='recording')recorder.current.stop()}
 useEffect(()=>()=>{request.current++;if(timeout.current)clearTimeout(timeout.current);if(recorder.current){recorder.current.onstop=null;recorder.current.ondataavailable=null;stop()}stream.current?.getTracks().forEach(t=>t.stop());if(url.current)URL.revokeObjectURL(url.current)},[]);
 useEffect(()=>{if(!active){request.current++;stop()}},[active]);
 async function start(){
  if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined'){setError('Microphone recording is unavailable in this browser.');return}
  setError('');setPending(true);
  const ticket=++request.current;
  try{
   const media=await navigator.mediaDevices.getUserMedia({audio:true});
   if(ticket!==request.current){media.getTracks().forEach(t=>t.stop());return}
   stream.current=media;
   const r=new MediaRecorder(media);
   recorder.current=r;
   const chunks:Blob[]=[];
   r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
   r.onstop=()=>{if(timeout.current)clearTimeout(timeout.current);media.getTracks().forEach(t=>t.stop());if(url.current)URL.revokeObjectURL(url.current);url.current=URL.createObjectURL(new Blob(chunks,{type:r.mimeType}));setClip(url.current);setRecording(false)};
   r.onerror=()=>{media.getTracks().forEach(t=>t.stop());setRecording(false);setError('Recording failed. Try again.')};
   r.start();setRecording(true);timeout.current=setTimeout(stop,120000);
  }catch{stream.current?.getTracks().forEach(t=>t.stop());setError('Microphone unavailable. Allow microphone access and try again.')}
  finally{setPending(false)}
 }
 return <div className="example"><h3>Speaking practice</h3><p className="muted">Record your response, then listen back. Audio stays in this session on your device.</p><div className="actions">{recording?<button className="button secondary" onClick={stop}><Square size={17}/> Stop recording</button>:<button className="button secondary" disabled={!active||pending} onClick={start}><Mic size={17}/>{pending?'Waiting for microphone…':'Record my response'}</button>}{clip&&!recording&&<button className="icon" aria-label="Discard recording" onClick={()=>{URL.revokeObjectURL(url.current);url.current='';setClip('')}}><Trash2 size={18}/></button>}</div>{recording&&<p role="status">Recording… speak naturally.</p>}{clip&&!recording&&<audio controls src={clip} className="recording-player" aria-label="Recorded response"/>}{error&&<p role="alert">{error}</p>}</div>
}

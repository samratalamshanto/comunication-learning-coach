import type { createEspeak } from '@spelling-creator/spellophone/browser';
let engine: ReturnType<typeof createEspeak> | undefined;
export async function speechBlob(text:string){
 const {createEspeak,encodeWav}=await import('@spelling-creator/spellophone/browser');
 engine ??= createEspeak({dataUrl:location.origin+'/speech/',wasmUrl:location.origin+'/speech/espeak-ng.wasm'});
 try{
  const synth=await engine;
  synth.setVoice('en-us');
  const result=synth.synthesize(text);
  if(!result.samples.length)throw Error('Empty speech');
  const wav=encodeWav(result.samples,result.sampleRate);
  return new Blob([Uint8Array.from(wav)],{type:'audio/wav'});
 }catch(error){engine=undefined;throw error}
}

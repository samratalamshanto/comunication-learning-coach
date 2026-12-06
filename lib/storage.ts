import { openDB } from 'idb';
import { z } from 'zod';
import { lessons, vocabulary } from '@/data/lessons';
import { transitionGroups } from '@/data/transitions';
const id = z.string().min(1).max(100);
const lessonId = id.refine(value=>lessons.some(l=>l.id===value));
const vocabularyId = id.refine(value=>vocabulary.some(v=>v.id===value)||transitionGroups.some(g=>g.id===value));
const date = z.string().datetime();
export const limits = {practice:200,completed:100,favorites:50,vocabulary:500};
export const schema = z.object({
 practice:z.array(z.object({id,lesson:lessonId,date,seconds:z.number().int().min(0).max(120),answer:z.string().max(10000),difficulty:z.enum(['Easy','Medium','Difficult'])})).max(limits.practice),
 completed:z.array(z.object({id:lessonId,date})).max(limits.completed),
 favorites:z.array(lessonId).max(limits.favorites),
 vocabulary:z.array(vocabularyId).max(limits.vocabulary)
}).strict().refine(d=>new Set(d.practice.map(p=>p.id)).size===d.practice.length && new Set(d.completed.map(p=>p.id)).size===d.completed.length && new Set(d.favorites).size===d.favorites.length && new Set(d.vocabulary).size===d.vocabulary.length);
export type Records = z.infer<typeof schema>;
export const empty:Records={practice:[],completed:[],favorites:[],vocabulary:[]};
async function database(){return openDB('fluent-learning',1,{upgrade(db){db.createObjectStore('records')}})}
export async function load(){const db=await database();try{return schema.parse((await db.get('records','history'))??empty)}finally{db.close()}}
export async function update(change:(old:Records)=>Records){const db=await database();try{const tx=db.transaction('records','readwrite');const old=schema.parse((await tx.store.get('history'))??empty);const next=schema.parse(change(old));await tx.store.put(next,'history');await tx.done;return next}finally{db.close()}}

'use client';
import { useState } from 'react';
import { transitionGroups } from '@/data/transitions';
import Audio from './audio';
import { Button } from './ui/button';

export default function Transitions({learned,onToggle}:{learned:string[];onToggle:(id:string)=>void}){
 const [purpose,setPurpose]=useState('All');
 const [context,setContext]=useState('All');
 const [search,setSearch]=useState('');
 const contexts=[...new Set(transitionGroups.flatMap(g=>g.phrases.map(p=>p.context)))];
 const filtered=transitionGroups.filter(g=>(
  (purpose==='All'||g.id===purpose)&&g.phrases.some(p=>(context==='All'||p.context===context)&&[g.title,g.purpose,p.term,p.use,p.pattern,p.example].join(' ').toLowerCase().includes(search.trim().toLowerCase()))
 ));
 const learnedCount=transitionGroups.filter(g=>learned.includes(g.id)).length;
 return <div className="transitions-page">
  <header className="transition-heading">
   <div><span className="eyebrow">COMMUNICATION TOOLKIT</span><h1>Transition words &amp; phrases</h1>
   <p className="muted">Find the right phrase, compare alternatives and listen to real examples.</p></div>
   <div className="transition-progress"><strong>{learnedCount} of {transitionGroups.length} purposes learned</strong>
   <progress aria-label="Transition learning progress" value={learnedCount} max={transitionGroups.length}/><small>{transitionGroups.reduce((n,g)=>n+g.phrases.length,0)} expressions</small></div>
  </header>
  <div className="filters">
   <label className="search"><input aria-label="Search transitions" placeholder="Search phrases or examples..." value={search} onChange={e=>setSearch(e.target.value)}/></label>
   <select aria-label="Communication purpose" value={purpose} onChange={e=>setPurpose(e.target.value)}><option value="All">All purposes</option>{transitionGroups.map(g=><option key={g.id} value={g.id}>{g.title}</option>)}</select>
   <select aria-label="Communication situation" value={context} onChange={e=>setContext(e.target.value)}><option value="All">All situations</option>{contexts.map(c=><option key={c}>{c}</option>)}</select>
  </div>
  {!filtered.length&&<p role="status" className="card">No matching transitions. Try a different word, purpose or situation.</p>}
  {filtered.map(g=><section key={g.id} className="transition-group">
   <header className="transition-group-heading"><div><h2>{g.title}</h2><p>{g.purpose}</p></div><span className="tag">{g.phrases.length} alternatives</span></header>
   <div className="transition-grid">{g.phrases.map(p=><article key={p.term} className="transition-phrase">
    <div className="transition-phrase-heading"><h3>{p.term}</h3><span className="tag">{p.context}</span></div>
    <Audio text={p.example} label="Listen to example" autoFallback/>
    <div className="transition-usage"><p><strong>When to use</strong>{p.use}</p><p><strong>How to use</strong>{p.pattern}</p></div>
    <p className="transition-example"><strong>Example:</strong> {p.example}</p>
   </article>)}</div>
   <div className="transition-review"><p><strong>Avoid this mistake:</strong> {g.caution}</p>
   <details><summary>Practice this purpose</summary><p>{g.practice} Try using two different alternatives aloud.</p><p><strong>Model answer:</strong> {g.model}</p></details>
   <Button variant="secondary" onClick={()=>onToggle(g.id)}>{learned.includes(g.id)?'Learned ✓':'Mark purpose as learned'}</Button></div>
  </section>)}
  <p className="muted">Based on the class transition index, expanded with original usage guidance and examples. Audio uses a device English voice when available, with automatic eSpeak fallback.</p>
 </div>;
}

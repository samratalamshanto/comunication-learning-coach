import { lessons,vocabulary } from '../data/lessons';
export const audioCatalog=()=>{
 const entries=lessons.flatMap(l=>[
  {text:[l.title,l.passage,l.scenario,l.after,...l.phrases].join('. '),parts:[l.title+'.',l.passage,l.scenario,l.after,...l.phrases]},
  {text:l.passage,parts:[l.passage]},
  {text:l.after,parts:[l.after]},
  {text:l.scenario+'. '+l.passage,parts:[l.scenario,l.passage]},
  {text:l.passage+' '+l.after,parts:[l.passage,l.after]}
 ]);
 return [...new Map([...entries,...vocabulary.map(v=>({text:v.term,parts:[v.term]}))].map(entry=>[entry.text,entry])).values()];
};

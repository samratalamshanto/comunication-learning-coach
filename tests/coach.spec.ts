import {test,expect} from '@playwright/test';
test('daily learning journey and persistence',async({page})=>{
 await page.goto('/');
 await expect(page.getByRole('heading',{name:'Small steps. Big confidence.'})).toBeVisible();
 await page.getByRole('link',{name:'Learning Library'}).click();
 await page.getByPlaceholder('Search lessons...').fill('PREP');
 await expect(page.getByRole('heading',{name:'Recommend with PREP'})).toBeVisible();
 await page.getByRole('button',{name:'Open',exact:true}).first().click();
 await page.getByRole('button',{name:'Mark as complete'}).click();
 await expect(page.getByRole('button',{name:'Completed ✓'})).toBeVisible();
 await page.getByRole('button',{name:'Save lesson',exact:true}).click();
 await expect(page.getByRole('button',{name:'Remove saved lesson',exact:true})).toBeVisible();
 await page.reload();
 await page.getByRole('link',{name:'Saved Lessons'}).click();
 await expect(page.getByRole('heading',{name:'Recommend with PREP'})).toBeVisible();
 await page.getByRole('link',{name:'Daily Practice'}).click();
 await page.getByRole('button',{name:'Practice for 2 Minutes'}).click();
 await page.getByRole('button',{name:'Pause',exact:true}).click();
 await expect(page.getByText('Paused',{exact:true})).toBeVisible();
 await page.getByLabel('Your response').fill('I will provide an update by noon.');
 await page.getByLabel('How did it feel?').selectOption('Difficult');
 await page.getByRole('button',{name:'Complete Practice'}).click();
 await expect(page.getByText('Session saved ✓')).toBeVisible();
 await page.getByRole('link',{name:'My Progress'}).click();
 await expect(page.getByText('I will provide an update by noon.')).toBeVisible();
 await page.reload();
 await expect(page.getByText('I will provide an update by noon.')).toBeVisible();
 await page.getByRole('link',{name:'Recommendations'}).click();
 await expect(page.getByText('Revisit a topic you found challenging.')).toBeVisible();
 await page.getByRole('link',{name:'Improve Communication'}).click();
 await page.getByLabel('Your message').fill('Hey, I want you to review this ASAP.');
 await page.getByRole('button',{name:'Improve message'}).click();
 await expect(page.getByText('Hello, Could you please review this as soon as possible.').first()).toBeVisible();
 await page.getByRole('button',{name:'Toggle dark mode'}).click();
 await expect(page.locator('html')).toHaveClass('dark');
 await page.getByRole('link',{name:'Settings & Storage'}).click();
 await expect(page.getByText('practice: 1 / 200')).toBeVisible();
 const download=page.waitForEvent('download');
 await page.getByRole('button',{name:'Export JSON'}).click();
 expect((await download).suggestedFilename()).toBe('fluent-backup.json');
 page.once('dialog',d=>d.accept());
 await page.getByRole('button',{name:'Clear all data'}).click();
 await expect(page.getByText('practice: 0 / 200')).toBeVisible();
});
test('mobile layout and category filter',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/');
 await expect(page.getByRole('button',{name:'Practice for 2 Minutes'})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
 await page.getByRole('button',{name:'Open navigation'}).click();
 await page.getByRole('link',{name:'Learning Library'}).click();
 await page.getByLabel('Category',{exact:true}).selectOption('Professional Email Writing');
 await expect(page.getByText('3 lessons',{exact:true})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Close conversations and follow up naturally'})).toBeVisible();
});
test('speech controls and speed using a controlled browser voice',async({page})=>{
 await page.addInitScript(()=>{
  const voice={voiceURI:'test',name:'Test voice',lang:'en-US',localService:true,default:true};
  const calls:string[]=[];
  Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class {rate=1;lang='';voice:unknown;constructor(public text:string){}}});
  Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[voice],addEventListener:()=>undefined,removeEventListener:()=>undefined,speak:(u:SpeechSynthesisUtterance)=>calls.push('speak:'+u.rate),pause:()=>calls.push('pause'),resume:()=>calls.push('resume'),cancel:()=>calls.push('cancel')}});
  Object.defineProperty(window,'speechCalls',{value:calls});
 });
 await page.goto('/listening/');
 const card=page.locator('article').first();
 await card.getByLabel('Speech speed').selectOption('1.25');
 await card.getByLabel('Voice').selectOption({label:'Test voice'});
 await card.getByRole('button',{name:'Listen',exact:true}).click();
 await card.getByLabel('Pause audio').click();
 await card.getByLabel('Resume audio').click();
 await card.getByLabel('Stop audio').click();
 expect(await page.evaluate(()=>Reflect.get(window,'speechCalls'))).toEqual(['cancel','speak:1.25','pause','resume','cancel']);
});
test('validated imports and capacity',async({page})=>{
 await page.goto('/settings/');
 await page.locator('input[type=file]').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')});
 await expect(page.locator('.notice')).toContainText('Invalid backup');
 const practice=Array.from({length:200},(_,i)=>({id:String(i),lesson:'1',date:new Date().toISOString(),seconds:120,answer:'',difficulty:'Medium'}));
 page.once('dialog',d=>d.accept());
 await page.locator('input[type=file]').setInputFiles({name:'good.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({practice,completed:[],favorites:[],vocabulary:[]}))});
 await expect(page.getByText('practice: 200 / 200 — limit reached')).toBeVisible();
 await page.getByRole('link',{name:'Daily Practice'}).click();
 await page.getByRole('button',{name:'Practice for 2 Minutes'}).click();
 await page.getByRole('button',{name:'Complete Practice'}).click();
 await expect(page.locator('.notice')).toContainText('Could not save');
 await page.getByRole('link',{name:'Settings & Storage'}).click();
 await expect(page.getByText('practice: 200 / 200 — limit reached')).toBeVisible();
});
test('open-source speech produces playable audio without system voices',async({page})=>{
 await page.addInitScript(()=>{
  Object.defineProperty(window,'speechSynthesis',{value:undefined});
  const original=window.Audio;
  Object.defineProperty(window,'Audio',{value:class extends original {
   constructor(src?:string){super(src);Object.defineProperty(window,'fallbackPlayer',{value:this,configurable:true})}
  }});
 });
 await page.goto('/listening/');
 const card=page.locator('article').first();
 await card.getByLabel('Speech speed').selectOption('1.25');
 await card.getByLabel('Voice').selectOption('opensource');
 await card.getByRole('button',{name:'Listen',exact:true}).click();
 await expect(card.getByLabel('Pause audio')).toBeVisible({timeout:20000});
 await expect.poll(()=>page.evaluate(()=>{const a=Reflect.get(window,'fallbackPlayer') as HTMLAudioElement;return a?.currentTime??0})).toBeGreaterThan(0);
 const info=await page.evaluate(()=>{const a=Reflect.get(window,'fallbackPlayer') as HTMLAudioElement;return {duration:a.duration,rate:a.playbackRate}});
 expect(info.duration).toBeGreaterThan(1);
 expect(info.rate).toBe(1.25);
 await card.getByLabel('Pause audio').click();
 expect(await page.evaluate(()=>Reflect.get(window,'fallbackPlayer').paused)).toBe(true);
 await card.getByLabel('Resume audio').click();
 await expect(card.getByLabel('Pause audio')).toBeVisible();
 await card.getByLabel('Stop audio').click();
 await expect(card.getByRole('button',{name:'Listen',exact:true})).toBeEnabled();
});
test('natural voice is the default for generated lesson audio',async({page})=>{
 await page.addInitScript(()=>{
  Object.defineProperty(window,'speechSynthesis',{value:undefined});
  const original=window.Audio;
  Object.defineProperty(window,'Audio',{value:class extends original {
   constructor(src?:string){super(src);Object.defineProperty(window,'neuralPlayer',{value:this,configurable:true})}
  }});
 });
 await page.goto('/listening/');
 const card=page.locator('article').first();
 await card.getByRole('button',{name:'Listen',exact:true}).click();
 await expect(card.getByRole('status')).toHaveText('Natural English · Kokoro');
 await expect(card.getByLabel('Pause audio')).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>Reflect.get(window,'neuralPlayer')?.currentTime??0)).toBeGreaterThan(0);
 const info=await page.evaluate(()=>{const a=Reflect.get(window,'neuralPlayer') as HTMLAudioElement;return {url:a.src,duration:a.duration}});
 expect(info.url).toContain('/neural/');
 expect(info.duration).toBeGreaterThan(10);
 await card.getByLabel('Stop audio').click();
});
test('speaking challenge records and plays back a local clip',async({browser})=>{
 const context=await browser.newContext({permissions:['microphone']});
 const page=await context.newPage();
 await page.addInitScript(()=>{
  const audioContext=new AudioContext();
  const source=audioContext.createOscillator();
  const destination=audioContext.createMediaStreamDestination();
  source.connect(destination);source.start();
  Object.defineProperty(navigator.mediaDevices,'getUserMedia',{value:async()=>{await audioContext.resume();return destination.stream}});
 });
 await page.goto('/practice/');
 await page.getByRole('button',{name:'Practice for 2 Minutes'}).click();
 await page.getByRole('button',{name:'Record my response'}).click();
 await expect(page.getByText('Recording… speak naturally.')).toBeVisible();
 await page.waitForTimeout(600);
 await page.getByRole('button',{name:'Stop recording'}).click();
 const clip=page.getByLabel('Recorded response');
 await expect(clip).toBeVisible();
 await expect.poll(()=>clip.evaluate(a=>(a as HTMLAudioElement).readyState)).toBeGreaterThan(0);
 await page.getByRole('button',{name:'Discard recording'}).click();
 await expect(clip).toHaveCount(0);
 await context.close();
});
test('new public speaking and business vocabulary material is discoverable',async({page})=>{
 await page.goto('/lessons/');
 await page.getByPlaceholder('Search lessons...').fill('Open a speech');
 await page.getByRole('button',{name:'Open',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Open a speech with confidence'})).toBeVisible();
 await expect(page.getByText('Today I would like to talk about…',{exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Learning Library'}).click();
 await page.getByPlaceholder('Search lessons...').fill('Close a speech');
 await page.getByRole('button',{name:'Open',exact:true}).click();
 await expect(page.getByText('Thank you for your time and attention.',{exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Vocabulary'}).click();
 await page.getByLabel('Vocabulary group').selectOption('Public speaking');
 await expect(page.getByRole('heading',{name:'Signposting',exact:true})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Feasible',exact:true})).toHaveCount(0);
 await page.getByLabel('Vocabulary group').selectOption('Business English');
 await page.getByPlaceholder('Search vocabulary...').fill('Feasible');
 await expect(page.getByRole('heading',{name:'Feasible',exact:true})).toBeVisible();
 await expect(page.getByText('Source: 20 Business Vocabulary - Challenges and Action.pdf',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Mark as learned'}).click();
 await expect(page.getByRole('button',{name:'Learned ✓'})).toBeVisible();
});
test('class notes form a sequential learning path with lesson guide',async({page})=>{
 await page.goto('/lessons/');
 await page.getByRole('button',{name:'View learning path'}).click();
 await expect(page.getByLabel('Category',{exact:true})).toHaveValue('My Class Notes');
 await expect(page.getByText('10 lessons',{exact:true})).toBeVisible();
 const titles=await page.locator('.lesson-card h3').allTextContents();
 expect(titles[0]).toBe('Lead with the headline');
 expect(titles.at(-1)).toBe('Close conversations and follow up naturally');
 await page.getByRole('button',{name:'Open',exact:true}).first().click();
 await expect(page.getByText('Class note 1 of 10',{exact:true})).toBeVisible();
 await expect(page.getByRole('heading',{name:'In this lesson'})).toBeVisible();
 await page.getByRole('button',{name:'Next lesson'}).click();
 await expect(page.getByRole('heading',{name:'Start everyday professional conversations'})).toBeVisible();
 await page.getByRole('button',{name:'Previous'}).click();
 await expect(page.getByRole('heading',{name:'Lead with the headline'})).toBeVisible();
 await page.getByRole('button',{name:'Back to library'}).click();
 await expect(page.getByLabel('Category',{exact:true})).toHaveValue('My Class Notes');
});
test('all navigation pages fit desktop and mobile viewports',async({page})=>{
 for(const width of [1440,390]){
  await page.setViewportSize({width,height:900});
  for(const route of ['', 'lessons','practice','communication','listening','vocabulary','transitions','progress','recommendations','saved','settings']){
   await page.goto('/'+(route?route+'/':''));
   await expect(page.locator('main h1')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth),route+' width '+width).toBeLessThanOrEqual(width);
  }
  await page.goto('/lessons/');
  await page.getByRole('button',{name:'Open',exact:true}).first().click();
  await expect(page.locator('.lesson-guide')).toBeVisible();
  const layout=await page.locator('.lesson-layout').evaluate(el=>{const a=el.querySelector('.reading')!.getBoundingClientRect(),b=el.querySelector('.lesson-guide')!.getBoundingClientRect();return {aRight:a.right,aBottom:a.bottom,bLeft:b.left,bTop:b.top}});
  if(width===1440)expect(layout.bLeft).toBeGreaterThan(layout.aRight);
  else expect(layout.bTop).toBeGreaterThan(layout.aBottom);
  await page.goto('/practice/');
  await page.getByRole('button',{name:'Practice for 2 Minutes'}).click();
  await expect(page.getByRole('button',{name:'Complete Practice'})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
 }
});

test('transition alternatives, context, practice and persistent progress',async({page})=>{
 await page.goto('/');
 await page.getByRole('link',{name:'Transition Words & Phrases'}).click();
 await page.getByLabel('Communication purpose').selectOption('transition-contrast');
 await expect(page.getByRole('heading',{name:'However',exact:true})).toBeVisible();
 await expect(page.getByRole('heading',{name:'On the other hand',exact:true})).toBeVisible();
 await expect(page.getByText('Example: Development is complete. However, QA still has two cases to verify.',{exact:true})).toBeVisible();
 await page.getByLabel('Communication situation').selectOption('Daily conversation');
 await expect(page.getByRole('heading',{name:'But',exact:true})).toBeVisible();
 await expect(page.getByRole('heading',{name:'However',exact:true})).toBeVisible();
 await page.getByLabel('Communication situation').selectOption('Presentations');
 await expect(page.getByText('No matching transitions')).toBeVisible();
 await page.getByLabel('Communication situation').selectOption('All');
 await page.getByText('Practice this purpose',{exact:true}).click();
 await expect(page.getByText('Model answer:',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Mark purpose as learned'}).click();
 await expect(page.getByRole('button',{name:'Learned ✓'})).toBeVisible();
 await page.reload();
 await page.getByLabel('Communication purpose').selectOption('transition-contrast');
 await expect(page.getByRole('button',{name:'Learned ✓'})).toBeVisible();
 await page.getByLabel('Search transitions').fill('nonexistent expression');
 await expect(page.getByText('No matching transitions. Try a different word, purpose or situation.',{exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Vocabulary',exact:true}).click();
 await expect(page.getByText('0 of 48 expressions learned',{exact:false})).toBeVisible();
 await page.getByRole('link',{name:'My Progress'}).click();
 await expect(page.getByText('1 of 14 transition purposes learned.',{exact:false})).toBeVisible();
});

test('transition layout uses available width and plays examples without a device voice',async({page})=>{
 await page.addInitScript(()=>{
  Object.defineProperty(window,'speechSynthesis',{value:undefined});
  const original=window.Audio;
  Object.defineProperty(window,'Audio',{value:class extends original {
   constructor(src?:string){super(src);Object.defineProperty(window,'transitionPlayer',{value:this,configurable:true})}
  }});
 });
 await page.setViewportSize({width:1440,height:768});
 await page.goto('/transitions/');
 const group=page.locator('.transition-group').first();
 const first=group.locator('article').first();
 const listen=first.getByRole('button',{name:'Listen to example',exact:true});
 await expect(listen).toBeEnabled();
 const filter=await page.getByLabel('Search transitions').locator('..').locator('..').boundingBox();
 const groupBox=await group.boundingBox();
 const audioBox=await listen.boundingBox();
 expect(Math.abs(groupBox!.width-filter!.width)).toBeLessThan(2);
 expect(audioBox!.y+audioBox!.height).toBeLessThan(768);
 await listen.click();
 await expect(first.getByLabel('Pause audio')).toBeVisible({timeout:20000});
 await expect.poll(()=>page.evaluate(()=>Reflect.get(window,'transitionPlayer')?.currentTime??0)).toBeGreaterThan(0);
 await first.getByLabel('Stop audio').click();
 await expect(listen).toBeEnabled();
 await page.setViewportSize({width:390,height:844});
 await page.goto('/transitions/');
 await expect(listen).toBeEnabled();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
 const mobileAudio=await listen.boundingBox();
 expect(mobileAudio!.y+mobileAudio!.height).toBeLessThan(844);
});

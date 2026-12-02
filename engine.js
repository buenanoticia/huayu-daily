export const STORAGE_KEY = 'huayu-daily-v1';
export const SKILLS = ['reading','listening','writing','speaking'];
export const DAY_MS = 86400000;
export function dayKey(date = new Date()) {
  return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);
}
export function addDays(day,n) { return new Date(Date.parse(day+'T12:00:00Z')+n*DAY_MS).toISOString().slice(0,10); }
export const normalizeText = text => String(text).normalize('NFKC').replace(/臺/g,'台').replace(/[\p{P}\p{Z}\s]/gu,'').toLowerCase();
export const charCount = text => [...String(text)].filter(c=>/\p{Script=Han}/u.test(c)).length;
export function newState() {
  return {version:1,settings:{book:3,goal:15,zhuyin:true,pinyin:false,kana:false,translation:false,voice:'',rate:0.85,driveUrl:''},currentLesson:'b3-l1',progress:{},cards:{},drafts:{},events:[],seconds:{}};
}
export function ensureLesson(state,id) {
  if (!state.progress[id]) state.progress[id] = {skills:{},started:dayKey()};
  return state.progress[id];
}
export function markComplete(state,id,skill,now=new Date()) {
  if (!SKILLS.includes(skill)) throw new Error('Unknown skill');
  const date=dayKey(now); const p=ensureLesson(state,id);
  p.skills[skill]={date,at:now.toISOString()};
  if(!state.events.some(e=>e.date===date&&e.lesson===id&&e.skill===skill)) {
    state.events.push({date,lesson:id,skill,at:now.toISOString()});
  }
  return p;
}
export const completedCount = (state,id) => SKILLS.filter(s=>state.progress[id]?.skills?.[s]).length;
export const nextSkill = (state,id) => SKILLS.find(s=>!state.progress[id]?.skills?.[s])||'reading';
export function streak(events,today=dayKey()) {
  const dates=new Set(events.map(e=>e.date)); let d=dates.has(today)?today:addDays(today,-1),n=0;
  while(dates.has(d)){n++;d=addDays(d,-1);}
  return n;
}
export function scheduleCard(previous,rating,today=dayKey()) {
  const step=Number.isInteger(previous?.step)?previous.step:0;
  const next=rating==='again'?0:rating==='hard'?Math.max(0,step-1):Math.min(5,step+(rating==='easy'?2:1));
  const intervals=[1,1,3,7,14,30];
  return {step:next,due:addDays(today,intervals[next]),reviewed:today,reviews:(previous?.reviews||0)+1};
}
export function dueCards(state,allCards,today=dayKey()) {
  return allCards.filter(c=>state.cards[c.id]&&state.cards[c.id].due<=today).sort((a,b)=>state.cards[a.id].due.localeCompare(state.cards[b.id].due));
}
export function writingFeedback(text,writing) {
  const count=charCount(text);
  const found=writing.keywords.map(word=>({word,found:normalizeText(text).includes(normalizeText(word))}));
  return {count,found,enough:count>=writing.minChars,ready:count>=writing.minChars&&found.every(x=>x.found)};
}
export function compareText(actual,expected) {
  const a=[...normalizeText(actual)],b=[...normalizeText(expected)];
  // Edit distance measures transcription differences, never pronunciation quality.
  let row=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(row[j]+1,next[j-1]+1,row[j-1]+(a[i-1]===b[j-1]?0:1));row=next;}
  return {exact:a.join('')===b.join(''),differences:row[b.length]};
}
const plain = x => x && typeof x==='object'&&!Array.isArray(x);
const safeString=(x,max=12000)=>typeof x==='string'?x.slice(0,max):'';
const validDay = x => typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!Number.isNaN(Date.parse(x))&&new Date(Date.parse(x)).toISOString().slice(0,10)===x;
export function validateImport(raw,lessonIds,cardIds) {
  if(!plain(raw)||raw.version!==1||!plain(raw.settings)||!plain(raw.progress)||!Array.isArray(raw.events)) throw new Error('このアプリの学習記録ファイルではありません。');
  const s=newState(),lset=new Set(lessonIds),cset=new Set(cardIds),r=raw.settings;
  if([1,2,3,4,5,6].includes(r.book))s.settings.book=r.book;
  if([5,15,25].includes(r.goal))s.settings.goal=r.goal;
  for(const k of ['zhuyin','pinyin','kana','translation'])if(typeof r[k]==='boolean')s.settings[k]=r[k];
  s.settings.voice=safeString(r.voice,200);
  if(typeof r.rate==='number'&&r.rate>=0.5&&r.rate<=1.2)s.settings.rate=r.rate;
  s.settings.driveUrl=safeDriveUrl(r.driveUrl);
  if(lset.has(raw.currentLesson))s.currentLesson=raw.currentLesson;
  for(const [id,p] of Object.entries(raw.progress))if(lset.has(id)&&plain(p)&&plain(p.skills)){
    s.progress[id]={skills:{},started:validDay(p.started)?p.started:dayKey()};
    for(const skill of SKILLS)if(plain(p.skills[skill])&&validDay(p.skills[skill].date))s.progress[id].skills[skill]={date:p.skills[skill].date,at:safeString(p.skills[skill].at,40)};
  }
  const seen=new Set();
  for(const e of raw.events.slice(-20000))if(plain(e)&&lset.has(e.lesson)&&SKILLS.includes(e.skill)&&validDay(e.date)){
    const key=e.date+e.lesson+e.skill;
    if(!seen.has(key)){s.events.push({date:e.date,lesson:e.lesson,skill:e.skill,at:safeString(e.at,40)});seen.add(key);}
  }
  if(plain(raw.drafts))for(const[id,value]of Object.entries(raw.drafts))if(lset.has(id))s.drafts[id]=safeString(value);
  if(plain(raw.seconds))for(const[day,value]of Object.entries(raw.seconds))if(validDay(day)&&Number.isFinite(value)&&value>=0)s.seconds[day]=Math.min(value,86400);
  if(plain(raw.cards))for(const[id,c]of Object.entries(raw.cards))if(cset.has(id)&&plain(c)&&validDay(c.due))s.cards[id]={due:c.due,step:Math.max(0,Math.min(5,Number.isInteger(c.step)?c.step:0)),reviews:Math.max(0,Math.min(100000,Number(c.reviews)||0)),reviewed:validDay(c.reviewed)?c.reviewed:null};
  return s;
}
export function safeDriveUrl(value) {
  try { const u=new URL(value); return u.protocol==='https:'&&u.hostname==='drive.google.com'&&/^\/drive\/(?:u\/\d+\/)?folders\/[A-Za-z0-9_-]+\/?$/.test(u.pathname)?u.origin+u.pathname:''; } catch{return '';}
}
export function seededShuffle(items,seed) {
  const copy=[...items]; let n=[...String(seed)].reduce((s,c)=>(s*31+c.charCodeAt(0))>>>0,1);
  for(let i=copy.length-1;i>0;i--){n=(n*1664525+1013904223)>>>0;const j=n%(i+1);[copy[i],copy[j]]=[copy[j],copy[i]];}
  if(copy.length>1&&copy.every((v,i)=>v===items[i]))copy.push(copy.shift());
  return copy;
}

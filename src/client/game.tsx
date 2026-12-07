import './index.css';
import { createRoot } from 'react-dom/client';
import { navigateTo } from '@devvit/web/client';
import { useEffect, useMemo, useState } from 'react';
import { MARKS, today, spread, type Room } from '../shared/puzzle';

type Community={starts:Record<string,string>;scores:Record<string,string>};
type Round={score:number;picks:number[];streak:number};
type Game={room:Room;round:Round|null;community:Community|null;postId:string|null};
const preview=new URLSearchParams(location.search).has('preview');
const face=['facing north','facing east','facing south','facing west','chorus'];
export function App(){
 const [game,setGame]=useState<Game|null>(()=>preview?{room:today(),round:null,community:null,postId:null}:null),[picks,setPicks]=useState<number[]>([]);
 const [help,setHelp]=useState(false),[error,setError]=useState(''),[busy,setBusy]=useState(false),[copied,setCopied]=useState(false);
 const load=()=>{return fetch('/api/room').then(async res=>{if(!res.ok)throw Error();return await res.json() as Game;});};
 const reload=()=>{setError('');void load().then(setGame).catch(()=>setError('Couldn’t open today’s room. Try again.'));};
 useEffect(()=>{if(!preview)void load().then(setGame).catch(()=>setError('Couldn’t open today’s room. Try again.'));},[]);
 const room=game?.room;
 const current=game?.round?.picks??picks;
 const heard=useMemo(()=>room?current.reduce((m,n)=>spread(room.tiles,n,m),new Set<number>()):new Set<number>(),[room,current]);
 const stats=game?.community;
 const maxStart=Math.max(1,...Object.values(stats?.starts??{}).map(Number));
 const total=Object.values(stats?.scores??{}).reduce((a,b)=>a+Number(b),0);
 const maxScoreCount=Math.max(1,...Object.values(stats?.scores??{}).map(Number));
 const round=game?.round;
 const share=round&&room?`Murmur · ${room.day}\n🗣️ ${round.score}/49 listeners · par ${room.par}\n${'●'.repeat(room.taps)}${round.streak>1?` · ${round.streak}-day streak`:''}`:'';
 const finish=async()=>{
   if(!game||!room||busy)return;
   setBusy(true);setError('');
   try {
    if(preview){setGame({...game,round:{score:heard.size,picks,streak:0}});return;}
    const res=await fetch('/api/round',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({day:room.day,picks})});
    if(!res.ok)throw Error();
    const payload=await res.json() as Pick<Game,'round'|'community'>;
    setGame({...game,...payload});
   }catch{setError('Your result didn’t save. Try again.');}finally{setBusy(false);}
 };
 return <main className="room">
 <header><div><span className="eyebrow">THE DAILY WHISPER PUZZLE</span><h1>Murmur<span>.</span></h1></div><button className="secondary" onClick={()=>setHelp(!help)} aria-expanded={help}>How to play</button></header>
 {help&&<aside><strong>Follow the arrows.</strong> Tap anyone to start. Next, the whisper reaches neighbors whose arrows point back toward the speaker. Each new listener passes it on. The weekend ✦ chorus hears from any side and tells all its neighbors. Diagonals don’t count.</aside>}
 {!room&&<p role="status">{error||'Opening today’s room…'} {error&&<button className="secondary" onClick={reload}>Try again</button>}</p>}
 {room&&<>
 <div className="scoreline"><span>{room.day} · UTC</span><span>Par <b>{room.par}</b></span><span><b data-testid="heard">{heard.size}</b>/49 heard</span></div>
 <div className="board" aria-label="Daily room of 49 listeners">
 {room.tiles.map((tile,n)=>{
   const count=Number(stats?.starts[String(n)]??0);
   return <button key={n} type="button" className={`tile ${heard.has(n)?'heard':''} ${current.includes(n)?'seed':''} ${tile===4?'chorus':''}`}
    style={round&&count?{backgroundColor:`rgba(250,177,106,${.23+.72*(count/maxStart)})`}:{}}
    aria-label={`Row ${Math.floor(n/7)+1}, column ${n%7+1}, ${face[tile]}${heard.has(n)?', heard':''}${round?`, ${count} first taps`:''}`}
    disabled={!!round||heard.has(n)||picks.length>=room.taps||busy}
    onClick={()=>setPicks([...picks,n])}>{MARKS[tile]}</button>;
 })}
 </div>
 {!round ? <div className="controls">
   <p>{picks.length<room.taps?`${room.taps-picks.length} tap${room.taps-picks.length===1?'':'s'} left. How far can you send it?`:'Ready to lock in your score.'}</p>
   <div><button className="secondary" disabled={!picks.length||busy} onClick={()=>setPicks(picks.slice(0,-1))}>Undo</button>{' '}
   <button className="primary" disabled={picks.length!==room.taps||busy} onClick={()=>void finish()}>{busy?'Saving…':'Finish round'}</button></div>
 </div>:<section className="result">
   <h2>{round.score} heard you. {round.score===room.par?'You matched par.':'Par was '+room.par+'.'}</h2>
   <p>{round.streak>0?`Streak: ${round.streak} · `:''}{total? `${total} player${total===1?'':'s'} · First taps glow on the board.`:'A new room opens at midnight UTC.'}</p>
   {stats&&total>0&&<div className="chart" aria-label="Community score distribution">{Object.entries(stats.scores).sort(([a],[b])=>+a-+b).map(([v,n])=><div key={v}><span>{v}</span><meter min={0} max={maxScoreCount} value={+n}>{n}</meter><span>{n}</span></div>)}</div>}
   {preview?<button className="secondary" onClick={()=>{setPicks([]);setGame({room:today(),round:null,community:null,postId:null});}}>Replay this demo</button>:<>
    <button className="primary" onClick={()=>{void navigator.clipboard.writeText(share).then(()=>setCopied(true)).catch(()=>setError('Select and copy the score text below.'));}}>{copied?'Copied!':'Copy my score'}</button>{' '}
    {game?.postId&&<button className="secondary" onClick={()=>navigateTo('https://www.reddit.com/comments/'+game.postId!.replace(/^t3_/,''))}>Open comments</button>}
    {error&&<pre>{share}</pre>}
   </>}
 </section>}
 {error&&<p role="alert">{error}</p>}
 </>}
 </main>;
}
createRoot(document.getElementById('root')!).render(<App/>);

import { Hono } from 'hono';
import { context, redis } from '@devvit/web/server';
import { score, today } from '../../shared/puzzle';
export const api = new Hono();
type Round={ picks:number[]; score:number; streak:number };
const key=(day:string)=>`murmur:${context.subredditName||'test'}:${day}`;
const player=(day:string)=>`${key(day)}:player:${context.userId}`;
async function stats(day:string){
  const [scores, starts] = await Promise.all([redis.hGetAll(key(day)+':scores'),redis.hGetAll(key(day)+':starts')]);
  return {scores,starts};
}
api.get('/room',async c=>{
  const room=today();
  const saved=context.userId?await redis.get(player(room.day)):null;
  return c.json({room, round:saved?JSON.parse(saved) as Round:null, community:saved?await stats(room.day):null, postId:context.postId??null});
});
api.post('/round',async c=>{
  const room=today();
  const body:unknown=await c.req.json().catch(()=>null);
  if(!body||typeof body!=='object'||!('day' in body)||body.day!==room.day||!('picks' in body)||!Array.isArray(body.picks)||body.picks.length!==room.taps)
    return c.json({error:'This room has reset or the round is incomplete.'},400);
  const picks=body.picks as number[];
  const result=score(room,picks);
  if(result===null)return c.json({error:'A tap selected an invalid or already-heard tile.'},400);
  if(!context.userId)return c.json({round:{score:result,picks,streak:0},community:null});
  const old=await redis.get(player(room.day));
  if(old)return c.json({round:JSON.parse(old) as Round,community:await stats(room.day)});
  const yesterday=new Date(room.day+'T00:00:00Z');
  yesterday.setUTCDate(yesterday.getUTCDate()-1);
  const prev=await redis.get(player(yesterday.toISOString().slice(0,10)));
  const round={score:result,picks,streak:(prev?(JSON.parse(prev) as Round).streak:0)+1};
  const created=await redis.set(player(room.day),JSON.stringify(round),{nx:true});
  if(!created) {
    const winner=await redis.get(player(room.day));
    if(winner)return c.json({round:JSON.parse(winner) as Round,community:await stats(room.day)});
    return c.json({error:'Could not save your score. Please retry.'},503);
  }
  await Promise.all([redis.hIncrBy(key(room.day)+':scores',String(result),1),redis.hIncrBy(key(room.day)+':starts',String(picks[0]),1)]);
  return c.json({round,community:await stats(room.day)});
});

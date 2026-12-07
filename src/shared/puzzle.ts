export const SIZE = 7;
export const MARKS = ['↑','→','↓','←','✦'];
const VECTORS = [[-1,0],[0,1],[1,0],[0,-1]];
export type Room = { day: string; tiles: number[]; taps: number; par: number };
export function dayKey(date = new Date()) { return date.toISOString().slice(0,10); }
export function spread(tiles: number[], start: number, heard = new Set<number>()) {
  const wave = new Set(heard);
  if (!Number.isInteger(start) || start < 0 || start >= SIZE*SIZE || wave.has(start)) return wave;
  const queue = [start];
  wave.add(start);
  for (let i=0;i<queue.length;i++) {
    const n=queue[i]!;
    VECTORS.forEach(([dr,dc],dir) => {
      const row=Math.floor(n/SIZE)+dr!, col=n%SIZE+dc!;
      if (row<0 || row>=SIZE || col<0 || col>=SIZE) return;
      const next=row*SIZE+col;
      if (!wave.has(next) && (tiles[n]===4 || tiles[next]===4 || tiles[next]===(dir+2)%4)) {
        wave.add(next);queue.push(next);
      }
    });
  }
  return wave;
}
export function generate(day: string): Room {
  const weekday=new Date(day+'T00:00:00Z').getUTCDay();
  const taps=weekday===0 || weekday===6 ? 3 : weekday===1 ? 1 : 2;
  let state=2166136261;
  for (const c of day) state=Math.imul(state^c.charCodeAt(0),16777619)>>>0;
  const rand=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return state>>>0;};
  let tiles:number[] = [], best=0;
  for(let tries=0; tries<12; tries++){
    tiles=Array.from({length:SIZE*SIZE},()=>rand()%4);
    if(taps===3) for(let j=0;j<2;j++) {
      const n=(1+rand()%5)*SIZE+1+rand()%5;
      tiles[n]=4;
    }
    const masks=tiles.map((_,n)=>[...spread(tiles,n)].reduce((mask,i)=>mask|(1n<<BigInt(i)),0n));
    const bits=(m:bigint)=>{let n=0;while(m){m&=m-1n;n++;}return n;};
    best=0;
    for(let i=0;i<masks.length;i++){
      const a=masks[i]!;
      if(taps===1){best=Math.max(best,bits(a));continue;}
      for(let j=i+1;j<masks.length;j++){
        const b=a|masks[j]!;
        if(taps===2){best=Math.max(best,bits(b));continue;}
        for(let k=j+1;k<masks.length;k++)best=Math.max(best,bits(b|masks[k]!));
      }
    }
    if(best>= (taps===1?10:taps===2?18:24) && best<48)break;
  }
  return {day,tiles,taps,par:best};
}
export function score(room:Room,picks:number[]){
  let heard=new Set<number>();
  for (const n of picks) {
    if (!Number.isInteger(n) || n<0 || n>=49 || heard.has(n)) return null;
    heard=spread(room.tiles,n,heard);
  }
  return heard.size;
}
let memo: Room|undefined;
export function today(day=dayKey()){if(memo?.day!==day)memo=generate(day);return memo;}

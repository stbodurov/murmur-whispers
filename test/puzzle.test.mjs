import test from 'node:test';
import assert from 'node:assert/strict';
import {generate,score,spread} from '../src/shared/puzzle.ts';
test('the room is deterministic and has the intended weekly budget',()=>{
  let day=new Date('2026-12-07T00:00:00Z');
  for(const taps of [1,2,2,2,2,3,3]){
    const iso=day.toISOString().slice(0,10), room=generate(iso);
    assert.deepEqual(room,generate(iso));assert.equal(room.taps,taps);
    assert.equal(room.tiles.length,49);assert.ok(room.par>=10 && room.par<=49);
    assert.equal(room.tiles.includes(4),taps===3);
    day.setUTCDate(day.getUTCDate()+1);
  }
});
test('tiles hear toward the speaker, no wraps or diagonals',()=>{
  const board=Array(49).fill(3);
  assert.deepEqual([...spread(board,0)],Array.from({length:7},(_,i)=>i));
  assert.deepEqual([...spread(board,6)],[6]);
  board[0]=4;assert.ok(spread(board,0).has(7));
});
test('validation rejects illegal and repeated taps',()=>{
  const room=generate('2026-12-07');
  assert.equal(score(room,[-1]),null);assert.equal(score(room,[49]),null);
  assert.equal(score(room,[0,0]),null);
  assert.ok(score(room,[0])>0);
});
test('Monday par is actually attainable',()=>{
  const room=generate('2026-12-07');
  assert.equal(Math.max(...room.tiles.map((_,n)=>score(room,[n]))),room.par);
});

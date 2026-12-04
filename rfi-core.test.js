import test from 'node:test';
import assert from 'node:assert/strict';
import {parseChainage,formatChainage,mergeIntervals,missingIntervals,intervalsOverlap,isVariantDLengthValid,unionLength,canTransition} from './rfi-core.js';

test('chainage parses and formats consistently',()=>{
  assert.equal(parseChainage('10+025'),10025);
  assert.equal(parseChainage('10+000'),10000);
  assert.equal(parseChainage('3+100'),3100);
  assert.equal(parseChainage('10+1000'),Number.NaN);
  assert.equal(formatChainage(10025),'10+025');
});
test('coverage identifies uncovered lower-layer spans',()=>{
  assert.deepEqual(missingIntervals([[0,500],[700,1000]],0,1000),[[500,700]]);
  assert.deepEqual(missingIntervals([[0,200],[300,400],[600,900]],100,800),[[200,300],[400,600]]);
});
test('approved union counts overlaps once and coalesces touching stretches',()=>{
  assert.deepEqual(mergeIntervals([[0,300],[250,500],[500,650]]),[[0,650]]);
  assert.equal(unionLength([[0,300],[250,500],[500,650]]),650);
});
test('interval overlap uses half-open chainage ranges',()=>{
  assert.equal(intervalsOverlap(0,100,99,200),true);
  assert.equal(intervalsOverlap(0,100,100,200),false);
});
test('Variant D permits 100m and shorter exact gap fills only',()=>{
  const approved=[[0,500],[700,1000]];
  assert.equal(isVariantDLengthValid(0,100,approved),true);
  assert.equal(isVariantDLengthValid(500,550,approved),false);
  assert.equal(isVariantDLengthValid(500,550,[[0,500],[550,1000]]),true);
  assert.equal(isVariantDLengthValid(550,600,[[0,500],[600,1000]]),false);
});
test('role state machine restricts approval transitions',()=>{
  assert.equal(canTransition('engineer','inspected','approved'),true);
  assert.equal(canTransition('contractor','inspected','approved'),false);
  assert.equal(canTransition('engineer','submitted','approved'),false);
  assert.equal(canTransition('contractor','draft','submitted'),true);
});

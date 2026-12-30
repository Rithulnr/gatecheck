const test = require('node:test');
const assert = require('node:assert/strict');
const check = require('./site/budget');
test('default window', () => assert.equal(check(250000,92,9990,48).balance,110));
test('spike blocks release', () => assert.equal(check(250000,92,9990,210).pass,false));
test('boundary is inclusive', () => assert.equal(check(1000,1,9990,0).pass,true));
test('fractional failures round down', () => assert.equal(check(999,0,9990,1).allowance,0));
test('100% goal', () => assert.equal(check(10,0,10000,1).balance,-1));
test('invalid counts', () => {
  for (const value of [0,-1,2.5,NaN,Infinity,10000000001]) {
    assert.throws(() => check(value,0,9990,0), RangeError);
  }
  assert.throws(() => check(20,19,9990,2), RangeError);
  assert.throws(() => check(20,21,9990,0), RangeError);
});

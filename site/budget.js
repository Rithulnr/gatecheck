'use strict';

// Budget is measured in requests. Use integer basis points and round down.
function evaluateRelease(total, failed, target, projected) {
  if (![total, failed, projected].every(Number.isSafeInteger) ||
      total < 1 || total > 1e10 || failed < 0 || failed > total || projected < 0 ||
      projected > total - failed || !Number.isInteger(target) || target < 1 || target > 10000) {
    throw new RangeError('Use whole counts up to 10 billion. Observed and projected failures together cannot exceed total requests.');
  }
  const allowance = Math.floor(total * (10000 - target) / 10000);
  const balance = allowance - failed - projected;
  return { allowance, balance, pass: balance >= 0,
    observed: (1 - failed / total) * 100, remaining: allowance - failed };
}
if (typeof module !== 'undefined') module.exports = evaluateRelease;

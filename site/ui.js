'use strict';
const byId = id => document.getElementById(id);
const form = byId('planner');
const fmt = n => n.toLocaleString('en-US');
function render() {
  const data = Object.fromEntries([...new FormData(form)].map(([k,v]) => [k, Number(v)]));
  const {total, failed, target, projected} = data;
  try {
    if (!form.checkValidity()) throw Error('Check the request counts.');
    const result = evaluateRelease(total, failed, target, projected);
    const {balance, pass, observed, allowance, remaining} = result;
    byId('details').hidden = false;
    byId('state').textContent = pass ? '✓  WITHIN BUDGET' : '×  HOLD RELEASE';
    document.body.classList.toggle('blocked', !pass);
    byId('value').textContent = fmt(Math.abs(balance));
    byId('unit').textContent = pass ? 'failures left after release' : 'failures over budget';
    byId('observed').textContent = observed.toFixed(4) + '%';
    byId('allowed').textContent = fmt(allowance);
    byId('before').textContent = fmt(remaining);
    const scale = Math.max(allowance, failed + projected, 1);
    byId('used').style.width = (100 * failed / scale) + '%';
    byId('future').style.width = (100 * projected / scale) + '%';
    return {inputs: data, targetUnit:'basis points', result};
  } catch (e) {
    byId('details').hidden = true;
    byId('state').textContent = e.message;
  }
}
form.oninput = render;
form.onreset = () => setTimeout(render, 0);
byId('stress').onclick = () => {
  form.elements.projected.value = 210;
  render();
};
byId('download').onclick = () => {
  const report = render();
  if (!report) return;
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], {type:'application/json'}));
  link.download = 'decision.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
render();

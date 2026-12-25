const $ = id => document.getElementById(id), out = $('out');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels = { supported: 'Supported', false: 'False', needs_context: 'Needs context', unverifiable: 'Unverifiable' };
const examples = [
  { t: 'The Great Wall of China is visible from space', c: 'The Great Wall of China is visible from space with the naked eye.', u: '' },
  { t: 'Humans only use 10% of their brains', c: 'Humans only use 10% of their brains.', u: '' },
  { t: 'Lightning never strikes the same place twice', c: 'Lightning never strikes the same place twice.', u: '' }
];
const placeholder = out.innerHTML;
$('ex').innerHTML = examples.map((e, i) => `<button type="button" class="example" data-i="${i}">${esc(e.t)}<span>→</span></button>`).join('');
$('ex').onclick = e => { const b = e.target.closest('.example'); if (!b) return; const x = examples[b.dataset.i]; $('claim').value = x.c; $('url').value = x.u; $('claim').focus(); sync(); };
const sync = () => { $('clear').hidden = !($('claim').value || $('url').value); $('claim').style.height = 'auto'; $('claim').style.height = Math.max(120, $('claim').scrollHeight) + 'px'; };
$('claim').oninput = $('url').oninput = sync;
$('claim').onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) $('f').requestSubmit(); };
$('clear').onclick = () => { $('claim').value = ''; $('url').value = ''; out.innerHTML = placeholder; sync(); };
const steps = ['Reading the linked page', 'Searching for corroboration', 'Weighing the evidence'];
const loadingHtml = n => `<div class="loading"><h3>Investigating…</h3>${steps.map((s, i) => `<div class="step ${i < n ? 'done' : i === n ? 'on' : ''}"><i></i>${s}</div>`).join('')}</div>`;
const safe = u => /^https?:\/\//.test(u) ? u : '#';
$('f').onsubmit = async e => {
  e.preventDefault();
  const btn = $('go'); btn.disabled = true;
  let n = 0; out.innerHTML = loadingHtml(n);
  const timer = setInterval(() => { n = Math.min(n + 1, steps.length - 1); out.innerHTML = loadingHtml(n); }, 15000);
  try {
    const r = await fetch('/api/investigate', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ claim: $('claim').value, url: $('url').value }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error);
    const srcs = d.sources || [];
    out.innerHTML = `<div class="verdict"><div class="vtop"><span class="badge ${esc(d.verdict)}">${esc(labels[d.verdict] || d.verdict)}</span><span class="vmeta">${srcs.length} sources · ${esc(new Date(d.checkedAt).toLocaleDateString())} · ${esc(d.elapsed)}s</span></div>
      <h2>${esc(d.headline)}</h2><p>${esc(d.summary)}</p>
      <div class="claim"><small>Checked claim</small>${esc(d.claim)}</div></div>
      <h3 class="st">Key sources</h3><p class="stsub">Pages the verdict is based on</p>
      ${srcs.map((s, i) => `<a class="src" href="${esc(safe(s.url))}" target="_blank" rel="noopener"><div class="n">${i + 1}</div><b>${esc(s.title)}</b><span>${esc(s.note)}</span><code>${esc(s.url)}</code></a>`).join('')}`;
  } catch (err) { out.innerHTML = `<p class="err">${esc(err.message || 'Something went wrong')}</p>`; }
  clearInterval(timer); btn.disabled = false;
};

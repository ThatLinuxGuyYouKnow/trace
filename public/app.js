const $ = id => document.getElementById(id), out = $('out');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels = { supported: 'Supported', false: 'False', needs_context: 'Needs context', unverifiable: 'Unverifiable' };
$('clear').onclick = () => { $('claim').value = ''; $('url').value = ''; out.innerHTML = '<p class="empty">Results appear here.</p>'; };
$('f').onsubmit = async e => {
  e.preventDefault();
  const btn = $('go'); btn.disabled = true;
  out.innerHTML = '<p class="empty"><span class="spin"></span>Reading sources and weighing evidence…</p>';
  try {
    const r = await fetch('/api/investigate', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ claim: $('claim').value, url: $('url').value }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error);
    const safe = u => /^https?:\/\//.test(u) ? u : '#';
    out.innerHTML = `<div class="pills"><span class="pill ${esc(d.verdict)}">${labels[d.verdict]}</span><span class="pill">${d.sources.length} sources</span><span class="meta">${esc(new Date(d.checkedAt).toLocaleDateString())} · ${d.elapsed}s</span></div>
      <div class="claim"><small>Checked claim</small>${esc(d.claim)}</div>
      <h2>${esc(d.headline)}</h2><p class="sub">${esc(d.summary)}</p>
      <h3>Key sources</h3>${d.sources.map(s => `<a class="src" href="${esc(safe(s.url))}" target="_blank" rel="noopener"><b>${esc(s.title)}</b><span>${esc(s.note)}</span><code>${esc(s.url)}</code></a>`).join('')}`;
  } catch (err) { out.innerHTML = `<p class="err">${esc(err.message)}</p>`; }
  btn.disabled = false;
};

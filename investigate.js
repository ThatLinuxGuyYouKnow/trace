const FIRECRAWL = 'https://api.firecrawl.dev/v2';
const GATEWAY = 'https://ai-gateway.vercel.sh/v1/chat/completions';
export const MODEL = 'nvidia/nemotron-3.5-lightning-free';
const VERDICTS = ['supported', 'false', 'needs_context', 'unverifiable'];

async function post(url, key, body) {
  const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` }, body: JSON.stringify(body), signal: AbortSignal.timeout(90000) });
  const t = await r.text();
  if (!r.ok) throw new Error(`${new URL(url).host} ${r.status}: ${t.slice(0, 200)}`);
  return JSON.parse(t);
}

export function parseVerdict(text) {
  const s = text.replace(/<think>[\s\S]*?<\/think>/g, '');
  const m = s.match(/\{[\s\S]*\}/);
  if (!m) throw new Error('Model returned no JSON');
  const o = JSON.parse(m[0]);
  if (!VERDICTS.includes(o.verdict)) o.verdict = 'unverifiable';
  o.sources = Array.isArray(o.sources) ? o.sources : [];
  return o;
}

export async function investigate({ claim, url }, env) {
  const fcKey = env.FIRE_CRAWL_API_KEY, aiKey = env.VERCEL_API_KEY;
  if (!fcKey || !aiKey) throw new Error('Missing FIRE_CRAWL_API_KEY or VERCEL_API_KEY');
  const t0 = Date.now();
  const docs = [];
  let page = null;
  if (url) {
    const r = await post(`${FIRECRAWL}/scrape`, fcKey, { url, formats: ['markdown'], onlyMainContent: true });
    const d = r.data || {};
    page = { url, title: d.metadata?.title || url, text: (d.markdown || '').slice(0, 6000) };
    docs.push(page);
  }
  const query = (claim || page.title).slice(0, 200);
  try {
    const r = await post(`${FIRECRAWL}/search`, fcKey, { query, limit: 4, scrapeOptions: { formats: ['markdown'], onlyMainContent: true } });
    for (const d of Array.isArray(r.data) ? r.data : r.data?.web || []) {
      if (d.url === url) continue;
      docs.push({ url: d.url, title: d.title || d.metadata?.title || d.url, text: (d.markdown || d.description || '').slice(0, 2500) });
    }
  } catch (e) { if (!page) throw e; }
  if (!docs.length) throw new Error('No evidence could be gathered.');

  const evidence = docs.map((d, i) => `[${i + 1}] ${d.title}\nURL: ${d.url}\n${d.text}`).join('\n\n---\n\n');
  const prompt = `You are Trace, a careful misinformation investigator. Judge the claim using ONLY the evidence below. ${claim ? '' : 'No explicit claim was given; extract the main factual claim from source [1].'}

CLAIM: ${claim || '(derive from the linked page)'}
${url ? `LINKED PAGE: ${url}\n` : ''}
EVIDENCE:
${evidence}

Reply with ONLY a JSON object:
{"claim": "the claim checked, one sentence", "verdict": "supported|false|needs_context|unverifiable", "headline": "one-sentence plain finding", "summary": "2-3 sentences explaining the reasoning", "sources": [{"index": 1, "note": "what this source shows"}]}
Only cite indexes that exist. Do not invent facts.`;
  const ai = await post(GATEWAY, aiKey, { model: MODEL, messages: [{ role: 'user', content: prompt }], temperature: 0.1 });
  const out = parseVerdict(ai.choices?.[0]?.message?.content || '');
  out.sources = out.sources.filter(s => docs[s.index - 1]).map(s => {
    const d = docs[s.index - 1];
    return { title: d.title, url: d.url, note: s.note || '' };
  });
  if (!out.sources.length) out.sources = docs.map(d => ({ title: d.title, url: d.url, note: '' }));
  out.claim = out.claim || claim;
  out.model = MODEL;
  out.elapsed = Math.round((Date.now() - t0) / 100) / 10;
  out.checkedAt = new Date().toISOString();
  return out;
}

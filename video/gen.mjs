import fs from 'fs';
const meta = JSON.parse(fs.readFileSync('work/meta.json'));
// captions: split into sentences, time proportional to word count
const caps = [];
for (const m of meta) {
  const parts = m.text.match(/[^.]+\.?/g).map(s => s.trim()).filter(Boolean);
  const words = parts.map(p => p.split(/\s+/).length), tot = words.reduce((a, b) => a + b, 0);
  let t = m.start;
  parts.forEach((p, i) => { const d = m.dur * words[i] / tot; caps.push({ text: p, start: +t.toFixed(2), dur: +(d + (i === parts.length - 1 ? 0.3 : 0.05)).toFixed(2) }); t += d; });
}
if (caps.some(c => /[—–]/.test(c.text))) throw new Error('dash in captions');
const capHtml = caps.map((c, i) => `<div id="cap${i}" class="clip cap" data-start="${c.start}" data-duration="${c.dur}" data-track-index="9"><span>${c.text}</span></div>`).join('\n');
const capJs = caps.map((c, i) => `tl.fromTo("#cap${i} span",{opacity:0,y:10},{opacity:1,y:0,duration:0.2,ease:"power2.out"},${c.start});`).join('\n');
const TOTAL = 61.5;
const html = `<!doctype html>
<html lang="en"><head><meta charset="UTF-8"/><meta name="viewport" content="width=1920, height=1080"/>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
:root{--blue:#2563eb;--blue-d:#1e40af;--blue-xl:#eff5ff;--ink:#0f172a;--mute:#5b6b85}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1920px;height:1080px;overflow:hidden;background:#fff}
#root{position:relative;width:1920px;height:1080px;background:#fff;font-family:Inter,sans-serif;color:var(--ink);overflow:hidden}
.scene{position:absolute;inset:0;background:#fff}
.blue{background:linear-gradient(135deg,#2563eb,#1e40af)}
.center{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.big{font-size:128px;font-weight:900;letter-spacing:-0.04em;line-height:1.02}
.mid{font-size:76px;font-weight:900;letter-spacing:-0.03em;line-height:1.1}
.acc{color:var(--blue)}
.small{font-size:30px;color:var(--mute);margin-top:28px;font-weight:400}
#stat{font-size:420px;font-weight:900;color:#fff;letter-spacing:-0.06em;line-height:.9}
#stage{position:absolute;left:0;top:0;width:1920px;height:1080px;transform-origin:0 0;background:#fff}
#stage img{position:absolute;left:0;top:0;width:1920px;height:1080px}
#ring{position:absolute;border:4px solid var(--blue);border-radius:26px;box-shadow:0 0 0 9999px rgba(15,23,42,0);opacity:0}
.cap{position:absolute;left:0;right:0;bottom:92px;display:flex;justify-content:center;pointer-events:none;z-index:50}
.cap span{background:rgba(15,23,42,.88);color:#fff;font-size:40px;font-weight:700;padding:14px 30px;border-radius:16px;max-width:1500px;text-align:center;line-height:1.25}
#tag{position:absolute;top:56px;left:0;right:0;display:flex;justify-content:center;z-index:40}
#tag span{background:var(--blue);color:#fff;font-size:28px;font-weight:700;padding:10px 24px;border-radius:999px;letter-spacing:.02em}
#end .logo{width:170px;height:170px;border-radius:44px;background:#fff;display:flex;align-items:center;justify-content:center}
#end .logo img{width:120px;height:120px}
.chips{display:flex;gap:18px;margin-top:54px}
.chips span{background:rgba(255,255,255,.14);border:2px solid rgba(255,255,255,.5);color:#fff;font-size:30px;font-weight:700;padding:12px 28px;border-radius:999px}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="1920" data-height="1080">

<div id="s1" class="scene center clip" data-start="0" data-duration="4.2" data-track-index="1"><div id="s1a" class="big">A claim spreads in seconds.</div><div id="s1b" class="big acc">Checking takes hours.</div></div>

<div id="s2" style="opacity:0" class="scene blue center clip" data-start="3.78" data-duration="7.5" data-track-index="2"><div id="stat">6×</div><div id="s2t" class="mid" style="color:#fff;margin-top:20px">False stories reach people faster than true ones</div><div id="s2s" class="small" style="color:#bfdbfe">MIT study of Twitter, published in Science, 2018</div></div>

<div id="s3" style="opacity:0" class="scene center clip" data-start="10.9" data-duration="5.4" data-track-index="3"><div id="s3a" class="big">One tap to share.</div><div id="s3b" class="mid acc" style="margin-top:34px">A search, a second tab and patience to check.</div></div>

<div id="app" style="opacity:0" class="scene clip" data-start="15.9" data-duration="37.4" data-track-index="4">
  <div id="stage">
    <img src="assets/shots/1-empty.png"/>
    <img id="i2" src="assets/shots/2-claim.png" style="opacity:0"/>
    <img id="i3" src="assets/shots/3-both.png" style="opacity:0"/>
    <img id="i4" src="assets/shots/4-loading.png" style="opacity:0"/>
    <img id="i5" src="assets/shots/5-result.png" style="opacity:0"/>
    <img id="i6" src="assets/shots/6-inconclusive.png" style="opacity:0"/>
    <div id="ring"></div>
  </div>
  
</div>

<div id="end" style="opacity:0" class="scene blue center clip" data-start="52.9" data-duration="8.6" data-track-index="5"><div class="logo" id="elogo"><img src="assets/favicon.svg"/></div><div id="et" class="big" style="color:#fff;margin-top:34px">Trace</div><div id="es" class="mid" style="color:#dbeafe;margin-top:14px;font-size:56px">Verify before you share</div><div class="chips" id="chips"><span>Real sources</span><span>Verdict with reasons</span><span>Says inconclusive</span></div></div>

<div id="caps" data-track-kind="captions">${capHtml}</div>
<audio id="vo" src="assets/narration.wav" data-start="0" data-duration="${TOTAL}" data-track-index="20"></audio>
</div>
<script>
window.__timelines = window.__timelines || {};
const tl = gsap.timeline({ paused: true });
const E="power3.out";
// story
tl.fromTo("#s1a",{opacity:0,y:40},{opacity:1,y:0,duration:.5,ease:E},0.1);
tl.fromTo("#s1b",{opacity:0,y:40},{opacity:1,y:0,duration:.5,ease:E},1.1);
tl.fromTo("#s2",{opacity:0},{opacity:1,duration:.4},3.78);
tl.fromTo("#stat",{opacity:0,scale:.7},{opacity:1,scale:1,duration:.7,ease:"back.out(1.6)",transformOrigin:"50% 50%"},3.9);
tl.fromTo("#s2t",{opacity:0,y:30},{opacity:1,y:0,duration:.5,ease:E},4.9);
tl.fromTo("#s2s",{opacity:0},{opacity:1,duration:.5},6.8);
tl.fromTo("#s3",{opacity:0},{opacity:1,duration:.4},10.9);
tl.fromTo("#s3a",{opacity:0,y:40},{opacity:1,y:0,duration:.5,ease:E},11.0);
tl.fromTo("#s3b",{opacity:0,y:30},{opacity:1,y:0,duration:.5,ease:E},12.6);
// app scene
tl.fromTo("#app",{opacity:0},{opacity:1,duration:.5},15.9);
tl.set("#stage",{scale:1,x:0,y:0},15.9);
const cam=(t,d,s,cx,cy,sy=540)=>tl.to("#stage",{scale:s,x:960-cx*s,y:sy-cy*s,duration:d,ease:"power3.inOut"},t);
// claim field zoom, claim types in
cam(19.7,0.9,2.0,500,470,400);
tl.to("#i2",{opacity:1,duration:.4},20.2);
// link field
cam(21.7,0.8,2.2,500,505,400);
tl.to("#i3",{opacity:1,duration:.4},22.1);
// pull back, loading
cam(25.0,0.9,1,960,540);
tl.fromTo("#i4",{opacity:0},{opacity:1,duration:.3},25.7);
cam(26.2,1.2,1.3,1160,450,430);
// result
tl.fromTo("#i5",{opacity:0},{opacity:1,duration:.5},34.4);
cam(34.4,0.9,1.25,1164,450,420);
// inconclusive
tl.fromTo("#i6",{opacity:0},{opacity:1,duration:.5},43.1);
cam(43.1,0.9,1.25,1164,450,420);
cam(49.5,1.5,1,960,540);
tl.to("#app",{opacity:0,duration:.4},52.9);
// end
tl.fromTo("#end",{opacity:0},{opacity:1,duration:.5},52.9);
tl.fromTo("#elogo",{scale:.6,opacity:0},{scale:1,opacity:1,duration:.6,ease:"back.out(1.6)"},53.2);
tl.fromTo("#et",{opacity:0,y:30},{opacity:1,y:0,duration:.5,ease:E},53.6);
tl.fromTo("#es",{opacity:0,y:30},{opacity:1,y:0,duration:.5,ease:E},54.4);
tl.fromTo("#chips span",{opacity:0,y:20},{opacity:1,y:0,duration:.4,stagger:.2,ease:E},56.5);
${capJs}
window.__timelines["main"] = tl;
</script></body></html>`;
fs.writeFileSync('demo/index.html', html);

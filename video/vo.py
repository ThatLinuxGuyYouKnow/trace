import json, numpy as np, soundfile as sf, os
from kokoro_onnx import Kokoro
M=os.path.expanduser("~/.cache/kokoro-onnx/")
k=Kokoro(M+"kokoro-v1.0.onnx",M+"voices-v1.0.bin")
S=[
"A claim takes seconds to spread. Checking it takes hours.",
"A well known MIT study of Twitter found that false stories reach people about six times faster than true ones.",
"Sharing takes one tap. Checking takes a search, a second tab, and patience.",
"This is Trace. It investigates a claim and shows its sources.",
"Paste the claim you saw.",
"Add the link, if you have one. Trace reads that page first.",
"Then it verifies before it reports. Firecrawl reads the page and searches the web for outside sources. Nothing is judged from memory.",
"The model, Nemotron through the Vercel AI Gateway, may only use that evidence. Here the claim is false, and every source is listed.",
"When the evidence is thin, Trace says so. This rumor names no bridge and matches nothing, so the result is unverifiable. Trace does not guess.",
"Trace. Real sources, a clear verdict, and honesty about what it cannot confirm. Built for Slay Hacks.",
]
GAP=0.45; out=[]; meta=[]; t=0.0
for i,s in enumerate(S):
    a,sr=k.create(s,voice="af_heart",speed=1.0,lang="en-us"); a=np.asarray(a)
    d=len(a)/sr; meta.append({"i":i,"text":s,"start":round(t,2),"dur":round(d,2)})
    out+= [a, np.zeros(int(GAP*sr),dtype=a.dtype)]; t+=d+GAP
sf.write("work/narration.wav",np.concatenate(out),sr)
json.dump(meta,open("work/meta.json","w"),indent=1); print(json.dumps(meta,indent=1),t)

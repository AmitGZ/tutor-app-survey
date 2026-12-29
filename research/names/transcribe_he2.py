import json, re, os
from faster_whisper import WhisperModel
here = os.path.dirname(os.path.abspath(__file__))
names = json.load(open(os.path.join(here, "candidates.json")))
model = WhisperModel("small", device="cpu", compute_type="int8")
def hear(p, lang):
    segs, _ = model.transcribe(p, language=lang, beam_size=5, condition_on_previous_text=False)
    t = " ".join(s.text.strip() for s in segs).strip()
    m = re.search(r"(?:קוראים לה|קוראים לו|called)\s*(.*)$", t)
    return (m.group(1) if m else t).strip(" .!?,\"'")
out = []
for n in names:
    a = os.path.join(here, "audio", n["id"])
    r = {"id": n["id"], "he2_from_latin": hear(a + ".he2_lat.aiff", "he"), "en2_from_he_voice": hear(a + ".he2_lat.aiff", "en"), "he2_from_he": hear(a + ".he2_he.aiff", "he")}
    out.append(r); print(json.dumps(r, ensure_ascii=False), flush=True)
json.dump(out, open(os.path.join(here, "heard_he2.json"), "w"), ensure_ascii=False, indent=1)

"""Listening test: what a speech model hears when each name is said in a sentence.

English voices (US and UK) say "The app is called X." and are transcribed as English.
The Hebrew voice says the sentence in Hebrew with the name (a) in Latin letters, as a Hebrew speaker
would read it off a phone, and (b) in Hebrew letters. Both are transcribed as Hebrew, and (a) also as English.
"""
import json, re, sys, os
from faster_whisper import WhisperModel

here = os.path.dirname(os.path.abspath(__file__))
names = json.load(open(os.path.join(here, "candidates.json")))
model = WhisperModel(sys.argv[1] if len(sys.argv) > 1 else "small", device="cpu", compute_type="int8")

def hear(path, lang):
    segs, _ = model.transcribe(path, language=lang, beam_size=5, vad_filter=False, condition_on_previous_text=False)
    return " ".join(s.text.strip() for s in segs).strip()

def after(text, keys):
    for k in keys:
        m = re.search(k + r"\s*(.*)$", text, flags=re.I)
        if m:
            return m.group(1).strip(" .!?,\"'")
    return text.strip(" .!?,\"'")

out = []
for n in names:
    i = n["id"]
    a = os.path.join(here, "audio", i)
    r = {"id": i, "latin": n["latin"], "he": n["he"]}
    r["en_us"] = after(hear(a + ".en_sam.aiff", "en"), ["called"])
    r["en_uk"] = after(hear(a + ".en_dan.aiff", "en"), ["called"])
    r["he_from_latin"] = after(hear(a + ".he_lat.aiff", "he"), ["נקראת", "נקרא"])
    r["en_from_he_voice"] = after(hear(a + ".he_lat.aiff", "en"), ["called", "is", "Nikret", "nikret"])
    r["he_from_he"] = after(hear(a + ".he_he.aiff", "he"), ["נקראת", "נקרא"])
    out.append(r)
    print(json.dumps(r, ensure_ascii=False), flush=True)
json.dump(out, open(os.path.join(here, "heard.json"), "w"), ensure_ascii=False, indent=1)

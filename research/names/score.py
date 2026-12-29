"""Scores every name, then runs a seeded knockout tournament of the top 16.

Say, Meaning, Character and Free are my judgments (0-5). Hear comes from the listening test:
each of 4 listens (US voice, UK voice, Hebrew voice heard as English, Hebrew voice heard as Hebrew)
scores 1 if the model wrote the name back exactly, 0.5 if it was one letter off or only split by a space.
"""
import json, re, unicodedata

S = {  # id: (say, meaning, character, free)
 "studly": (2,4,4,3), "klasso": (4,4,4,4), "lerno": (5,5,3,3), "nerdlo": (2,4,4,4), "teacho": (3,5,3,4),
 "lessonade": (3,5,5,3), "lessondash": (3,4,2,4), "lessonjam": (4,4,3,4), "teachbee": (4,5,4,4), "lessonfox": (4,4,4,4),
 "lessonaut": (2,4,3,4), "lessonleap": (3,4,2,4), "mori": (5,4,4,2), "kito": (5,3,4,3), "lamdo": (4,4,3,4),
 "klassi": (4,4,3,3), "nerdo": (4,4,4,3), "genio": (4,4,4,0), "quillo": (4,3,4,2), "tutti": (5,3,4,2),
 "lessa": (5,3,2,4), "lerni": (5,5,3,3), "studi": (4,5,2,2), "tichi": (4,3,3,4), "bello": (5,2,3,2),
 "skuli": (4,4,3,3), "owlo": (2,3,3,3), "edoo": (3,3,2,2), "smarto": (4,4,3,3), "tutorino": (4,5,5,4),
 "teachino": (3,4,3,4), "lumio": (4,2,3,0), "klassiko": (3,3,3,3), "brainy": (3,4,3,3), "pupi": (4,1,2,3),
 "tutoria": (3,5,2,1), "lessy": (5,3,3,3), "mentora": (4,4,2,2), "lamda": (4,3,2,1), "kitabo": (4,3,3,3),
 "lessonpop": (4,4,4,4), "teachpeach": (4,4,5,3), "tutorpad": (4,5,2,2), "lessonpad": (4,5,2,3), "teachpal": (4,5,2,3),
 "lessonbell": (4,4,2,4), "tutorbell": (4,4,3,3), "teachtap": (4,4,3,3), "studybee": (4,4,3,2), "pencilpal": (3,4,3,3),
 "brainbox": (4,3,3,2), "tutorpop": (4,4,4,3), "classbell": (4,4,2,3), "highfive": (5,2,4,1), "brighbell": (3,3,3,3),
 "booknook": (4,3,4,2), "teachtree": (3,3,3,3), "studystar": (3,4,2,2), "classclub": (3,3,2,2), "lessonlab": (4,4,2,1),
 "teachtime": (4,4,1,2), "tutortot": (3,3,3,4), "acely": (4,3,2,3), "lessonly": (4,5,2,0), "teachly": (4,5,2,0),
 "klasbook": (4,4,2,2), "momo": (5,1,3,1), "tutu": (5,2,3,1), "yallalearn": (3,4,4,3), "aplus": (4,4,2,1),
}
W = {"say": .25, "hear": .20, "meaning": .15, "character": .25, "free": .15}

def norm(s):
    s = unicodedata.normalize("NFKC", s).lower()
    return re.sub(r"[\s\-\.\'\"׳`’,!?]", "", s)

def lev(a, b):
    d = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        p, d[0] = d[0], i
        for j, cb in enumerate(b, 1):
            p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (ca != cb))
    return d[-1]

HALLUCINATION = re.compile(r"video|subscribe|watching|thank you|see you|goodbye|bye", re.I)
HE_EQUIV = str.maketrans({"ת": "ט", "כ": "ק", "ך": "ק", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ", "ע": "א"})

def strip_carrier(heard, hebrew):
    """The sentence was 'קוראים לה X': drop the words before the name (the model often glues 'la' onto it)."""
    t = heard.strip()
    if hebrew:
        t = re.sub(r"^.*?קוראים\s*", "", t)
        t = re.sub(r"^(לה\s+|ל)", "", t)
    else:
        t = re.sub(r"^\s*[kc]\w*\s*", "", t, flags=re.I)
        t = re.sub(r"^la\s*", "", t, flags=re.I)
    return t

def match(heard, target, hebrew=False):
    if heard is None: return None
    h, t = norm(heard), norm(target)
    if hebrew: h, t = h.translate(HE_EQUIV), t.translate(HE_EQUIV)
    if h == t: return 1.0
    if lev(h, t) <= 1 and len(t) > 3: return 0.5
    return 0.0

names = {n["id"]: n for n in json.load(open("candidates.json"))}
en = {r["id"]: r for r in json.load(open("heard.json"))}
he = {r["id"]: r for r in json.load(open("heard_he2.json"))}
rows = []
for i, n in names.items():
    e, h = en[i], he[i]
    he_en = h["en2_from_he_voice"]
    he_en = None if HALLUCINATION.search(he_en) else strip_carrier(he_en, False)
    listens = [match(e["en_us"], n["latin"]), match(e["en_uk"], n["latin"]),
               match(he_en, n["latin"]), match(strip_carrier(h["he2_from_he"], True), n["he"], True)]
    got = [x for x in listens if x is not None]
    hear = sum(got) / len(got) * 5
    say, meaning, character, free = S[i]
    total = W["say"] * say + W["hear"] * hear + W["meaning"] * meaning + W["character"] * character + W["free"] * free
    rows.append({"id": i, "latin": n["latin"], "he": n["he"], "kind": n["kind"], "say": say, "hear": round(hear, 2),
                 "listens": listens, "meaning": meaning, "character": character, "free": free, "total": round(total, 2),
                 "heard": {"us": e["en_us"], "uk": e["en_uk"], "he_voice_en": he_en if he_en is not None else "(model glitch)", "he_voice_he": strip_carrier(h["he2_from_he"], True)}})
rows.sort(key=lambda r: -r["total"])
json.dump(rows, open("scores.json", "w"), ensure_ascii=False, indent=1)
for k, r in enumerate(rows, 1):
    print(f'{k:2}. {r["latin"]:12} {r["total"]:.2f}  say {r["say"]} hear {r["hear"]:.1f} meaning {r["meaning"]} char {r["character"]} free {r["free"]}  | {r["heard"]["us"]} / {r["heard"]["uk"]} / {r["heard"]["he_voice_en"]} / {r["heard"]["he_voice_he"]}')

/* A short survey in Hebrew and English. First the questions for the person's role, saved on their own; then,
   if they want to help more, pairs of names (and later of designs). */
(function () {
  "use strict";

  var D = window.SURVEY_DATA;
  var NAMES = D.NAMES, DUELS = D.DUELS, QUESTIONS = D.QUESTIONS, T = D.T;

  var MAIN_KEY = "survey-v2-main";        // {id, role} once the questions were sent
  var NAMES_KEY = "survey-v2-names";      // set once the name pairs were sent
  var PENDING_KEY = "survey-v2-pending";  // answers that could not be sent yet

  function param(name) {
    try { return new URLSearchParams(location.search).get(name); } catch (e) { return null; }
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function randomId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
  }
  function endpoint() {
    try { var local = localStorage.getItem("survey-endpoint"); if (local) return local; } catch (e) { /* private mode */ }
    return window.SURVEY_ENDPOINT || "";
  }
  function store(key, value) { try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value); } catch (e) { /* private mode */ } }
  function read(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function readJson(key) { try { return JSON.parse(read(key) || "null"); } catch (e) { return null; } }

  // Pairs of names: every name at most twice, sides at random, and no name in two pairs in a row when avoidable.
  function makeDuels(n) {
    var pairs = [];
    for (var i = 0; i < NAMES.length; i++) for (var j = i + 1; j < NAMES.length; j++) pairs.push([NAMES[i].id, NAMES[j].id]);
    shuffle(pairs);
    var count = {}, out = [];
    pairs.forEach(function (p) {
      if (out.length < n && (count[p[0]] || 0) < 2 && (count[p[1]] || 0) < 2) {
        out.push(Math.random() < 0.5 ? p : [p[1], p[0]]);
        count[p[0]] = (count[p[0]] || 0) + 1; count[p[1]] = (count[p[1]] || 0) + 1;
      }
    });
    for (var k = 0; out.length < n && k < pairs.length; k++) if (out.indexOf(pairs[k]) < 0) out.push(pairs[k]);
    for (var a = 1; a < out.length; a++) {
      var prev = out[a - 1];
      if (out[a].some(function (x) { return prev.indexOf(x) >= 0; })) {
        for (var b = a + 1; b < out.length; b++) {
          if (!out[b].some(function (x) { return prev.indexOf(x) >= 0; })) { var t = out[a]; out[a] = out[b]; out[b] = t; break; }
        }
      }
    }
    return out.map(function (p) { return { a: p[0], b: p[1], pick: null, ms: 0 }; });
  }

  var ref = (param("ref") || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 30);
  var navLang = (navigator.language || "").toLowerCase();
  var lang = param("lang") === "en" || param("lang") === "he" ? param("lang")
    : (navLang.indexOf("he") === 0 || navLang.indexOf("iw") === 0 ? "he" : "en");

  var S = {
    id: randomId(),
    started: Date.now(),
    namesStarted: 0,
    role: null,
    answers: {},
    suggestion: "",
    contact: "",
    help: false,
    duels: makeDuels(DUELS),
    hardest: null,
    nameIdea: "",
    designContact: "",
    website: ""
  };
  var steps = [];
  var at = 0;
  var mode = "new";            // "new", "offerAgain" (answered the questions before), "done" (answered everything)
  var app = document.getElementById("app");
  var backBtn = document.getElementById("back");
  var bar = document.getElementById("progress");

  function t() { return T[lang]; }
  function nameById(id) { for (var i = 0; i < NAMES.length; i++) if (NAMES[i].id === id) return NAMES[i]; return null; }

  function buildSteps() {
    steps = mode === "offerAgain" ? ["offer"] : ["intro", "role"];
    if (mode !== "offerAgain") {
      (QUESTIONS[S.role] || []).forEach(function (q) { if (!q.final) steps.push("q:" + q.id); });
      steps.push("final", "offer");
    }
    if (S.help) {
      S.duels.forEach(function (_, i) { steps.push("duel:" + i); });
      steps.push("hardest", "namesFinal");
    }
    steps.push("thanks");
  }

  function el(tag, attrs, children) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "text") e.textContent = attrs[k];
      else if (k === "class") e.className = attrs[k];
      else if (k.indexOf("on") === 0) e.addEventListener(k.slice(2), attrs[k]);
      else e.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }

  function go(delta) {
    at = Math.max(0, Math.min(steps.length - 1, at + delta));
    render();
  }

  function heading(text, sub) {
    var h = el("h1", { text: text, tabindex: "-1" });
    var frag = [h];
    if (sub) frag.push(el("p", { class: "sub", text: sub }));
    return frag;
  }

  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = t().dir;
    Array.prototype.forEach.call(document.querySelectorAll(".lang"), function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-lang") === lang ? "true" : "false");
    });
    backBtn.textContent = (lang === "he" ? "→ " : "← ") + t().back;
  }

  function render() {
    applyLang();
    app.innerHTML = "";
    app.classList.remove("enter"); void app.offsetWidth; app.classList.add("enter");
    if (mode === "done") { backBtn.hidden = true; renderThanks(true); return; }
    var step = steps[at];
    // No way back past the questions once they were sent
    backBtn.hidden = at === 0 || step === "intro" || step === "offer" || step === "thanks" || steps[at - 1] === "offer";
    var last = steps.length - 1;
    bar.style.width = Math.round((Math.min(at, last) / last) * 100) + "%";

    if (step === "intro") renderIntro();
    else if (step === "role") renderRole();
    else if (step.indexOf("q:") === 0) renderQuestion(step.slice(2));
    else if (step === "final") renderFinal();
    else if (step === "offer") renderOffer();
    else if (step.indexOf("duel:") === 0) renderDuel(+step.slice(5));
    else if (step === "hardest") renderHardest();
    else if (step === "namesFinal") renderNamesFinal();
    else if (step === "thanks") renderThanks(false);

    var h = app.querySelector("h1");
    if (h && at > 0) h.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function renderIntro() {
    app.appendChild(el("div", { class: "hero", "aria-hidden": "true" }, [el("span"), el("span"), el("span")]));
    heading(t().introTitle, t().introText).forEach(function (n) { app.appendChild(n); });
    // The app is not out yet, so a few plain lines say what it will be.
    app.appendChild(el("div", { class: "idea" }, [
      el("p", { class: "idea-title", text: t().introListTitle }),
      el("ul", {}, t().introList.map(function (s) { return el("li", { text: s }); }))
    ]));
    app.appendChild(el("p", { class: "meta", text: t().introMeta }));
    app.appendChild(el("button", { class: "primary", type: "button", text: t().start, onclick: function () { go(1); } }));
  }

  function choiceList(opts, labelOf, isOn, onPick, radio) {
    var list = el("div", { class: "options", role: radio ? "radiogroup" : "group" });
    opts.forEach(function (o) {
      var b = el("button", { class: "option" + (radio ? " radio" : ""), type: "button" }, [
        el("span", { class: "tick", "aria-hidden": "true", text: "✓" }),
        el("span", { text: labelOf(o) })
      ]);
      if (radio) { b.setAttribute("role", "radio"); b.setAttribute("aria-checked", isOn(o) ? "true" : "false"); }
      else b.setAttribute("aria-pressed", isOn(o) ? "true" : "false");
      b.addEventListener("click", function () { onPick(o, b); });
      list.appendChild(b);
    });
    return list;
  }

  function renderRole() {
    heading(t().roleTitle, t().roleSub).forEach(function (n) { app.appendChild(n); });
    app.appendChild(choiceList(["tutor", "student", "parent", "other"], function (o) { return t().roles[o]; },
      function (o) { return S.role === o; },
      function (o, b) {
        if (S.role !== o) { S.role = o; S.answers = {}; buildSteps(); }
        b.setAttribute("aria-checked", "true");
        setTimeout(function () { go(1); }, 180);
      }, true));
  }

  function renderQuestion(id) {
    var q = (QUESTIONS[S.role] || []).filter(function (x) { return x.id === id; })[0];
    var text = t().q[id];
    var title = S.role === "parent" && text.tParent ? text.tParent : text.t;
    var hint = text.s || (q.max ? t().upTo(q.max) : q.type === "multi" ? t().multiHint : "");
    var parts = heading(title, hint);
    parts.forEach(function (n) { app.appendChild(n); });
    var subEl = parts[1];
    var opts = q.opts.filter(function (o) { return text.o[o]; });
    if (q.type === "one") {
      app.appendChild(choiceList(opts, function (o) { return text.o[o]; }, function (o) { return S.answers[id] === o; },
        function (o, b) {
          S.answers[id] = o;
          Array.prototype.forEach.call(b.parentNode.children, function (x) { x.setAttribute("aria-checked", "false"); });
          b.setAttribute("aria-checked", "true");
          setTimeout(function () { go(1); }, 180);
        }, true));
    } else {
      var chosen = (S.answers[id] || []).slice();
      var next = el("button", { class: "primary", type: "button", text: t().next });
      next.disabled = chosen.length === 0;
      var list = choiceList(opts, function (o) { return text.o[o]; }, function (o) { return chosen.indexOf(o) >= 0; },
        function (o) {
          if (!toggle(q, chosen, o) && subEl) { subEl.classList.remove("nudge"); void subEl.offsetWidth; subEl.classList.add("nudge"); }
          S.answers[id] = chosen.slice();
          sync();
        }, false);
      // Show the picks, and dim the rest once the most allowed are picked
      function sync() {
        Array.prototype.forEach.call(list.children, function (b, i) { b.setAttribute("aria-pressed", chosen.indexOf(opts[i]) >= 0 ? "true" : "false"); });
        list.classList.toggle("full", !!q.max && chosen.length >= q.max);
        next.disabled = chosen.length === 0;
      }
      sync();
      app.appendChild(list);
      next.addEventListener("click", function () { go(1); });
      app.appendChild(next);
    }
  }

  /** Picks or unpicks `o` among `chosen`, keeping the question's rules. False when the pick is over the limit. */
  function toggle(q, chosen, o) {
    var k = chosen.indexOf(o);
    if (k >= 0) { chosen.splice(k, 1); return true; }
    if (q.only && o === q.only) { chosen.length = 0; chosen.push(o); return true; }
    if (q.only) { var j = chosen.indexOf(q.only); if (j >= 0) chosen.splice(j, 1); }
    if (q.max && chosen.length >= q.max) return false;
    chosen.push(o);
    return true;
  }

  function field(label, value, multiline, onInput, max) {
    var input = multiline ? el("textarea", { maxlength: String(max) }) : el("input", { type: "text", maxlength: String(max) });
    input.value = value;
    input.setAttribute("dir", "auto");
    input.addEventListener("input", function () { onInput(input.value); });
    return el("label", { class: "field" }, [el("span", { text: label }), input]);
  }

  // A field people never see: bots that fill every field give themselves away
  function honeypot() {
    var hp = el("input", { type: "text", tabindex: "-1", autocomplete: "off", "aria-hidden": "true" });
    hp.addEventListener("input", function () { S.website = hp.value; });
    return el("div", { class: "hp" }, [hp]);
  }

  function send(data) {
    var url = endpoint();
    if (!url) return Promise.reject(new Error("not-connected"));
    return fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(data) })
      .then(function (r) { return r.json(); })
      .then(function (res) { if (!res || !res.ok) throw new Error((res && res.error) || "failed"); return res; });
  }

  /** A send button: on success `done()`; if the network fails, the answers wait in this browser for the next visit. */
  function sendButton(makePayload, done) {
    var btn = el("button", { class: "primary", type: "button", text: t().send });
    var err = el("p", { class: "error", role: "alert" });
    btn.addEventListener("click", function () {
      btn.disabled = true; btn.textContent = t().sending; err.textContent = "";
      var data = makePayload();
      send(data).then(function () { done(); }).catch(function (e) {
        btn.disabled = false; btn.textContent = t().send;
        if (e && e.message === "not-connected") { err.textContent = t().notConnected; console.info("Survey answers (not sent):", data); return; }
        var pending = readJson(PENDING_KEY) || [];
        pending = pending.filter(function (p) { return !(p.id === data.id && p.part === data.part); }).concat([data]);
        store(PENDING_KEY, JSON.stringify(pending));
        err.textContent = t().sendError;
      });
    });
    return [btn, err];
  }

  function renderFinal() {
    heading(t().finalTitle).forEach(function (n) { app.appendChild(n); });
    // Quick picks first, so nobody has to write to say what they want
    (QUESTIONS[S.role] || []).filter(function (q) { return q.final; }).forEach(function (q) {
      var text = t().q[q.id];
      var chosen = (S.answers[q.id] || []).slice();
      var chips = el("div", { class: "chips small", role: "group", "aria-label": text.t });
      q.opts.forEach(function (o) {
        var c = el("button", { class: "chip", type: "button", "aria-pressed": chosen.indexOf(o) >= 0 ? "true" : "false", text: text.o[o] });
        c.addEventListener("click", function () {
          toggle(q, chosen, o);
          S.answers[q.id] = chosen.slice();
          c.setAttribute("aria-pressed", chosen.indexOf(o) >= 0 ? "true" : "false");
        });
        chips.appendChild(c);
      });
      app.appendChild(el("p", { class: "label", text: text.t }));
      app.appendChild(chips);
    });
    app.appendChild(field(t().suggestion, S.suggestion, false, function (v) { S.suggestion = v; }, 500));
    if (S.role === "tutor") app.appendChild(field(t().contact, S.contact, false, function (v) { S.contact = v; }, 120));
    app.appendChild(honeypot());
    sendButton(function () {
      return {
        part: "main", v: 2, id: S.id, lang: lang, role: S.role, ref: ref,
        seconds: Math.round((Date.now() - S.started) / 1000),
        answers: S.answers, suggestion: S.suggestion.trim(),
        contact: S.role === "tutor" ? S.contact.trim() : "", website: S.website
      };
    }, function () {
      store(MAIN_KEY, JSON.stringify({ id: S.id, role: S.role, contact: !!S.contact.trim() }));
      go(1);
    }).forEach(function (n) { app.appendChild(n); });
    app.appendChild(el("p", { class: "privacy", text: t().privacy }));
  }

  function renderOffer() {
    app.appendChild(el("div", { class: "big-tick", "aria-hidden": "true", text: "✓" }));
    heading(mode === "offerAgain" ? t().offerAgainTitle : t().offerTitle, t().offerText).forEach(function (n) { app.appendChild(n); });
    app.appendChild(el("button", { class: "primary", type: "button", text: t().offerYes, onclick: function () {
      S.help = true; S.namesStarted = Date.now(); buildSteps(); go(1);
    } }));
    app.appendChild(el("button", { class: "link center", type: "button", text: t().offerNo, onclick: function () {
      S.help = false; store(NAMES_KEY, "declined"); buildSteps(); at = steps.length - 1; render();
    } }));
  }

  function nameCard(id, onPick, picked) {
    var n = nameById(id);
    var card = el("button", { class: "name-card" + (picked ? " picked" : ""), type: "button", "aria-pressed": picked ? "true" : "false" }, [
      el("span", { class: "name-main", text: n.latin, lang: "en", dir: "ltr" }),
      lang === "he" ? el("span", { class: "name-alt", text: n.he, lang: "he", dir: "rtl" }) : null
    ]);
    card.addEventListener("click", function () { onPick(card); });
    return card;
  }

  function renderDuel(i) {
    var d = S.duels[i];
    app.appendChild(el("p", { class: "step", text: t().duelStep(i + 1, S.duels.length) }));
    heading(t().duelTitle, t().duelSub).forEach(function (n) { app.appendChild(n); });
    var started = Date.now();
    function pick(which) {
      return function (card) {
        d.pick = which; d.ms = Date.now() - started;
        card.classList.add("picked"); card.setAttribute("aria-pressed", "true");
        setTimeout(function () { go(1); }, 220);
      };
    }
    app.appendChild(el("div", { class: "duel" }, [
      nameCard(d.a, pick("a"), d.pick === "a"),
      el("div", { class: "vs", text: t().or, "aria-hidden": "true" }),
      nameCard(d.b, pick("b"), d.pick === "b")
    ]));
    app.appendChild(el("button", { class: "link center", type: "button", text: t().cantDecide, onclick: function () { d.pick = "none"; d.ms = Date.now() - started; go(1); } }));
  }

  function renderHardest() {
    heading(t().hardTitle, t().hardSub).forEach(function (n) { app.appendChild(n); });
    var chips = el("div", { class: "chips", role: "radiogroup" });
    shuffle(NAMES.slice()).forEach(function (n) {
      var c = el("button", { class: "chip", type: "button", role: "radio", "aria-checked": S.hardest === n.id ? "true" : "false", text: n.latin, dir: "ltr" });
      c.addEventListener("click", function () {
        S.hardest = n.id;
        Array.prototype.forEach.call(chips.children, function (x) { x.setAttribute("aria-checked", "false"); });
        c.setAttribute("aria-checked", "true");
        setTimeout(function () { go(1); }, 200);
      });
      chips.appendChild(c);
    });
    app.appendChild(chips);
    app.appendChild(el("button", { class: "link center", type: "button", text: t().allEasy, onclick: function () { S.hardest = "none"; go(1); } }));
  }

  function renderNamesFinal() {
    heading(t().namesFinalTitle).forEach(function (n) { app.appendChild(n); });
    app.appendChild(field(t().nameIdea, S.nameIdea, false, function (v) { S.nameIdea = v; }, 80));
    var before = readJson(MAIN_KEY);
    var gaveContact = (before && before.contact) || !!S.contact.trim();
    if (!gaveContact) app.appendChild(field(t().designContact, S.designContact, false, function (v) { S.designContact = v; }, 120));
    app.appendChild(honeypot());
    sendButton(function () {
      return {
        part: "names", v: 2, id: S.id, lang: lang, role: S.role, ref: ref,
        seconds: Math.round((Date.now() - S.namesStarted) / 1000),
        duels: S.duels.map(function (d) { return { a: d.a, b: d.b, pick: d.pick === "a" ? d.a : d.pick === "b" ? d.b : d.pick === "none" ? "none" : "", ms: d.ms }; }),
        hardest: S.hardest || "", nameIdea: S.nameIdea.trim(), contact: S.designContact.trim(), website: S.website
      };
    }, function () {
      store(NAMES_KEY, "1");
      go(1);
    }).forEach(function (n) { app.appendChild(n); });
    app.appendChild(el("p", { class: "privacy", text: t().privacy }));
  }

  function shareUrl() {
    return location.origin + location.pathname + (lang === "en" ? "?lang=en" : "");
  }

  function renderThanks(again) {
    app.appendChild(el("div", { class: "big-tick", "aria-hidden": "true", text: "✓" }));
    heading(again ? t().againTitle : t().thanksTitle, t().thanksText).forEach(function (n) { app.appendChild(n); });
    var wa = el("a", { class: "primary", href: "https://wa.me/?text=" + encodeURIComponent(t().shareText + " " + shareUrl()), target: "_blank", rel: "noopener", text: t().shareWhatsapp });
    var copy = el("button", { class: "secondary", type: "button", text: t().copyLink });
    copy.addEventListener("click", function () {
      var done = function () { copy.textContent = t().copied; };
      if (navigator.clipboard) navigator.clipboard.writeText(shareUrl()).then(done, function () { prompt("", shareUrl()); });
      else prompt("", shareUrl());
    });
    app.appendChild(el("div", { class: "share" }, [wa, copy]));
    bar.style.width = "100%";
  }

  Array.prototype.forEach.call(document.querySelectorAll(".lang"), function (b) {
    b.addEventListener("click", function () { lang = b.getAttribute("data-lang"); render(); });
  });
  backBtn.addEventListener("click", function () { go(-1); });

  // Answers that could not be sent last time go now
  var pending = readJson(PENDING_KEY) || [];
  if (pending.length) {
    store(PENDING_KEY, null);
    pending.forEach(function (p) {
      send(p).then(function () {
        if (p.part === "main") store(MAIN_KEY, JSON.stringify({ id: p.id, role: p.role, contact: !!p.contact }));
        else store(NAMES_KEY, "1");
      }, function () {
        var still = readJson(PENDING_KEY) || [];
        store(PENDING_KEY, JSON.stringify(still.concat([p])));
      });
    });
  }

  // Coming back: the name pairs if only the questions were answered, else a thank-you
  var before = readJson(MAIN_KEY);
  if (param("again") === null && before) {
    if (read(NAMES_KEY)) mode = "done";
    else { mode = "offerAgain"; S.id = before.id; S.role = before.role; }
  }
  buildSteps();
  render();
})();

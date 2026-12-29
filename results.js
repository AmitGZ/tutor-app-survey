/* The survey's results: names ranked from the head-to-head picks, and every question's answers. */
(function () {
  "use strict";

  var D = window.SURVEY_DATA;
  var EN = D.T.en;
  var KEY_STORE = "survey-results-key";
  var data = null;
  var filter = { role: "all", lang: "all" };

  var $ = function (id) { return document.getElementById(id); };
  function el(tag, attrs, children) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "text") e.textContent = attrs[k];
      else if (k === "class") e.className = attrs[k];
      else e.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }
  function endpoint() {
    try { var local = localStorage.getItem("survey-endpoint"); if (local) return local; } catch (e) { /* private mode */ }
    return window.SURVEY_ENDPOINT || "";
  }
  function pct(n, of) { return of ? Math.round((n / of) * 100) : 0; }
  function nameOf(id) { for (var i = 0; i < D.NAMES.length; i++) if (D.NAMES[i].id === id) return D.NAMES[i]; return null; }
  function list(v) { return String(v || "").split(",").filter(Boolean); }

  // Bradley–Terry strengths from (winner, loser) pairs. Every name also gets half a win and half a loss
  // against every other one, so a name with few pairs stays near the middle instead of at 0 or 100.
  function bradleyTerry(ids, games) {
    var n = ids.length, idx = {}, W = [], N = [], p = [], i, j;
    ids.forEach(function (id, k) { idx[id] = k; W[k] = 0; N[k] = []; p[k] = 1; for (j = 0; j < n; j++) N[k][j] = 0; });
    games.forEach(function (g) {
      var a = idx[g.w], b = idx[g.l];
      if (a === undefined || b === undefined) return;
      W[a] += 1; N[a][b] += 1; N[b][a] += 1;
    });
    var prior = 0.5;
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) if (i !== j) { N[i][j] += prior; W[i] += prior / 2; }
    for (var it = 0; it < 300; it++) {
      var next = [];
      for (i = 0; i < n; i++) {
        var den = 0;
        for (j = 0; j < n; j++) if (i !== j && N[i][j]) den += N[i][j] / (p[i] + p[j]);
        next[i] = den ? W[i] / den : p[i];
      }
      var logMean = next.reduce(function (s, x) { return s + Math.log(x); }, 0) / n;
      p = next.map(function (x) { return x / Math.exp(logMean); });
    }
    var max = Math.max.apply(null, p);
    var out = {};
    ids.forEach(function (id, k) { out[id] = Math.round((p[k] / max) * 100); });
    return out;
  }

  var tooltip = $("tooltip");
  function withTip(row, text) {
    row.setAttribute("tabindex", "0");
    row.setAttribute("aria-label", text);
    function show(x, y) {
      tooltip.textContent = text; tooltip.hidden = false;
      var r = tooltip.getBoundingClientRect();
      tooltip.style.left = Math.min(window.innerWidth - r.width - 8, x + 14) + "px";
      tooltip.style.top = Math.max(8, y - r.height - 10) + "px";
    }
    row.addEventListener("mousemove", function (e) { show(e.clientX, e.clientY); });
    row.addEventListener("mouseleave", function () { tooltip.hidden = true; });
    row.addEventListener("focus", function () { var b = row.getBoundingClientRect(); show(b.left + b.width / 2, b.top); });
    row.addEventListener("blur", function () { tooltip.hidden = true; });
    return row;
  }

  /** A bar chart as a table: label, bar, one number; the tooltip has the rest. */
  function barTable(rows, head) {
    if (!rows.length) return el("p", { class: "empty", text: "No answers yet." });
    var max = Math.max.apply(null, rows.map(function (r) { return r.value; })) || 1;
    var table = el("table", { class: "bars" });
    if (head) table.appendChild(el("thead", null, [el("tr", null, head.map(function (h, i) { return el("th", { text: h, class: i > 1 ? "num" : "" }); }))]));
    var body = el("tbody");
    rows.forEach(function (r) {
      var label = el("td", { class: "label" }, r.label);
      var bar = el("td", null, [el("div", { class: "track" }, [
        el("div", { class: "bar" + (r.value ? "" : " zero"), style: "width:" + (r.value / max) * 100 + "%" }),
        el("span", { class: "tip", text: r.valueText })
      ])]);
      var cells = [label, bar].concat((r.extra || []).map(function (x) { return el("td", { class: "num", text: x }); }));
      body.appendChild(withTip(el("tr", { class: "row" + (r.className ? " " + r.className : "") }, cells), r.tip));
    });
    table.appendChild(body);
    return table;
  }

  function nameLabel(id) {
    var n = nameOf(id);
    if (!n) return [el("strong", { text: id })];
    return [el("span", { class: "name" }, [
      el("strong", { text: n.latin }),
      el("span", { class: "he", lang: "he", dir: "rtl", text: n.he }),
      id === "studly" ? el("span", { class: "current", text: "current name" }) : null
    ])];
  }

  function filtered() {
    var keep = function (r) { return (filter.role === "all" || r.role === filter.role) && (filter.lang === "all" || r.lang === filter.lang); };
    var names = data.names.filter(keep);
    var ids = {};
    names.forEach(function (r) { ids[r.id] = true; });
    return { responses: data.responses.filter(keep), names: names, duels: data.duels.filter(function (d) { return ids[d.id]; }) };
  }

  function renderNames(f) {
    var ids = D.NAMES.map(function (n) { return n.id; });
    var stats = {};
    ids.forEach(function (id) { stats[id] = { shown: 0, won: 0, decided: 0, hard: 0 }; });
    var games = [], undecided = 0;
    f.duels.forEach(function (d) {
      [d.left, d.right].forEach(function (id) { if (stats[id]) stats[id].shown++; });
      if (d.picked === "none" || !d.picked) { undecided++; return; }
      var loser = d.picked === d.left ? d.right : d.left;
      if (!stats[d.picked] || !stats[loser]) return;
      stats[d.picked].won++; stats[d.picked].decided++; stats[loser].decided++;
      games.push({ w: d.picked, l: loser });
    });
    f.names.forEach(function (r) { if (stats[r.hardest]) stats[r.hardest].hard++; });
    var bt = bradleyTerry(ids, games);
    var rows = ids.map(function (id) {
      var s = stats[id], n = nameOf(id);
      return {
        id: id,
        label: nameLabel(id),
        value: bt[id],
        valueText: String(bt[id]),
        extra: [s.decided ? pct(s.won, s.decided) + "%" : "–", String(s.decided)],
        tip: n.latin + " (" + n.he + "): strength " + bt[id] + ". Won " + s.won + " of " + s.decided + " pairs" + (s.decided ? " (" + pct(s.won, s.decided) + "%)" : "") + ". Hardest to say for " + s.hard + "."
      };
    }).sort(function (a, b) { return b.value - a.value; });
    var box = $("names");
    box.innerHTML = "";
    box.appendChild(barTable(rows, ["Name", "Strength", "Won", "Pairs"]));
    var total = f.duels.length;
    if (total) box.appendChild(el("p", { class: "note", text: "“Can't decide” in " + undecided + " of " + total + " pairs (" + pct(undecided, total) + "%)." }));

    var hardRows = ids.map(function (id) {
      var n = nameOf(id), c = stats[id].hard;
      return { label: nameLabel(id), value: c, valueText: String(c), tip: c + " of " + f.names.length + " people (" + pct(c, f.names.length) + "%) found " + n.latin + " hardest to say." };
    }).filter(function (r) { return r.value > 0; }).sort(function (a, b) { return b.value - a.value; });
    var easy = f.names.filter(function (r) { return r.hardest === "none"; }).length;
    var hb = $("hardest");
    hb.innerHTML = "";
    hb.appendChild(barTable(hardRows));
    if (f.names.length) hb.appendChild(el("p", { class: "note", text: "“They're all easy”: " + easy + " of " + f.names.length + "." }));
  }

  function renderQuestions(f) {
    var box = $("questions");
    box.innerHTML = "";
    var groups = [["tutor", "Tutors"], ["student", "Students"], ["parent", "Parents"]];
    groups.forEach(function (g) {
      var role = g[0];
      if (filter.role !== "all" && filter.role !== role) return;
      var people = f.responses.filter(function (r) { return r.role === role; });
      var section = el("section", null, [el("h2", { text: g[1] + " (" + people.length + ")" })]);
      D.QUESTIONS[role].forEach(function (q) {
        var text = EN.q[q.id];
        var title = role === "parent" && text.tParent ? text.tParent : text.t;
        var answered = people.filter(function (r) { return list(r[q.id]).length; });
        var rows = q.opts.filter(function (o) { return text.o[o]; }).map(function (o) {
          var c = answered.filter(function (r) { return list(r[q.id]).indexOf(o) >= 0; }).length;
          return { label: [el("span", { text: text.o[o] })], value: c, valueText: pct(c, answered.length) + "%", tip: c + " of " + answered.length + " " + g[1].toLowerCase() + " (" + pct(c, answered.length) + "%)" + (q.type === "multi" ? ", who could pick several" : "") + "." };
        });
        var how = q.max ? " (up to " + q.max + ")" : q.type === "multi" ? " (several)" : "";
        section.appendChild(el("h3", { class: "q", text: title + how }));
        section.appendChild(answered.length ? barTable(rows) : el("p", { class: "empty", text: "No answers yet." }));
      });
      box.appendChild(section);
    });
  }

  function renderRefs(f) {
    var counts = {};
    f.responses.forEach(function (r) { var k = r.ref || "(no ref)"; counts[k] = (counts[k] || 0) + 1; });
    var rows = Object.keys(counts).map(function (k) {
      return { label: [el("span", { text: k })], value: counts[k], valueText: String(counts[k]), tip: counts[k] + " of " + f.responses.length + " people came from " + k + "." };
    }).sort(function (a, b) { return b.value - a.value; });
    $("refs").innerHTML = "";
    $("refs").appendChild(barTable(rows));
  }

  function renderTexts(f) {
    [["ideas", "nameIdea", f.names], ["suggestions", "suggestion", f.responses]].forEach(function (p) {
      var ul = $(p[0]);
      ul.innerHTML = "";
      var items = p[2].filter(function (r) { return String(r[p[1]] || "").trim(); });
      if (!items.length) { ul.appendChild(el("li", { class: "empty", text: "None yet." })); return; }
      items.slice().reverse().forEach(function (r) {
        var who = (D.T.en.roles[r.role] || r.role || "").replace(/^I'm an? /, "");
        ul.appendChild(el("li", { dir: "auto" }, [String(r[p[1]]).replace(/^'/, ""), el("small", { text: who + " · " + String(r.received || "").slice(0, 10) })]));
      });
    });
  }

  function renderFilters() {
    var roles = [["all", "Everyone"], ["tutor", "Tutors"], ["student", "Students"], ["parent", "Parents"], ["other", "Others"]];
    var langs = [["all", "Both languages"], ["he", "Hebrew"], ["en", "English"]];
    [["roleFilter", roles, "role"], ["langFilter", langs, "lang"]].forEach(function (s) {
      var box = $(s[0]);
      box.innerHTML = "";
      s[1].forEach(function (o) {
        var count = data.responses.filter(function (r) {
          return s[2] === "role" ? (o[0] === "all" || r.role === o[0]) : (o[0] === "all" || r.lang === o[0]);
        }).length;
        var b = el("button", { type: "button", "aria-pressed": filter[s[2]] === o[0] ? "true" : "false", text: o[1] + " " + count });
        b.addEventListener("click", function () { filter[s[2]] = o[0]; renderAll(); });
        box.appendChild(b);
      });
    });
  }

  function renderAll() {
    var f = filtered();
    var all = data.responses;
    var last = all.length ? String(all[all.length - 1].received).replace("T", " ").slice(0, 16) : "";
    $("summary").textContent = all.length + " people answered the questions, " + data.names.length + " of them also helped with the names" +
      (last ? " · last answer " + last + " UTC" : "") + (f.responses.length !== all.length ? " · showing " + f.responses.length + " and " + f.names.length : "");
    renderFilters();
    renderNames(f);
    renderQuestions(f);
    renderRefs(f);
    renderTexts(f);
  }

  function load(key) {
    var url = endpoint();
    $("keyError").textContent = "";
    if (!url) { $("keyError").textContent = "The survey isn't connected to its sheet yet (config.js)."; return; }
    $("summary").textContent = "Loading…";
    fetch(url + (url.indexOf("?") >= 0 ? "&" : "?") + "key=" + encodeURIComponent(key))
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.ok) throw new Error(res.error === "key" ? "That key is not right." : "The sheet answered with an error.");
        try { localStorage.setItem(KEY_STORE, key); } catch (e) { /* private mode */ }
        data = { responses: res.responses || [], names: res.names || [], duels: res.duels || [] };
        $("keyForm").hidden = true;
        $("results").hidden = false;
        renderAll();
      })
      .catch(function (e) {
        $("summary").textContent = "Enter the results key to see the answers.";
        $("keyForm").hidden = false;
        $("keyError").textContent = e.message && e.message.indexOf("key") >= 0 ? e.message : "Could not load the results: " + (e.message || "network error");
      });
  }

  $("keyForm").addEventListener("submit", function (e) { e.preventDefault(); load($("key").value.trim()); });
  $("refresh").addEventListener("click", function () { var k = null; try { k = localStorage.getItem(KEY_STORE); } catch (e) { /* */ } if (k) load(k); });
  var saved = null;
  try { saved = localStorage.getItem(KEY_STORE); } catch (e) { /* private mode */ }
  if (saved) load(saved);
})();

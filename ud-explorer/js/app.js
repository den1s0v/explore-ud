(function () {
  'use strict';
  const U = globalThis.UDX;
  const $ = (s) => document.querySelector(s);
  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (k === 'on') for (const [ev, f] of Object.entries(v)) e.addEventListener(ev, f);
      else if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else e.setAttribute(k, v);
    }
    for (const k of kids.flat()) if (k != null) e.append(k.nodeType ? k : document.createTextNode(String(k)));
    return e;
  }
  const NS = 'http://www.w3.org/2000/svg';
  function s(tag, attrs, ...kids) {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    for (const k of kids.flat()) if (k != null) e.append(k.nodeType ? k : document.createTextNode(String(k)));
    return e;
  }
  const PALETTE = ['#ffd479', '#9fd8ff', '#b9f2b0', '#f7b2d9', '#d6c3ff', '#ffb999', '#c8e6e0', '#e8e08a'];

  const state = { sents: [], shown: [], cur: -1, collapsed: new Set(), hl: null, view: 'arcs', lastRes: null, listLimit: 300 };

  /* ---------- загрузка ---------- */
  async function load() {
    const parts = ['train', 'dev', 'test'];
    let all = [];
    for (const p of parts) {
      $('#status').textContent = 'загружаю ' + p + '…';
      const r = await fetch('data/en_ewt-ud-' + p + '.conllu');
      if (!r.ok) throw new Error('не найден data/en_ewt-ud-' + p + '.conllu (' + r.status + ')');
      const txt = await r.text();
      all = all.concat(U.parseConllu(txt, p));
    }
    setCorpus(all, 'en_ewt (UD 2.18)');
  }
  function sentKey(sent, i) { return sent.id || String(i); }
  function findSent(key) {
    if (key == null || key === '') return -1;
    const byId = state.sents.findIndex((s) => s.id === key);
    if (byId >= 0) return byId;
    if (/^\d+$/.test(key)) {
      const i = +key;
      if (i >= 0 && i < state.sents.length) return i;
    }
    return -1;
  }
  function hashSentKey() {
    const m = /^#sent=(.*)$/.exec(location.hash);
    if (!m) return '';
    try { return decodeURIComponent(m[1]); } catch (e) { return m[1]; }
  }
  function sentenceUrl(i) {
    const sent = state.sents[i];
    return location.pathname + location.search + '#sent=' + encodeURIComponent(sentKey(sent, i));
  }
  function writeSentHash(i) {
    const next = '#sent=' + encodeURIComponent(sentKey(state.sents[i], i));
    if (location.hash !== next) history.replaceState(null, '', sentenceUrl(i));
  }
  function newTabClick(ev) {
    return ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey;
  }

  function setCorpus(all, name) {
    state.sents = all;
    const nt = all.reduce((a, x) => a + x.toks.length, 0);
    const base = name + ': ' + all.length + ' предложений, ' + nt + ' токенов';
    $('#status').textContent = base;
    state.stats = { sents: all.length, toks: nt };
    refreshList();
    if (all.length) {
      const key = hashSentKey();
      const i = key ? findSent(key) : -1;
      if (key && i < 0) {
        openSentence(0);
        $('#status').textContent = base + ' · предложение из адреса не найдено';
      } else openSentence(i >= 0 ? i : 0);
    }
    document.body.dataset.ready = '1';
  }
  $('#fileIn').addEventListener('change', async (ev) => {
    const f = ev.target.files[0]; if (!f) return;
    const txt = await f.text();
    setCorpus(U.parseConllu(txt, ''), f.name);
  });

  /* ---------- подсказки (tooltip) ---------- */
  const tip = $('#tip');
  function showTip(ev, html) { tip.innerHTML = html; tip.style.display = 'block'; moveTip(ev); }
  function moveTip(ev) { tip.style.left = Math.min(ev.clientX + 14, innerWidth - 400) + 'px'; tip.style.top = (ev.clientY + 16) + 'px'; }
  function hideTip() { tip.style.display = 'none'; }
  const esc = (x) => String(x).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  function tokTip(t) {
    const g = U.UPOS[t.upos] || { ru: '?', en: '?' };
    const f = Object.entries(t.feats).map(([k, v]) => k + '=' + v).join(', ');
    return '<b>' + esc(t.form) + '</b>  лемма: ' + esc(t.lemma) + '\nUPOS <b>' + t.upos + '</b> — ' + g.ru + ' (' + g.en + ')' + (g.ex ? '\nнапр.: ' + esc(g.ex) : '') + '\nxpos (Penn): ' + esc(t.xpos) + (f ? '\n' + esc(f) : '');
  }
  function relTip(d) {
    const g = U.glossDeprel(d);
    return '<b>' + esc(d) + '</b> — ' + esc(g.ru) + '\n' + esc(g.en) + (g.note ? '\n⚠ ' + esc(g.note) : '');
  }
  document.addEventListener('mousemove', (e) => { if (tip.style.display === 'block') moveTip(e); });

  /* ---------- список предложений ---------- */
  function filterFn() {
    const q = $('#flt').value.trim(), sp = $('#splitSel').value, st1 = $('#st1').checked;
    let test = null;
    if (q) {
      const m = /^\/(.*)\/(i?)$/.exec(q);
      if (m) { try { const re = new RegExp(m[1], m[2]); test = (x) => re.test(x.text); } catch (e) { test = () => false; } }
      else { const ql = q.toLowerCase(); test = (x) => x.text.toLowerCase().includes(ql) || x.id.toLowerCase().includes(ql); }
    }
    return (x) => (!sp || x.split === sp) && (!st1 || U.isStage1(x)) && (!test || test(x));
  }
  function corpusFilter() { // для запросов: сплит + этап 1
    const sp = $('#splitSel').value, st1 = $('#st1').checked;
    return (x) => (!sp || x.split === sp) && (!st1 || U.isStage1(x));
  }
  function refreshList() {
    const f = filterFn();
    state.shown = [];
    state.sents.forEach((x, i) => { if (f(x)) state.shown.push(i); });
    state.listLimit = 300;
    drawList();
  }
  function drawList() {
    const L = $('#list'); L.textContent = '';
    const lim = Math.min(state.shown.length, state.listLimit);
    $('#cnt').textContent = 'найдено ' + state.shown.length + ' из ' + state.sents.length;
    for (let k = 0; k < lim; k++) {
      const i = state.shown[k], x = state.sents[i];
      const d = h('a', { class: 'it' + (i === state.cur ? ' sel' : ''), href: sentenceUrl(i), 'data-i': i, on: { click: (ev) => { if (newTabClick(ev)) return; ev.preventDefault(); openSentence(i); } } }, x.text.length > 110 ? x.text.slice(0, 110) + '…' : x.text, h('small', null, x.split + ' · ' + x.id.replace(/^.*_ENG_/, '')));
      L.append(d);
    }
    if (lim < state.shown.length) L.append(h('div', { class: 'it', on: { click: () => { state.listLimit += 500; drawList(); } } }, '… показать ещё (' + (state.shown.length - lim) + ')'));
  }
  $('#flt').addEventListener('input', refreshList);
  $('#splitSel').addEventListener('change', refreshList);
  $('#st1').addEventListener('change', () => { refreshList(); });

  /* ---------- вкладки ---------- */
  function tab(t) {
    document.querySelectorAll('nav.tabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === t));
    document.querySelectorAll('.pane').forEach((p) => p.classList.toggle('on', p.id === 'p-' + t));
    if (t === 'order') drawOrder();
  }
  document.querySelectorAll('nav.tabs button').forEach((b) => b.addEventListener('click', () => tab(b.dataset.t)));

  /* ---------- предложение ---------- */
  function openSentence(i, hl) {
    state.cur = i; state.hl = hl || null; state.collapsed = new Set();
    document.querySelectorAll('#list .it').forEach((d) => d.classList.toggle('sel', +d.dataset.i === i));
    drawSentence();
    tab('sent');
    writeSentHash(i);
  }
  window.addEventListener('hashchange', () => {
    if (!state.sents.length) return;
    const key = hashSentKey();
    if (!key) return;
    const i = findSent(key);
    if (i >= 0) { if (i !== state.cur) openSentence(i); return; }
    const base = ($('#status').textContent || '').replace(/ · предложение из адреса не найдено$/, '');
    $('#status').textContent = base + ' · предложение из адреса не найдено';
  });
  function textHL(sent, hl) { // предложение с подсветкой токенов
    const wrap = document.createElement('span');
    const col = {};
    if (hl) hl.forEach((x) => (col[x.idx] = x));
    sent.toks.forEach((t, k) => {
      const c = col[k];
      const node = c ? h('mark', { style: 'background:' + PALETTE[c.k % PALETTE.length], title: c.name }, t.form, h('sub', null, c.name)) : document.createTextNode(t.form);
      wrap.append(node);
      if (!/SpaceAfter=No/.test(t.misc) && k < sent.toks.length - 1) wrap.append(' ');
    });
    return wrap;
  }
  function subtree(toks, i, out) { out = out || []; out.push(i); for (const c of toks[i].children) subtree(toks, c, out); return out; }
  function drawSentence() {
    const P = $('#p-sent'); P.textContent = '';
    const sent = state.sents[state.cur]; if (!sent) return;
    const stReason = U.stage1Reason(sent);
    P.append(
      h('div', { class: 'meta' }, sent.id + ' · ' + sent.split + ' · ' + sent.toks.length + ' токенов · этап 1: ' + (stReason === null ? 'подходит ✓' : 'нет (' + stReason + ')')),
      h('div', { class: 'sentline' }, textHL(sent, state.hl)),
      h('div', { class: 'tb' },
        h('button', { class: 'b', on: { click: () => { state.view = 'arcs'; drawSentence(); } } }, 'дуги'),
        h('button', { class: 'b', on: { click: () => { state.view = 'outline'; drawSentence(); } } }, 'дерево-список'),
        h('span', null, '|'),
        h('button', { class: 'b', on: { click: () => { state.collapsed = new Set(); drawSentence(); } } }, 'развернуть всё'),
        h('button', { class: 'b', on: { click: () => { state.collapsed = new Set(sent.toks[0] ? sent.toks.filter((t) => t.head >= 0 && sent.toks[t.head].head < 0 && t.children.some((c) => sent.toks[c].upos !== 'PUNCT')).map((t) => t.i) : []); drawSentence(); } } }, 'свернуть фразы 1-го уровня'),
        h('span', { class: 'meta' }, 'клик по слову — свернуть/развернуть его поддерево; наведите курсор на слово или метку — подсказка')
      )
    );
    P.append(state.view === 'arcs' ? drawArcs(sent) : drawOutline(sent));
    P.append(h('h4', null, 'CoNLL-U'), conlluTable(sent));
  }
  function conlluTable(sent) {
    const t = h('table', { class: 't' }, h('tr', null, ...['id', 'form', 'lemma', 'UPOS', 'xpos', 'feats', 'head', 'deprel'].map((x) => h('th', null, x))));
    for (const k of sent.toks) {
      const tr = h('tr', null, h('td', null, k.id), h('td', { class: 'l' }, k.form), h('td', { class: 'l' }, k.lemma), h('td', { class: 'l' }, k.upos), h('td', { class: 'l' }, k.xpos), h('td', { class: 'l' }, Object.entries(k.feats).map(([a, b]) => a + '=' + b).join('|')), h('td', null, k.head + 1), h('td', { class: 'l' }, k.deprel));
      tr.addEventListener('mouseenter', (e) => showTip(e, relTip(k.deprel) + '\n\n' + tokTip(k))); tr.addEventListener('mouseleave', hideTip);
      t.append(tr);
    }
    return t;
  }

  let measureCtx = null;
  function tw(txt, font) { if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d'); measureCtx.font = font; return measureCtx.measureText(txt).width; }

  function unitsOf(sent) {
    const toks = sent.toks, n = toks.length, unitOf = new Array(n);
    for (let i = 0; i < n; i++) {
      let top = -1, x = toks[i].head;
      while (x >= 0) { if (state.collapsed.has(x)) top = x; x = toks[x].head; }
      unitOf[i] = top >= 0 ? top : i;
    }
    const units = [];
    for (let i = 0; i < n; i++) if (unitOf[i] === i) units.push(i);
    return { unitOf, units };
  }
  function drawArcs(sent) {
    const toks = sent.toks;
    const { unitOf, units } = unitsOf(sent);
    const FONT = '15px system-ui, sans-serif';
    const hlMap = {}; if (state.hl) state.hl.forEach((x) => (hlMap[x.idx] = x));
    // содержимое юнитов
    const info = units.map((u) => {
      const col = state.collapsed.has(u);
      let label = toks[u].form, members = [u];
      if (col) { members = subtree(toks, u).sort((a, b) => a - b); label = members.map((m) => toks[m].form).join(' '); }
      const w = Math.max(tw(label, FONT) + 22, tw(toks[u].upos, '11px system-ui') + 16, 44);
      return { u, label, col, w, members };
    });
    const posx = {}; let x = 14;
    info.forEach((o) => { o.x = x; o.cx = x + o.w / 2; posx[o.u] = o; x += o.w + 4; });
    const W = x + 10;
    // дуги
    const arcs = [];
    for (const o of info) {
      const t = toks[o.u];
      if (t.head < 0) continue;
      const hu = unitOf[t.head];
      if (hu === o.u) continue;
      arcs.push({ dep: o.u, head: hu, rel: t.deprel, lo: Math.min(posx[hu].cx, o.cx), hi: Math.max(posx[hu].cx, o.cx), a: info.indexOf(posx[hu]), b: info.indexOf(o) });
    }
    arcs.forEach((a) => { a.slo = Math.min(a.a, a.b); a.shi = Math.max(a.a, a.b); });
    arcs.sort((p, q) => (p.shi - p.slo) - (q.shi - q.slo));
    arcs.forEach((a) => { let lv = 0; for (const b of arcs) if (b !== a && b.slo >= a.slo && b.shi <= a.shi && b.level) lv = Math.max(lv, b.level); a.level = lv + 1; });
    const maxL = arcs.reduce((m, a) => Math.max(m, a.level), 1);
    const STEP = 26, TOP = 34 + maxL * STEP, BASE = TOP;
    const H = BASE + 64;
    const svg = s('svg', { class: 'tree', width: Math.max(W, 300), height: H, viewBox: '0 0 ' + Math.max(W, 300) + ' ' + H });
    svg.append(s('defs', null, s('marker', { id: 'ar', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' }, s('path', { d: 'M0,0 L10,5 L0,10 z', fill: '#555' }))));
    // смещения у головы
    const offs = {};
    arcs.forEach((a) => {
      const side = posx[a.dep].cx > posx[a.head].cx ? 1 : -1;
      const key = a.head + ':' + side;
      offs[key] = (offs[key] || 0) + 1;
      a.hx = posx[a.head].cx + side * Math.min(4 + 5 * (offs[key] - 1), posx[a.head].w / 2 - 6);
    });
    for (const a of arcs) {
      const y = BASE - 8 - a.level * STEP + 8, r = 8;
      const dx = posx[a.dep].cx, hx = a.hx, dir = dx > hx ? 1 : -1;
      const d = 'M' + hx + ',' + (BASE) + ' V' + (y + r) + ' Q' + hx + ',' + y + ' ' + (hx + dir * r) + ',' + y + ' H' + (dx - dir * r) + ' Q' + dx + ',' + y + ' ' + dx + ',' + (y + r) + ' V' + (BASE - 2);
      svg.append(s('path', { d, fill: 'none', stroke: '#555', 'stroke-width': 1.2, 'marker-end': 'url(#ar)' }));
      const lx = (hx + dx) / 2, lw = tw(a.rel, '11px system-ui') + 6;
      const g = s('g', { class: 'lab' }, s('rect', { x: lx - lw / 2, y: y - 8, width: lw, height: 14, fill: '#fff', opacity: 0.9 }), s('text', { x: lx, y: y + 3, 'text-anchor': 'middle', 'font-size': 12, fill: '#a33' }, a.rel));
      g.addEventListener('mouseenter', (e) => showTip(e, relTip(a.rel))); g.addEventListener('mouseleave', hideTip);
      svg.append(g);
    }
    for (const o of info) { // корень
      if (toks[o.u].head < 0) {
        svg.append(s('path', { d: 'M' + o.cx + ',' + 10 + ' V' + (BASE - 2), stroke: '#555', 'marker-end': 'url(#ar)', fill: 'none' }));
        const g = s('g', { class: 'lab' }, s('text', { x: o.cx + 5, y: 22, 'font-size': 12, fill: '#a33' }, 'root'));
        g.addEventListener('mouseenter', (e) => showTip(e, relTip('root'))); g.addEventListener('mouseleave', hideTip);
        svg.append(g);
      }
    }
    for (const o of info) {
      const t = toks[o.u], hasKids = t.children.length > 0;
      const mem = o.col ? o.members : [o.u];
      const hlc = mem.map((m) => hlMap[m]).filter(Boolean);
      const g = s('g', { class: 'word' });
      g.append(s('rect', { class: 'bg', x: o.x, y: BASE, width: o.w, height: 62, rx: 5, fill: o.col ? '#e3efff' : '#fff', stroke: o.col ? '#6a9be8' : '#e5e5e5' }));
      if (hlc.length) g.append(s('rect', { x: o.x + 2, y: BASE + 2, width: o.w - 4, height: 4, rx: 2, fill: PALETTE[hlc[0].k % PALETTE.length] }));
      g.append(s('text', { x: o.cx, y: BASE + 26, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': o.col ? 400 : 500 }, (o.col ? '▸ ' : '') + o.label));
      g.append(s('text', { x: o.cx, y: BASE + 42, 'text-anchor': 'middle', 'font-size': 11, fill: '#2a6' }, t.upos));
      if (hlc.length) g.append(s('text', { x: o.cx, y: BASE + 57, 'text-anchor': 'middle', 'font-size': 11, fill: '#333', 'font-weight': 700 }, hlc.map((q) => q.name).join(',')));
      else if (hasKids && !o.col) g.append(s('text', { x: o.cx, y: BASE + 57, 'text-anchor': 'middle', 'font-size': 10, fill: '#aaa' }, '⊟'));
      g.addEventListener('mouseenter', (e) => showTip(e, tokTip(t) + '\n— — —\n' + relTip(t.deprel))); g.addEventListener('mouseleave', hideTip);
      g.addEventListener('click', () => { if (!hasKids) return; if (state.collapsed.has(o.u)) state.collapsed.delete(o.u); else state.collapsed.add(o.u); hideTip(); drawSentence(); });
      svg.append(g);
    }
    const wrap = h('div', { style: 'overflow:auto; max-width:100%' }); wrap.append(svg);
    return wrap;
  }
  function drawOutline(sent) {
    const toks = sent.toks;
    const hlMap = {}; if (state.hl) state.hl.forEach((x) => (hlMap[x.idx] = x));
    function node(i, side) {
      const t = toks[i], col = state.collapsed.has(i), hc = hlMap[i];
      const li = h('li');
      const sym = side === 'L' ? '◀ ' : side === 'R' ? '▶ ' : '';
      const w = hc ? h('mark', { style: 'background:' + PALETTE[hc.k % PALETTE.length] }, t.form, h('sub', null, hc.name)) : h('span', null, t.form);
      const head = h('span', null,
        t.children.length ? h('span', { class: 'tg', on: { click: () => { if (col) state.collapsed.delete(i); else state.collapsed.add(i); drawSentence(); } } }, col ? '▸' : '▾') : '',
        sym, ' ', h('span', { class: 'rel' }, '[' + t.deprel + '] '), h('span', { class: 'hd' }, w), ' ', h('span', { class: 'pos' }, t.upos));
      head.addEventListener('mouseenter', (e) => showTip(e, tokTip(t) + '\n— — —\n' + relTip(t.deprel))); head.addEventListener('mouseleave', hideTip);
      li.append(head);
      if (col) li.append(h('span', { class: 'pos' }, '  « ' + subtree(toks, i).sort((a, b) => a - b).map((m) => toks[m].form).join(' ') + ' »'));
      else if (t.children.length) { const ul = h('ul'); for (const c of t.children) ul.append(node(c, c < i ? 'L' : 'R')); li.append(ul); }
      return li;
    }
    const ul = h('ul', { class: 'outline' });
    toks.filter((t) => t.head < 0).forEach((t) => ul.append(node(t.i, '')));
    return ul;
  }

  /* ---------- запросы ---------- */
  const PRESETS = [
    ['— выберите пример —', ''],
    ['1. Положение наречия-обстоятельства относительно глагола (статистика)', 'pattern {\n  V [upos=VERB];\n  A [upos=ADV];\n  V -[advmod]-> A;\n}'],
    ['2. Гипотеза: прилагательное-определение стоит ПЕРЕД существительным', 'pattern {\n  N [upos=NOUN];\n  A [upos=ADJ];\n  N -[amod]-> A;\n}\nhypothesis { A << N }'],
    ['3. Гипотеза: артикль/определитель стоит вплотную перед существительным', 'pattern {\n  N [upos=NOUN];\n  D [upos=DET];\n  N -[det]-> D;\n}\nhypothesis { D < N }'],
    ['4. Наречие при глаголе с прямым дополнением: где оно относительно V и obj?', 'pattern {\n  V [upos=VERB];\n  O [upos=NOUN|PROPN|PRON];\n  A [upos=ADV];\n  V -[obj]-> O;\n  V -[advmod]-> A;\n}\n% рамки глагола V: смотрите таблицу «линейные рамки» ниже\nhypothesis { A << V }'],
    ['5. Подлежащее перед сказуемым? (гипотеза) — только простые утвердит. предложения: включите галочку слева', 'pattern {\n  V [upos=VERB|AUX];\n  S [];\n  V -[nsubj]-> S;\n}\nhypothesis { S << V }'],
    ['6. Негативное условие: переходные глаголы VERB с obj, но без nsubj', 'pattern {\n  V [upos=VERB, VerbForm=Fin];\n  V -[obj]-> O;\n}\nwithout { V -[nsubj|nsubj:pass|csubj]-> S }'],
    ['7. Наречие частоты (always/often/usually…) между подлежащим и глаголом?', 'pattern {\n  V [upos=VERB];\n  S [];\n  A [upos=ADV, lemma=re"always|often|usually|never|sometimes|rarely|generally|frequently"];\n  V -[nsubj]-> S;\n  V -[advmod]-> A;\n}\nhypothesis { S << A; A << V }'],
    ['8. obl (обстоятельство с предлогом): после глагола с объектом?', 'pattern {\n  V [upos=VERB];\n  O [];\n  X [];\n  V -[obj]-> O;\n  V -[obl]-> X;\n}\nhypothesis { O << X }'],
  ];
  function initQueryPane() {
    const P = $('#p-query');
    const sel = h('select', { id: 'preset', on: { change: () => { if (sel.value) { $('#q').value = PRESETS[+sel.value][1]; } } } }, PRESETS.map((p, i) => h('option', { value: i ? i : '' }, p[0])));
    P.append(
      h('div', { class: 'opt' }, h('b', null, 'Шаблон'), sel, h('button', { class: 'b', id: 'run', on: { click: runQ } }, 'Выполнить (Ctrl+Enter)')),
      h('textarea', { id: 'q', spellcheck: 'false' }, PRESETS[1][1]),
      h('div', { class: 'opt' },
        h('label', null, h('input', { type: 'checkbox', id: 'oCollapse' }), ' схлопывать подтипы deprel (nmod:poss → nmod)'),
        h('label', null, h('input', { type: 'checkbox', id: 'oPunct', checked: '' }), ' не считать punct в продолжениях'),
        h('label', null, h('input', { type: 'checkbox', id: 'oUpos' }), ' в рамках показывать UPOS (obl/NOUN)'),
        h('span', { class: 'meta' }, 'Корпус (часть/этап 1) выбирается слева.')
      ),
      h('div', { id: 'qres' })
    );
    $('#q').addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) runQ(); });
  }
  function exLine(res, mi, extra) {
    const m = res.matches[mi], sent = state.sents[m.s];
    const hl = res.names.map((nm, k) => ({ idx: m.b[k], name: nm, k }));
    const d = h('a', { class: 'ex', href: sentenceUrl(m.s), title: sent.id, on: { click: (ev) => { if (newTabClick(ev)) return; ev.preventDefault(); openSentence(m.s, hl); } } }, textHL(sent, hl));
    if (extra) d.append(h('span', { class: 'meta' }, ' ' + extra));
    return d;
  }
  function pct(a, b) { return b ? (100 * a / b).toFixed(1) + '%' : '—'; }
  function runQ() {
    const out = $('#qres'); out.textContent = '';
    let q;
    try { q = U.parseQuery($('#q').value); } catch (e) { out.append(h('div', { class: 'err' }, 'Ошибка в шаблоне: ' + e.message)); return; }
    out.append(h('div', { class: 'meta' }, 'считаю…'));
    setTimeout(() => {
      let res;
      try {
        res = U.runQuery(state.sents, q, { filter: corpusFilter(), collapseSubtypes: $('#oCollapse').checked, skipPunct: $('#oPunct').checked, frameUpos: $('#oUpos').checked });
      } catch (e) { out.textContent = ''; out.append(h('div', { class: 'err' }, 'Ошибка выполнения: ' + e.message)); return; }
      state.lastRes = res;
      renderRes(res);
    }, 10);
  }
  function exBox(title, res, idxs, total) {
    const box = $('#exbox'); box.textContent = '';
    box.append(h('h3', null, 'Примеры: ' + title + (total ? ' (' + total + ')' : '')));
    idxs.slice(0, 12).forEach((mi) => box.append(exLine(res, mi)));
    box.scrollIntoView({ block: 'nearest' });
  }
  function renderRes(res) {
    const out = $('#qres'); out.textContent = '';
    const N = res.matches.length;
    out.append(h('h3', null, 'Результат'),
      h('div', { class: 'big' }, h('span', { class: 'pill' }, N + ' вхождений'), h('span', { class: 'pill' }, res.nSent + ' предложений из ' + res.nScanned + ' просмотренных'), h('span', { class: 'meta' }, ' ' + res.msTotal + ' мс (сопоставление ' + res.ms + ' мс)')));
    if (!N) { out.append(h('div', null, 'Ничего не найдено.')); return; }
    // гипотеза
    if (res.hasHyp) {
      const sat = [], vio = [];
      res.matches.forEach((m, i) => (m.h ? sat : vio).push(i));
      out.append(h('h3', null, 'Гипотеза'),
        h('table', { class: 't' }, h('tr', null, h('th', { class: 'l' }, ''), h('th', null, 'вхождений'), h('th', null, 'доля'), h('th', null, 'предложений')),
          h('tr', null, h('td', { class: 'l' }, 'соответствуют гипотезе'), h('td', null, sat.length), h('td', null, pct(sat.length, N)), h('td', null, new Set(sat.map((i) => res.matches[i].s)).size)),
          h('tr', null, h('td', { class: 'l' }, 'противоречат гипотезе'), h('td', null, vio.length), h('td', null, pct(vio.length, N)), h('td', null, new Set(vio.map((i) => res.matches[i].s)).size))),
        h('div', null, h('a', { class: 'lk', on: { click: () => exBox('соответствуют', res, sat, sat.length) } }, 'показать соответствующие'), ' · ', h('a', { class: 'lk', on: { click: () => exBox('ПРОТИВОРЕЧАТ', res, vio, vio.length) } }, 'показать противоречащие')),
        h('div', { class: 'meta' }, 'Учитываются только вхождения, удовлетворяющие pattern (и without/with).'));
    }
    out.append(h('div', { id: 'exbox' }));
    exBox('первые вхождения', res, res.matches.map((_, i) => i), N);

    // порядок вдоль рёбер
    if (res.stats.edges.length) {
      out.append(h('h3', null, 'Порядок слов вдоль рёбер шаблона'));
      for (const e of res.stats.edges) {
        const n = N;
        out.append(h('h4', null, e.src + ' -[' + e.label + ']-> ' + e.dst + ':  зависимый ' + e.dst + ' слева от головы ' + e.src + ' в ' + e.left + ' (' + pct(e.left, n) + '), справа в ' + e.right + ' (' + pct(e.right, n) + '); вплотную (расстояние 1): ' + e.adj + ' (' + pct(e.adj, n) + ')'));
        const hdr = ['расстояние, слов', ...U.DIST_BINS];
        out.append(h('table', { class: 't' }, h('tr', null, hdr.map((x) => h('th', null, x))),
          h('tr', null, h('td', { class: 'l' }, 'вхождений'), U.DIST_BINS.map((b) => h('td', null, e.bins[b]))),
          h('tr', null, h('td', { class: 'l' }, '%'), U.DIST_BINS.map((b) => h('td', null, pct(e.bins[b], n))))));
        const lbl = Object.entries(e.byLabel).sort((a, b) => b[1].n - a[1].n);
        if (lbl.length > 1) out.append(h('div', { class: 'meta' }, 'по меткам: ' + lbl.map(([k, v]) => k + ' ' + v.n + ' (слева ' + pct(v.left, v.n) + ')').join('; ')));
      }
    }
    // продолжения для каждого узла
    out.append(h('h3', null, 'Статистическое достраивание: чем продолжается каждый узел'));
    out.append(h('div', { class: 'meta' }, 'Для каждого узла шаблона: какие ещё дети у него бывают (кроме тех, что уже в шаблоне), с разбивкой слева/справа от узла, и доля вхождений без дальнейших детей («терминальный» вариант). Ссылки «+L / +R» добавляют соответствующее ребро в шаблон.'));
    res.names.forEach((nm) => {
      const st = res.stats.nodes[nm];
      const kind = st.leaf ? 'лист шаблона' : 'внутренний узел';
      out.append(h('h4', null, 'Узел ' + nm + ' (' + kind + ')'));
      const tb = h('table', { class: 't' }, h('tr', null, h('th', { class: 'l' }, 'дополнительный ребёнок'), h('th', null, 'в вхождениях'), h('th', null, '%'), h('th', null, 'слева'), h('th', null, 'справа'), h('th', null, 'доля слева'), h('th', null, 'в шаблон'), h('th', null, 'примеры')));
      tb.append(h('tr', null, h('td', { class: 'l' }, '∅ — больше детей нет'), h('td', null, st.none), h('td', null, pct(st.none, N)), h('td', null, '—'), h('td', null, '—'), h('td', null, ''), h('td', null, ''), h('td', null, h('a', { class: 'lk', on: { click: () => exBox(nm + ': нет детей', res, st.noneEx, st.none) } }, '→'))));
      st.cont.slice(0, 25).forEach((r) => {
        const fr = r.L + r.R ? r.L / (r.L + r.R) : 0;
        tb.append(h('tr', null, h('td', { class: 'l' }, r.key), h('td', null, r.m), h('td', null, pct(r.m, N)), h('td', null, r.L), h('td', null, r.R),
          h('td', null, h('span', { class: 'bar', style: 'width:' + Math.round(fr * 60) + 'px' }), h('span', { class: 'bar r', style: 'width:' + Math.round((1 - fr) * 60) + 'px' }), ' ' + Math.round(fr * 100) + '%'),
          h('td', null, h('a', { class: 'lk', on: { click: () => addEdge(nm, r.key, 'L') } }, '+L'), ' ', h('a', { class: 'lk', on: { click: () => addEdge(nm, r.key, 'R') } }, '+R')),
          h('td', null, h('a', { class: 'lk', on: { click: () => exBox(nm + ' → ' + r.key, res, r.ex, r.m) } }, '→'))));
      });
      out.append(tb);
      out.append(h('h4', null, 'Линейные рамки узла ' + nm + ' (порядок его детей и его самого ◆ в предложении)'));
      const ft = h('table', { class: 't' }, h('tr', null, h('th', { class: 'l' }, 'рамка'), h('th', null, 'n'), h('th', null, '%'), h('th', null, 'пример')));
      st.frames.slice(0, 15).forEach((r) => ft.append(h('tr', null, h('td', { class: 'l' }, r.key), h('td', null, r.n), h('td', null, pct(r.n, N)), h('td', null, h('a', { class: 'lk', on: { click: () => exBox(nm + ': ' + r.key, res, r.ex, r.n) } }, '→')))));
      out.append(ft);
      if (st.frames.length > 15) out.append(h('div', { class: 'meta' }, 'всего разных рамок: ' + st.frames.length));
    });
    const upN = Object.keys(res.stats.up);
    if (upN.length) {
      out.append(h('h3', null, 'Продолжение вверх: как присоединены корневые узлы шаблона'));
      for (const nm of upN) {
        const rows = res.stats.up[nm];
        const tb = h('table', { class: 't' }, h('tr', null, h('th', { class: 'l' }, nm + ': deprel к своей голове'), h('th', null, 'n'), h('th', null, '%'), h('th', null, 'слева от головы'), h('th', null, 'справа'), h('th', null, 'примеры')));
        rows.slice(0, 15).forEach((r) => tb.append(h('tr', null, h('td', { class: 'l' }, r.key), h('td', null, r.n), h('td', null, pct(r.n, N)), h('td', null, r.L), h('td', null, r.R), h('td', null, h('a', { class: 'lk', on: { click: () => exBox(nm + ' как ' + r.key, res, r.ex, r.n) } }, '→')))));
        out.append(tb);
      }
    }
  }
  function addEdge(nm, rel, side) {
    const ta = $('#q'); let base = 'C', k = 1;
    const used = new Set((ta.value.match(/[A-Za-z_][A-Za-z0-9_]*/g) || []));
    while (used.has(base + k)) k++;
    const v = base + k;
    ta.value = ta.value.replace(/\s*$/, '') + '\npattern { ' + nm + ' -[' + rel + ']-> ' + v + '; ' + (side === 'L' ? v + ' << ' + nm : nm + ' << ' + v) + ' }\n';
    runQ();
  }

  /* ---------- порядок по deprel ---------- */
  function drawOrder() {
    const P = $('#p-order'); P.textContent = '';
    if (!state.sents.length) return;
    const collapse = $('#oCollapse') ? $('#oCollapse').checked : false;
    const t0 = performance.now();
    const T = U.orderTables(state.sents, { filter: corpusFilter(), collapseSubtypes: collapse });
    const dt = Math.round(performance.now() - t0);
    P.append(h('h3', null, 'Где стоит зависимое относительно головы, по каждому deprel'),
      h('div', { class: 'meta' }, 'Корпус: ' + ($('#st1').checked ? 'только «простые утвердительные»' : 'все предложения выбранной части') + ' · посчитано за ' + dt + ' мс · punct не включён во вторую таблицу. Корень не считается.'));
    const tb = h('table', { class: 't' }, h('tr', null, h('th', { class: 'l' }, 'deprel'), h('th', null, 'n'), h('th', null, 'слева, %'), h('th', null, 'вплотную, %'), h('th', null, 'медианное расстояние'), h('th', null, 'что это в учебнике')));
    for (const r of T.rows) {
      const g = U.glossDeprel(r.key);
      const tr = h('tr', null, h('td', { class: 'l' }, r.key), h('td', null, r.n), h('td', null, (100 * r.left / r.n).toFixed(1)), h('td', null, (100 * r.adj / r.n).toFixed(1)), h('td', null, r.med), h('td', { class: 'l' }, g.ru));
      tb.append(tr);
    }
    P.append(tb);
    P.append(h('h3', null, 'Порядок сестёр: какой из двух deprel с общим головой стоит левее'),
      h('div', { class: 'meta' }, 'Пары метки1 | метка2 (алфавитный порядок), «метка1 левее, %» — доля случаев, когда метка1 левее метки2. Топ-60 по частоте.'));
    const pt = h('table', { class: 't' }, h('tr', null, h('th', { class: 'l' }, 'пара'), h('th', null, 'n'), h('th', null, 'метка1 левее, %')));
    T.pairs.slice(0, 60).forEach((r) => pt.append(h('tr', null, h('td', { class: 'l' }, r.key), h('td', null, r.n), h('td', null, (100 * r.k1First / r.n).toFixed(1)))));
    P.append(pt);
  }

  /* ---------- справка ---------- */
  function initHelp() {
    $('#p-help').innerHTML = '<h3>Язык шаблонов (подмножество Grew + расширения)</h3><pre style="background:#fff;padding:8px;border:1px solid #ddd">' + esc(
`pattern {
  V [upos=VERB];                       % узел с условиями: upos, xpos, lemma, form, deprel, id, любой признак из feats
  A [upos=ADV, lemma=re"al.*|often"];  % условия через запятую; значения через |; re"…" — регулярка; <> — "не равно"; !Feat — нет признака
  V -[advmod]-> A;                     % ребро (голова -[метка]-> зависимое); метка точная: nmod:poss; nmod:* — любой подтип; ^obj — «не obj»
  A << V;                              % A левее V (в любом месте)
  A < V;                               % A сразу перед V
  N1.lemma = N2.lemma                  % равенство признаков (<> — неравенство)
}
without { V -[obj]-> O }               % негативное условие (вхождения, где это достраивается, отбрасываются)
with    { V -[nsubj]-> S }             % позитивный фильтр
hypothesis { A << V }                  % гипотеза: считаем, сколько вхождений pattern её выполняют/нарушают
hypothesis { A < V; without { X -[advmod]-> Z } }   % внутри hypothesis можно with/without`) + '</pre>' +
      '<p>Несколько <code>pattern</code> объединяются. Узлы различны (инъективность, как в Grew). Вхождение = присвоение узлов токенам; если шаблон симметричен, одно и то же место выдаётся несколько раз (как в Grew) — добавьте X &lt;&lt; Y.</p>' +
      '<h3>Результаты</h3><ul><li><b>Вхождения и примеры</b> — клик по примеру открывает дерево с подсветкой узлов шаблона. Ctrl+клик или средняя кнопка по примеру или по строке списка слева открывает это предложение в новой вкладке браузера (<code>#sent=</code> в адресе).</li><li><b>Порядок вдоль рёбер</b> — зависимое слева/справа от головы, вплотную, гистограмма расстояний.</li><li><b>Достраивание</b> — для каждого узла: какие ещё дети бывают (слева/справа) и доля «больше детей нет».</li><li><b>Линейные рамки</b> — как расположены все дети узла и он сам (◆) — главное для тренажёра порядка слов.</li><li><b>Гипотеза</b> — соответствуют / противоречат (среди вхождений pattern).</li></ul>' +
      '<h3>Фильтр «этап 1»</h3><p>Простое утвердительное предложение: 3–14 токенов, один корень, у корня есть nsubj, предложение заканчивается точкой, это единственный знак препинания, нет зависимостей cc, mark, conj, ccomp, xcomp, advcl, acl, parataxis, list, vocative, discourse, dislocated, reparandum, orphan, goeswith, dep, нет отрицания, цифр, X/SYM/INTJ, дерево проективно, корень — глагол или со связкой cop. Подробности — docs/research_ru.md в корне репозитория.</p>';
  }

  initQueryPane(); initHelp();
  window.UDXApp = { state, openSentence, runQ, tab, drawOrder, load };
  load().catch((e) => { $('#status').textContent = 'ошибка: ' + e.message; console.error(e); });
})();

// Язык шаблонов (подмножество Grew + расширения для порядка слов и гипотез) и движок сопоставления.
// Всё в памяти, без БД. Работает в браузере и в node (globalThis.UDX).
(function () {
  const UDX = (globalThis.UDX = globalThis.UDX || {});

  /* ====================== ПАРСЕР ====================== */
  class QErr extends Error {}

  function parseQuery(src) {
    let p = 0;
    const n = src.length;
    const err = (m) => { throw new QErr(m + ' (позиция ' + p + ': «' + src.slice(Math.max(0, p - 15), p + 15).replace(/\n/g, ' ') + '»)'); };
    function ws() {
      for (;;) {
        while (p < n && /\s/.test(src[p])) p++;
        if (src[p] === '%' || (src[p] === '/' && src[p + 1] === '/')) { while (p < n && src[p] !== '\n') p++; continue; }
        break;
      }
    }
    const peek = (s) => { ws(); return src.startsWith(s, p); };
    const eat = (s) => { ws(); if (src.startsWith(s, p)) { p += s.length; return true; } return false; };
    const need = (s) => { if (!eat(s)) err('ожидалось «' + s + '»'); };
    function ident() {
      ws();
      const m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(p, p + 80));
      if (!m) return null;
      p += m[0].length; return m[0];
    }
    function str() { // "..." с \" экранированием
      need('"'); let s = '';
      while (p < n && src[p] !== '"') { if (src[p] === '\\') p++; s += src[p++]; }
      need('"'); return s;
    }
    // значение: "строка" | re"regex" | /regex/i | bare
    function value() {
      ws();
      if (src.startsWith('re"', p)) { p += 2; const r = str(); return { re: new RegExp('^(?:' + r + ')$') }; }
      if (src[p] === '/') {
        p++; let r = '';
        while (p < n && src[p] !== '/') { if (src[p] === '\\') { r += src[p++]; } r += src[p++]; }
        need('/'); let fl = '';
        while (/[a-z]/.test(src[p] || '')) fl += src[p++];
        return { re: new RegExp('^(?:' + r + ')$', fl) };
      }
      if (src[p] === '"') return { s: str() };
      const m = /^[^\s,\]|\[;{}]+/.exec(src.slice(p));
      if (!m) err('ожидалось значение');
      p += m[0].length; return { s: m[0] };
    }
    function values() {
      const vs = [value()];
      while (eat('|')) vs.push(value());
      return vs;
    }
    function nodeAttrs() { // после '['
      const cons = [];
      if (eat(']')) return cons;
      for (;;) {
        ws();
        if (eat('!')) { const a = attrName(); cons.push({ attr: a, op: 'undef' }); }
        else {
          const a = attrName();
          if (eat('<>')) cons.push({ attr: a, op: 'ne', vals: values() });
          else if (eat('=')) {
            ws();
            if (src[p] === '*') { p++; cons.push({ attr: a, op: 'def' }); }
            else cons.push({ attr: a, op: 'eq', vals: values() });
          } else cons.push({ attr: a, op: 'def' });
        }
        if (eat(',')) continue;
        need(']'); break;
      }
      return cons;
    }
    function attrName() {
      ws();
      const m = /^[A-Za-z_][A-Za-z0-9_]*(?:\[[a-z]+\])?/.exec(src.slice(p, p + 60));
      if (!m) err('ожидалось имя признака');
      p += m[0].length; return m[0];
    }
    function edgeLabel() { // после '-['
      ws();
      let neg = false;
      if (eat('^')) neg = true;
      const alts = [];
      for (;;) {
        ws();
        if (src.startsWith('re"', p) || src[p] === '/' || src[p] === '"') alts.push(value());
        else {
          const m = /^[A-Za-z_][A-Za-z0-9_:*]*/.exec(src.slice(p));
          if (!m) err('ожидалась метка отношения');
          p += m[0].length;
          const lab = m[0];
          if (lab.endsWith(':*')) alts.push({ prefix: lab.slice(0, -2) });
          else if (lab === '*') alts.push({ any: true });
          else alts.push({ s: lab });
        }
        if (eat('|')) continue;
        break;
      }
      need(']->');
      return { neg, alts };
    }

    function newBlock() { return { nodes: {}, nodeOrder: [], edges: [], orders: [], eqs: [], withouts: [], withs: [] }; }
    function declNode(b, name) { if (!b.nodes[name]) { b.nodes[name] = { name, cons: [] }; b.nodeOrder.push(name); } return b.nodes[name]; }

    function parseBody(b, allowNested) {
      need('{');
      for (;;) {
        ws();
        if (eat('}')) break;
        if (eat(';')) continue;
        if (p >= n) err('не закрыта «{»');
        // вложенные without/with
        const save = p;
        const kw = ident();
        if ((kw === 'without' || kw === 'with') && peek('{')) {
          if (!allowNested) err('вложенный ' + kw + ' допустим только внутри hypothesis');
          const nb = newBlock(); parseBody(nb, false);
          (kw === 'without' ? b.withouts : b.withs).push(nb);
          continue;
        }
        p = save;
        let a = ident(); if (!a) err('ожидалось имя узла');
        let ename = null;
        if (peek(':') && !peek('::')) { // e: X -[..]-> Y
          eat(':'); ename = a; a = ident(); if (!a) err('ожидалось имя узла после метки ребра');
        }
        if (eat('[')) { const nd = declNode(b, a); nd.cons.push(...nodeAttrs()); continue; }
        if (eat('-[')) { const lab = edgeLabel(); const c = ident(); if (!c) err('ожидалось имя узла-зависимого'); declNode(b, a); declNode(b, c); b.edges.push({ src: a, dst: c, lab, name: ename }); continue; }
        if (eat('->')) { const c = ident(); if (!c) err('ожидалось имя узла'); declNode(b, a); declNode(b, c); b.edges.push({ src: a, dst: c, lab: null, name: ename }); continue; }
        if (eat('<<')) { const c = ident(); declNode(b, a); declNode(b, c); b.orders.push({ a, b: c, kind: '<<' }); continue; }
        if (eat('>>')) { const c = ident(); declNode(b, a); declNode(b, c); b.orders.push({ a: c, b: a, kind: '<<' }); continue; }
        if (eat('<')) { const c = ident(); declNode(b, a); declNode(b, c); b.orders.push({ a, b: c, kind: '<' }); continue; }
        if (eat('>')) { // X > Y: Y сразу перед X ... оставляем только как синоним "Y < X"
          const c = ident(); declNode(b, a); declNode(b, c); b.orders.push({ a: c, b: a, kind: '<' }); continue; }
        if (eat('.')) {
          const at = attrName(); let op;
          if (eat('<>')) op = 'ne'; else if (eat('=')) op = 'eq'; else err('ожидалось = или <>');
          const c = ident(); need('.'); const at2 = attrName();
          declNode(b, a); declNode(b, c); b.eqs.push({ a, at, op, b: c, at2 }); continue;
        }
        err('непонятная конструкция после «' + a + '»');
      }
    }

    const q = { pattern: newBlock(), withs: [], withouts: [], hyps: [] };
    for (;;) {
      ws();
      if (p >= n) break;
      const kw = ident();
      if (kw === 'pattern') { parseBody(q.pattern, false); }
      else if (kw === 'without') { const b = newBlock(); parseBody(b, false); q.withouts.push(b); }
      else if (kw === 'with') { const b = newBlock(); parseBody(b, false); q.withs.push(b); }
      else if (kw === 'hypothesis') { const b = newBlock(); parseBody(b, true); q.hyps.push(b); }
      else err('ожидалось pattern / without / with / hypothesis');
    }
    if (!q.pattern.nodeOrder.length) throw new QErr('Пустой pattern: нужен хотя бы один узел');
    return q;
  }

  /* ====================== ПРОВЕРКИ УЗЛОВ ====================== */
  function attrValue(t, attr) {
    switch (attr) {
      case 'upos': return t.upos;
      case 'xpos': return t.xpos;
      case 'lemma': return t.lemma;
      case 'form': return t.form;
      case 'deprel': return t.deprel;
      case 'id': return String(t.id);
      default: { const v = t.feats[attr]; return v === undefined ? undefined : v; }
    }
  }
  function valMatch(v, x) { return v.re ? v.re.test(x) : v.s === x; }
  function nodeOk(t, cons) {
    for (const c of cons) {
      const x = attrValue(t, c.attr);
      switch (c.op) {
        case 'def': if (x === undefined) return false; break;
        case 'undef': if (x !== undefined) return false; break;
        case 'eq': { if (x === undefined) return false; let ok = false; for (const v of c.vals) if (valMatch(v, x)) { ok = true; break; } if (!ok) return false; break; }
        case 'ne': { if (x === undefined) return false; for (const v of c.vals) if (valMatch(v, x)) return false; break; }
      }
    }
    return true;
  }
  function labelOk(lab, deprel) {
    if (!lab) return true;
    let hit = false;
    for (const a of lab.alts) {
      if (a.any) hit = true;
      else if (a.prefix !== undefined) hit = deprel === a.prefix || deprel.startsWith(a.prefix + ':');
      else hit = valMatch(a, deprel);
      if (hit) break;
    }
    return lab.neg ? !hit : hit;
  }

  /* ====================== СОПОСТАВЛЕНИЕ ====================== */
  // Подготовка плана: порядок присвоения переменных блока при заданном наборе уже связанных.
  function planFor(block, boundNames) {
    const key = boundNames.join(',');
    block._plans = block._plans || {};
    if (block._plans[key]) return block._plans[key];
    const bound = new Set(boundNames);
    const todo = block.nodeOrder.filter((x) => !bound.has(x));
    const plan = [];
    while (todo.length) {
      let best = -1, bestScore = -1, bestVia = null;
      for (let k = 0; k < todo.length; k++) {
        const v = todo[k];
        let via = null, score = block.nodes[v].cons.length;
        for (const e of block.edges) {
          if (e.dst === v && bound.has(e.src)) { via = { edge: e, dir: 'down' }; score += 100; break; }
          if (e.src === v && bound.has(e.dst)) { via = { edge: e, dir: 'up' }; score += 90; break; }
        }
        if (score > bestScore) { bestScore = score; best = k; bestVia = via; }
      }
      const v = todo.splice(best, 1)[0];
      // проверки, которые становятся полными после присвоения v
      bound.add(v);
      const edges = block.edges.filter((e) => (e.src === v || e.dst === v) && bound.has(e.src) && bound.has(e.dst));
      const orders = block.orders.filter((o) => (o.a === v || o.b === v) && bound.has(o.a) && bound.has(o.b));
      const eqs = block.eqs.filter((o) => (o.a === v || o.b === v) && bound.has(o.a) && bound.has(o.b));
      plan.push({ v, via: bestVia, edges, orders, eqs, cons: block.nodes[v].cons });
    }
    // проверки между уже связанными (для вложенных блоков, где обе стороны заданы заранее)
    const pre = {
      edges: block.edges.filter((e) => boundNames.includes(e.src) && boundNames.includes(e.dst)),
      orders: block.orders.filter((o) => boundNames.includes(o.a) && boundNames.includes(o.b)),
      eqs: block.eqs.filter((o) => boundNames.includes(o.a) && boundNames.includes(o.b)),
    };
    return (block._plans[key] = { plan, pre });
  }

  function checkConstraints(toks, st, b) {
    for (const e of st.edges) {
      const s = b[e.src], d = b[e.dst];
      if (toks[d].head !== s || !labelOk(e.lab, toks[d].deprel)) return false;
    }
    for (const o of st.orders) {
      const x = b[o.a], y = b[o.b];
      if (o.kind === '<<' ? !(x < y) : y !== x + 1) return false;
    }
    for (const q of st.eqs) {
      const x = attrValue(toks[b[q.a]], q.at), y = attrValue(toks[b[q.b]], q.at2);
      if (q.op === 'eq' ? x !== y || x === undefined : x === y || x === undefined || y === undefined) return false;
    }
    return true;
  }

  // Перебор всех присвоений блока; b — объект имя→индекс (с предзаданными). cb(b) вызывается на каждом полном
  // присвоении; если вернул true — остановка (для проверки существования).
  function solve(block, toks, b, cb) {
    const { plan, pre } = planFor(block, Object.keys(b));
    if (!checkConstraints(toks, pre, b)) return false;
    const used = new Set(Object.values(b));
    const rec = (k) => {
      if (k === plan.length) return cb(b) === true;
      const st = plan[k];
      let cands;
      if (st.via && st.via.dir === 'down') cands = toks[b[st.via.edge.src]].children;
      else if (st.via && st.via.dir === 'up') { const h = toks[b[st.via.edge.dst]].head; cands = h >= 0 ? [h] : []; }
      else cands = null;
      const tryCand = (i) => {
        if (used.has(i)) return false;
        const t = toks[i];
        if (st.cons.length && !nodeOk(t, st.cons)) return false;
        b[st.v] = i;
        if (checkConstraints(toks, st, b)) {
          used.add(i);
          const r = rec(k + 1);
          used.delete(i);
          if (r) return true;
        }
        delete b[st.v];
        return false;
      };
      if (cands) { for (let x = 0; x < cands.length; x++) if (tryCand(cands[x])) return true; }
      else { for (let i = 0; i < toks.length; i++) if (tryCand(i)) return true; }
      return false;
    };
    return rec(0);
  }

  function exists(block, toks, b0) { return solve(block, toks, Object.assign({}, b0), () => true); }

  function holdsBlock(block, toks, b) { // для hypothesis: существует расширение, и ни один вложенный without не выполним
    if (!exists(block, toks, b)) return false;
    for (const w of block.withouts) if (exists(w, toks, b)) return false;
    for (const w of block.withs) if (!exists(w, toks, b)) return false;
    return true;
  }
  // В hypothesis вложенные with/without задаются относительно расширения — упрощённо: относительно связанных узлов
  // основного шаблона + узлов самого hypothesis (проверяем в полном расширении).
  function holdsHypothesis(hb, toks, b) {
    let ok = false;
    solve(hb, toks, Object.assign({}, b), (full) => {
      for (const w of hb.withouts) if (exists(w, toks, full)) return false; // это расширение не годится, ищем другое
      for (const w of hb.withs) if (!exists(w, toks, full)) return false;
      ok = true; return true;
    });
    return ok;
  }

  /* ====================== «ПРОСТОЕ УТВЕРДИТЕЛЬНОЕ» (этап 1) ====================== */
  const BAD_DEPS = new Set(['csubj', 'ccomp', 'xcomp', 'advcl', 'acl', 'parataxis', 'conj', 'list', 'vocative', 'discourse', 'dislocated', 'reparandum', 'orphan', 'goeswith', 'dep', 'cc', 'mark']);
  const NEG_LEMMAS = new Set(['no', 'never', 'nobody', 'nothing', 'none', 'nowhere', 'neither', 'nor', 'not', "n't"]);
  function isProjective(toks) {
    for (const t of toks) {
      if (t.head < 0) continue;
      const lo = Math.min(t.i, t.head), hi = Math.max(t.i, t.head);
      for (let k = lo + 1; k < hi; k++) {
        // k должен быть потомком t.head
        let x = k, ok = false;
        for (let guard = 0; guard < 200 && x >= 0; guard++) { if (x === t.head) { ok = true; break; } x = toks[x].head; }
        if (!ok) return false;
      }
    }
    return true;
  }
  // Возвращает null, если предложение подходит, иначе строку-причину.
  function stage1Reason(s) {
    const toks = s.toks;
    if (toks.length < 3 || toks.length > 14) return 'длина';
    const roots = toks.filter((t) => t.head < 0);
    if (roots.length !== 1) return 'корней != 1';
    const r = roots[0];
    if (!r.children.some((c) => toks[c].dtype === 'nsubj' && toks[c].deprel !== 'nsubj:outer')) return 'нет nsubj у корня';
    const last = toks[toks.length - 1];
    if (!(last.upos === 'PUNCT' && last.form === '.')) return 'не заканчивается точкой';
    let punct = 0;
    for (const t of toks) {
      if (t.upos === 'PUNCT') punct++;
      if (BAD_DEPS.has(t.dtype)) return 'зависимость ' + t.dtype;
      if (t.feats.Polarity === 'Neg' || NEG_LEMMAS.has(t.lemma.toLowerCase())) return 'отрицание';
      if (t.upos === 'X' || t.upos === 'SYM' || t.upos === 'INTJ') return 'X/SYM/INTJ';
      if (t.feats.Typo === 'Yes' || t.feats.Foreign === 'Yes') return 'опечатка/иноязычное';
      if (/[0-9]/.test(t.form)) return 'цифры';
    }
    if (punct !== 1) return 'внутренняя пунктуация';
    if (!(r.upos === 'VERB' || r.upos === 'AUX' || toks.some((t) => t.head === r.i && t.dtype === 'cop'))) return 'корень не глагол/не со связкой';
    if (r.feats.VerbForm && r.feats.VerbForm !== 'Fin' && !toks.some((t) => t.head === r.i && t.dtype === 'cop')) return 'корень не финитный';
    if (!isProjective(toks)) return 'непроективно';
    return null;
  }
  function isStage1(s) { if (s._st1 === undefined) s._st1 = stage1Reason(s) === null; return s._st1; }

  /* ====================== ЗАПУСК ЗАПРОСА И СТАТИСТИКА ====================== */
  const L = (i, j) => (i < j ? 'L' : 'R'); // положение i относительно j
  function distBin(d) { d = Math.abs(d); return d <= 3 ? String(d) : d <= 5 ? '4-5' : d <= 9 ? '6-9' : '10+'; }
  const DIST_BINS = ['1', '2', '3', '4-5', '6-9', '10+'];

  function runQuery(sents, q, opts) {
    opts = opts || {};
    const t0 = (typeof performance !== 'undefined' ? performance : Date).now();
    const names = q.pattern.nodeOrder;
    const maxKeep = opts.maxMatches || 2000000;
    const matches = []; // {s, b:[...по names], h:true/false/null}
    const sentSet = new Set();
    let nScanned = 0;
    for (let si = 0; si < sents.length; si++) {
      const s = sents[si];
      if (opts.filter && !opts.filter(s)) continue;
      nScanned++;
      const toks = s.toks;
      solve(q.pattern, toks, {}, (b) => {
        for (const w of q.withouts) if (exists(w, toks, b)) return false;
        for (const w of q.withs) if (!exists(w, toks, b)) return false;
        let h = null;
        if (q.hyps.length) { h = true; for (const hb of q.hyps) if (!holdsHypothesis(hb, toks, b)) { h = false; break; } }
        if (matches.length < maxKeep) matches.push({ s: si, b: names.map((x) => b[x]), h });
        sentSet.add(si);
        return false; // продолжаем искать все вхождения
      });
    }
    const res = { names, matches, nSent: sentSet.size, nScanned, hasHyp: q.hyps.length > 0, q };
    res.ms = Math.round((typeof performance !== 'undefined' ? performance : Date).now() - t0);
    if (res.hasHyp) {
      res.hSat = matches.filter((m) => m.h).length; res.hViol = matches.length - res.hSat;
    }
    res.stats = computeStats(sents, res, opts);
    res.msTotal = Math.round((typeof performance !== 'undefined' ? performance : Date).now() - t0);
    return res;
  }

  function computeStats(sents, res, opts) {
    const { names, matches, q } = res;
    const collapse = !!opts.collapseSubtypes, skipPunct = opts.skipPunct !== false, withUpos = !!opts.frameUpos;
    const lab = (t) => (collapse ? t.dtype : t.deprel);
    const stats = { nodes: {}, edges: [], up: {} };
    const hasIn = {};
    for (const e of q.pattern.edges) hasIn[e.dst] = true;
    const hasOut = {};
    for (const e of q.pattern.edges) hasOut[e.src] = true;

    names.forEach((nm, k) => {
      const cont = {}; // метка → {m: матчей, L: детей слева, R: справа, ex:[idx матчей]}
      const frames = {}; // строка → {n, ex}
      let none = 0, noneEx = [];
      for (let mi = 0; mi < matches.length; mi++) {
        const m = matches[mi];
        const toks = sents[m.s].toks;
        const ti = m.b[k], t = toks[ti];
        const boundSet = new Set(m.b);
        const seen = new Set();
        let extra = 0;
        for (const c of t.children) {
          const ct = toks[c];
          if (skipPunct && ct.upos === 'PUNCT') continue;
          if (boundSet.has(c)) continue;
          extra++;
          const key = lab(ct);
          let r = cont[key]; if (!r) r = cont[key] = { m: 0, L: 0, R: 0, ex: [] };
          if (!seen.has(key)) { seen.add(key); r.m++; if (r.ex.length < 5) r.ex.push(mi); }
          if (c < ti) r.L++; else r.R++;
        }
        if (!extra) { none++; if (noneEx.length < 5) noneEx.push(mi); }
        // линейная рамка: все дети + сам узел в порядке слов
        const parts = [];
        let placed = false;
        for (const c of t.children) {
          const ct = toks[c];
          if (skipPunct && ct.upos === 'PUNCT') continue;
          if (!placed && c > ti) { parts.push('◆'); placed = true; }
          parts.push(withUpos ? lab(ct) + '/' + ct.upos : lab(ct));
        }
        if (!placed) parts.push('◆');
        const fk = parts.join(' ');
        let f = frames[fk]; if (!f) f = frames[fk] = { n: 0, ex: [] };
        f.n++; if (f.ex.length < 5) f.ex.push(mi);
      }
      const rows = Object.entries(cont).map(([key, r]) => ({ key, ...r })).sort((a, b) => b.m - a.m);
      const frameRows = Object.entries(frames).map(([key, r]) => ({ key, ...r })).sort((a, b) => b.n - a.n);
      stats.nodes[nm] = { leaf: !hasOut[nm], cont: rows, none, noneEx, frames: frameRows, total: matches.length };
    });

    // порядок вдоль рёбер шаблона
    q.pattern.edges.forEach((e) => {
      const si = names.indexOf(e.src), di = names.indexOf(e.dst);
      const o = { src: e.src, dst: e.dst, label: e.lab ? labText(e.lab) : '*', left: 0, right: 0, adj: 0, bins: {}, byLabel: {} };
      for (const bn of DIST_BINS) o.bins[bn] = 0;
      for (const m of matches) {
        const x = m.b[si], y = m.b[di];
        if (y < x) o.left++; else o.right++;
        if (Math.abs(y - x) === 1) o.adj++;
        o.bins[distBin(y - x)]++;
        const dl = sents[m.s].toks[y].deprel;
        const bl = (o.byLabel[dl] = o.byLabel[dl] || { n: 0, left: 0 });
        bl.n++; if (y < x) bl.left++;
      }
      stats.edges.push(o);
    });

    // «вверх»: узлы без входящего ребра шаблона — как они присоединены
    names.forEach((nm, k) => {
      if (hasIn[nm]) return;
      const dist = {};
      for (let mi = 0; mi < matches.length; mi++) {
        const m = matches[mi];
        const toks = sents[m.s].toks, t = toks[m.b[k]];
        const key = lab(t);
        const r = dist[key] || (dist[key] = { n: 0, L: 0, R: 0, ex: [] });
        r.n++;
        if (t.head >= 0) { if (t.i < t.head) r.L++; else r.R++; }
        if (r.ex.length < 5) r.ex.push(mi);
      }
      stats.up[nm] = Object.entries(dist).map(([key, r]) => ({ key, n: r.n, L: r.L, R: r.R, ex: r.ex })).sort((a, b) => b.n - a.n);
    });
    return stats;
  }
  function labText(l) { return (l.neg ? '^' : '') + l.alts.map((a) => (a.s !== undefined ? a.s : a.prefix !== undefined ? a.prefix + ':*' : a.any ? '*' : 're"' + a.re.source + '"')).join('|'); }

  /* ====================== ПОРЯДОК ПО DEPREL (по всему корпусу) ====================== */
  // Для каждого deprel: доля зависимых слева от головы, смежность, медианная дистанция; пары сестёр.
  function orderTables(sents, opts) {
    opts = opts || {};
    const collapse = !!opts.collapseSubtypes;
    const byDep = {}, pairs = {};
    for (const s of sents) {
      if (opts.filter && !opts.filter(s)) continue;
      const toks = s.toks;
      for (const t of toks) {
        if (t.head < 0) continue;
        const key = collapse ? t.dtype : t.deprel;
        const r = byDep[key] || (byDep[key] = { n: 0, left: 0, adj: 0, dists: [] });
        r.n++; if (t.i < t.head) r.left++;
        const d = Math.abs(t.i - t.head);
        if (d === 1) r.adj++;
        r.dists.push(d);
      }
      for (const h of toks) {
        const ch = h.children.map((c) => toks[c]).filter((c) => c.upos !== 'PUNCT');
        for (let a = 0; a < ch.length; a++) for (let b = a + 1; b < ch.length; b++) {
          const ka = collapse ? ch[a].dtype : ch[a].deprel, kb = collapse ? ch[b].dtype : ch[b].deprel;
          // ch отсортированы по позиции: a левее b. Канонический ключ — по алфавиту.
          const [k1, k2, flip] = ka <= kb ? [ka, kb, false] : [kb, ka, true];
          const pk = k1 + ' | ' + k2;
          const r = pairs[pk] || (pairs[pk] = { n: 0, k1First: 0 });
          r.n++; if (!flip) r.k1First++;  // k1 стоит левее k2
        }
      }
    }
    const rows = Object.entries(byDep).map(([key, r]) => {
      r.dists.sort((a, b) => a - b);
      return { key, n: r.n, left: r.left, adj: r.adj, med: r.dists[r.dists.length >> 1] };
    }).sort((a, b) => b.n - a.n);
    const prows = Object.entries(pairs).map(([key, r]) => ({ key, n: r.n, k1First: r.k1First })).sort((a, b) => b.n - a.n);
    return { rows, pairs: prows };
  }

  UDX.parseQuery = parseQuery; UDX.runQuery = runQuery; UDX.QErr = QErr;
  UDX.isStage1 = isStage1; UDX.stage1Reason = stage1Reason; UDX.orderTables = orderTables;
  UDX.DIST_BINS = DIST_BINS;
})();

// CoNLL-U parser + индексы. Работает и в браузере, и в node (через globalThis.UDX).
(function () {
  const UDX = (globalThis.UDX = globalThis.UDX || {});

  function parseFeats(s) {
    const o = {};
    if (!s || s === '_') return o;
    for (const kv of s.split('|')) {
      const i = kv.indexOf('=');
      if (i > 0) o[kv.slice(0, i)] = kv.slice(i + 1);
    }
    return o;
  }

  // Возвращает массив предложений. Токены индексируются с 0; tok.i = позиция (0-based),
  // tok.head = индекс головы (0-based) или -1 для корня. Многословные токены (1-2) и пустые узлы (1.1)
  // не входят в дерево (но "text" сохраняется).
  function parseConllu(text, split) {
    const sents = [];
    let cur = null, meta = null;
    const flush = () => {
      if (!cur || !cur.length) { cur = null; meta = null; return; }
      const s = finishSentence(cur, meta || {}, split);
      if (s) sents.push(s);
      cur = null; meta = null;
    };
    const lines = text.split('\n');
    for (let li = 0; li < lines.length; li++) {
      const line = lines[li];
      if (line === '' || line === '\r') { flush(); continue; }
      if (line.charCodeAt(0) === 35) { // '#'
        if (!meta) meta = {};
        const m = /^#\s*([^=]+?)\s*=\s*(.*)$/.exec(line);
        if (m) meta[m[1]] = m[2].replace(/\r$/, '');
        continue;
      }
      if (!cur) cur = [];
      const f = line.replace(/\r$/, '').split('\t');
      if (f.length < 8) continue;
      if (/[-.]/.test(f[0])) { // многословный токен / пустой узел
        if (f[0].indexOf('-') > 0) (meta = meta || {}).__mwt = ((meta && meta.__mwt) || []).concat([[f[0], f[1]]]);
        continue;
      }
      cur.push(f);
    }
    flush();
    return sents;
  }

  function finishSentence(rows, meta, split) {
    const n = rows.length;
    const toks = new Array(n);
    for (let i = 0; i < n; i++) {
      const f = rows[i];
      const dr = f[7];
      const c = dr.indexOf(':');
      toks[i] = {
        i, id: +f[0], form: f[1], lemma: f[2], upos: f[3], xpos: f[4],
        feats: parseFeats(f[5]), head: (+f[6]) - 1, deprel: dr,
        dtype: c < 0 ? dr : dr.slice(0, c), // базовый тип без подтипа
        misc: f[9] || '_', children: [],
      };
    }
    // ID в файле идут 1..n подряд (после выбрасывания mwt) — проверяем
    for (let i = 0; i < n; i++) if (toks[i].id !== i + 1) return null;
    // внутри многословного токена (don't → do n't) пробела между частями нет
    for (const m of meta.__mwt || []) {
      const [a, b] = m[0].split('-').map(Number);
      for (let k = a; k < b; k++) if (toks[k - 1] && !/SpaceAfter=No/.test(toks[k - 1].misc)) toks[k - 1].misc = (toks[k - 1].misc === '_' ? '' : toks[k - 1].misc + '|') + 'SpaceAfter=No';
    }
    for (const t of toks) if (t.head >= 0 && t.head < n) toks[t.head].children.push(t.i);
    return { id: meta['sent_id'] || '', text: meta['text'] || toks.map((t) => t.form).join(' '), toks, split: split || '', meta };
  }

  UDX.parseConllu = parseConllu;
})();

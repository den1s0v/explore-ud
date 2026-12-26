// node test/run_tests.js — юнит-тесты движка + сверка с независимым python-подсчётом (py_check.py)
require('../js/conllu.js'); require('../js/query.js');
const fs = require('fs'), path = require('path'), assert = require('assert');
const fixture = `# sent_id = t1
# text = The big dog barks loudly.
1\tThe\tthe\tDET\tDT\t_\t3\tdet\t_\t_
2\tbig\tbig\tADJ\tJJ\tDegree=Pos\t3\tamod\t_\t_
3\tdog\tdog\tNOUN\tNN\tNumber=Sing\t4\tnsubj\t_\t_
4\tbarks\tbark\tVERB\tVBZ\tNumber=Sing\t0\troot\t_\t_
5\tloudly\tloudly\tADV\tRB\t_\t4\tadvmod\t_\t_
6\t.\t.\tPUNCT\t.\t_\t4\tpunct\t_\t_

# sent_id = t2
# text = Often cats sleep.
1\tOften\toften\tADV\tRB\t_\t3\tadvmod\t_\t_
2\tcats\tcat\tNOUN\tNNS\tNumber=Plur\t3\tnsubj\t_\t_
3\tsleep\tsleep\tVERB\tVBP\t_\t0\troot\t_\t_
4\t.\t.\tPUNCT\t.\t_\t3\tpunct\t_\t_

`;
const fx = UDX.parseConllu(fixture, 'x');
const cnt = (src, corp) => UDX.runQuery(corp || fx, UDX.parseQuery(src), {}).matches.length;
assert.strictEqual(fx.length, 2);
assert.strictEqual(cnt('pattern { V [upos=VERB]; V -[advmod]-> A }'), 2);
assert.strictEqual(cnt('pattern { V [upos=VERB]; V -[advmod]-> A; V << A }'), 1);
assert.strictEqual(cnt('pattern { V -[advmod]-> A; A < V }'), 0);        // Often cats sleep: не вплотную
assert.strictEqual(cnt('pattern { V -[advmod]-> A; A << V }'), 1);
assert.strictEqual(cnt('pattern { D [upos=DET]; N [upos=NOUN]; D << N }'), 1);
assert.strictEqual(cnt('pattern { D [upos=DET]; N [upos=NOUN]; D < N }'), 0);   // The big dog
assert.strictEqual(cnt('pattern { V [upos=VERB] } without { V -[advmod]-> A; A << V }'), 1);
assert.strictEqual(cnt('pattern { V [upos=VERB] } without { V -[obj]-> O }'), 2);
assert.strictEqual(cnt('pattern { N [Number=Sing] }'), 2);                // dog, barks
assert.strictEqual(cnt('pattern { N [!Number] }'), 7);                    // 10 токенов, Number у dog, barks, cats
assert.strictEqual(cnt('pattern { N [lemma=re"d.*|c.*"] }'), 2);          // dog, cat
assert.strictEqual(cnt('pattern { N [upos<>PUNCT] }'), 8);
assert.strictEqual(cnt('pattern { H -[^punct]-> D }'), 6);
assert.strictEqual(cnt('pattern { H -[nsubj|advmod]-> D }'), 4);
assert.strictEqual(cnt('pattern { H -[nsubj:*]-> D }'), 2);
assert.strictEqual(cnt('% комментарий\npattern { e: H -[nsubj]-> D; H.upos = H.upos }'), 2);
assert.strictEqual(cnt('pattern { A [upos=NOUN]; B [upos=NOUN]; A.upos = B.upos; A << B }'), 0);
const r = UDX.runQuery(fx, UDX.parseQuery('pattern { V [upos=VERB]; V -[advmod]-> A } hypothesis { A << V }'), {});
assert.deepStrictEqual([r.hSat, r.hViol], [1, 1]);
assert.throws(() => UDX.parseQuery('pattern { V [upos=VERB }'), /ожидалось/);
assert.throws(() => UDX.parseQuery('pattern { }'), /Пустой/);

// --- настоящий корпус (если лежит рядом) ---
const dir = path.join(__dirname, '../data');
if (fs.existsSync(path.join(dir, 'en_ewt-ud-train.conllu'))) {
  let all = [];
  for (const s of ['train', 'dev', 'test']) all = all.concat(UDX.parseConllu(fs.readFileSync(path.join(dir, `en_ewt-ud-${s}.conllu`), 'utf8'), s));
  assert.strictEqual(all.length, 16622);
  assert.strictEqual(all.reduce((a, s) => a + s.toks.length, 0), 254820);
  const q1 = UDX.runQuery(all, UDX.parseQuery('pattern { V [upos=VERB]; A [upos=ADV]; V -[advmod]-> A }'), {});
  assert.deepStrictEqual([q1.matches.length, q1.stats.edges[0].left, q1.stats.edges[0].adj], [6971, 4376, 3615]);   // = python
  const q2 = UDX.runQuery(all, UDX.parseQuery('pattern { N [upos=NOUN]; A [upos=ADJ]; N -[amod]-> A } hypothesis { A << N }'), {});
  assert.deepStrictEqual([q2.matches.length, q2.hSat], [10034, 9872]);                                             // = python
  const q3 = UDX.runQuery(all, UDX.parseQuery('pattern { N [upos=NOUN]; D [upos=DET]; N -[det]-> D } hypothesis { D < N }'), {});
  assert.deepStrictEqual([q3.matches.length, q3.hSat], [17512, 10290]);                                            // = python
  assert.strictEqual(all.filter(UDX.isStage1).length, 510);
  console.log('corpus tests OK');
}
console.log('unit tests OK');

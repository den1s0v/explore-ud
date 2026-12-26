// Воспроизводит числа из docs/research_ru.md:  node test/examples.js
require('../js/conllu.js'); require('../js/query.js');
const fs=require('fs'), path=require('path');
let all=[];
for (const s of ['train','dev','test']) all=all.concat(UDX.parseConllu(fs.readFileSync(path.join(__dirname,`../data/en_ewt-ud-${s}.conllu`),'utf8'),s));
const st1=all.filter(UDX.isStage1);
const pc=(a,b)=>b?(100*a/b).toFixed(1)+'%':'—';
function run(title, src, corpus, name, o){
  const r=UDX.runQuery(corpus,UDX.parseQuery(src),o||{});
  const N=r.matches.length;
  console.log(`\n### ${title} [${name}: ${corpus.length} предл.]\n${src.replace(/\n/g,' ')}\n=> ${N} вхождений в ${r.nSent} предл.; ${r.ms} мс`);
  if(r.hasHyp) console.log(`   гипотеза: выполняется ${r.hSat} (${pc(r.hSat,N)}), нарушается ${r.hViol} (${pc(r.hViol,N)})`);
  for(const e of r.stats.edges) console.log(`   ${e.src}-[${e.label}]->${e.dst}: слева ${e.left} (${pc(e.left,N)}), справа ${e.right}, вплотную ${e.adj} (${pc(e.adj,N)}); расстояния ${JSON.stringify(e.bins)}`);
  return r;
}
function nodeStats(r,nm,k=6){
  const st=r.stats.nodes[nm], N=r.matches.length;
  console.log(`   узел ${nm}: без детей ${st.none} (${pc(st.none,N)}); доп. дети: `+st.cont.slice(0,k).map(c=>`${c.key} ${c.m} (${pc(c.m,N)}; L${c.L}/R${c.R})`).join('; '));
  console.log(`   рамки ${nm}: `+st.frames.slice(0,k).map(f=>`«${f.key}» ${f.n} (${pc(f.n,N)})`).join('; '));
}
for (const [name,corp] of [['весь EWT',all],['этап 1',st1]]) {
  console.log('\n==========',name,'==========');
  let r=run('Q1 наречие при глаголе','pattern { V [upos=VERB]; A [upos=ADV]; V -[advmod]-> A }',corp,name); nodeStats(r,'A',5);
  r=run('Q2 прилагательное перед сущ.','pattern { N [upos=NOUN]; A [upos=ADJ]; N -[amod]-> A }\nhypothesis { A << N }',corp,name);
  r=run('Q2b вплотную','pattern { N [upos=NOUN]; A [upos=ADJ]; N -[amod]-> A }\nhypothesis { A < N }',corp,name);
  const base='pattern { V [upos=VERB]; O [upos=NOUN|PROPN|PRON]; A [upos=ADV]; V -[obj]-> O; V -[advmod]-> A }';
  r=run('Q4a наречие перед V',base+'\nhypothesis { A << V }',corp,name); nodeStats(r,'V',8);
  run('Q4b между V и объектом',base+'\nhypothesis { V << A; A << O }',corp,name);
  run('Q4c после объекта',base+'\nhypothesis { O << A; V << O }',corp,name);
  run('Q4d перед V И перед объектом? (V<<O, A<<V)',base+'\nhypothesis { A << V; V << O }',corp,name);
  r=run('Q5 подлежащее перед глаголом','pattern { V [upos=VERB|AUX]; S []; V -[nsubj]-> S }\nhypothesis { S << V }',corp,name);
  r=run('Q7 наречия частоты S<<A<<V','pattern { V [upos=VERB]; S []; A [upos=ADV, lemma=re"always|often|usually|never|sometimes|rarely|generally|frequently"]; V -[nsubj]-> S; V -[advmod]-> A }\nhypothesis { S << A; A << V }',corp,name);
  run('Q7b … после глагола','pattern { V [upos=VERB]; S []; A [upos=ADV, lemma=re"always|often|usually|never|sometimes|rarely|generally|frequently"]; V -[nsubj]-> S; V -[advmod]-> A }\nhypothesis { V << A }',corp,name);
  r=run('Q8 obl после obj','pattern { V [upos=VERB]; O []; X []; V -[obj]-> O; V -[obl]-> X }\nhypothesis { O << X }',corp,name); nodeStats(r,'V',6);
  r=run('Q6 без nsubj','pattern { V [upos=VERB, VerbForm=Fin]; V -[obj]-> O }\nwithout { V -[nsubj|nsubj:pass|csubj]-> S }',corp,name);
}
console.log('\n=== orderTables (этап 1) топ ===');
const T=UDX.orderTables(all,{filter:UDX.isStage1});
console.log(T.rows.slice(0,22).map(r=>`${r.key}: n=${r.n}, слева ${pc(r.left,r.n)}, вплотную ${pc(r.adj,r.n)}, мед.${r.med}`).join('\n'));
console.log('пары:'); console.log(T.pairs.slice(0,15).map(r=>`${r.key}: n=${r.n}, метка1 левее ${pc(r.k1First,r.n)}`).join('\n'));
const T2=UDX.orderTables(all,{});
console.log('=== весь EWT ===');
console.log(T2.rows.slice(0,16).map(r=>`${r.key}: n=${r.n}, слева ${pc(r.left,r.n)}, вплотную ${pc(r.adj,r.n)}, мед.${r.med}`).join('\n'));
console.log('stage1 sents',st1.length,'tokens',st1.reduce((a,s)=>a+s.toks.length,0));

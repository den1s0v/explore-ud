require('../js/conllu.js'); require('../js/query.js');
const fs=require('fs');
let all=[];
for (const s of ['train','dev','test']) all=all.concat(UDX.parseConllu(fs.readFileSync(`../data/en_ewt-ud-${s}.conllu`,'utf8'),s));
const Q = {
 Q1:'pattern { V [upos=VERB]; A [upos=ADV]; V -[advmod]-> A }',
 Q2:'pattern { N [upos=NOUN]; A [upos=ADJ]; N -[amod]-> A } hypothesis { A << N }',
 Q3:'pattern { N [upos=NOUN]; D [upos=DET]; N -[det]-> D } hypothesis { D < N }',
};
for (const [k,v] of Object.entries(Q)) { const r=UDX.runQuery(all,UDX.parseQuery(v),{}); console.log(k,r.matches.length,r.hasHyp?[r.hSat,r.hViol]:'',JSON.stringify(r.stats.edges.map(e=>[e.left,e.right,e.adj]))); }

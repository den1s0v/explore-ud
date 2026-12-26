require('../js/conllu.js'); require('../js/query.js');
const fs=require('fs');
let all=[];
for (const s of ['train','dev','test']) all=all.concat(UDX.parseConllu(fs.readFileSync(`../data/en_ewt-ud-${s}.conllu`,'utf8'),s));
function ex(src,want,n,filter){const r=UDX.runQuery(all,UDX.parseQuery(src),{filter});let c=0;
 for(const m of r.matches){ if(m.h===want){const s=all[m.s];console.log(' -',s.text.slice(0,140),' ::',r.names.map((nm,k)=>nm+'='+s.toks[m.b[k]].form).join(' '));if(++c>=n)break;}}}
console.log('Q2 нарушения'); ex('pattern { N [upos=NOUN]; A [upos=ADJ]; N -[amod]-> A } hypothesis { A << N }',false,6);
console.log('Q8 нарушения (obl раньше obj)'); ex('pattern { V [upos=VERB]; O []; X []; V -[obj]-> O; V -[obl]-> X } hypothesis { O << X }',false,5);
console.log('Q5 stage1 нарушения'); ex('pattern { V [upos=VERB|AUX]; S []; V -[nsubj]-> S } hypothesis { S << V }',false,8,UDX.isStage1);
console.log('Q4 stage1 A<<V'); ex('pattern { V [upos=VERB]; O [upos=NOUN|PROPN|PRON]; A [upos=ADV]; V -[obj]-> O; V -[advmod]-> A } hypothesis { A << V }',true,5,UDX.isStage1);
console.log('Q4 stage1 not'); ex('pattern { V [upos=VERB]; O [upos=NOUN|PROPN|PRON]; A [upos=ADV]; V -[obj]-> O; V -[advmod]-> A } hypothesis { A << V }',false,5,UDX.isStage1);
const r=UDX.runQuery(all,UDX.parseQuery('pattern { V [upos=VERB]; O [upos=NOUN|PROPN|PRON]; A [upos=ADV]; V -[obj]-> O; V -[advmod]-> A }'),{filter:UDX.isStage1});
console.log(r.stats.nodes.V.frames.map(f=>f.key+' '+f.n).join(' | '));
const r2=UDX.runQuery(all,UDX.parseQuery('pattern { V [upos=VERB|AUX|ADJ|NOUN]; V -[nsubj]-> S }'),{filter:UDX.isStage1,});
console.log('stage1 V nsubj frames', r2.matches.length); console.log(r2.stats.nodes.V.frames.slice(0,12).map(f=>f.key+' '+f.n).join(' | '));

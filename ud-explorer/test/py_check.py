# Независимая проверка на python (не использует JS-движок)
import glob
sents=[]
for f in ['train','dev','test']:
    cur=[]
    for line in open(f'../data/en_ewt-ud-{f}.conllu',encoding='utf8'):
        line=line.rstrip('\n')
        if not line:
            if cur: sents.append(cur); cur=[]
            continue
        if line[0]=='#': continue
        c=line.split('\t')
        if '-' in c[0] or '.' in c[0]: continue
        cur.append((int(c[0]),c[1],c[2],c[3],c[4],c[5],int(c[6]),c[7]))
    if cur: sents.append(cur)
print(len(sents), sum(len(s) for s in sents))
# Q1 VERB -advmod-> ADV
n=l=adj=0
for s in sents:
    for t in s:
        if t[7]=='advmod' and t[3]=='ADV' and t[6]>0 and s[t[6]-1][3]=='VERB':
            n+=1; l+= t[0]<t[6]; adj+= abs(t[0]-t[6])==1
print('Q1',n,l,n-l,adj)
# Q2 NOUN -amod-> ADJ
n=l=0
for s in sents:
    for t in s:
        if t[7]=='amod' and t[3]=='ADJ' and t[6]>0 and s[t[6]-1][3]=='NOUN':
            n+=1; l+= t[0]<t[6]
print('Q2',n,l,n-l)
# Q3 NOUN -det-> DET
n=l=0
for s in sents:
    for t in s:
        if t[7]=='det' and t[3]=='DET' and t[6]>0 and s[t[6]-1][3]=='NOUN':
            n+=1; l+= (t[0]+1==t[6])
print('Q3',n,l,n-l)

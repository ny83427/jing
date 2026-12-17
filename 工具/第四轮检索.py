import re,glob
D='/home/claude/jing/正文/'
reign='天宝|至德|乾元|上元|宝应|广德|永泰|大历|建中|兴元|贞元|永贞|元和|长庆|宝历|大和|太和|开成|会昌|大中|万历|天启'
pats={
 'montage':None,
 'narrator':r'史书上|写进了史书|史家|后来才知道|后来.{0,6}才知道|多年以后|许多年后|很多年以后|那是后来的事|还要再躺|后人|千年以后|百年以后|后世',
}
rep={'又多念':r'又多念一个','木板上写':r'木板上.{0,6}写了?一个','一个没有少':r'一个(也)?没有少','月里到的':r'是.{1,4}月里到的','不说谎':r'不说谎','回头数':r'回头数','领到饼':r'领到.{0,3}饼|第一回领饼|头一回领','一个字一个字':r'一个字一个字','像是':r'像是','没有作声':r'没有作声|没有说话','想了想':r'想了想|想了一想','门开着':r'门开着','路还通':r'路还通','丢人的是谎':r'丢人的是谎'}
res={'montage':[],'narr':[],'date':[],'rep':{k:[] for k in rep}}
for f in sorted(glob.glob(D+'0[0-8]*.md')):
    ch=f.split('/')[-1][:3]
    t=open(f,encoding='utf-8').read().split('\n附注')[0]
    lines=t.split('\n')
    body=[(i+1,l) for i,l in enumerate(lines) if l.strip() and not l.startswith('#') and not l.startswith('>') and l.strip()!='---']
    if body and re.match(r'^\**('+reign+r')',body[0][1]): res['date'].append(f"{ch}:{body[0][0]} {body[0][1][:28]}")
    for i,l in body:
        n=l.count('想起')
        if n>=2 or re.search(r'想起.{0,40}[。，；].{0,6}想起',l):
            k=l.find('想起'); res['montage'].append(f"{ch}:{i} (×{n}) {l[max(0,k-12):k+70]}")
        for m in re.finditer(pats['narrator'],l):
            res['narr'].append(f"{ch}:{i} {l[max(0,m.start()-20):m.end()+25]}")
        for k,p in rep.items():
            c=len(re.findall(p,l))
            if c: res['rep'][k].append((ch,c))
print('## 回忆蒙太奇（同段两个以上“想起”）',len(res['montage']))
print('\n'.join(res['montage']))
print('\n## 章首年号日期',len(res['date'])); print('\n'.join(res['date']))
print('\n## 叙述者越界候选',len(res['narr'])); print('\n'.join(res['narr']))
print('\n## 重复句式分布')
from collections import Counter
for k,v in res['rep'].items():
    c=Counter();[c.update({a:b}) for a,b in v]
    tot=sum(c.values())
    print(f"{k} 共{tot}: "+' '.join(f"{a}×{b}" if b>1 else a for a,b in sorted(c.items())))

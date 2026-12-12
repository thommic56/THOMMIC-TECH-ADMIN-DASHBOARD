#!/usr/bin/env python3
"""Lists every English text/attribute string that the Swahili build must translate."""
import sys, json, re, pathlib
from bs4 import BeautifulSoup, NavigableString, Comment
ROOT = pathlib.Path(__file__).resolve().parent.parent
ATTRS = ['placeholder','aria-label','title','alt','content','data-label']
SKIP = {'script','style','code','pre'}
def norm(s): return re.sub(r'\s+',' ',s).strip()
def strings(path):
    soup = BeautifulSoup(path.read_text(encoding='utf8'),'lxml')
    out=[]
    for node in soup.find_all(string=True):
        if isinstance(node,Comment): continue
        if node.parent.name in SKIP: continue
        t=norm(str(node))
        if t and re.search(r'[A-Za-z]',t): out.append(t)
    for el in soup.find_all(True):
        for a in ATTRS:
            v=el.get(a)
            if not v: continue
            if a=='content' and not (el.name=='meta' and el.get('name') in ('description','keywords')): continue
            v=norm(v)
            if re.search(r'[A-Za-z]{3}',v) and not v.startswith(('http','/','#')): out.append(v)
    return out
if __name__=='__main__':
    seen={}
    for p in sorted(ROOT.glob('*.html')):
        for s in strings(p): seen.setdefault(s,[]).append(p.name)
    json.dump({k:sorted(set(v)) for k,v in seen.items()},sys.stdout,ensure_ascii=False,indent=0)

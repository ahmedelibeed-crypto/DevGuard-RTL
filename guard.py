"""DevGuard RTL • static review of horizontal HTML/CSS layouts."""
import argparse, json, os, re, sys
from html.parser import HTMLParser
from pathlib import Path

logical = {"left":"inset-inline-start", "right":"inset-inline-end"}
for base in ("margin","padding","border"):
    for side,end in (("left","start"),("right","end")):
        logical[base+"-"+side] = base+"-inline-"+end
decl = re.compile(r'(?:^|[;{])\s*([\w-]+)\s*:\s*([\w-]+)', re.I)
def css(source):
    clean = re.sub(r'''(?:/\*.*?\*/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')''',
                   lambda m: re.sub(r'[^\n]', ' ', m[0]), source, flags=re.S)
    for m in decl.finditer(clean):
        key,val = (x.lower() for x in m.groups())
        line = clean.count('\n',0,m.start(1))+1
        if key in logical:
            yield line, 'RTL101', key+' → review '+logical[key].rsplit('-',1)[0]+'-{start,end}'
        if key=='text-align' and val in ('left','right'):
            yield line, 'RTL102', 'text-align → review start/end'

class Document(HTMLParser):
    def __init__(self):
        super().__init__()
        self.issues=[]
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        line=self.getpos()[0]
        if tag=='html' and re.match(r'^(ar|he|fa|ur)(-|$)',a.get('lang') or '',re.I):
            if (a.get('dir') or '').lower()!='rtl':
                self.issues.append((line,'RTL001','Check document direction, expected dir="rtl"'))
        for _,code,msg in css(a.get('style') or ''):
            self.issues.append((line,code,msg))
    def handle_data(self,data):
        if self.lasttag=='style' and self.cdata_elem=='style':
            self.issues.extend((self.getpos()[0]+n-1,c,m) for n,c,m in css(data))

def scan(path):
    source=path.read_text(encoding='utf-8-sig')
    if path.suffix.lower()=='.css':
        return list(css(source))
    parser=Document()
    parser.feed(source)
    parser.close()
    return parser.issues

SKIP_DIRS = {'.git', 'node_modules', 'dist', 'build', '.venv', '.next', 'coverage'}
SUPPORTED = {'.html', '.htm', '.css'}

def iter_files(root):
    # Prune dependency and generated directories before walking their contents.
    if root.is_symlink():
        return
    if root.is_file():
        if root.suffix.lower() in SUPPORTED:
            yield root
        return
    for directory, dirs, names in os.walk(root, followlinks=False):
        parent = Path(directory)
        dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS and not (parent / d).is_symlink())
        for name in sorted(names):
            f = parent / name
            if f.suffix.lower() in SUPPORTED and not f.is_symlink() and f.is_file():
                yield f

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('root',type=Path)
    p.add_argument('--strict',action='store_true')
    args=p.parse_args()
    root=args.root
    files=iter_files(root)
    report=dict(scanned=0,issues=[])
    for f in files:
        rel=f.relative_to(root) if f!=root else Path(f.name)
        report['scanned']+=1
        for line,code,message in scan(f):
            report['issues'].append(dict(file=str(rel),line=line,code=code,message=message))
    if not report['scanned']:
        p.error('No supported files found')
    print(json.dumps(report,ensure_ascii=False,indent=2))
    return int(args.strict and bool(report['issues']))
if __name__=='__main__':
    sys.exit(main())

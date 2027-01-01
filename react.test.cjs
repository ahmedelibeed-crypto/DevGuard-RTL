const check=require('./react.cjs'),test=require('node:test'),assert=require('node:assert/strict')
for(const [file,src,expected] of [
 ['a.tsx','<html lang="ar"/>',['RTL001']],
 ['a.jsx','<html lang="ar" dir={direction}/> ',[]],
 ['b.ts','const a:React.CSSProperties={marginLeft:1}',['RTL101']],
 ['c.tsx','<p style={{textAlign:"right"}}/>',['RTL102']],
 ['d.tsx','<p style={{marginInlineStart:1}}/>',[]],
 ['e.js','const x={left:1}',[]],
 ['f.jsx','<p style={{textAlign:align}}/>',[]]
]) test(file+src,()=>assert.deepEqual(check(file,src).map(i=>i.code),expected))

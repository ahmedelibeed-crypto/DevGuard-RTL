const {scan}=require('./src/engine.cjs'),test=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm'),os=require('node:os'),path=require('node:path'),{spawnSync}=require('node:child_process')
const cases=require('./tests/cases.json')
const context=vm.createContext({console,TextEncoder,TextDecoder,URL,URLSearchParams,setTimeout,clearTimeout})
vm.runInContext(fs.readFileSync('assets/engine.js','utf8'),context,{timeout:10000})
let tp=0,fp=0,fn=0,tn=0
const mismatches=[]
for(const [label,kind,source,expected] of cases){
 const file='input.'+kind, findings=scan(file,source), actual=findings.map(x=>x.code)
 const remain=[...expected]
 for(const code of actual){const i=remain.indexOf(code);if(i>=0){tp++;remain.splice(i,1)}else fp++}
 fn+=remain.length;if(!actual.length&&!expected.length)tn++
 if(JSON.stringify(actual)!==JSON.stringify(expected))mismatches.push({label,expected,actual})
 test('browser parity: '+label,()=>assert.deepEqual(JSON.parse(JSON.stringify(context.DevGuard.scan(file,source))),findings))
}
test('no pasted code execution',()=>assert.equal(context.PWNED,undefined))
test('benchmark expected known limitations remain explicit',()=>{
 console.log(JSON.stringify({cases:cases.length,tp,fp,fn,tn,precision:tp/(tp+fp),recall:tp/(tp+fn),mismatches},null,2))
 assert.deepEqual(mismatches.map(x=>x.label),['unannotated intentional map pin','dynamic alignment unresolved','jsx dynamic alignment unresolved','jsx css-in-js unsupported'])
})
const cli=path.resolve('cli.cjs')
test('CLI project scan, imported const style, exclusions, config, invalid encoding and missing path',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'devguard-'))
 try{
  fs.writeFileSync(path.join(root,'styles.ts'),'export const card={paddingLeft:4}')
  fs.writeFileSync(path.join(root,'App.tsx'),'import {card} from "./styles"; const x=<p style={card}/>;')
  fs.writeFileSync(path.join(root,'index.html'),'<html lang=ar>')
  fs.mkdirSync(path.join(root,'skip'));fs.writeFileSync(path.join(root,'skip','x.css'),'a{left:0}')
  const run=(...args)=>spawnSync(process.execPath,[cli,...args],{encoding:'utf8'})
  const result=run(root,'--exclude','skip','--strict')
  assert.equal(result.status,1);const report=JSON.parse(result.stdout)
  assert.equal(report.scanned,3);assert.deepEqual(report.issues.map(x=>[x.file,x.code]),[['index.html','RTL001'],['styles.ts','RTL101']])
  fs.writeFileSync(path.join(root,'bad.css'),Buffer.from([255,254]));assert.equal(run(root).status,2)
  assert.equal(run(path.join(root,'not-found')).status,2)
  fs.writeFileSync(path.join(root,'config.json'),'{"disabledRules":["RTL001","RTL101"]}')
  assert.equal(run(root,'--exclude','skip','--exclude','bad.css','--config',path.join(root,'config.json'),'--strict').status,0)
 }finally{fs.rmSync(root,{recursive:true,force:true})}
})
const tailwindCases=[
 ['html','<p class="ml-2 text-right"></p>',['RTL104','RTL104']],
 ['html','<p dir=ltr class="ml-2">12</p>',[]],
 ['html','<p class="ms-2 text-start rounded-s-lg"></p>',[]],
 ['tsx','<p className="md:pl-4 -mr-2 rounded-l-lg"/>',['RTL104','RTL104','RTL104']],
 ['tsx','<p className={"right-0 border-r-2"}/>',['RTL104','RTL104']],
 ['tsx','<p className={dynamic}/> ',[]],
 ['tsx','<p className="brand-left-icon"/>',[]],
 ['tsx','<p className="hover:text-left"/>',['RTL104']],
 ['tsx','<p dir="ltr" className="left-0"/>',[]],
 ['html','<div class="float-right clear-left"></div>',['RTL104','RTL104']]
]
for(const [kind,source,expected] of tailwindCases)test('opt-in class '+source,()=>{
 const file='input.'+kind,opts={tailwind:true}
 assert.deepEqual(scan(file,source,opts).map(x=>x.code),expected)
 assert.deepEqual(JSON.parse(JSON.stringify(context.DevGuard.scan(file,source,opts))),scan(file,source,opts))
 assert.equal(scan(file,source).length,0)
})

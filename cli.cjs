#!/usr/bin/env node
'use strict'
const fs=require('node:fs'),path=require('node:path')
const {scan,importedStyleRefs}=require('./src/engine.cjs')
const skip=new Set(['node_modules','.git','dist','build','.venv','.next','coverage'])
const supported=['.html','.htm','.css','.js','.jsx','.ts','.tsx']
function main(args,extensions=supported){
 try{
  const opts={format:'json',strict:false,tailwind:false,exclude:[],disabledRules:[]};let root
  for(let i=0;i<args.length;i++){
   const a=args[i]
   if(a==='--help'){console.log('Usage: devguard-rtl <file|directory> [--strict] [--tailwind] [--format json|text] [--exclude relative/path] [--config file]');return}
   if(a==='--strict')opts.strict=true
   else if(a==='--tailwind')opts.tailwind=true
   else if(['--format','--exclude','--config'].includes(a)){
    const v=args[++i];if(!v||v.startsWith('--'))throw Error('Missing value for '+a)
    if(a==='--exclude')opts.exclude.push(v.replace(/\\/g,'/').replace(/^\.\//,'').replace(/\/$/,''))
    else if(a==='--format')opts.format=v
    else opts.config=v
   }else if(a.startsWith('-')||root)throw Error('Unexpected argument: '+a)
   else root=a
  }
  if(!root)throw Error('Specify a file or directory')
  if(!['json','text'].includes(opts.format))throw Error('Unknown format')
  const base=path.resolve(root)
  if(opts.config){
   const c=JSON.parse(fs.readFileSync(opts.config,'utf8'))
   if(!Array.isArray(c.disabledRules)||!c.disabledRules.every(x=>['RTL001','RTL101','RTL102','RTL103','RTL104'].includes(x)))throw Error('Invalid disabledRules array')
   opts.disabledRules=c.disabledRules
  }
  const report={version:'0.5.0',scanned:0,issues:[],errors:[]}
  const sources=new Map(), exported=new Map()
  function walk(f,rel){
   if(opts.exclude.some(x=>rel===x||rel.startsWith(x+'/')))return
   try{
    const stat=fs.lstatSync(f)
    if(stat.isSymbolicLink())return
    if(stat.isDirectory()){for(const name of fs.readdirSync(f).sort())if(!skip.has(name))walk(path.join(f,name),rel?rel+'/'+name:name);return}
    if(!stat.isFile()||!extensions.includes(path.extname(f).toLowerCase())||f.endsWith('.d.ts'))return
    if(stat.size>2_000_000)throw Error('File exceeds 2 MB limit')
    const src=new TextDecoder('utf-8',{fatal:true}).decode(fs.readFileSync(f))
    report.scanned++
    sources.set(f,{rel:rel||path.basename(f),src})
   }catch(e){report.errors.push({file:rel||path.basename(f),message:e.message})}
  }
  walk(base,'')
  for(const [f,{src}] of sources)if(/\.[jt]sx?$/.test(f))for(const ref of importedStyleRefs(f,src)){
   const target=path.resolve(path.dirname(f),ref.specifier)
   const candidates=[target,...['.ts','.tsx','.js','.jsx'].map(ext=>target+ext),...['.ts','.tsx','.js','.jsx'].map(ext=>path.join(target,'index'+ext))]
   const hit=candidates.find(f=>sources.has(f))
   if(hit){if(!exported.has(hit))exported.set(hit,new Set());exported.get(hit).add(ref.name)}
  }
  for(const [f,{rel,src}] of sources)report.issues.push(...scan(rel,src,{...opts,exportedStyleNames:[...(exported.get(f)||[])]}))
  if(opts.format==='json')console.log(JSON.stringify(report,null,2))
  else{for(const x of report.issues)console.log(x.file+':'+x.line+':'+x.column+' '+x.code+' '+x.severity+' '+x.message+' — '+x.suggestion);for(const e of report.errors)console.error(e.file+': '+e.message);console.log(report.scanned+' files; '+report.issues.length+' findings; '+report.errors.length+' errors')}
  process.exitCode=report.errors.length||!report.scanned||report.issues.some(x=>x.code==='PARSE')?2:opts.strict&&report.issues.length?1:0
 }catch(e){console.error(e.message);process.exitCode=2}
}
module.exports={main}
if(require.main===module)main(process.argv.slice(2))

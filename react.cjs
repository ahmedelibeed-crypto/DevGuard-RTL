const ts=require('typescript'), fs=require('node:fs'), path=require('node:path')
function check(file,source){
 const tree=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true)
 const issues=[]
 function add(pos,code,message){
  issues.push({file,line:tree.getLineAndCharacterOfPosition(pos).line+1,code,message})
 }
 for(const d of tree.parseDiagnostics) add(d.start,'PARSE',ts.flattenDiagnosticMessageText(d.messageText,' '))
 function literal(v){
  if(v && ts.isJsxExpression(v)) v=v.expression
  return v && (ts.isStringLiteralLike(v)||ts.isNumericLiteral(v)) ? v.text : undefined
 }
 function visit(n){
  if(ts.isJsxOpeningElement(n)||ts.isJsxSelfClosingElement(n)){
   const attrs=new Map(n.attributes.properties.filter(ts.isJsxAttribute).map(a=>[a.name.getText(tree),a.initializer]))
   if(n.tagName.getText(tree)==='html' && /^(ar|fa|he|ur)(-|$)/i.test(literal(attrs.get('lang'))||'')){
    const dir=literal(attrs.get('dir'))
    if(!attrs.has('dir')||dir!==undefined&&dir.toLowerCase()!=='rtl') add(n.getStart(),'RTL001','Review document direction')
   }
  }
  if(ts.isObjectLiteralExpression(n)){
   const p=n.parent
   const inline=ts.isJsxExpression(p)&&ts.isJsxAttribute(p.parent)&&p.parent.name.getText()==='style'
   const typed=ts.isVariableDeclaration(p)&&/(^|\.)CSSProperties$/.test(p.type?.getText()||'')
   if(inline||typed) for(const prop of n.properties){
    if(!ts.isPropertyAssignment(prop)) continue
    const key=prop.name.text,v=literal(prop.initializer)
    if(/^(left|right|(margin|padding|border)(Left|Right))$/.test(key)) add(prop.getStart(),'RTL101',key+' → review logical inline properties')
    if(key==='textAlign'&&['left','right'].includes(v)) add(prop.getStart(),'RTL102','Review start/end')
   }
  }
  ts.forEachChild(n,visit)
 }
 visit(tree)
 return issues
}
module.exports=check
if(require.main===module){
 const report={scanned:0,issues:[]}
 function walk(f){
  const stat=fs.lstatSync(f)
  if(stat.isDirectory()){
   for(const name of fs.readdirSync(f)) if(!['node_modules','.git','dist','build','.next','coverage','.venv'].includes(name)) walk(path.join(f,name))
  }else if(stat.isFile()&&/\.(js|jsx|ts|tsx)$/i.test(f)&&!f.endsWith('.d.ts')){
   report.scanned++
   report.issues.push(...check(f,fs.readFileSync(f,'utf8')))
  }
 }
 walk(process.argv[2]||'.')
 console.log(JSON.stringify(report,null,2))
 process.exitCode=!report.scanned?2:report.issues.length&&process.argv.includes('--strict')?1:0
}

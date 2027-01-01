'use strict'
const postcss = require('postcss')
const {parse} = require('parse5')
const ts = require('typescript')
const RTL = /^(ar|fa|he|ur)(-|$)/i
const physical = new Map([['left','inset-inline-start'],['right','inset-inline-end']])
for(const base of ['margin','padding','border','scroll-margin','scroll-padding','border-width','border-color','border-style']){
 for(const [side,end] of [['left','start'],['right','end']]){
  const [first,...rest]=base.split('-')
  const property=first==='border'&&rest.length ? 'border-'+side+'-'+rest.join('-') : base+'-'+side
  const logical=first==='border'&&rest.length ? 'border-inline-'+end+'-'+rest.join('-') : base+'-inline-'+end
  physical.set(property,logical)
 }
}
for(const [v,l] of Object.entries({'border-top-left-radius':'border-start-start-radius','border-top-right-radius':'border-start-end-radius','border-bottom-left-radius':'border-end-start-radius','border-bottom-right-radius':'border-end-end-radius'}))physical.set(v,l)
const ruleInfo={
 RTL001:{severity:'warning',confidence:'high',reason:'An explicitly RTL language needs a matching direction unless the region deliberately stays LTR.',exception:'An explicitly isolated LTR region or an intentional document override.'},
 RTL101:{severity:'warning',confidence:'medium',reason:'Physical properties do not mirror when direction changes. The desired side depends on design intent and writing mode.',exception:'Fixed physical positions, maps, charts, media controls, or intentionally non-mirrored decoration.'},
 RTL102:{severity:'warning',confidence:'medium',reason:'Physical text alignment, float or clear may not follow reading direction.',exception:'Intentional physical alignment or isolated LTR content.'},
 RTL103:{severity:'info',confidence:'low',reason:'Asymmetric physical shorthand may need logical longhands to mirror.',exception:'Symmetric or deliberately physical spacing.'},
 RTL104:{severity:'info',confidence:'low',reason:'Opt-in review of static Tailwind-style directional utility tokens; the actual framework and rendered intent are not verified.',exception:'Fixed physical placement, custom class-name conventions or explicit LTR islands.'},
 PARSE:{severity:'error',confidence:'high',reason:'Parser rejected syntax; analysis may be incomplete.',exception:'Unsupported syntax or incomplete pasted snippets.'}
}
const kebab=s=>s.includes('-')?s.toLowerCase():s.replace(/[A-Z]/g,c=>'-'+c.toLowerCase()).replace(/^css-float$/,'float')
function property(key,value){
 key=kebab(key); value=String(value??'').trim().toLowerCase()
 if(physical.has(key))return ['RTL101',key+' is physical','Review '+physical.get(key)+' or its opposite inline side']
 if(['text-align','float','clear'].includes(key)&&/^(left|right)$/.test(value))return ['RTL102',key+': '+value,'Review '+key+': '+(key==='text-align'?'start/end':'inline-start/inline-end')]
 if(['margin','padding','border-width','border-style','border-color','border-radius'].includes(key)&&value&&!/[()\/]/.test(value)){
  const p=value.split(/\s+/)
  if((p.length===4&&p[1]!==p[3])||(key==='border-radius'&&p.length>1&&new Set(p).size>1))return ['RTL103','Asymmetric '+key,'Review logical individual properties']
 }
}
function scan(file,source,options={}){
 const issues=[], seen=new Set()
 const lines=[0];for(let i=0;i<source.length;i++)if(source[i]==='\n')lines.push(i+1)
 function add(offset,code,message,suggestion,confidence){
  offset=Math.max(0,Math.min(source.length,offset||0))
  let lo=0,hi=lines.length;while(lo+1<hi){const mid=(lo+hi)>>1;if(lines[mid]<=offset)lo=mid;else hi=mid}
  if(options.disabledRules?.includes(code))return
  const id=offset+':'+code+':'+message;if(seen.has(id))return;seen.add(id)
  issues.push({file,line:lo+1,column:offset-lines[lo]+1,code,...ruleInfo[code],...(confidence?{confidence}:{}),message,suggestion})
 }
 function decl(key,val,pos,isolated,unknown=false){
  if(isolated)return
  const r=property(key,val);if(r)add(pos,...r,unknown?'low':undefined)
 }
 function css(text,base=0,inline=false,isolated=false){
  const prefix=inline?'x{':''
  try{
   const ast=postcss.parse(prefix+text+(inline?'}':''))
   ast.walkDecls(d=>{
    const prev=d.prev()
    if(prev?.type==='comment'&&/^\s*devguard-ignore\s+\S/.test(prev.text))return
    const parent=d.parent
    const selector=parent?.selector||''
    // Only an entire, explicitly LTR selector is exempted, not mixed selector lists.
    const ltr=!selector.includes(',')&&/^(?:\[dir\s*=\s*["']?ltr["']?\]|:dir\(ltr\))\s*$/i.test(selector.trim())
    decl(d.prop.toLowerCase(),d.value,base+(d.source.start.offset??0)-prefix.length,isolated||ltr)
   })
  }catch(e){add(base+Math.max(0,(e.input?.offset??0)-prefix.length),'PARSE',e.reason||'Invalid CSS','Review CSS syntax')}
 }
 function utilities(value,base,isolated){
  if(!options.tailwind||isolated||!value)return
  const replacements={'ml':'ms','mr':'me','pl':'ps','pr':'pe','left':'start','right':'end','text-left':'text-start','text-right':'text-end','rounded-l':'rounded-s','rounded-r':'rounded-e','border-l':'border-s','border-r':'border-e','float-left':'float-start','float-right':'float-end','clear-left':'clear-start','clear-right':'clear-end'}
  for(const match of value.matchAll(/\S+/g)){
   const token=match[0], parts=token.split(':'), utility=parts.pop()
   if(parts.some(x=>!/^[-\w]+$/.test(x)))continue
   const negative=utility.startsWith('-')?'-':'', plain=utility.slice(negative.length)
   const entry=Object.keys(replacements).find(key=>plain===key||plain.startsWith(key+'-'))
   if(entry)add(base+match.index,'RTL104','Directional utility '+token,'Review '+[...parts,negative+replacements[entry]+plain.slice(entry.length)].join(':')+' or opposite inline side')
  }
 }
 function direction(lang,dir,pos,isolated){
  if(RTL.test(lang||'')&&!isolated&&dir!=='rtl'&&dir!=='auto')add(pos,'RTL001','RTL language without matching direction','Add dir="rtl" or explicitly document the intended override')
 }
 const ext=file.split('.').pop().toLowerCase()
 if(options.kind==='css'||ext==='css')css(source)
 else if(options.kind==='html'||['html','htm'].includes(ext)){
  function walk(n,isolated=false,inherited){
   const attrs=Object.fromEntries((n.attrs||[]).map(a=>[a.name,a.value]))
   const dir=attrs.dir?.toLowerCase()
   const loc=n.sourceCodeLocation
   const local=dir==='rtl'||dir==='auto'?false:dir==='ltr'&&n.tagName!=='html'||isolated
   if(loc?.startTag&&attrs.lang)direction(attrs.lang,dir||inherited,loc.startTag.startOffset,local)
   if(attrs.class&&loc?.attrs?.class){const a=loc.attrs.class,raw=source.slice(a.startOffset,a.endOffset),m=/=\s*["']?/.exec(raw);utilities(attrs.class,a.startOffset+(m?m.index+m[0].length:0),local)}
   if(attrs.style&&loc?.attrs?.style){
    const a=loc.attrs.style, raw=source.slice(a.startOffset,a.endOffset), match=/=\s*["']?/.exec(raw)
    css(attrs.style,a.startOffset+(match?match.index+match[0].length:0),true,local)
   }
   if(n.tagName==='style'&&loc?.startTag&&loc?.endTag)css(source.slice(loc.startTag.endOffset,loc.endTag.startOffset),loc.startTag.endOffset,false,local)
   for(const c of n.childNodes||[])walk(c,local,dir||inherited)
   if(n.content)walk(n.content,local,dir||inherited)
  }
  walk(parse(source,{sourceCodeLocationInfo:true}))
 }else{
  const tree=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true)
  const constants=new Map(), used=new Set(), bindings=new Map()
  function literal(v){if(v&&ts.isJsxExpression(v))v=v.expression;return v&&(ts.isStringLiteralLike(v)||ts.isNumericLiteral(v))?v.text:undefined}
  function collect(n){if((ts.isVariableDeclaration(n)||ts.isParameter(n)||ts.isFunctionDeclaration(n)||ts.isImportSpecifier(n))&&n.name&&ts.isIdentifier(n.name))bindings.set(n.name.text,(bindings.get(n.name.text)||0)+1);if(ts.isVariableDeclaration(n)&&ts.isIdentifier(n.name)&&n.parent.flags&ts.NodeFlags.Const&&n.initializer){
    // Restrict to top-level bindings; shadowing/functions are not resolved.
    if(ts.isVariableStatement(n.parent.parent)&&n.parent.parent.parent===tree)constants.set(n.name.text,n.initializer)
   }ts.forEachChild(n,collect)}
  collect(tree);for(const name of constants.keys())if(bindings.get(name)!==1)constants.delete(name)
  for(const d of tree.parseDiagnostics)add(d.start,'PARSE',ts.flattenDiagnosticMessageText(d.messageText,' '),'Review syntax')
  function object(n,isolated,depth=0){
   if(!n||depth>8)return
   if(ts.isParenthesizedExpression(n)||ts.isAsExpression(n)||ts.isSatisfiesExpression(n))return object(n.expression,isolated,depth+1)
   if(ts.isIdentifier(n))return object(constants.get(n.text),isolated,depth+1)
   if(!ts.isObjectLiteralExpression(n))return
   if(!isolated&&used.has(n))return
   if(!isolated)used.add(n)
   for(const p of n.properties){
    if(ts.isSpreadAssignment(p)){object(p.expression,isolated,depth+1);continue}
    if(ts.isPropertyAssignment(p)&&(ts.isIdentifier(p.name)||ts.isStringLiteralLike(p.name))){
     let value=literal(p.initializer)
     if(value===undefined&&ts.isIdentifier(p.initializer))value=literal(constants.get(p.initializer.text))
     decl(p.name.text,value,p.name.getStart(tree),isolated,value===undefined)
    }
   }
  }
  function visit(n,isolated=false,inherited){
   if(ts.isJsxElement(n)||ts.isJsxSelfClosingElement(n)){
    const tag=ts.isJsxElement(n)?n.openingElement:n
    const attrs=new Map(tag.attributes.properties.filter(ts.isJsxAttribute).map(a=>[a.name.getText(tree),a.initializer]))
    const dir=literal(attrs.get('dir'))?.toLowerCase()
    const local=dir==='rtl'||dir==='auto'?false:dir==='ltr'&&tag.tagName.getText(tree)!=='html'||isolated
    if(attrs.has('lang')&&(!attrs.has('dir')||dir!==undefined))direction(literal(attrs.get('lang')),dir||inherited,tag.getStart(tree),local)
    const c=attrs.get('className'),v=c&&ts.isJsxExpression(c)?c.expression:c
    if(v&&ts.isStringLiteralLike(v))utilities(v.text,v.getStart(tree)+1,local)
    const style=attrs.get('style');if(style&&ts.isJsxExpression(style))object(style.expression,local)
    if(ts.isJsxElement(n))for(const child of n.children)visit(child,local,dir||inherited)
    return
   }
   if(ts.isVariableDeclaration(n)&&(/(^|\.)CSSProperties$/.test(n.type?.getText(tree)||'')||(ts.isIdentifier(n.name)&&options.exportedStyleNames?.includes(n.name.text)&&constants.has(n.name.text)&&n.parent.parent.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword))))object(n.initializer,false)
   ts.forEachChild(n,c=>visit(c,isolated,inherited))
  }
  visit(tree)
 }
 return issues.sort((a,b)=>a.line-b.line||a.column-b.column)
}
function importedStyleRefs(file,source){
 const tree=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true), imports=new Map(), result=[]
 for(const statement of tree.statements)if(ts.isImportDeclaration(statement)&&ts.isStringLiteral(statement.moduleSpecifier)&&statement.moduleSpecifier.text.startsWith('.')&&statement.importClause?.namedBindings&&ts.isNamedImports(statement.importClause.namedBindings)){
  for(const item of statement.importClause.namedBindings.elements)imports.set(item.name.text,{specifier:statement.moduleSpecifier.text,name:(item.propertyName||item.name).text})
 }
 function visit(n,isolated=false){
  if(ts.isJsxElement(n)||ts.isJsxSelfClosingElement(n)){
   const tag=ts.isJsxElement(n)?n.openingElement:n
   const attrs=tag.attributes.properties.filter(ts.isJsxAttribute)
   const d=attrs.find(a=>a.name.getText(tree)==='dir')?.initializer
   const local=d&&ts.isStringLiteral(d)?d.text==='ltr':isolated
   const expr=attrs.find(a=>a.name.getText(tree)==='style')?.initializer
   if(!local&&expr&&ts.isJsxExpression(expr)&&expr.expression&&ts.isIdentifier(expr.expression)&&imports.has(expr.expression.text))result.push(imports.get(expr.expression.text))
   if(ts.isJsxElement(n))for(const child of n.children)visit(child,local)
   return
  }
  ts.forEachChild(n,c=>visit(c,isolated))
 }
 visit(tree);return result
}
module.exports={scan,ruleInfo,importedStyleRefs}

const {scan}=require('./engine.cjs')
let s='';process.stdin.setEncoding('utf8');process.stdin.on('data',x=>s+=x);process.stdin.on('end',()=>console.log(JSON.stringify(scan(process.argv[2],s))))

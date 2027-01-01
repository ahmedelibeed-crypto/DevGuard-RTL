const {scan}=require('./src/engine.cjs')
module.exports=scan
if(require.main===module)require('./cli.cjs').main(process.argv.slice(2),['.js','.jsx','.ts','.tsx'])

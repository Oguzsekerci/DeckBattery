const {execFileSync}=require('node:child_process')
const root='com.oguzsekerci.deckbattery'
const version=require('./package.json').version
const tag='v'+version
const run=(cmd,...args)=>execFileSync(cmd,args,{encoding:'utf8'}).trim()
if(require('./'+root+'.sdPlugin/manifest.json').Version!==version+'.0')throw Error('Check manifest version')
if(run('git','status','--porcelain'))throw Error('Commit changes before release')
if(run('git','rev-parse','HEAD')!==run('git','ls-remote','origin','refs/heads/main').split(/\s/)[0])throw Error('Push main first')
console.log(run('gh','release','create',tag,root+'.streamDeckPlugin','--repo','Oguzsekerci/DeckBattery','--target',run('git','rev-parse','HEAD'),'--title','DeckBattery '+version,'--notes-file','RELEASE.md'))

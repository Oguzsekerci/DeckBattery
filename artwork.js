const fs=require('fs'),{Resvg}=require('@resvg/resvg-js')
const root='com.oguzsekerci.deckbattery.sdPlugin'
const {draw}=require('./'+root+'/view')
const png=(name,svg,width)=>fs.writeFileSync(name+'.png',new Resvg(svg,{fitTo:{mode:'width',value:width}}).render().asPng())
const logo='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="22" fill="#091320"/><path fill="#52efbc" d="M20 24H79V38H88V62H79V76H12V24ZM22 34V66H69V34Z" fill-rule="evenodd"/><path fill="white" d="M49 37L32 53H42L38 64L58 47H47Z"/></svg>'
png('media/app',logo,512)
for(const k of [1,2]){
 const suffix=k===1?'':'@2x'
 png(root+'/icon'+suffix,logo,28*k)
 png(root+'/default'+suffix,draw(undefined,{label:'BATTERY'}),72*k)
}
const sets=[
 ['DeckBattery','Battery levels on your Stream Deck.','Windows x64   /   Razer + Logitech'],
 ['One key per device','Choose a saved G HUB device or Pro Click V2.','Device selection   /   Custom labels'],
 ['Know when to charge','Set your low battery threshold from 1 to 50%.','Low battery   /   Charging   /   Saved reading'],
 ['Pick your palette','Choose a theme for each key.','Mint   /   Ice   /   Light']]
for(let i=0;i<4;i++){
 const [title,subtitle,detail]=sets[i]
 let group=''
 for(let j=0;j<3;j++){
  const d={id:['hub:proxwirelessheadset','razer','hub:g903hero'][j],percent:[86,72,45][j],age:0}
  if(i===2){d.percent=[12,67,58][j];d.charging=j===1;d.age=j===2?7200:0}
  if(i===3){d.percent=85;d.id='razer'}
  const svg=draw(d,{theme:i===3?['mint','ice','light'][j]:'mint',label:i===1?['HEADSET','OFFICE','GAMING'][j]:''})
  const x=337+j*441
  group+=`<g transform="translate(${x},337)"><rect y="13" width="364" height="364" rx="60" fill="#040912"/><rect width="364" height="364" rx="60" fill="#152a3e" stroke="#355069" stroke-width="3"/><g clip-path="url(#c)">${svg.replace('width="144" height="144"','x="12" y="12" width="340" height="340"')}</g></g>`
 }
 const out=`<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="960"><defs><clipPath id="c"><rect x="12" y="12" width="340" height="340" rx="50"/></clipPath><radialGradient id="bg"><stop stop-color="#153953"/><stop offset="1" stop-color="#070f1e"/></radialGradient></defs><rect width="1920" height="960" fill="url(#bg)"/><g text-anchor="middle" font-family="Segoe UI"><text x="960" y="158" font-weight="bold" font-size="104" fill="#f5faff">${title}</text><text x="960" y="239" font-size="43" fill="#b4c7da">${subtitle}</text>${group}<text x="960" y="843" font-size="36" font-weight="bold" fill="#52efbc">${detail}</text></g></svg>`
 png('media/'+['cover','devices','status','themes'][i],out,1920)
}

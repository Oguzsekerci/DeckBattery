const {bluetooth}=require('./bluetooth')
const {hub,razer,logitech}=require('./devices')
const {draw,limit}=require('./view')
const arg=k=>process.argv[process.argv.indexOf('-'+k)+1]
const tr=JSON.parse(arg('info')).application.language.startsWith('tr')
const ws=new WebSocket('ws://127.0.0.1:'+arg('port'))
const keys=new Map(), low=new Set()
const send=o=>{if(ws.readyState===1)ws.send(JSON.stringify(o))}
ws.onopen=()=>send({event:arg('registerEvent'),uuid:arg('pluginUUID')})
ws.onclose=()=>process.exit()
ws.onerror=()=>process.exit(1)
let busy=false,again=false,rows=[]
function choices(context){
  send({event:'sendToPropertyInspector',action:'com.oguzsekerci.deckbattery.level',context,
    payload:{ids:rows.map(d=>d.id)}})
}
let bt=[], nextScan=0
async function refresh(){
  if(keys.size && Date.now()>=nextScan){
    nextScan=Date.now()+61000
    bluetooth().then(result=>{
      if(JSON.stringify(result)!==JSON.stringify(bt)){bt=result;refresh()}
    }).catch(()=>{})
  }
  if(!keys.size)return
  if(busy){again=true;return}
  busy=true
  try{
    const logi=hub()
    let mice=[],receivers=[]
    try{mice=await razer()}catch{}
    try{receivers=logitech()}catch{}
    mice.sort((a,b)=>Number(b.id==='razer')-Number(a.id==='razer'))
    logi.sort((a,b)=>(a.age??Infinity)-(b.age??Infinity))
    rows=[...mice,...logi.filter(d=>d.age!=null&&d.age<3600),...receivers,...bt,
      ...logi.filter(d=>d.age==null||d.age>=3600)]
    for(const [context,s] of keys){
      const d=s.device?rows.find(x=>x.id===s.device):rows[0]
      const image='data:image/svg+xml;base64,'+Buffer.from(draw(d,s,tr)).toString('base64')
      send({event:'setImage',context,payload:{image,target:0}})
      if(d && d.age!=null && d.age<3600 && d.percent<limit(s.threshold)){
        if(!low.has(context)&&s.alert!==false)send({event:'showAlert',context})
        low.add(context)
      }else low.delete(context)
      choices(context)
    }
  }finally{busy=false;if(again){again=false;refresh()}}
}
ws.onmessage=({data})=>{
  const {event,context,payload}=JSON.parse(data)
  if(event==='willDisappear'){keys.delete(context);low.delete(context)}
  if(event==='willAppear'||event==='didReceiveSettings'){
    keys.set(context,payload.settings||{})
    refresh()
  }
  if(event==='keyDown')refresh()
  if(event==='sendToPlugin'||event==='propertyInspectorDidAppear')choices(context)
}
setInterval(refresh,15000)

const catalog = require('./razer.json')
const wait = ms => new Promise(resolve => setTimeout(resolve, ms))

function report(command, transaction=31) {
  const bytes = Array(91).fill(0)
  bytes[2]=transaction
  bytes[6]=2
  bytes[7]=7
  bytes[8]=command
  bytes[89]=bytes[6]^bytes[7]^bytes[8]
  return bytes
}

async function query(device, command, tx) {
  for(let i=0;i<4;i++){
    device.sendFeatureReport(report(command,tx))
    await wait(5)
    const r=device.getFeatureReport(0,91)
    if(r.length===91 && r[1]===2 && r[2]===tx && r[7]===7 && r[8]===command)return r[10]
    await wait(13)
  }
  throw Error('No matching report')
}

async function razer(hid=require('./hid.node')){
  const found=new Map()
  const entries=hid.devices(0x1532,0).sort((a,b)=>a.productId-b.productId)
  for(const entry of entries){
    const spec=catalog[entry.productId]
    if(!spec || entry.interface!==spec.interface)continue
    const id=spec.model==='PRO CLICK V2'?'razer':'rz:'+spec.model
    if(found.has(id))continue
    let h
    try{
      h=new hid.HID(entry.path)
      const percent=Math.round(await query(h,128,spec.level)*100/255)
      let charging=false
      if(spec.charge)charging=(await query(h,132,spec.charge).catch(()=>0))===1
      found.set(id,{id,percent,charging,age:0})
    }catch{}finally{h?.close()}
  }
  return [...found.values()]
}

// Only long HID++ collections on known Logitech receivers.
const receivers={
  c548:'Bolt',c52b:'Unifying',c532:'Unifying',
  c539:'LIGHTSPEED',c53a:'LIGHTSPEED',c53d:'LIGHTSPEED',c53f:'LIGHTSPEED',
  c541:'LIGHTSPEED',c545:'LIGHTSPEED',c547:'LIGHTSPEED',c54d:'LIGHTSPEED'
}
function request(h,slot,feature,fn,params=[]){
  const bytes=Array(20).fill(0)
  bytes.splice(0,4+params.length,0x11,slot,feature,fn|0x0b,...params)
  h.write(bytes)
  const end=Date.now()+180
  while(Date.now()<end){
    const r=h.readTimeout(Math.max(1,end-Date.now()))
    if(!r.length)break
    if(r[0]!==0x11||r[1]!==slot)continue
    if(r[2]===0xff && r[3]===feature && r[4]===bytes[3])break
    if(r[2]===feature && r[3]===bytes[3] && r.length===20)return r.slice(4)
  }
}
function battery(h,slot){
  for(const code of [4,0]){
    const index=request(h,slot,0,0,[0x10,code])?.[0]
    if(!index||index>=0xfe)continue
    const result=request(h,slot,index,code===4?16:0)
    if(!result)continue
    const [percent,coarse,status]=result
    if(percent>100||status>4||(!percent&&coarse))continue
    return {percent,charging:[1,2,4].includes(status),age:0}
  }
}
function logitech(hid=require('./hid.node')){
  const rows=[]
  const seen=new Set()
  for(const entry of hid.devices(0x046d,0)){
    const pid=entry.productId.toString(16)
    const type=receivers[pid]
    if(!type||entry.usagePage!==0xff00||entry.usage!==2||seen.has(pid))continue
    let h
    try{
      h=new hid.HID(entry.path)
      seen.add(pid)
      for(let slot=1;slot<=(type==='LIGHTSPEED'?1:6);slot++){
        const data=battery(h,slot)
        if(data)rows.push({id:'hid:'+type+' '+pid+' #'+slot,...data})
      }
    }catch{}finally{h?.close()}
  }
  return rows
}
module.exports={report,razer,logitech,battery}

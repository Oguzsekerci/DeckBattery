const test=require('node:test')
const assert=require('node:assert/strict')
const root='./com.oguzsekerci.deckbattery.sdPlugin/'
const {parseHub,report}=require(root+'devices')
const {draw}=require(root+'view')
test('G HUB ignores invalid data and retains zero',()=>{
 const r=parseHub({'battery/a/percentage':{percentage:0,time:'2025-01-01T00:00:00Z'},'battery/b/percentage':{percentage:200},other:{}},Date.parse('2025-01-02T00:00:00Z'))
 assert.deepEqual(r,[{id:'hub:a',percent:0,age:86400}])
 assert.match(draw(r[0]),/1d ago/)
})
test('only battery report bytes and checksum',()=>{
 for(const c of [128,132]){
  const r=report(c)
  assert.equal(r.length,91)
  assert.equal(r.slice(3,90).reduce((a,b)=>a^b),0)
  assert.deepEqual(r.slice(6,9),[2,7,c])
 }
})
test('thresholds, missing values, custom labels',()=>{
 const key=p=>draw({id:'razer',percent:p,age:0})
 assert.match(key(19),/>LOW</)
 assert.doesNotMatch(key(20),/>LOW</)
 assert.match(key(50),/#eda921/)
 assert.match(key(51),/#52efbc/)
 assert.match(draw(null),/>--</)
 assert.doesNotMatch(draw(null,{label:'<script>'}),/<script>/)
 assert.match(draw({id:'razer',age:0,percent:12},{},true),/DÜŞÜK/)
})
test('Stream Deck events select devices, refresh and alert once',async()=>{
 const devices=require(root+'devices')
 const original={...devices}, W=global.WebSocket, interval=global.setInterval
 const args=process.argv
 let socket
 const sent=[]
 try{
  devices.hub=()=>[{id:'hub:test',percent:12,age:0}]
  devices.razer=async()=>[{id:'razer',percent:81,age:0}]
  devices.logitech=()=>[]
  const bt=require(root+'bluetooth')
  const originalBt=bt.bluetooth
  bt.bluetooth=async()=>[]
  process.argv=['node','plugin.js','-info','{"application":{"language":"en"}}','-port','1234']
  global.WebSocket=class {constructor(){socket=this;this.readyState=1}send(s){sent.push(JSON.parse(s))}}
  global.setInterval=()=>{}
  require(root+'plugin')
  bt.bluetooth=originalBt
  const fire=(event,device)=>socket.onmessage({data:JSON.stringify({context:'test',event,payload:{settings:{device}}})})
  fire('willAppear','hub:test')
  await new Promise(resolve=>setImmediate(resolve))
  fire('keyDown')
  await new Promise(resolve=>setImmediate(resolve))
  fire('didReceiveSettings','razer')
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(sent.filter(m=>m.event==='showAlert').length,1)
  const imgs=sent.filter(m=>m.event==='setImage').map(m=>Buffer.from(m.payload.image.split(',')[1],'base64').toString())
  assert.match(imgs[0],/12%/)
  assert.match(imgs.at(-1),/81%/)
  fire('willDisappear')
 }finally{Object.assign(devices,original);global.WebSocket=W;global.setInterval=interval;process.argv=args}
})
test('every catalog entry uses its own interface and transactions',async()=>{
 const {razer}=require(root+'usb')
 const models=require(root+'razer.json')
 assert.equal(Object.keys(models).length,85)
 let closed=0
 for(const [pid,spec] of Object.entries(models)){
  const entry={productId:Number(pid),interface:spec.interface,path:'test'}
  const fake={devices:()=>[entry,{...entry,interface:55}],HID:class{
    sendFeatureReport(b){this.b=b}
    getFeatureReport(){
      const b=this.b.slice()
      b[1]=2
      b[10]=b[8]===128?204:1
      if(b[2]!==spec[b[8]===128?'level':'charge'])b[1]=4
      return b
    }
    close(){closed++}
  }}
  const r=await razer(fake)
  assert.equal(r[0].percent,80)
  assert.equal(r[0].charging,Boolean(spec.charge))
 }
 assert.equal(closed,85)
 assert.deepEqual(await razer({devices:()=>[{productId:65535,interface:0}]}),[])
})
test('HID++ discovery, status, coarse-only data and timeouts',()=>{
 const {battery,logitech}=require(root+'usb')
 class HID{
  write(b){this.b=b}
  readTimeout(){
   const b=this.b.slice()
   if(b[2]===0)b[4]=b[5]===this.code?6:0
   else b.splice(4,3,...this.payload)
   return b
  }
 }
 const h=new HID()
 for(const code of [4,0]){
  h.code=code
  h.payload=[79,0,1]
  assert.deepEqual(battery(h,1),{percent:79,charging:true,age:0})
  h.payload=[0,8,0]
  assert.equal(battery(h,1),undefined)
 }
 assert.equal(battery({write(){},readTimeout(){return []}},1),undefined)
 let opened=false
 logitech({devices:()=>[{productId:0xc548,usagePage:1,usage:2}],HID:class{constructor(){opened=true}}})
 assert.equal(opened,false)
})
test('Windows Bluetooth and G HUB handle Unicode, gaps and malformed values',()=>{
 const {parse}=require(root+'bluetooth')
 assert.deepEqual(parse('{"name":"MX İş","percent":32}\n{}\nnot json\n{"name":"test","percent":105}'),[{id:'bt:MX İş',percent:32,age:0}])
 assert.equal(parseHub({'battery/PRO X.2/percentage':{percentage:89}})[0].id,'hub:PRO X.2')
})

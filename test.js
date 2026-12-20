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
  devices.proClick=async()=>({id:'razer',percent:81,age:0})
  process.argv=['node','plugin.js','-info','{"application":{"language":"en"}}','-port','1234']
  global.WebSocket=class {constructor(){socket=this;this.readyState=1}send(s){sent.push(JSON.parse(s))}}
  global.setInterval=()=>{}
  require(root+'plugin')
  const fire=(event,device)=>socket.onmessage({data:JSON.stringify({context:'test',event,payload:{settings:{device}}})})
  fire('willAppear','hub:test')
  fire('keyDown')
  fire('didReceiveSettings','razer')
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(sent.filter(m=>m.event==='showAlert').length,1)
  const imgs=sent.filter(m=>m.event==='setImage').map(m=>Buffer.from(m.payload.image.split(',')[1],'base64').toString())
  assert.match(imgs[0],/12%/)
  assert.match(imgs.at(-1),/81%/)
  fire('willDisappear')
 }finally{Object.assign(devices,original);global.WebSocket=W;global.setInterval=interval;process.argv=args}
})

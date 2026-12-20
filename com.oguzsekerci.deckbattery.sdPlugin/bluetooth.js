const {execFile}=require('node:child_process')
const path=require('node:path')
// Fixed read-only PnP query. Device names and settings are never executable input.
const script=String.raw`
[Console]::OutputEncoding=[Text.UTF8Encoding]::new($false)
$devices=Get-PnpDevice -Class Bluetooth -PresentOnly -ErrorAction SilentlyContinue
foreach($item in $devices){
  if(!$item.FriendlyName){continue}
  $value=(Get-PnpDeviceProperty -InstanceId $item.InstanceId -KeyName '{104EA319-6EE2-4701-BD47-8DDBF425BBE5} 2' -ErrorAction SilentlyContinue).Data
  if($null -ne $value -and $value -is [ValueType] -and $value -isnot [bool]){
    [pscustomobject]@{name=$item.FriendlyName;percent=[int]$value}|ConvertTo-Json -Compress
  }
}`
function parse(text){
  const rows=new Map()
  for(const line of text.split(/\r?\n/)){
    if(!line.trim())continue
    try{
      const {name,percent}=JSON.parse(line)
      if(typeof name!=='string'||!name.trim()||!Number.isInteger(percent)||percent<0||percent>100)continue
      const id='bt:'+name.trim()
      rows.set(id,{id,percent,age:0})
    }catch{}
  }
  return [...rows.values()]
}
let expiry=0,pending
function bluetooth(){
  if(process.platform!=='win32')return Promise.resolve([])
  if(Date.now()<expiry)return pending
  expiry=Date.now()+60000
  pending=new Promise(resolve=>{
    const exe=path.join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe')
    execFile(exe,['-NoProfile','-NonInteractive','-Command',script],
      {windowsHide:true,timeout:12000},(err,out)=>resolve(err?[]:parse(out)))
  })
  return pending
}
module.exports={bluetooth,parse}

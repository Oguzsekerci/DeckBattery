const names={razer:'PRO CLICK', 'hub:proxwirelessheadset':'PRO X', 'hub:g903hero':'G903', 'hub:proxwirelessmouse':'PRO X MOUSE'}
function label(id){
  return names[id] || id.replace(/^(hub|hid|bt|rz):/,'').toUpperCase()
}
function limit(v){
  return Number.isFinite(v)?Math.max(1,Math.min(50,Math.round(v))):20
}
function draw(device,settings={},tr=false){
  const p=device?.percent, age=device?.age
  const old=device && (age==null || age>=3600)
  const low=p<limit(settings.threshold)
  const bg=settings.theme==='light'?'#edf5fa':'#091320'
  const ink=settings.theme==='light'?'#142943':'#f0f6ff'
  const accent=settings.theme==='light'?'#007c65':settings.theme==='ice'?'#60ceff':'#52efbc'
  const color=p==null?'#8292a8':low?'#ff536b':p<=50?'#eda921':accent
  let text=''
  if(old) text=age==null?(tr?'KAYIT':'SAVED'):Math.floor(age/(age>=86400?86400:3600))+
    (tr?(age>=86400?'g önce':'sa önce'):(age>=86400?'d ago':'h ago'))
  else if(low) text=tr?'DÜŞÜK':'LOW'
  const title=String(settings.label||label(device?.id||settings.device||'BATTERY')).slice(0,13)
    .replace(/[<>&"']/g,'').replace(/[\x00-\x1f]/g,'')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 144" width="144" height="144">
  <rect width="144" height="144" fill="${bg}"/>
  <g font-family="Segoe UI" font-weight="bold" text-anchor="middle" fill="${ink}">
  <text x="72" y="24" font-size="${title.length>10?14:18}">${title}</text>
  <g fill="${color}">
  <rect x="23" y="37" width="92" height="37" rx="8" fill="none" stroke="${color}" stroke-width="4"/>
  <rect x="120" y="48" width="5" height="15" rx="2"/>
  <rect x="29" y="43" width="${(p||0)*.8}" height="25" rx="3"/>
  ${device?.charging?'<path d="M77 30L54 60H68L62 81L88 51H74Z" fill="white" stroke="#152634" stroke-width="2"/>':''}
  <text x="72" y="${text?113:126}" font-size="${text?39:48}">${p==null?'--':p+'%'}</text></g>
  <text x="72" y="136" font-size="16" fill="${low?color:ink}">${text}</text></g></svg>`
}
module.exports={draw,label,limit}

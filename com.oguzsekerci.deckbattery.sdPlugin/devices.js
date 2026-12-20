const { DatabaseSync } = require('node:sqlite')
const path = require('node:path')
const wait = ms => new Promise(resolve => setTimeout(resolve, ms))

function parseHub(data, now = Date.now()) {
  const rows = []
  for (const [key, v] of Object.entries(data)) {
    const id = /^battery\/([a-z0-9_-]+)\/percentage$/i.exec(key)?.[1]
    if (!id || !Number.isFinite(v?.percentage) || v.percentage < 0 || v.percentage > 100) continue
    const stamp = Date.parse(v.time)
    rows.push({id:'hub:'+id, percent:Math.round(v.percentage),
      age:Number.isFinite(stamp) ? Math.max(0, (now-stamp)/1000) : null})
  }
  return rows
}

function hub() {
  let db
  try {
    db = new DatabaseSync(path.join(process.env.LOCALAPPDATA,'LGHUB','settings.db'),
      {readOnly:true, timeout:500})
    const row = db.prepare('SELECT file FROM data LIMIT 1').get()
    return parseHub(JSON.parse(Buffer.from(row.file).toString()))
  } catch { return [] }
  finally { db?.close() }
}

function report(command) {
  const bytes = Array(91).fill(0)
  bytes[2]=31
  bytes[6]=2
  bytes[7]=7
  bytes[8]=command
  bytes[89]=bytes[6]^bytes[7]^bytes[8]
  return bytes
}

async function query(device, command) {
  for (let i=0;i<4;i++) {
    device.sendFeatureReport(report(command))
    await wait(5)
    const r=device.getFeatureReport(0,91)
    if (r.length===91 && r[1]===2 && r[7]===7 && r[8]===command) return r[10]
    await wait(13)
  }
  throw Error('No matching report')
}

async function proClick() {
  const hid=require('./hid.node')
  for (const pid of [0x00d0,0x00d1]) {
    for (const entry of hid.devices(0x1532,pid)) {
      if (entry.interface!==0) continue
      let device
      try {
        device=new hid.HID(entry.path)
        const percent=Math.round((await query(device,128))*100/255)
        const charging=(await query(device,132))===1
        return {id:'razer',percent,charging,age:0}
      } catch { /* A disconnected receiver may reject battery queries. */ }
      finally { device?.close() }
    }
  }
}

module.exports={parseHub,hub,report,proClick}

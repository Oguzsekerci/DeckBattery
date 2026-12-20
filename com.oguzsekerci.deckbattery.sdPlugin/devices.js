const { DatabaseSync } = require('node:sqlite')
const path = require('node:path')


function parseHub(data, now = Date.now()) {
  const rows = []
  for (const [key, v] of Object.entries(data)) {
    const id = /^battery\/([^/\x00-\x1f]{1,128})\/percentage$/i.exec(key)?.[1]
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

module.exports={parseHub,hub,...require('./usb')}

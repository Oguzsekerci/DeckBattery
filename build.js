const fs=require('node:fs')
const root='com.oguzsekerci.deckbattery.sdPlugin'
fs.copyFileSync('node_modules/node-hid/prebuilds/HID-win32-x64/node-napi-v4.node',root+'/hid.node')

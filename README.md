# DeckBattery

![Example keys with three battery readings](media/cover.png)

[Download DeckBattery for Windows x64](https://github.com/Oguzsekerci/DeckBattery/releases/latest/download/com.oguzsekerci.deckbattery.streamDeckPlugin) · [Request device support](https://github.com/Oguzsekerci/DeckBattery/issues/new?template=device.md)

See a mouse, keyboard or headset battery level on a Stream Deck key. The plugin runs locally in Stream Deck. No Python, separate Node installation or account is required for the plugin.

## Install

1. Use Stream Deck software 7.1 or later on Windows 10 or 11 x64.
2. Download the release package above, double-click it and accept the installation in Stream Deck.
3. Drag **DeckBattery → Battery** onto a key. Choose a device in the action settings. Repeat for each device.
4. Press the key to refresh immediately. Visible keys refresh every 15 seconds. Bluetooth discovery runs separately about once a minute.

**Automatic** prefers a responding Pro Click V2, then other supported Razer USB devices, recent G HUB data, receiver slots, Windows Bluetooth and finally older G HUB data. Choose a specific device to keep its key fixed. Pick Mint, Ice or Light, edit the label and set the low threshold from 1 to 50 percent. A fresh reading below the threshold triggers one Stream Deck alert on entry when enabled. Low readings also turn red. English and Turkish settings follow the Stream Deck language.

![Sample low battery, charging and stale states](media/status.png)

## Compatibility

[Full device catalog and connection limits](DEVICES.md)

| Source | Coverage |
| --- | --- |
| Razer USB | 85 product IDs for mice, keyboards and a receiver. Pro Click V2 tested over USB. Other entries experimental. |
| Logitech G HUB | Compatible percentage records across models. PRO X Wireless headset data verified. |
| Logitech USB | Experimental HID++ battery queries on 11 Bolt, Unifying and LIGHTSPEED receiver IDs. |
| Windows Bluetooth | Experimental for devices exposing a numeric battery value to Windows. |

Keep G HUB running for updates. A saved reading shows its age after an hour. An unknown timestamp shows SAVED. A dash means no usable reading. Charging appears only when reported by a supported USB source. Images show sample values.

## Privacy and troubleshooting

The plugin reads G HUB settings locally in read-only mode, queries recognized USB devices and uses a fixed, read-only Windows PowerShell PnP query for Bluetooth names and battery values. Device names are used locally in the action selector. A chosen source is saved in Stream Deck settings. No telemetry or external services. If Windows blocks a reader, the other sources can still work. Check your device connection and G HUB, then press the key again.

## Türkçe kurulum

Windows x64 ve Stream Deck 7.1 veya üzeri gerekir. Yukarıdaki paketi indirip çift tıklayın. **DeckBattery → Battery** eylemini bir tuşa sürükleyin. Ayarlardan cihazı seçin. [Cihaz listesine](DEVICES.md) bakın. Yeni USB alıcıları ve Bluetooth desteği deneyseldir. Her cihaz için ayrı tuş kullanabilirsiniz. Logitech ölçümleri için G HUB açık olmalıdır. Eski değerler bir saatten sonra yaş bilgisiyle gösterilir.

## Build and release

On Windows x64 with Node.js 24 run `npm ci` then `npm run bundle`. This copies the pinned node-hid Windows binary into the plugin, runs tests and packages with the Elgato CLI. Run `node artwork.js` to regenerate the example artwork. Maintain the four-part manifest version and package version together and update RELEASE.md. Push main and run `npm run release` with GitHub CLI authenticated to publish a tested version.

MIT license. Bundled node-hid and HIDAPI retain their BSD notices. This independent project is unaffiliated with Elgato, Logitech and Razer.

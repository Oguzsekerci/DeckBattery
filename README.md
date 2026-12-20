# DeckBattery

![Example keys with three battery readings](media/cover.png)

[Download DeckBattery for Windows x64](https://github.com/Oguzsekerci/DeckBattery/releases/latest/download/com.oguzsekerci.deckbattery.streamDeckPlugin) · [Request device support](https://github.com/Oguzsekerci/DeckBattery/issues/new?template=device.md)

See a mouse or headset battery level on a Stream Deck key. The plugin runs locally in Stream Deck. No Python, separate Node installation or account is required for the plugin.

## Install

1. Use Stream Deck software 7.1 or later on Windows 10 or 11 x64.
2. Download the release package above, double-click it and accept the installation in Stream Deck.
3. Drag **DeckBattery → Battery** onto a key. Choose a device in the action settings. Repeat for each device.
4. Press the key to refresh immediately. Visible keys refresh every 15 seconds.

**Automatic** prefers a responding Pro Click V2, then the most recent G HUB reading. Choose a specific device to keep its key fixed. Pick Mint, Ice or Light, edit the label and set the low threshold from 1 to 50 percent. A fresh reading below the threshold triggers one Stream Deck alert on entry when enabled. Low readings also turn red. English and Turkish settings follow the Stream Deck language.

![Sample low battery, charging and stale states](media/status.png)

## Compatibility

| Device | What was verified |
| --- | --- |
| Razer Pro Click V2 | USB battery percentage and charging flag. Receiver support is experimental. Bluetooth is unsupported. |
| Logitech PRO X Wireless headset | Read a recent battery record from G HUB. |
| Logitech G903 HERO and PRO X wireless mouse | Found saved G HUB readings. Live hardware behavior needs confirmation. |
| Other Logitech devices | Detected if G HUB stores a compatible percentage entry. |
| Other Razer devices | Currently unsupported. |

Keep Logitech G HUB running for updates. Its local cache can contain disconnected devices. After an hour the key shows the age of the reading. An unknown timestamp shows SAVED. A dash means no usable reading. Charging indication is limited to Razer. The illustrations show sample values.

## Privacy and troubleshooting

DeckBattery reads battery data locally from the G HUB settings database in read-only mode and uses two USB feature queries for the supported Razer model. It communicates with the local Stream Deck app. No telemetry, external service or uploaded profiles. G HUB schema changes or competing USB software may prevent updates. Check the connection and G HUB reading, then press the key again.

## Türkçe kurulum

Windows x64 ve Stream Deck 7.1 veya üzeri gerekir. Yukarıdaki paketi indirip çift tıklayın. **DeckBattery → Battery** eylemini bir tuşa sürükleyin. Ayarlardan cihazı seçin. Her cihaz için ayrı tuş kullanabilirsiniz. Logitech ölçümleri için G HUB açık olmalıdır. Eski değerler bir saatten sonra yaş bilgisiyle gösterilir.

## Build and release

On Windows x64 with Node.js 24 run `npm ci` then `npm run bundle`. This copies the pinned node-hid Windows binary into the plugin, runs tests and packages with the Elgato CLI. Run `node artwork.js` to regenerate the example artwork. Maintain the four-part manifest version and package version together and update RELEASE.md. Push main and run `npm run release` with GitHub CLI authenticated to publish a tested version.

MIT license. Bundled node-hid and HIDAPI retain their BSD notices. This independent project is unaffiliated with Elgato, Logitech and Razer.


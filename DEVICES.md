# Hardware compatibility

## Razer USB

The table lists **query candidates**, not hardware certifications. DeckBattery matches vendor 1532, product and interface, then waits for a valid battery reply. Devices with no reply do not appear. Multiple interfaces for one model share a key. Two identical devices cannot currently be addressed separately.

Only Pro Click V2 via cable has been physically verified. Remaining entries are experimental. The HyperPolling dongle is a receiver, not a separate mouse. Some variants, drivers or firmware may block reads.

| Model or receiver | USB product IDs (hex) |
| --- | --- |
| ATHERIS | 0062 |
| BASILISK MOBILE | 00D3, 00D4 |
| BASILISK ULTIMATE | 0086, 0088 |
| BASILISK V3 PRO | 00AA, 00AB |
| BASILISK V3 PRO 35K | 00CC, 00CD |
| BASILISK V3 PRO 35K PHANTOM GREEN EDITION | 00D6, 00D7 |
| BASILISK V3 X HYPERSPEED | 00B9 |
| BASILISK X HYPERSPEED | 0083 |
| BLACKWIDOW V3 MINI HYPERSPEED | 0258, 0271 |
| BLACKWIDOW V3 PRO | 025A, 025C |
| BLACKWIDOW V4 LOW PROFILE TENKEYLESS HYPERSPEED | 02D2, 02D4 |
| BLACKWIDOW V4 MINI HYPERSPEED | 02B9, 02BA |
| BLACKWIDOW V4 TENKEYLESS HYPERSPEED | 02D5, 02D7 |
| COBRA HYPERSPEED | 00DA, 00DB |
| COBRA PRO | 00AF, 00B0 |
| DEATHADDER V2 PRO | 007C, 007D |
| DEATHADDER V2 X HYPERSPEED | 009C |
| DEATHADDER V3 HYPERSPEED | 00C4, 00C5 |
| DEATHADDER V3 PRO | 00B6, 00B7, 00C2, 00C3 |
| DEATHADDER V4 PRO | 00BE, 00BF |
| DEATHSTALKER V2 PRO | 0290, 0292 |
| DEATHSTALKER V2 PRO TKL | 0296, 0298 |
| HYPERPOLLING WIRELESS DONGLE | 00B3 |
| JORO | 02CD |
| LANCEHEAD | 0059, 005A |
| LANCEHEAD WIRELESS | 006F, 0070 |
| MAMBA | 0044, 0045 |
| MAMBA 2012 | 0024, 0025 |
| MAMBA WIRELESS | 0072, 0073 |
| NAGA EPIC | 001F |
| NAGA EPIC CHROMA | 003E, 003F |
| NAGA PRO | 008F, 0090 |
| NAGA V2 HYPERSPEED | 00B4 |
| NAGA V2 PRO | 00A7, 00A8 |
| OROCHI V2 | 0094 |
| OROCHI V2 2026 | 00E0 |
| OUROBOROS | 0032 |
| PRO CLICK | 0077, 0080 |
| PRO CLICK MINI | 009A |
| PRO CLICK V2 | 00D0, 00D1 |
| PRO CLICK V2 VERTICAL EDITION | 00C7, 00C8 |
| VIPER MINI SE | 009E, 009F |
| VIPER ULTIMATE | 007A, 007B |
| VIPER V2 PRO | 00A5, 00A6 |
| VIPER V3 HYPERSPEED | 00B8 |
| VIPER V3 PRO | 00C0, 00C1 |
| VIPER V3 PRO SE | 00DE, 00DF |
| VIPER V4 PRO | 00E5, 00E6 |

USB facts were cross-checked with [OpenRazer mouse and keyboard drivers](https://github.com/openrazer/openrazer/tree/d2ef6275b0a4b8accc30df10993dd0c2ed7f26dd/driver). The Windows reader uses node-hid.

## Logitech

G HUB discovery uses compatible percentage entries, without a model whitelist. A recent PRO X Wireless headset record and saved G903 HERO and PRO X wireless mouse records were verified. Keep G HUB running to update these values.

Experimental direct HID++ 2.0 discovery for USB vendor 046D checks the following receivers when Windows exposes long reports on usage page FF00, usage 2.

| Receiver | Product IDs (hex) |
| --- | --- |
| Bolt | C548 |
| Unifying | C52B, C532 |
| LIGHTSPEED | C539, C53A, C53D, C53F, C541, C545, C547, C54D |

Select a receiver slot and give it a custom title. Direct readings require percentage data from Unified Battery (1004) or Battery Status (1000). Voltage-only devices and devices reporting only coarse levels are not converted into guessed percentages. Only one receiver per product ID is handled. The same device can appear under multiple sources.

Receiver and feature references: [Solaar](https://github.com/pwr-Solaar/Solaar/tree/e7304c4c451cc9bb4f206a914844525e67856a28/lib/logitech_receiver).

## Windows Bluetooth

Experimental for peripherals that Windows exposes with a numeric Bluetooth battery property. Availability depends on the driver. Paired devices may report cached values. Identical Bluetooth names share an entry. Bluetooth availability does not imply USB support for the same model. No direct USB support for Razer headsets in this release.

# PocketIR

PocketIR is an ESP32-based universal infrared remote controlled from an iPhone over Bluetooth Low Energy. It does not require the phone and ESP32 to share a Wi-Fi network.

The phone stores the library, groups, custom remotes, and learned buttons. The ESP32 handles BLE, IR transmission, and IR capture.

## Current MVP

Included now:

- ESP32 BLE GATT firmware
- IR send for NEC, Sony, RC5, RC6, Samsung, LG, JVC, Denon, and Coolix
- Raw IR send/replay
- IR learn mode with decoded protocol/code plus raw timings
- Bluefy-compatible static web app
- Groups such as Home and Friend's Home
- Sample TV, LED, and speaker remotes
- Custom remote creation
- Mixing library buttons into a custom remote
- Saving learned captures as buttons
- Flipper-IRDB `.ir` import (NEC, NECext, Samsung32, Sony SIRC/SIRC15/SIRC20, and raw signals; other parsed protocols are reported as skipped)
- Basic exact-match identification against the sample library and your imported/group remotes
- JSON export/import backup

Not included yet:

- irdb / LIRC import, and Flipper parsed protocols beyond NEC/NECext/Samsung32/SIRC (RC5, RC6, Kaseikyo, RCA, NEC42)
- Stateful AC templates/encoders for many brands
- Multi-button identification ranking
- BLE bonding/pairing security
- Battery management and enclosure design
- Native iOS app

## Hardware

You need:

- ESP32 with Bluetooth LE: classic ESP32, ESP32-S3, or ESP32-C3
  - ESP32-S2 will not work for this BLE design because it has no Bluetooth.
- IR receiver module, such as VS1838B or TSOP38238
- IR LED/emitter
- Transistor or MOSFET to drive the IR LED
- Resistors for the transistor base/gate and IR LED current limiting
- USB or battery power

Default firmware pins:

| Function | Classic ESP32 | ESP32-S3 / ESP32-C3 |
|---|---:|---:|
| IR transmitter control | GPIO 4 | GPIO 4 |
| IR receiver output | GPIO 14 | GPIO 10 |

The receiver pin differs because on classic ESP32 modules GPIO 6-11 are
wired to the integrated SPI flash and must not be used for anything else.
PlatformIO sets the right pin per environment; in the Arduino IDE, set
`POCKETIR_IR_RX_PIN` in `firmware/src/main.cpp` to match your chip.
Change `POCKETIR_IR_TX_PIN` / `POCKETIR_IR_RX_PIN` if your wiring differs.

### Receiver wiring

Typical three-pin receiver module:

- VCC -> 3.3 V
- GND -> GND
- OUT/SIG -> GPIO 14 (classic ESP32) or GPIO 10 (ESP32-S3/C3)

Check your exact module pinout before powering it. Pin order varies.

### Emitter wiring

Do not rely on a GPIO to directly drive a high-current IR LED if you want good range. Use a transistor/MOSFET stage:

- GPIO 4 -> base/gate resistor -> transistor base or MOSFET gate
- IR LED + current-limiting resistor -> supply and transistor/MOSFET switching path
- Common ground between ESP32 and emitter supply

Choose resistor values from the IR LED and transistor/MOSFET datasheets. Start conservatively and test range/heat.

## Firmware setup with PlatformIO

Install PlatformIO, then from `firmware/` run one of:

```bash
pio run -e esp32dev -t upload
pio run -e esp32-s3 -t upload
pio run -e esp32-c3 -t upload
pio device monitor -b 115200
```

You should see the ESP32 advertising as `PocketIR-ESP32`.

### Arduino IDE alternative

Install these libraries:

- NimBLE-Arduino **2.x** (the firmware uses the 2.x callback signatures;
  1.x will not compile)
- IRremoteESP8266
- ArduinoJson **7.x**

Then copy `firmware/src/main.cpp` into a sketch and select your ESP32 board.

## Web app setup with GitHub Pages

The web app is in `docs/`, which GitHub Pages can publish directly.

1. Create a GitHub repository.
2. Push this project to the repository.
3. In GitHub, open **Settings -> Pages**.
4. Choose **Deploy from a branch**.
5. Select your main branch and the `/docs` folder.
6. Wait for GitHub to publish the HTTPS URL.
7. Install **Bluefy** on the iPhone.
8. Open the GitHub Pages URL inside Bluefy.
9. Tap **Connect ESP32** and select `PocketIR-ESP32`.

Safari itself does not provide Web Bluetooth, so opening the page in Safari will show the interface but cannot connect. Desktop Chrome/Edge can also be used for testing.

## First test sequence

1. Flash the firmware and confirm `PocketIR-ESP32` appears in Bluefy.
2. Connect and tap **Ping**. The log should show firmware and GPIO information.
3. Point the IR emitter at a TV/LED strip and try a sample remote button.
4. Tap **Start learning**.
5. Point a physical remote at the receiver and press a button.
6. Confirm the capture shows a protocol/code or raw timings.
7. Tap **Replay capture** while pointing the emitter at the target device.
8. Save the capture into an existing device or a new custom remote.
9. Export a JSON backup.

## Project layout

```text
PocketIR/
  README.md
  PROTOCOL.md
  docs/                 # GitHub Pages web app
    index.html
    styles.css
    app.js
  firmware/
    platformio.ini
    src/main.cpp
```

## Next development steps

1. Confirm exact ESP32 board, receiver module, and emitter circuit.
2. Test BLE + send + learn on real hardware.
3. Build the library importer/normalizer for Flipper-IRDB first.
4. Add category/brand/model search and downloadable offline packs.
5. Add TV/AC/LED/speaker/projector templates.
6. Add multi-button identification and candidate testing.
7. Add AC state encoders.
8. Add BLE bonding and a physical pairing flow.
9. Design battery power and enclosure.

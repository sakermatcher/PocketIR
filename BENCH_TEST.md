# PocketIR first bench test (2026-12-13 parts)

Tailored to the parts JP was buying at Steren in Cuautitlán Izcalli on
2026-12-13 and the resistors he already has (330, 220, 1000, 100, 10,
2000, 3000 Ω). Generic setup lives in `README.md`; this is the
tonight-specific sequence.

## Parts for this test

- ESP32 board (classic / S3 / C3 — **not** S2, it has no Bluetooth)
- IR receiver module (VS1838B / TSOP38238 type)
- IR LED: Steren **IR383** (940 nm, ~12° beam, longer range, aim
  carefully) and/or **IR333C** (940 nm, ~27° beam, more forgiving)
- Transistor: Steren **MPS2222A** (NPN, TO-92). Flat side facing you,
  legs down: **Emitter–Base–Collector**
- Resistors from JP's kit: **330 Ω** (base), **100 Ω** (LED current)
- Do **not** use the 10 Ω resistor in the LED path.

## Wiring

```text
ESP32 GPIO 4 ── 330 Ω ── MPS2222A Base
MPS2222A Emitter ─────── GND

ESP32 3.3V ── 100 Ω ── IR LED anode  (+, usually the longer leg)
IR LED cathode (−) ─── MPS2222A Collector

Receiver VCC ── 3.3V
Receiver GND ── GND
Receiver OUT ── GPIO 14 (classic ESP32) or GPIO 10 (ESP32-S3/C3)
```

Check the receiver module's exact pin order before powering it — pin
order varies by module. Expected LED current at 3.3 V with 100 Ω is
roughly 18 mA: a safe first-test level, not max range.

## Sequence

1. **Wire with USB unplugged.** Double-check transistor pin order
   (E-B-C) and LED polarity; these two are the classic silent failures.
2. **Flash** from `firmware/` with the env matching the chip:
   `pio run -e esp32dev -t upload` (or `esp32-s3` / `esp32-c3`).
3. **Serial monitor** at 115200 baud. Expect:
   `Advertising as PocketIR-ESP32; IR TX GPIO 4, IR RX GPIO 14`
   (RX GPIO 10 on S3/C3).
4. **Connect** from Bluefy (iPhone) or desktop Chrome/Edge — Safari
   has no Web Bluetooth. Select `PocketIR-ESP32`, tap **Ping**, and
   confirm the log shows firmware `0.1.0` and the expected GPIO pins.
5. **Emitter sanity check without a TV:** point a phone camera at the
   IR LED and send a sample remote button. Most phone cameras show IR
   as a faint purple/white flicker. No flicker = check LED polarity,
   transistor pin order, and that GPIO 4 is the wired pin, in that
   order.
6. **Send test:** point the emitter at a TV/LED strip from ~1 m
   (IR383 needs decent aim) and try a sample button.
7. **Learn test:** tap **Start learning**, point a physical remote at
   the receiver from ~10–30 cm, press one button. Expect a capture
   with protocol/code or raw timings.
8. **Replay test:** tap **Replay capture** aimed at the target device.
9. **Save + backup:** save the capture to a custom remote, then export
   the JSON backup.

## If something fails

| Symptom | First checks |
|---|---|
| `PocketIR-ESP32` never appears | Wrong chip (S2?), firmware env mismatch, board not powered/flashed; check serial log |
| Connects but Ping gets no reply | Reconnect in Bluefy; confirm event notifications started; check serial for `BLE connected` |
| Ping OK, no camera flicker on send | LED polarity, MPS2222A E-B-C order, 330 Ω on base, 100 Ω in LED path, common GND |
| Flicker visible, device ignores it | Aim/distance (esp. IR383), try IR333C, then consider the 5 V LED-side test with the same 100 Ω |
| Learn captures nothing | Receiver pin order, OUT on GPIO 14 (classic) vs 10 (S3/C3), remote distance, learn mode actually enabled |
| Capture works, replay doesn't | Carrier assumption is 38 kHz; try replay closer; check raw timings were saved |

## Range upgrade (only after the basic test passes)

Power the LED side from 5 V instead of 3.3 V, keeping the 100 Ω
resistor, for roughly double the LED current and better range.
Confirm the exact ESP32 board and transistor pinout first, and watch
for LED/transistor heating during repeated sends.

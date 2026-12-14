# PocketIR BLE protocol v1

The phone owns the IR library, groups, layouts, and learned remotes. The ESP32 owns Bluetooth LE, IR transmission, and IR capture.

## GATT service

- Service: `7f3a0001-6f2d-4c3b-9a1e-2b5d8f0c1001`
- Command characteristic (write / write without response): `7f3a0002-6f2d-4c3b-9a1e-2b5d8f0c1001`
- Event characteristic (notify): `7f3a0003-6f2d-4c3b-9a1e-2b5d8f0c1001`
- Info characteristic (read): `7f3a0004-6f2d-4c3b-9a1e-2b5d8f0c1001`

Advertised device name: `PocketIR-ESP32`

## Framing

Messages are UTF-8 JSON. Because raw IR captures can exceed one BLE packet, every BLE write/notification starts with one framing byte:

- bit 0 (`0x01`): first chunk
- bit 1 (`0x02`): last chunk
- `0x03`: complete single-chunk message
- `0x00`: middle chunk

The receiver concatenates chunk payloads until it sees the last-chunk bit, then parses JSON.

## Commands: phone -> ESP32

### Ping

```json
{"id":"abc","type":"ping"}
```

### Send decoded protocol

```json
{
  "id":"abc",
  "type":"send_protocol",
  "protocol":"NEC",
  "code":"0x20DF10EF",
  "bits":32,
  "repeat":0
}
```

MVP firmware protocols: `NEC`, `SONY`, `RC5`, `RC6`, `SAMSUNG`, `LG`, `JVC`, `DENON`, `COOLIX`.

### Send raw timings

Timings alternate mark/space in microseconds, starting with a mark.

```json
{
  "id":"abc",
  "type":"send_raw",
  "carrierKhz":38,
  "timings":[9000,4500,560,560,560,1690],
  "repeat":0
}
```

### Learn mode

```json
{"id":"abc","type":"learn","enabled":true}
```

## Events: ESP32 -> phone

```json
{"id":"abc","type":"ack","ok":true,"message":"sent"}
{"type":"capture","protocol":"NEC","code":"0x20DF10EF","bits":32,"repeat":false,"carrierKhz":38,"timings":[9000,4500]}
{"type":"error","message":"Unknown protocol"}
```

`carrierKhz` in a capture is an assumption, normally 38 kHz. A typical demodulating receiver reports timing envelope only and cannot measure the original carrier.

// PocketIR Flipper-IRDB (.ir) importer.
//
// Converts Flipper Zero infrared files into PocketIR button payloads.
// Supported parsed protocols: NEC, NECext, Samsung32, SIRC, SIRC15, SIRC20.
// Raw signals are imported as-is (timings clamped to the firmware's
// uint16_t limit). Anything else is reported as skipped rather than
// guessed at, because a wrong bit order silently produces a dead button.
//
// Bit-order notes (verified against known codes):
// - IRremoteESP8266 represents NEC/Samsung frames with each transmitted
//   byte bit-reversed, most-significant byte first. E.g. Flipper NEC
//   address 0x04 / command 0x08 (LG TV power) -> 0x20DF10EF, and
//   Samsung32 address 0x07 / command 0x02 (Samsung power) -> 0xE0E040BF.
// - Sony SIRC is transmitted LSB-first (7-bit command, then address);
//   IRremoteESP8266 stores that bit sequence MSB-first. E.g. SIRC
//   address 0x01 / command 0x15 (Sony TV power) -> 0xA90, 12 bits.
(function (global) {
  'use strict';

  function reverseBits(value, bits) {
    let out = 0;
    for (let i = 0; i < bits; i++) {
      out = (out << 1) | ((value >> i) & 1);
    }
    return out;
  }

  const rev8 = (byte) => reverseBits(byte & 0xff, 8);

  function frameCode(bytes) {
    // bytes: transmitted byte values in order -> IRremoteESP8266 code.
    let code = 0;
    for (const byte of bytes) code = ((code << 8) | rev8(byte)) >>> 0;
    return '0x' + code.toString(16).toUpperCase().padStart(bytes.length * 2, '0');
  }

  function parseHexBytes(text) {
    if (!text) return null;
    const parts = text.trim().split(/\s+/).filter(Boolean);
    const bytes = parts.map((part) => Number.parseInt(part, 16));
    if (!bytes.length || bytes.some((b) => Number.isNaN(b) || b < 0 || b > 0xff)) return null;
    while (bytes.length < 4) bytes.push(0);
    return bytes;
  }

  // Returns a PocketIR payload, or null if the protocol is not supported.
  function parsedPayload(protocol, address, command) {
    const a = address;
    const c = command;
    switch ((protocol || '').toLowerCase()) {
      case 'nec':
        return { kind: 'protocol', protocol: 'NEC', bits: 32, repeat: 0,
                 code: frameCode([a[0], a[0] ^ 0xff, c[0], c[0] ^ 0xff]) };
      case 'necext':
        return { kind: 'protocol', protocol: 'NEC', bits: 32, repeat: 0,
                 code: frameCode([a[0], a[1], c[0], c[1]]) };
      case 'samsung32':
        return { kind: 'protocol', protocol: 'SAMSUNG', bits: 32, repeat: 0,
                 code: frameCode([a[0], a[0], c[0], c[0] ^ 0xff]) };
      case 'sirc':
      case 'sirc15':
      case 'sirc20': {
        const addrBits = protocol.toLowerCase() === 'sirc' ? 5
          : protocol.toLowerCase() === 'sirc15' ? 8 : 13;
        const addrValue = (a[0] | (a[1] << 8)) & ((1 << addrBits) - 1);
        const code = (reverseBits(c[0] & 0x7f, 7) << addrBits) |
                     reverseBits(addrValue, addrBits);
        return { kind: 'protocol', protocol: 'SONY', bits: 7 + addrBits, repeat: 2,
                 code: '0x' + code.toString(16).toUpperCase() };
      }
      default:
        return null;
    }
  }

  const ICONS = [
    [/power|on.?off/i, '⏻'], [/vol.*\+|volume_up/i, '🔊'], [/vol.*-|volume_down/i, '🔉'],
    [/mute/i, '🔇'], [/ch.*\+|channel_up/i, '＋'], [/ch.*-|channel_down/i, '－'],
    [/up/i, '↑'], [/down/i, '↓'], [/left/i, '←'], [/right/i, '→'],
    [/ok|enter|select/i, '●'], [/back|return|exit/i, '↩'], [/menu/i, '☰'],
    [/input|source/i, '⇥'], [/play|pause/i, '⏯'], [/next|forward/i, '⏭'],
    [/prev|rewind/i, '⏮'], [/bright/i, '☀'], [/temp/i, '🌡'], [/fan/i, '🌀'],
    [/mode/i, '◐'], [/sleep|timer/i, '◔']
  ];

  function prettifyName(name) {
    const label = String(name || 'Button').replace(/[_-]+/g, ' ').trim();
    return label || 'Button';
  }

  function iconFor(label) {
    for (const [pattern, icon] of ICONS) if (pattern.test(label)) return icon;
    return '•';
  }

  // Parses one .ir file's text. Returns { buttons, skipped } where each
  // button is { label, icon, action, payload } and skipped lists the
  // names/protocols that could not be converted.
  function parseFlipperIr(text) {
    const buttons = [];
    const skipped = [];
    let entry = null;

    const flush = () => {
      if (!entry || !entry.name) { entry = null; return; }
      const label = prettifyName(entry.name);
      let payload = null;
      if (entry.type === 'raw') {
        const timings = (entry.data || '').trim().split(/\s+/)
          .map((value) => Number.parseInt(value, 10))
          .filter((value) => Number.isFinite(value) && value > 0)
          .map((value) => Math.min(value, 65535));
        if (timings.length && timings.length <= 1024) {
          payload = {
            kind: 'raw',
            carrierKhz: Math.round((Number.parseFloat(entry.frequency) || 38000) / 1000),
            timings,
            repeat: 0
          };
        }
      } else if (entry.type === 'parsed') {
        const address = parseHexBytes(entry.address);
        const command = parseHexBytes(entry.command);
        if (address && command) payload = parsedPayload(entry.protocol, address, command);
      }
      if (payload) {
        buttons.push({
          label,
          icon: iconFor(label),
          action: label.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, ''),
          payload
        });
      } else {
        skipped.push(`${label} (${entry.protocol || entry.type || 'unknown'})`);
      }
      entry = null;
    };

    for (const rawLine of String(text).split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line) continue;
      if (line.startsWith('#')) { flush(); continue; }
      const split = line.indexOf(':');
      if (split < 0) continue;
      const key = line.slice(0, split).trim().toLowerCase();
      const value = line.slice(split + 1).trim();
      if (key === 'filetype' || key === 'version') continue;
      if (key === 'name') { flush(); entry = { name: value }; continue; }
      if (!entry) entry = {};
      entry[key] = value;
    }
    flush();
    return { buttons, skipped };
  }

  function categoryForFilename(filename) {
    const name = String(filename || '').toLowerCase().replace(/[_-]+/g, ' ');
    if (/\btv\b|television/.test(name)) return 'TV';
    if (/air|\bac\b|condition/.test(name)) return 'AC';
    if (/led|light|strip/.test(name)) return 'LED';
    if (/speaker|soundbar|audio|receiver|stereo/.test(name)) return 'Speaker';
    if (/fan/.test(name)) return 'Fan';
    if (/projector/.test(name)) return 'Projector';
    return 'Imported';
  }

  const api = { parseFlipperIr, parsedPayload, categoryForFilename, reverseBits };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.PocketIrFlipper = api;
})(typeof window !== 'undefined' ? window : globalThis);

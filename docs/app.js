const SERVICE_UUID = '7f3a0001-6f2d-4c3b-9a1e-2b5d8f0c1001';
const COMMAND_UUID = '7f3a0002-6f2d-4c3b-9a1e-2b5d8f0c1001';
const EVENT_UUID = '7f3a0003-6f2d-4c3b-9a1e-2b5d8f0c1001';
const INFO_UUID = '7f3a0004-6f2d-4c3b-9a1e-2b5d8f0c1001';
const STORAGE_KEY = 'pocketir-state-v2';
const LEGACY_STORAGE_KEY = 'pocketir-state-v1';
const BLE_CHUNK_PAYLOAD = 160;

const $ = (id) => document.getElementById(id);
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const clone = (value) => JSON.parse(JSON.stringify(value));
const escapeHtml = (value) => String(value ?? '').replace(/[&<>'"]/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
}[char]));

function protocolButton(label, icon, action, protocol, code, bits, repeat = 0, wide = false) {
  return { id: uid(), label, icon, action, wide, payload: { kind: 'protocol', protocol, code, bits, repeat } };
}

/* Default library: read-only. Remotes with verified generic codes ship with
   working buttons; the rest ship as named preset layouts whose dashed spaces
   fill in by learning (duplicate first) or by importing a Flipper .ir file.
   No invented codes: an empty space is honest, a wrong code is not. */
function preset(id, name, brand, category, template, buttons = []) {
  return { id, name, brand, category, template, readonly: true, buttons };
}
function presetBrands(category, template, brands) {
  return brands.map((brand) => preset(
    `${brand.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${template}-generic`,
    `${brand} ${category} (generic)`, brand, category, template));
}

const DEFAULT_LIBRARY = [
  preset('lg-tv-generic', 'LG TV (generic NEC)', 'LG', 'TV', 'tv', [
    protocolButton('Power', '⏻', 'power', 'NEC', '0x20DF10EF', 32),
    protocolButton('Input', '⇥', 'input', 'NEC', '0x20DFD02F', 32),
    protocolButton('Menu', '☰', 'menu', 'NEC', '0x20DFC23D', 32),
    protocolButton('Mute', '🔇', 'mute', 'NEC', '0x20DF906F', 32),
    protocolButton('Vol +', '🔊', 'volume_up', 'NEC', '0x20DF40BF', 32),
    protocolButton('Vol −', '🔉', 'volume_down', 'NEC', '0x20DFC03F', 32),
    protocolButton('Ch +', '＋', 'channel_up', 'NEC', '0x20DF00FF', 32),
    protocolButton('Ch −', '－', 'channel_down', 'NEC', '0x20DF807F', 32),
    protocolButton('Up', '↑', 'up', 'NEC', '0x20DF02FD', 32),
    protocolButton('Down', '↓', 'down', 'NEC', '0x20DF827D', 32),
    protocolButton('Left', '←', 'left', 'NEC', '0x20DFE01F', 32),
    protocolButton('Right', '→', 'right', 'NEC', '0x20DF609F', 32),
    protocolButton('OK', '●', 'ok', 'NEC', '0x20DF22DD', 32),
    protocolButton('Back', '↩', 'back', 'NEC', '0x20DF14EB', 32)
  ]),
  preset('samsung-tv-generic', 'Samsung TV (generic)', 'Samsung', 'TV', 'tv', [
    protocolButton('Power', '⏻', 'power', 'SAMSUNG', '0xE0E040BF', 32),
    protocolButton('Source', '⇥', 'input', 'SAMSUNG', '0xE0E0807F', 32),
    protocolButton('Menu', '☰', 'menu', 'SAMSUNG', '0xE0E058A7', 32),
    protocolButton('Mute', '🔇', 'mute', 'SAMSUNG', '0xE0E0F00F', 32),
    protocolButton('Vol +', '🔊', 'volume_up', 'SAMSUNG', '0xE0E0E01F', 32),
    protocolButton('Vol −', '🔉', 'volume_down', 'SAMSUNG', '0xE0E0D02F', 32),
    protocolButton('Ch +', '＋', 'channel_up', 'SAMSUNG', '0xE0E048B7', 32),
    protocolButton('Ch −', '－', 'channel_down', 'SAMSUNG', '0xE0E008F7', 32)
  ]),
  preset('sony-tv-generic', 'Sony TV (SIRC)', 'Sony', 'TV', 'tv', [
    protocolButton('Power', '⏻', 'power', 'SONY', '0xA90', 12, 2),
    protocolButton('Mute', '🔇', 'mute', 'SONY', '0x290', 12, 2),
    protocolButton('Vol +', '🔊', 'volume_up', 'SONY', '0x490', 12, 2),
    protocolButton('Vol −', '🔉', 'volume_down', 'SONY', '0xC90', 12, 2),
    protocolButton('Ch +', '＋', 'channel_up', 'SONY', '0x090', 12, 2),
    protocolButton('Ch −', '－', 'channel_down', 'SONY', '0x890', 12, 2)
  ]),
  ...presetBrands('TV', 'tv', ['TCL', 'Hisense', 'Panasonic', 'Philips', 'Vizio', 'Sharp', 'Toshiba', 'Insignia', 'Roku', 'Xiaomi', 'Haier', 'JVC', 'RCA', 'Westinghouse', 'Sanyo', 'Hitachi', 'Grundig', 'Blaupunkt']),
  preset('led-strip-24key', 'Generic 24-key LED strip', 'Generic', 'LED', 'led', [
    protocolButton('Bright +', '☀', 'brightness_up', 'NEC', '0xFF3AC5', 32),
    protocolButton('Bright −', '◐', 'brightness_down', 'NEC', '0xFFBA45', 32),
    protocolButton('Off', '⏻', 'power_off', 'NEC', '0xFF02FD', 32),
    protocolButton('On', '⏻', 'power_on', 'NEC', '0xFF827D', 32),
    protocolButton('Red', '🔴', 'color_red', 'NEC', '0xFFA25D', 32),
    protocolButton('Green', '🟢', 'color_green', 'NEC', '0xFF9A65', 32),
    protocolButton('Blue', '🔵', 'color_blue', 'NEC', '0xFFA857', 32),
    protocolButton('White', '⚪', 'color_white', 'NEC', '0xFF22DD', 32),
    protocolButton('Flash', '✦', 'effect_flash', 'NEC', '0xFFD02F', 32),
    protocolButton('Strobe', '✧', 'effect_strobe', 'NEC', '0xFFF00F', 32),
    protocolButton('Fade', '◌', 'effect_fade', 'NEC', '0xFF30CF', 32),
    protocolButton('Smooth', '〜', 'effect_smooth', 'NEC', '0xFFB04F', 32)
  ]),
  ...presetBrands('LED', 'led', ['Govee', 'Philips Hue', 'Nanoleaf', 'Yeelight', 'LIFX']),
  preset('generic-speaker-nec', 'Generic NEC speaker / soundbar', 'Generic', 'Speaker', 'speaker', [
    protocolButton('Power', '⏻', 'power', 'NEC', '0x00FF02FD', 32),
    protocolButton('Mute', '🔇', 'mute', 'NEC', '0x00FF906F', 32),
    protocolButton('Vol +', '🔊', 'volume_up', 'NEC', '0x00FFA857', 32),
    protocolButton('Vol −', '🔉', 'volume_down', 'NEC', '0x00FFE01F', 32),
    protocolButton('Play/Pause', '⏯', 'play_pause', 'NEC', '0x00FFC23D', 32),
    protocolButton('Previous', '⏮', 'previous', 'NEC', '0x00FF22DD', 32)
  ]),
  ...presetBrands('Soundbar', 'speaker', ['Samsung', 'LG', 'Sony', 'Bose', 'JBL', 'Yamaha', 'Denon', 'Onkyo', 'Sonos', 'Vizio', 'TCL', 'Hisense', 'Polk', 'Klipsch', 'Harman Kardon', 'Pioneer', 'Marantz']),
  ...presetBrands('AC', 'ac', ['Daikin', 'Mitsubishi', 'Carrier', 'Midea', 'Gree', 'Fujitsu', 'LG', 'Samsung', 'Panasonic', 'Toshiba', 'Hitachi', 'Haier', 'York', 'Trane', 'Mirage', 'Hisense', 'TCL', 'Sharp', 'Sanyo', 'Whirlpool']),
  ...presetBrands('Fan', 'fan', ['Dyson', 'Lasko', 'Honeywell', 'Rowenta', 'Vornado', 'Midea', 'Toshiba']),
  ...presetBrands('Projector', 'projector', ['Epson', 'BenQ', 'Optoma', 'ViewSonic', 'Sony', 'LG', 'Samsung', 'Acer', 'NEC', 'Panasonic']),
  ...presetBrands('Custom', 'custom', ['Generic'])
];

/* Bundled Flipper-IRDB remotes (docs/irdb-library.js), decoded into the
   same read-only default shape. Duplicate one to edit/learn into it. */
if (Array.isArray(window.POCKETIR_IRDB)) {
  window.POCKETIR_IRDB.forEach(([name, brand, category, template, buttons], index) => {
    DEFAULT_LIBRARY.push({
      id: `irdb-${index}`,
      name,
      brand,
      category,
      template,
      readonly: true,
      source: 'Flipper-IRDB',
      buttons: buttons.map(([label, action, protocol, code, bits]) => ({
        id: uid(),
        label,
        icon: '◉',
        action,
        payload: protocol === 'RAW'
          ? { kind: 'raw', carrierKhz: code, timings: String(bits).split(',').map(Number), repeat: 0 }
          : { kind: 'protocol', protocol, code, bits, repeat: protocol === 'SONY' ? 2 : 0 }
      }))
    });
  });
}

/* ---- Real-controller layouts -------------------------------------------
   Each device kind gets a physical-remote layout made of preset slots.
   A slot with no learned/library button renders as a ghost outline:
   tap it and PocketIR learns straight into that space. Buttons that do
   not fit any slot live in the "More" grid, and a "+" tile adds a new
   custom button by learning. */
const ICON_PATHS = {
  power: '<path d="M12 3v8"/><path d="M6.3 6.5a8 8 0 1 0 11.4 0"/>',
  input: '<path d="M4 12h13"/><path d="M13 6l6 6-6 6"/><path d="M4 5v14"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  home: '<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/>',
  back: '<path d="M9 6L4 11l5 5"/><path d="M4 11h10a6 6 0 0 1 0 12h-3"/>',
  mute: '<path d="M4 10v4h4l5 4V6l-5 4H4z"/><path d="M16 9l6 6M22 9l-6 6"/>',
  volume: '<path d="M4 10v4h4l5 4V6l-5 4H4z"/><path d="M16 9a4 4 0 0 1 0 6"/><path d="M18.5 6.5a8 8 0 0 1 0 11"/>',
  volume_down: '<path d="M4 10v4h4l5 4V6l-5 4H4z"/><path d="M16.5 9.5a3.5 3.5 0 0 1 0 5"/>',
  temp_up: '<path d="M10 4a2 2 0 0 1 4 0v9.3a4.5 4.5 0 1 1-4 0z"/><path d="M18 5v6M15 8h6"/>',
  temp_down: '<path d="M10 4a2 2 0 0 1 4 0v9.3a4.5 4.5 0 1 1-4 0z"/><path d="M15 8h6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r="0.5" fill="currentColor"/>',
  guide: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 10h16M9 10v9"/>',
  bluetooth: '<path d="M7 8l10 8-5 4V4l5 4L7 16"/>',
  cool: '<path d="M12 3v18M5 7l14 10M19 7L5 17"/><path d="M12 3l-2 3M12 3l2 3M12 21l-2-3M12 21l2-3"/>',
  heat: '<path d="M12 3c1 4-4 5-4 9a4.5 4.5 0 0 0 9 0c0-2-1-3-2-5 3 1 5 4 5 7a8 8 0 1 1-16 0c0-5 5-7 8-11z"/>',
  freeze: '<rect x="6" y="5" width="12" height="14" rx="2"/><path d="M10 9v6M14 9v6"/>',
  blank: '<rect x="4" y="6" width="16" height="12" rx="2"/><path d="M4 6l16 12"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6L12 16.7 6.6 19.6l1.1-6L3.2 9.4l6.1-.8z"/>',
  heart: '<path d="M12 20s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9z"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 1 3.5 10.9c-.7.5-1 1.2-1 2.1h-5c0-.9-.3-1.6-1-2.1A6 6 0 0 1 12 3z"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  chevron_up: '<path d="M6 15l6-6 6 6"/>',
  chevron_down: '<path d="M6 9l6 6 6-6"/>',
  chevron_left: '<path d="M15 6l-6 6 6 6"/>',
  chevron_right: '<path d="M9 6l6 6-6 6"/>',
  ok: '<circle cx="12" cy="12" r="3.2"/>',
  play: '<path d="M7 5l12 7-12 7z"/>',
  pause: '<path d="M7 5v14M17 5v14"/>',
  play_pause: '<path d="M5 5l9 7-9 7z"/><path d="M17 5v14M21 5v14"/>',
  next: '<path d="M6 5l9 7-9 7z"/><path d="M18 5v14"/>',
  previous: '<path d="M18 5l-9 7 9 7z"/><path d="M6 5v14"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  brightness: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.5 4.5l2 2M17.5 17.5l2 2M19.5 4.5l-2 2M6.5 17.5l-2 2"/>',
  mode: '<path d="M4 8a8 8 0 0 1 14-3l2 2"/><path d="M20 3v4h-4"/><path d="M20 16a8 8 0 0 1-14 3l-2-2"/><path d="M4 21v-4h4"/>',
  fan: '<circle cx="12" cy="12" r="2"/><path d="M12 10c0-4 1-7 5-7 0 4-2 7-5 7z"/><path d="M14 12c4 0 7 1 7 5-4 0-7-2-7-5z"/><path d="M12 14c0 4-1 7-5 7 0-4 2-7 5-7z"/><path d="M10 12c-4 0-7-1-7-5 4 0 7 2 7 5z"/>',
  swing: '<path d="M4 6h16"/><path d="M6 6c0 6 2 9 6 12"/><path d="M12 6c0 6 0 9 0 12"/><path d="M18 6c0 6-2 9-6 12"/>',
  timer: '<circle cx="12" cy="13" r="7"/><path d="M12 10v3l2 2"/><path d="M9 3h6"/>',
  temp: '<path d="M10 4a2 2 0 0 1 4 0v9.3a4.5 4.5 0 1 1-4 0z"/><circle cx="12" cy="17.5" r="1.6"/>',
  sleep: '<path d="M20 14A8 8 0 1 1 10 4a6.5 6.5 0 0 0 10 10z"/>',
  eco: '<path d="M5 19C5 10 12 4 20 4c0 9-5 15-13 15"/><path d="M5 19c3-6 7-10 12-12"/>',
  color: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5"/>',
  effect: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
  speed: '<path d="M4 14a8 8 0 1 1 16 0"/><path d="M12 14l4-4"/>',
  rotate: '<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 3v4h-4"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/>',

  exit: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M4 12h11"/><path d="M11 8l4 4-4 4"/>',
  aspect: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h4M7 14h7"/>',
  audio: '<path d="M4 10v4h3l4 4V6l-4 4H4z"/><path d="M15 9c2 1.5 2 4.5 0 6"/><path d="M18 7c3 2.5 3 7.5 0 10"/>',
  subtitle: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 14h4M14 14h3M7 10.5h2"/>',
  dry: '<path d="M12 3c3 4.5 6 8 6 11a6 6 0 1 1-12 0c0-3 3-6.5 6-11z"/><path d="M9 14a3 3 0 0 0 3 3"/>',
  auto: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/><path d="M8.5 3.5A9 9 0 0 1 12 3"/>',
  turbo: '<path d="M13 2L4 14h6l-1 8 9-12h-6z"/>',
  movie: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 10h4M3 14h4M17 10h4M17 14h4"/>',
  music: '<path d="M9 18V6l10-2v11"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="15" r="2.5"/>',
  night: '<path d="M20 14A8 8 0 1 1 10 4a6.5 6.5 0 0 0 10 10z"/><path d="M17 4l.6 1.8L19.5 6.5l-1.9.7L17 9l-.6-1.8L14.5 6.5l1.9-.7z"/>',
  bass_up: '<path d="M4 9v6M8 6v12M12 4v16M16 7v10M20 10v4"/><path d="M12 1v0"/>',
  bass_down: '<path d="M4 10v4M8 8v8M12 6v12M16 9v6M20 11v2"/>',
  breeze: '<path d="M3 8h9a3 3 0 1 0-3-3"/><path d="M2 12h13a3 3 0 1 1-3 3"/><path d="M4 16h6"/>',
  light: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19"/>',
  keystone: '<path d="M7 5h10l3 14H4z"/><path d="M9 10h6"/>',
  zoom: '<circle cx="11" cy="11" r="6"/><path d="M15.5 15.5L21 21"/><path d="M11 8v6M8 11h6"/>',
  focus: '<circle cx="12" cy="12" r="3"/><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/>',
  type_tv: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M9 21h6"/>',
  type_ac: '<rect x="3" y="6" width="18" height="8" rx="2"/><path d="M6 17c1 1.5 3 1.5 4 0M11 17c1 1.5 3 1.5 4 0M16 17c1 1.5 3 1.5 4 0"/>',
  type_led: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 1 3.5 10.9c-.7.5-1 1.2-1 2.1h-5c0-.9-.3-1.6-1-2.1A6 6 0 0 1 12 3z"/>',
  type_speaker: '<rect x="7" y="3" width="10" height="18" rx="2"/><circle cx="12" cy="15" r="3"/><circle cx="12" cy="7.5" r="1.4"/>',
  type_fan: '<circle cx="12" cy="12" r="2"/><path d="M12 10c0-4 1-7 5-7 0 4-2 7-5 7z"/><path d="M14 12c4 0 7 1 7 5-4 0-7-2-7-5z"/><path d="M12 14c0 4-1 7-5 7 0-4 2-7 5-7z"/><path d="M10 12c-4 0-7-1-7-5 4 0 7 2 7 5z"/>',
  type_projector: '<rect x="3" y="8" width="18" height="9" rx="2"/><circle cx="12" cy="12.5" r="2.6"/><path d="M8 20h8"/>',
  type_streaming: '<rect x="3" y="6" width="18" height="12" rx="3"/><path d="M10 9.5l5 2.5-5 2.5z"/>',
  type_disc: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/>',
  type_cable: '<rect x="3" y="8" width="18" height="9" rx="2"/><path d="M7 12h.01M11 12h6"/>',
  type_receiver: '<rect x="3" y="8" width="18" height="9" rx="2"/><circle cx="8" cy="12.5" r="2.2"/><path d="M13 11h5M13 14.5h5"/>',
  type_custom: '<path d="M5 4h4v4H5zM15 4h4v4h-4zM5 15h4v4H5zM15 15h4v4h-4z"/>',
  generic: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.6"/>',
  add: '<path d="M12 5v14M5 12h14"/>'
};

function iconSvg(name) {
  const paths = ICON_PATHS[name] || ICON_PATHS.generic;
  return `<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}

const ACTION_ICONS = {
  exit: 'exit', aspect: 'aspect', audio: 'audio', subtitle: 'subtitle', subtitles: 'subtitle', cc: 'subtitle',
  dry: 'dry', dh: 'dry', auto: 'auto', turbo: 'turbo', powerful: 'turbo',
  movie: 'movie', music: 'music', night: 'night', bass_up: 'bass_up', bass_down: 'bass_down', bass_dn: 'bass_down',
  breeze: 'breeze', natural: 'breeze', light: 'light', led: 'light',
  keystone: 'keystone', zoom: 'zoom', zoom_up: 'zoom', focus: 'focus',
  cool: 'cool', heat: 'heat', bluetooth: 'bluetooth', bt: 'bluetooth',
  info: 'info', guide: 'guide', epg: 'guide', freeze: 'freeze', blank: 'blank', av_mute: 'blank',
  back: 'back', return: 'back', home: 'home', menu: 'menu', settings: 'settings', setup: 'settings', eq: 'settings',
  sleep: 'sleep', timer: 'timer', swing: 'swing', oscillate: 'swing', osc: 'swing', oscillation: 'swing',
  mode: 'mode', fan: 'fan', fan_speed: 'fan', speed: 'speed', eco: 'eco', energy_saver: 'eco'
};
function iconForAction(action, label = '') {
  const exact = ACTION_ICONS[String(action || '').toLowerCase()];
  if (exact) return exact;
  const a = `${action || ''} ${label || ''}`.toLowerCase();
  if (/power|standby/.test(a)) return 'power';
  if (/mute/.test(a)) return 'mute';
  if (/volume_down|vol_dn|vol_down|volume.*-|vol.*-/.test(a)) return 'volume_down';
  if (/volume|vol/.test(a)) return 'volume';
  if (/brightness|bright|dim/.test(a)) return 'brightness';
  if (/input|source/.test(a)) return 'input';
  if (/menu|settings|setup/.test(a)) return 'menu';
  if (/home/.test(a)) return 'home';
  if (/back|return|exit/.test(a)) return 'back';
  if (/play_pause|play\/pause/.test(a)) return 'play_pause';
  if (/play/.test(a)) return 'play';
  if (/pause/.test(a)) return 'pause';
  if (/next|forward|ff/.test(a)) return 'next';
  if (/prev|rewind|rw/.test(a)) return 'previous';
  if (/stop/.test(a)) return 'stop';
  if (/channel|ch_|ch /.test(a)) return /down|-|minus/.test(a) ? 'chevron_down' : 'chevron_up';
  if (/temp_up|temperature_up|temp.*\+/.test(a)) return 'temp_up';
  if (/temp_down|temp_dn|temperature_down|temp.*-/.test(a)) return 'temp_down';
  if (/temp/.test(a)) return 'temp';
  if (/info|display/.test(a)) return 'info';
  if (/guide|epg/.test(a)) return 'guide';
  if (/bluetooth|\bbt\b/.test(a)) return 'bluetooth';
  if (/cool/.test(a)) return 'cool';
  if (/heat/.test(a)) return 'heat';
  if (/freeze/.test(a)) return 'freeze';
  if (/blank|av_mute/.test(a)) return 'blank';
  if (/mode/.test(a)) return 'mode';
  if (/fan/.test(a)) return 'fan';
  if (/swing|oscillat|direction/.test(a)) return 'swing';
  if (/timer|clock/.test(a)) return 'timer';
  if (/sleep/.test(a)) return 'sleep';
  if (/eco|energy/.test(a)) return 'eco';
  if (/speed/.test(a)) return 'speed';
  if (/rotate|turn/.test(a)) return 'rotate';
  if (/color|colour|red|green|blue|white|yellow|purple|pink|orange|cyan/.test(a)) return 'color';
  if (/flash|strobe|fade|smooth|effect|scene/.test(a)) return 'effect';
  if (/\bup\b|_up|\+/.test(a)) return 'chevron_up';
  if (/\bdown\b|_down|−|-/.test(a)) return 'chevron_down';
  if (/left/.test(a)) return 'chevron_left';
  if (/right/.test(a)) return 'chevron_right';
  if (/ok|enter|select|confirm/.test(a)) return 'ok';
  return 'generic';
}

const SLOT = (action, label, shape = 'pill', aliases = []) => ({ action, label, shape, aliases });
const REMOTE_TEMPLATES = {
  tv: {
    label: 'TV',
    rows: [
      [SLOT('power', 'Power', 'round', ['standby']), SLOT('input', 'Input', 'pill', ['source']), SLOT('menu', 'Menu')],
      [SLOT('home', 'Home'), SLOT('back', 'Back', 'pill', ['return']), SLOT('exit', 'Exit')],
      'dpad',
      ['rocker:volume', 'rocker:channel'],
      [SLOT('mute', 'Mute'), SLOT('info', 'Info', 'pill', ['display']), SLOT('guide', 'Guide', 'pill', ['epg'])],
      [SLOT('sleep', 'Sleep'), SLOT('settings', 'Settings', 'pill', ['setup']), SLOT('aspect', 'Aspect', 'pill', ['ratio', 'zoom'])],
      [SLOT('previous', 'Prev', 'pill', ['prev']), SLOT('play_pause', 'Play/Pause', 'pill', ['play', 'pause']), SLOT('next', 'Next')],
      [SLOT('stop', 'Stop'), SLOT('audio', 'Audio', 'pill', ['sound']), SLOT('subtitle', 'Subtitle', 'pill', ['cc', 'subtitles'])]
    ]
  },
  ac: {
    label: 'AC',
    rows: [
      [SLOT('power', 'Power', 'round', ['on', 'power_on']), SLOT('mode', 'Mode'), SLOT('fan', 'Fan', 'pill', ['fan_speed', 'speed'])],
      ['rocker:temp'],
      [SLOT('cool', 'Cool'), SLOT('heat', 'Heat'), SLOT('dry', 'Dry', 'pill', ['dh', 'dehumidify'])],
      [SLOT('auto', 'Auto'), SLOT('turbo', 'Turbo', 'pill', ['powerful']), SLOT('eco', 'Eco', 'pill', ['energy_saver'])],
      [SLOT('swing', 'Swing', 'pill', ['oscillate', 'direction']), SLOT('timer', 'Timer'), SLOT('sleep', 'Sleep')],
      [SLOT('brightness', 'Display', 'pill', ['display', 'light', 'led']), SLOT('settings', 'Settings', 'pill', ['setup']), SLOT('power_off', 'Off', 'pill', ['off'])]
    ]
  },
  led: {
    label: 'LED',
    rows: [
      [SLOT('power_on', 'On', 'round', ['on']), SLOT('power_off', 'Off', 'round', ['off']), SLOT('brightness_up', 'Bright +', 'pill', ['bright_up', 'brighter']), SLOT('brightness_down', 'Bright −', 'pill', ['bright_dn', 'brightness_dn', 'dim'])],
      'colors',
      [SLOT('effect_flash', 'Flash', 'pill', ['flash']), SLOT('effect_strobe', 'Strobe', 'pill', ['strobe']), SLOT('effect_fade', 'Fade', 'pill', ['fade']), SLOT('effect_smooth', 'Smooth', 'pill', ['smooth'])],
      [SLOT('auto', 'Auto'), SLOT('mode', 'Mode'), SLOT('timer', 'Timer'), SLOT('speed', 'Speed')]
    ]
  },
  speaker: {
    label: 'Speaker',
    rows: [
      [SLOT('power', 'Power', 'round'), SLOT('input', 'Input', 'pill', ['source', 'mode']), SLOT('mute', 'Mute')],
      ['rocker:volume'],
      [SLOT('previous', 'Prev', 'pill', ['prev']), SLOT('play_pause', 'Play/Pause', 'round-lg', ['play', 'pause']), SLOT('next', 'Next')],
      [SLOT('bluetooth', 'Bluetooth', 'pill', ['bt']), SLOT('settings', 'EQ', 'pill', ['eq']), SLOT('sleep', 'Sleep')],
      [SLOT('movie', 'Movie'), SLOT('music', 'Music'), SLOT('night', 'Night')],
      [SLOT('bass_up', 'Bass +'), SLOT('bass_down', 'Bass −', 'pill', ['bass_dn']), SLOT('timer', 'Timer')]
    ]
  },
  fan: {
    label: 'Fan',
    rows: [
      [SLOT('power', 'Power', 'round', ['on', 'fan_power']), SLOT('speed', 'Speed', 'pill', ['fan_speed']), SLOT('mode', 'Mode')],
      [SLOT('speed_up', 'Speed +', 'pill', ['faster', 'plus']), SLOT('speed_down', 'Speed −', 'pill', ['slower', 'minus']), SLOT('swing', 'Oscillate', 'pill', ['oscillate', 'osc', 'oscillation', 'rotate', 'rotation'])],
      [SLOT('timer', 'Timer', 'pill', ['off_timer']), SLOT('sleep', 'Sleep'), SLOT('light', 'Light', 'pill', ['led'])],
      [SLOT('auto', 'Auto'), SLOT('breeze', 'Breeze', 'pill', ['natural']), SLOT('power_off', 'Off', 'pill', ['off'])]
    ]
  },
  projector: {
    label: 'Projector',
    rows: [
      [SLOT('power', 'Power', 'round', ['standby']), SLOT('input', 'Source', 'pill', ['source']), SLOT('menu', 'Menu')],
      'dpad',
      ['rocker:volume'],
      [SLOT('back', 'Back', 'pill', ['return', 'esc', 'exit']), SLOT('mute', 'Mute'), SLOT('home', 'Home')],
      [SLOT('freeze', 'Freeze'), SLOT('blank', 'Blank', 'pill', ['av_mute']), SLOT('aspect', 'Aspect')],
      [SLOT('keystone', 'Keystone'), SLOT('zoom', 'Zoom', 'pill', ['zoom_up']), SLOT('focus', 'Focus')],
      [SLOT('settings', 'Settings', 'pill', ['setup']), SLOT('brightness', 'Bright', 'pill', ['brightness']), SLOT('auto', 'Auto')]
    ]
  },
  custom: {
    label: 'Custom',
    rows: [
      [SLOT('power', 'Power', 'round', ['standby']), SLOT('input', 'Input', 'pill', ['source']), SLOT('menu', 'Menu')],
      [SLOT('home', 'Home'), SLOT('back', 'Back', 'pill', ['return']), SLOT('exit', 'Exit')],
      'dpad',
      ['rocker:volume', 'rocker:channel'],
      [SLOT('mute', 'Mute'), SLOT('info', 'Info', 'pill', ['display']), SLOT('guide', 'Guide', 'pill', ['epg'])],
      [SLOT('previous', 'Prev', 'pill', ['prev']), SLOT('play_pause', 'Play/Pause', 'pill', ['play', 'pause']), SLOT('next', 'Next')]
    ]
  }
};

const COLOR_SWATCHES = [
  ['color_red', 'Red', '#ff4d4d'], ['color_green', 'Green', '#3ddc68'],
  ['color_blue', 'Blue', '#4d8dff'], ['color_white', 'White', '#f5f7f5'],
  ['color_yellow', 'Yellow', '#ffd84d'], ['color_orange', 'Orange', '#ff9a3d'],
  ['color_purple', 'Purple', '#b45dff'], ['color_pink', 'Pink', '#ff6fb5'],
  ['color_cyan', 'Cyan', '#3dd6dc'], ['color_warm', 'Warm', '#ffc98a'],
  ['color_cool', 'Cool', '#cfe8ff'], ['color_rgb', 'RGB', 'linear-gradient(135deg,#ff4d4d,#ffd84d,#3ddc68,#4d8dff)']
];

function templateForDevice(device) {
  const key = String(device.template || '').toLowerCase();
  if (REMOTE_TEMPLATES[key]) return key;
  const category = String(device.category || '').toLowerCase();
  if (/tv|television/.test(category)) return 'tv';
  if (/ac|air|condition/.test(category)) return 'ac';
  if (/led|light|strip/.test(category)) return 'led';
  if (/speaker|soundbar|audio|receiver|stereo/.test(category)) return 'speaker';
  if (/fan/.test(category)) return 'fan';
  if (/projector/.test(category)) return 'projector';
  return 'custom';
}

function normalizeAction(value) {
  return String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
}

function buttonMatchesSlot(button, slot) {
  const action = normalizeAction(button.action);
  const label = normalizeAction(button.label);
  const names = [slot.action, ...(slot.aliases || [])].map(normalizeAction);
  return names.includes(action) || names.includes(label);
}

let pendingLearnSlot = null;

let learnModalState = null;
const PICKER_ICONS = ['power','volume','volume_down','mute','play','pause','play_pause','next','previous','stop','home','back','exit','menu','input','brightness','mode','fan','swing','timer','temp','temp_up','temp_down','sleep','eco','cool','heat','dry','auto','turbo','bluetooth','info','guide','settings','aspect','audio','subtitle','movie','music','night','bass_up','bass_down','breeze','light','keystone','zoom','focus','freeze','blank','star','heart','bulb','mic','effect','speed','rotate','type_tv','type_ac','type_led','type_speaker','type_fan','type_projector','generic'];
const PICKER_COLORS = ['', '#39ff88', '#7CFC9A', '#00c853', '#ff7a72', '#ff3b30', '#ff9a3d', '#ffd84d', '#fff176', '#4d8dff', '#2979ff', '#3dd6dc', '#00b8d4', '#b388ff', '#ff6fb5', '#ff4081', '#f2f7f3', '#9fb3a8'];

function openLearnModal(remote, slot, blankButtonId = null) {
  learnModalState = {
    remoteId: remote.id,
    slot,
    blankButtonId,
    capture: null,
    copiedButton: null,
    icon: slot ? iconForAction(slot.action, slot.label) : 'generic',
    color: ''
  };
  pendingLearnSlot = { remoteId: remote.id, action: slot?.action || null, label: slot?.label || null };
  $('learnModalTitle').textContent = slot ? `Learn “${slot.label}”` : 'New button';
  $('learnModalHint').textContent = slot
    ? `This fills the ${slot.label} space on ${remote.name}. Nothing changes until you tap Save.`
    : `Adds a new button to ${remote.name}'s More buttons. Nothing changes until you tap Save.`;
  $('newButtonFields').classList.toggle('hidden', Boolean(slot));
  $('newButtonName').value = '';
  $('learnStatus').innerHTML = connected
    ? 'Press “Start learning”, then press the button on the physical remote.'
    : 'The ESP32 is not connected yet. Connect it here — you will stay on this controller.';
  syncListeningButtons();
  $('learnConnectButton').classList.toggle('hidden', connected);
  $('learnSaveButton').disabled = true;
  $('learnReplayButton').classList.add('hidden');
  renderIconPicker();
  renderColorPicker();
  renderCopyPicker();
  $('learnModal').classList.remove('hidden');
}

function closeLearnModal() {
  setLearning('learn', false);
  learnModalState = null;
  pendingLearnSlot = null;
  $('learnModal').classList.add('hidden');
}

function renderIconPicker() {
  $('iconPicker').innerHTML = PICKER_ICONS.map((name) =>
    `<button type="button" class="picker-icon ${learnModalState?.icon === name ? 'selected' : ''}" data-picker-icon="${name}" aria-label="${name} icon">${iconSvg(name)}</button>`).join('');
  document.querySelectorAll('[data-picker-icon]').forEach((el) => {
    el.addEventListener('click', () => { learnModalState.icon = el.dataset.pickerIcon; renderIconPicker(); });
  });
}

function renderColorPicker() {
  $('colorPicker').innerHTML = PICKER_COLORS.map((color) =>
    `<button type="button" class="picker-color ${learnModalState?.color === color ? 'selected' : ''}" data-picker-color="${color}" style="--swatch:${color || 'transparent'}" aria-label="${color ? `Color ${color}` : 'Default color'}"></button>`).join('');
  document.querySelectorAll('[data-picker-color]').forEach((el) => {
    el.addEventListener('click', () => { learnModalState.color = el.dataset.pickerColor; renderColorPicker(); });
  });
}

function renderCopyPicker() {
  const remotes = allRemotes().filter((remote) => remote.buttons.length && remote.id !== learnModalState?.remoteId);
  $('copyRemote').innerHTML = remotes.map((remote) =>
    `<option value="${remote.id}">${escapeHtml(remote.name)}</option>`).join('');
  renderCopyButtons();
}
function renderCopyButtons() {
  const remote = findRemote($('copyRemote').value);
  $('copyButton').innerHTML = (remote?.buttons || []).filter((b) => b.payload).map((button) =>
    `<option value="${button.id}">${escapeHtml(button.label)} (${escapeHtml(button.action)})</option>`).join('');
}

function startLearningInto(remote, slot, blankButtonId = null) {
  if (remote.readonly) {
    if (confirm(`"${remote.name}" is a default remote and can't be edited. Duplicate it into your library and learn into the copy?`)) {
      const copy = duplicateRemote(remote);
      openRemote(copy.id, session.groupId);
      startLearningInto(session.draft, slot);
    }
    return;
  }
  openLearnModal(remote, slot, blankButtonId);
}

function assignButtonToRemote(remote, button) {
  const slotAction = normalizeAction(button.action);
  const existing = remote.buttons.findIndex((item) =>
    normalizeAction(item.action) === slotAction ||
    normalizeAction(item.label) === normalizeAction(button.label));
  if (existing >= 0) remote.buttons[existing] = button;
  else remote.buttons.push(button);
}


/* ---- State: library-first ---------------------------------------------
   Remotes live in the library (defaults read-only + your custom ones).
   Groups only reference library remotes, so editing a remote changes it
   everywhere it appears. A remote can also be opened standalone (NONE). */
function defaultState() {
  const homeId = uid();
  const friendId = uid();
  return {
    version: 2,
    groups: [
      { id: homeId, name: 'Home', remoteIds: [] },
      { id: friendId, name: "Friend's Home", remoteIds: [] }
    ],
    library: []
  };
}

function migrateLegacy(parsed) {
  const library = [];
  const groups = (parsed.groups || []).map((group) => ({ id: group.id, name: group.name, remoteIds: [] }));
  for (const device of parsed.devices || []) {
    const remote = {
      id: uid(),
      name: device.name,
      brand: 'Custom',
      category: device.category || 'Custom',
      template: device.template || 'custom',
      readonly: false,
      buttons: clone(device.buttons || [])
    };
    library.push(remote);
    const group = groups.find((item) => item.id === device.groupId);
    if (group) group.remoteIds.push(remote.id);
  }
  return { version: 2, groups: groups.length ? groups : defaultState().groups, library };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.groups) && Array.isArray(parsed.library)) return parsed;
    }
    const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacy) {
      const parsed = JSON.parse(legacy);
      if (parsed.groups?.length && Array.isArray(parsed.devices)) return migrateLegacy(parsed);
    }
  } catch { /* fall through to defaults */ }
  return defaultState();
}

let state = loadState();
let bluetoothDevice = null;
let commandCharacteristic = null;
let eventCharacteristic = null;
let connected = false;
let learning = false;
let learningOwner = null; // 'learn' | 'find' | 'test' | null
function setLearning(owner, enabled) {
  if (enabled) {
    if (learningOwner && learningOwner !== owner) syncListeningButtons();
    learningOwner = owner;
    learning = true;
    if (connected) queueCommand({ id: uid(), type: 'learn', enabled: true });
  } else {
    if (learningOwner === owner) learningOwner = null;
    if (!learningOwner) {
      learning = false;
      if (connected) queueCommand({ id: uid(), type: 'learn', enabled: false });
    }
  }
  syncListeningButtons();
  setConnectionUi();
}
function syncListeningButtons() {
  const learnBtn = document.getElementById('learnStartButton');
  if (learnBtn) {
    const active = learningOwner === 'learn';
    learnBtn.disabled = !connected;
    learnBtn.innerHTML = active
      ? '<span class="listening-dot" aria-hidden="true"></span> Stop listening'
      : 'Start learning';
    learnBtn.classList.toggle('listening', active);
  }
  const findBtn = document.getElementById('findStartButton');
  if (findBtn) {
    const active = learningOwner === 'find';
    findBtn.disabled = !connected;
    findBtn.innerHTML = active
      ? '<span class="listening-dot" aria-hidden="true"></span> Stop listening'
      : 'Start listening';
    findBtn.classList.toggle('listening', active);
  }
  const testBtn = document.getElementById('toolbarTest');
  if (testBtn) {
    const active = learningOwner === 'test';
    testBtn.disabled = !connected;
    testBtn.innerHTML = active
      ? '<span class="listening-dot" aria-hidden="true"></span> Stop listening'
      : 'Test';
    testBtn.classList.toggle('listening', active);
  }
}
let lastCapture = null;
let incomingBytes = [];
let sendQueue = Promise.resolve();
let holdTimer = null;

/* Session: which page, which remote is open, in which group context
   (null group = standalone / NONE), plus the edit draft with undo. */
const session = {
  page: 'home',
  remoteId: null,
  groupId: null,
  draft: null,
  undoStack: [],
  dirty: false,
  reordering: false
};

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function allRemotes() {
  return [...DEFAULT_LIBRARY, ...state.library];
}
function findRemote(id) {
  return allRemotes().find((remote) => remote.id === id) || null;
}
function findGroup(id) {
  return state.groups.find((group) => group.id === id) || null;
}
function openRemoteDraft() {
  return session.draft;
}

function log(message) {
  const time = new Date().toLocaleTimeString();
  const el = $('log');
  if (el) el.textContent = `[${time}] ${message}\n` + el.textContent;
}

function setConnectionUi() {
  document.querySelectorAll('[data-connection-dot]').forEach((dot) => {
    dot.className = 'dot' + (connected ? (learning ? ' learning' : ' connected') : '');
  });
  document.querySelectorAll('[data-connection-text]').forEach((el) => {
    el.textContent = connected ? (learning ? 'Connected · learning' : 'Connected') : 'Not connected';
  });
  $('connectButton').disabled = connected;
  $('disconnectButton').disabled = !connected;
  $('pingButton').disabled = !connected;
}

function showPage(page) {
  if (page !== 'remote' && learningOwner === 'test') {
    setLearning('test', false);
    clearTestHighlights();
  }
  session.page = page;
  for (const name of ['home', 'library', 'remote']) {
    $(`page-${name}`).classList.toggle('hidden', name !== page);
  }
  window.scrollTo(0, 0);
}

/* ---- Home: groups ---- */
function renderGroups() {
  $('groupList').innerHTML = state.groups.length ? state.groups.map((group) => {
    const remotes = group.remoteIds.map(findRemote).filter(Boolean);
    return `<div class="group-card">
      <button class="group-chip" data-open-group="${group.id}">
        <strong>${escapeHtml(group.name)}</strong>
        <span>${remotes.length} controller${remotes.length === 1 ? '' : 's'}${remotes.length ? ` · ${remotes.map((r) => escapeHtml(r.name)).join(', ')}` : ''}</span>
      </button>
      <button class="small danger" data-delete-group="${group.id}" aria-label="Delete group ${escapeHtml(group.name)}">Delete</button>
    </div>`;
  }).join('') : '<p class="muted">No groups yet. Create one, or just open a remote from the library on its own.</p>';

  document.querySelectorAll('[data-open-group]').forEach((el) => {
    el.addEventListener('click', () => {
      const group = findGroup(el.dataset.openGroup);
      if (!group) return;
      if (!group.remoteIds.length) {
        log(`"${group.name}" is empty — add a controller from the library.`);
        showPage('library');
        return;
      }
      openRemote(group.remoteIds[0], group.id);
    });
  });
  document.querySelectorAll('[data-delete-group]').forEach((el) => {
    el.addEventListener('click', () => {
      const group = findGroup(el.dataset.deleteGroup);
      if (!group || !confirm(`Delete group "${group.name}"? The remotes stay in the library.`)) return;
      state.groups = state.groups.filter((item) => item.id !== group.id);
      saveState();
      renderAll();
    });
  });
}

/* ---- Library page: grid, filters, grouped by type ---- */
function renderLibraryFilters() {
  const types = [...new Set(allRemotes().map((r) => r.category))].sort();
  const brands = [...new Set(allRemotes().map((r) => r.brand || 'Custom'))].sort();
  const keep = (id, values, allLabel) => {
    const el = $(id);
    const current = el.value;
    el.innerHTML = `<option value="">${allLabel}</option>` +
      values.map((value) => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join('');
    el.value = values.includes(current) ? current : '';
  };
  keep('filterType', types, 'All types');
  keep('filterBrand', brands, 'All brands');
}

function typeIconForRemote(remote) {
  const category = String(remote.category || '').toLowerCase();
  if (/tv/.test(category)) return 'type_tv';
  if (/ac|air/.test(category)) return 'type_ac';
  if (/led|light/.test(category)) return 'type_led';
  if (/soundbar|speaker/.test(category)) return 'type_speaker';
  if (/receiver/.test(category)) return 'type_receiver';
  if (/fan/.test(category)) return 'type_fan';
  if (/projector/.test(category)) return 'type_projector';
  if (/streaming/.test(category)) return 'type_streaming';
  if (/blu|dvd|disc|cd/.test(category)) return 'type_disc';
  if (/cable/.test(category)) return 'type_cable';
  return 'type_custom';
}
function libraryCardHtml(remote) {
  const template = REMOTE_TEMPLATES[templateForDevice(remote)];
  return `<article class="library-card ${remote.readonly ? 'is-default' : 'is-custom'}">
    <button class="library-card-main" data-open-remote="${remote.id}" aria-label="Open ${escapeHtml(remote.name)}">
      <span class="mini-remote type-${templateForDevice(remote)}" aria-hidden="true">${iconSvg(typeIconForRemote(remote))}</span>
      <strong>${escapeHtml(remote.name)}</strong>
      <span class="muted">${escapeHtml(remote.brand || 'Custom')} · ${escapeHtml(template.label)} · ${remote.buttons.length} button${remote.buttons.length === 1 ? '' : 's'}</span>
      <span class="origin-tag">${remote.readonly ? 'Default · read-only' : 'Custom · editable'}</span>
    </button>
    <div class="library-card-actions">
      <button class="small" data-duplicate-remote="${remote.id}">Duplicate</button>
      <select class="small card-group-select" data-add-to-group="${remote.id}" aria-label="Add ${escapeHtml(remote.name)} to group">
        <option value="">+ Group…</option>
        ${state.groups.map((item) => `<option value="${item.id}" ${item.remoteIds.includes(remote.id) ? 'disabled' : ''}>${escapeHtml(item.name)}${item.remoteIds.includes(remote.id) ? ' (already in)' : ''}</option>`).join('')}
      </select>
      ${remote.readonly ? '' : `<button class="small danger" data-delete-remote="${remote.id}">Delete</button>`}
    </div>
  </article>`;
}

function renderLibrary() {
  renderLibraryFilters();
  const query = $('librarySearch').value.trim().toLowerCase();
  const type = $('filterType').value;
  const brand = $('filterBrand').value;
  const origin = $('filterOrigin').value;
  const matches = allRemotes().filter((remote) =>
    (!type || remote.category === type) &&
    (!brand || (remote.brand || 'Custom') === brand) &&
    (!origin || (origin === 'custom') === !remote.readonly) &&
    `${remote.name} ${remote.brand || ''} ${remote.category}`.toLowerCase().includes(query));

  const byType = new Map();
  for (const remote of matches) {
    if (!byType.has(remote.category)) byType.set(remote.category, []);
    byType.get(remote.category).push(remote);
  }
  const order = ['TV', 'AC', 'LED', 'Soundbar', 'Speaker', 'Fan', 'Projector', 'Custom'];
  const sections = [...byType.entries()].sort((a, b) =>
    (order.indexOf(a[0]) === -1 ? 99 : order.indexOf(a[0])) -
    (order.indexOf(b[0]) === -1 ? 99 : order.indexOf(b[0])));

  $('librarySections').innerHTML = sections.length ? sections.map(([category, remotes]) => `
    <section class="library-section">
      <h2>${escapeHtml(category)} <span class="muted">(${remotes.length})</span></h2>
      <div class="library-grid">${remotes.slice(0, 24).map(libraryCardHtml).join('')}</div>
      ${remotes.length > 24 ? `<p class="muted">Showing 24 of ${remotes.length} — search or filter by brand to narrow it down.</p>` : ''}
    </section>`).join('')
    : '<p class="muted">No controllers match those filters.</p>';

  document.querySelectorAll('[data-open-remote]').forEach((el) => {
    el.addEventListener('click', () => openRemote(el.dataset.openRemote, null));
  });
  document.querySelectorAll('[data-duplicate-remote]').forEach((el) => {
    el.addEventListener('click', () => {
      const source = findRemote(el.dataset.duplicateRemote);
      if (!source) return;
      const copy = duplicateRemote(source);
      log(`Duplicated "${source.name}" into your library as "${copy.name}". Opening it standalone — add it to a group whenever.`);
      openRemote(copy.id, null);
    });
  });
  document.querySelectorAll('[data-add-to-group]').forEach((el) => {
    el.addEventListener('change', () => {
      const group = findGroup(el.value);
      const remote = findRemote(el.dataset.addToGroup);
      if (!group || !remote) return;
      if (!group.remoteIds.includes(remote.id)) group.remoteIds.push(remote.id);
      saveState();
      log(`Added "${remote.name}" to ${group.name}.`);
      renderAll();
    });
  });
  document.querySelectorAll('[data-delete-remote]').forEach((el) => {
    el.addEventListener('click', () => {
      const remote = findRemote(el.dataset.deleteRemote);
      if (!remote || remote.readonly) return;
      if (!confirm(`Delete "${remote.name}" from the library? It will disappear from every group.`)) return;
      state.library = state.library.filter((item) => item.id !== remote.id);
      for (const group of state.groups) {
        group.remoteIds = group.remoteIds.filter((id) => id !== remote.id);
      }
      saveState();
      renderAll();
    });
  });
}

function duplicateRemote(source) {
  const copy = {
    id: uid(),
    name: `${source.name.replace(/ \(generic.*\)$/i, '')} copy`,
    brand: source.brand || 'Custom',
    category: source.category,
    template: source.template,
    readonly: false,
    buttons: clone(source.buttons).map((button) => ({ ...button, id: uid() }))
  };
  state.library.push(copy);
  saveState();
  return copy;
}


/* ---- Remote page ---- */
function openRemote(remoteId, groupId) {
  if (learningOwner === 'test' && session.remoteId !== remoteId) {
    setLearning('test', false);
    clearTestHighlights();
  }
  const remote = findRemote(remoteId);
  if (!remote) return;
  if (session.dirty && !confirm('You have unsaved changes on the current remote. Discard them?')) return;
  session.remoteId = remote.id;
  session.groupId = groupId && findGroup(groupId)?.remoteIds.includes(remote.id) ? groupId : null;
  session.draft = clone(remote);
  session.undoStack = [];
  session.dirty = false;
  showPage('remote');
  renderRemote();
}

function pushUndo() {
  if (!session.draft) return;
  session.undoStack.push({ name: session.draft.name, buttons: clone(session.draft.buttons) });
  if (session.undoStack.length > 40) session.undoStack.shift();
  session.dirty = true;
}

function saveDraft() {
  const draft = session.draft;
  if (!draft || draft.readonly) return;
  const index = state.library.findIndex((remote) => remote.id === draft.id);
  if (index === -1) state.library.push(clone(draft));
  else state.library[index] = clone(draft);
  session.dirty = false;
  session.undoStack = [];
  saveState();
  log(`Saved "${draft.name}". Every group using it now sees this version.`);
  renderAll();
}

function undoDraft() {
  const previous = session.undoStack.pop();
  if (!previous || !session.draft) return;
  session.draft.buttons = previous.buttons || previous;
  if (previous.name) session.draft.name = previous.name;
  session.dirty = session.undoStack.length > 0;
  renderRemote();
}

function isRepeatable(button) {
  return /volume|channel|brightness|up|down|left|right|temp/.test(button.action || '');
}

function remoteButtonHtml(button, shape = 'pill', swatch = null) {
  const isPower = /power/.test(button.action || '');
  const style = swatch ? ` style="--swatch:${swatch}"` : '';
  const colorStyle = button.color ? ` style="color:${button.color}"` : style;
  return `<button class="remote-button shape-${shape} ${isPower ? 'power' : ''} ${swatch ? 'swatch' : ''}" data-button-id="${button.id}"${colorStyle} title="Long-press to delete this button" aria-label="${escapeHtml(button.label)}">
    ${swatch ? '<span class="swatch-dot"></span>' : iconSvg(button.iconName || iconForAction(button.action, button.label))}
    <span class="label">${escapeHtml(button.label)}</span>
  </button>`;
}

function ghostSlotHtml(slot, shape = 'pill', swatch = null, readonly = false) {
  const style = swatch ? ` style="--swatch:${swatch}"` : '';
  return `<button class="remote-button shape-${shape} ghost ${swatch ? 'swatch' : ''}" data-slot-action="${slot.action}" data-slot-label="${escapeHtml(slot.label)}"${style} title="${readonly ? 'Default remote — duplicate it to fill this space' : 'Tap to learn this button from a physical remote'}" aria-label="Learn ${escapeHtml(slot.label)}">
    ${swatch ? '<span class="swatch-dot"></span>' : iconSvg(iconForAction(slot.action, slot.label))}
    <span class="label">${escapeHtml(slot.label)}</span>
    <span class="ghost-plus">${readonly ? 'duplicate to edit' : '＋ learn'}</span>
  </button>`;
}

function renderRemote() {
  const remote = session.draft;
  if (!remote) return;
  const templateKey = templateForDevice(remote);
  const template = REMOTE_TEMPLATES[templateKey];
  const group = session.groupId ? findGroup(session.groupId) : null;

  $('remoteTitle').textContent = remote.name;
  $('remoteMeta').textContent =
    `${template.label} · ${remote.readonly ? 'Default (read-only)' : 'Custom'} · ` +
    `${group ? `in ${group.name}` : 'standalone (no group)'}${session.dirty ? ' · unsaved changes' : ''}`;
  $('remoteHint').textContent = remote.readonly
    ? 'Default remotes can be used anywhere but not edited. Duplicate it to fill the dashed spaces with your own buttons.'
    : 'Tap a dashed space to learn into it. Edits apply everywhere this remote is used — Undo steps back, Save commits.';

  $('remoteGroupSelect').innerHTML =
    `<option value="">NONE (standalone)</option>` +
    state.groups.map((item) =>
      `<option value="${item.id}" ${item.id === session.groupId ? 'selected' : ''}>${escapeHtml(item.name)}</option>`).join('');

  $('remoteToolbar').innerHTML = `
    <button class="small" id="toolbarDuplicate">Duplicate</button>
    <button class="small" id="toolbarTest" ${connected ? '' : 'disabled'}>${learningOwner === 'test' ? 'Stop listening' : 'Test'}</button>
    <span id="testUnknown" class="test-unknown" title="Lights up when a received signal is not on this controller" aria-label="Unknown signal indicator">?</span>
    ${remote.readonly ? '' : '<button class="small" id="toolbarRename">Rename</button>'}
    <label class="toolbar-group"><span>Add to group</span>
      <select id="toolbarAddGroup" aria-label="Add to group">
        <option value="">Choose group…</option>
        ${state.groups.map((item) => `<option value="${item.id}" ${item.remoteIds.includes(remote.id) ? 'disabled' : ''}>${escapeHtml(item.name)}${item.remoteIds.includes(remote.id) ? ' (already in)' : ''}</option>`).join('')}
      </select>
    </label>
    ${group ? '<button class="small" id="toolbarRemoveGroup">Remove from group</button>' : ''}
    <span class="toolbar-spacer"></span>
    <button class="small" id="toolbarUndo" ${session.undoStack.length ? '' : 'disabled'}>Undo</button>
    <button class="small primary" id="toolbarSave" ${session.dirty && !remote.readonly ? '' : 'disabled'}>Save</button>`;
  $('toolbarTest').addEventListener('click', () => {
    if (!connected) return;
    if (learningOwner === 'test') {
      setLearning('test', false);
      clearTestHighlights();
      log('Test mode off.');
    } else {
      setLearning('test', true);
      log('Test mode on — press buttons on the physical remote; matching buttons light up here. ? lights when the signal is not on this controller.');
    }
    syncListeningButtons();
  });
  $('toolbarDuplicate').addEventListener('click', () => {
    const copy = duplicateRemote(remote);
    log(`Duplicated into your library as "${copy.name}".`);
    session.dirty = false;
    openRemote(copy.id, null);
  });
  $('toolbarAddGroup').addEventListener('change', (event) => {
    const group = findGroup(event.target.value);
    if (!group) return;
    if (!group.remoteIds.includes(remote.id)) group.remoteIds.push(remote.id);
    saveState();
    log(`Added "${remote.name}" to ${group.name}.`);
    renderAll();
  });
  $('toolbarRename')?.addEventListener('click', () => {
    const name = prompt('Remote name', remote.name);
    if (!name?.trim()) return;
    pushUndo();
    remote.name = name.trim();
    session.dirty = true;
    renderRemote();
  });
  $('toolbarRemoveGroup')?.addEventListener('click', () => {
    if (!group) return;
    group.remoteIds = group.remoteIds.filter((id) => id !== remote.id);
    saveState();
    session.groupId = null;
    log(`Removed "${remote.name}" from ${group.name}. It stays in the library.`);
    renderAll();
  });
  $('toolbarUndo').addEventListener('click', undoDraft);
  $('toolbarSave').addEventListener('click', saveDraft);

  const used = new Set();
  const takeButton = (slot) => {
    const button = remote.buttons.find((item) => !used.has(item.id) && buttonMatchesSlot(item, slot));
    if (button) used.add(button.id);
    return button;
  };
  const slotHtml = (slot, shape = slot.shape) => {
    const button = takeButton(slot);
    return button ? remoteButtonHtml(button, shape) : ghostSlotHtml(slot, shape, null, remote.readonly);
  };
  const rockerHtml = (kind) => {
    const defs = {
      volume: [SLOT('volume_up', 'Vol +', 'rocker', ['vol_up']), 'VOL', SLOT('volume_down', 'Vol −', 'rocker', ['vol_down', 'vol_dn'])],
      channel: [SLOT('channel_up', 'Ch +', 'rocker', ['ch_up', 'ch_next']), 'CH', SLOT('channel_down', 'Ch −', 'rocker', ['ch_down', 'ch_dn', 'ch_prev'])],
      temp: [SLOT('temp_up', 'Temp +', 'rocker', ['temperature_up']), 'TEMP', SLOT('temp_down', 'Temp −', 'rocker', ['temperature_down'])]
    }[kind];
    const [up, caption, down] = defs;
    return `<div class="rocker" role="group" aria-label="${caption} rocker">
      ${slotHtml(up, 'rocker-top')}
      <span class="rocker-caption">${caption}</span>
      ${slotHtml(down, 'rocker-bottom')}
    </div>`;
  };
  const dpadHtml = () => `<div class="dpad" role="group" aria-label="Direction pad">
      <span class="dpad-spacer"></span>${slotHtml(SLOT('up', 'Up', 'dpad-key'))}<span class="dpad-spacer"></span>
      ${slotHtml(SLOT('left', 'Left', 'dpad-key'))}${slotHtml(SLOT('ok', 'OK', 'dpad-ok', ['enter', 'select']))}${slotHtml(SLOT('right', 'Right', 'dpad-key'))}
      <span class="dpad-spacer"></span>${slotHtml(SLOT('down', 'Down', 'dpad-key'))}<span class="dpad-spacer"></span>
    </div>`;
  const colorsHtml = () => `<div class="color-grid" role="group" aria-label="Colors">${COLOR_SWATCHES.map(([action, label, swatch]) => {
      const slot = SLOT(action, label, 'swatch');
      const button = takeButton(slot);
      return button ? remoteButtonHtml(button, 'swatch', swatch) : ghostSlotHtml(slot, 'swatch', swatch, remote.readonly);
    }).join('')}</div>`;

  const rowsHtml = template.rows.map((row) => {
    if (row === 'dpad') return `<div class="remote-row center">${dpadHtml()}</div>`;
    if (row === 'colors') return `<div class="remote-row">${colorsHtml()}</div>`;
    if (Array.isArray(row) && row.every((item) => typeof item === 'string' && item.startsWith('rocker:'))) {
      return `<div class="remote-row rockers">${row.map((item) => rockerHtml(item.slice(7))).join('')}</div>`;
    }
    return `<div class="remote-row cols-${row.length}">${row.map((slot) => slotHtml(slot)).join('')}</div>`;
  }).join('');

  const extras = remote.buttons.filter((button) => !used.has(button.id));
  const extraHtml = (button, index) => {
    if (!button.payload) {
      return `<button class="remote-button shape-pill ghost" data-blank-id="${button.id}" title="Tap to learn or copy into this blank button" aria-label="Blank button, tap to fill">
        ${iconSvg('add')}<span class="label">${escapeHtml(button.label || 'Blank')}</span><span class="ghost-plus">＋ learn</span>
      </button>`;
    }
    const main = remoteButtonHtml(button, 'pill');
    if (!session.reordering || remote.readonly) return main;
    return `<div class="extra-reorder">${main}
      <div class="reorder-controls">
        <button class="small" data-move-extra="${button.id}:-1" ${index === 0 ? 'disabled' : ''} aria-label="Move earlier">←</button>
        <button class="small" data-move-extra="${button.id}:1" ${index === extras.length - 1 ? 'disabled' : ''} aria-label="Move later">→</button>
      </div></div>`;
  };
  const extrasHtml = `<div class="remote-extras">
      <div class="extras-heading">
        <h3>More buttons</h3>
        ${remote.readonly ? '' : `<button class="small" id="reorderToggle">${session.reordering ? 'Done reordering' : 'Reorder'}</button>`}
      </div>
      <div class="extras-grid">
        ${extras.map(extraHtml).join('')}
        ${remote.readonly ? '' : `
        <button class="remote-button shape-pill ghost add-new" data-add-new="1" title="Learn a brand-new button" aria-label="Learn a new button">
          ${iconSvg('add')}<span class="label">New button</span><span class="ghost-plus">＋ learn</span>
        </button>`}
      </div>
    </div>`;

  $('remoteGrid').innerHTML = `<div class="remote-body template-${templateKey}">${rowsHtml}${extrasHtml}</div>`;

  document.querySelectorAll('[data-slot-action]').forEach((element) => {
    element.addEventListener('click', () => {
      startLearningInto(remote, { action: element.dataset.slotAction, label: element.dataset.slotLabel });
    });
  });
  document.querySelectorAll('[data-add-new]').forEach((element) => {
    element.addEventListener('click', () => startLearningInto(remote, null));
  });
  document.querySelectorAll('[data-add-blank]').forEach((element) => {
    element.addEventListener('click', () => {
      pushUndo();
      remote.buttons.push({ id: uid(), label: 'Blank', icon: '◉', action: `blank_${uid()}`, payload: null });
      renderRemote();
    });
  });
  document.querySelectorAll('[data-blank-id]').forEach((element) => {
    element.addEventListener('click', () => startLearningInto(remote, null, element.dataset.blankId));
  });
  $('reorderToggle')?.addEventListener('click', () => {
    session.reordering = !session.reordering;
    renderRemote();
  });
  document.querySelectorAll('[data-move-extra]').forEach((element) => {
    element.addEventListener('click', () => {
      const [buttonId, deltaText] = element.dataset.moveExtra.split(':');
      const delta = Number(deltaText);
      const extraIds = extras.map((button) => button.id);
      const from = extraIds.indexOf(buttonId);
      const to = from + delta;
      if (to < 0 || to >= extraIds.length) return;
      pushUndo();
      const positions = remote.buttons
        .map((button, index) => (extraIds.includes(button.id) ? index : -1))
        .filter((index) => index >= 0);
      const reordered = extras.slice();
      [reordered[from], reordered[to]] = [reordered[to], reordered[from]];
      positions.forEach((position, index) => { remote.buttons[position] = reordered[index]; });
      renderRemote();
    });
  });

  document.querySelectorAll('[data-button-id]').forEach((element) => {
    const button = remote.buttons.find((item) => item.id === element.dataset.buttonId);
    if (!button) return;
    let longPressTimer = null;
    let longPressed = false;
    element.addEventListener('pointerdown', () => {
      longPressed = false;
      longPressTimer = setTimeout(() => {
        longPressed = true;
        if (remote.readonly) {
          log('Default remotes are read-only. Duplicate it to edit.');
          return;
        }
        if (confirm(`Delete button "${button.label}"? The space stays and can be re-learned. Undo can bring it back before you save.`)) {
          pushUndo();
          remote.buttons = remote.buttons.filter((item) => item.id !== button.id);
          renderRemote();
        }
      }, 900);
      sendPayload(button);
      if (isRepeatable(button)) {
        clearInterval(holdTimer);
        holdTimer = setInterval(() => sendPayload(button, true), 220);
      }
    });
    const stop = () => {
      clearTimeout(longPressTimer);
      clearInterval(holdTimer);
      holdTimer = null;
    };
    element.addEventListener('pointerup', stop);
    element.addEventListener('pointerleave', stop);
    element.addEventListener('pointercancel', stop);
    element.addEventListener('click', (event) => {
      if (longPressed) event.preventDefault();
    });
  });

  /* Bottom switcher, only inside a group (per JP's sketch). */
  const switcher = $('remoteSwitcher');
  if (group && group.remoteIds.length > 1) {
    switcher.classList.remove('hidden');
    $('switchName').textContent = remote.name;
  } else {
    switcher.classList.add('hidden');
  }
}

function switchInGroup(direction) {
  const group = session.groupId ? findGroup(session.groupId) : null;
  if (!group || group.remoteIds.length < 2) return;
  const index = group.remoteIds.indexOf(session.remoteId);
  const next = group.remoteIds[(index + direction + group.remoteIds.length) % group.remoteIds.length];
  openRemote(next, group.id);
}

function renderAll() {
  renderGroups();
  renderLibrary();
  if (session.page === 'remote' && session.draft) renderRemote();
  setConnectionUi();
}

/* ---- BLE / IR ---- */
async function writeChunkedJson(message) {
  if (!commandCharacteristic) throw new Error('ESP32 is not connected.');
  const bytes = new TextEncoder().encode(JSON.stringify(message));
  for (let offset = 0; offset < bytes.length; offset += BLE_CHUNK_PAYLOAD) {
    const chunk = bytes.slice(offset, offset + BLE_CHUNK_PAYLOAD);
    const first = offset === 0;
    const last = offset + chunk.length >= bytes.length;
    const frame = (first ? 0x01 : 0x00) | (last ? 0x02 : 0x00);
    const packet = new Uint8Array(chunk.length + 1);
    packet[0] = frame;
    packet.set(chunk, 1);
    if (commandCharacteristic.writeValueWithResponse) {
      await commandCharacteristic.writeValueWithResponse(packet);
    } else {
      await commandCharacteristic.writeValue(packet);
    }
  }
}

function queueCommand(message) {
  sendQueue = sendQueue
    .then(() => writeChunkedJson(message))
    .catch((error) => log(`Send failed: ${error.message}`));
  return sendQueue;
}

function protocolMinRepeat(protocol) {
  if (protocol === 'COOLIX') return 1;
  if (protocol === 'SONY') return 2;
  return 0;
}

function sendPayload(button, isHoldRepeat = false) {
  if (!button.payload) return;
  if (!connected) {
    log('Connect to the ESP32 before sending IR.');
    return;
  }
  const payload = button.payload;
  const message = payload.kind === 'raw'
    ? {
        id: uid(), type: 'send_raw',
        carrierKhz: payload.carrierKhz || 38,
        timings: payload.timings,
        repeat: isHoldRepeat ? 0 : (payload.repeat || 0)
      }
    : {
        id: uid(), type: 'send_protocol',
        protocol: payload.protocol, code: payload.code, bits: payload.bits,
        repeat: Math.max(
          protocolMinRepeat(String(payload.protocol || '').toUpperCase()),
          isHoldRepeat ? 0 : (payload.repeat || 0))
      };
  queueCommand(message);
  if (!isHoldRepeat) {
    log(payload.kind === 'raw'
      ? `Sent ${button.label} (raw, ${payload.timings?.length || 0} timings @ ${payload.carrierKhz || 38} kHz, repeat ${message.repeat}).`
      : `Sent ${button.label} (${payload.protocol} ${payload.code}, ${payload.bits} bits, repeat ${message.repeat}).`);
  }
}

const SUPPORTED_CAPTURE_PROTOCOLS = ['NEC', 'SONY', 'RC5', 'RC6', 'SAMSUNG', 'LG', 'JVC', 'DENON', 'COOLIX'];

function capturePayload(capture) {
  const protocol = String(capture.protocol || '').toUpperCase();
  if (protocol !== 'UNKNOWN' && SUPPORTED_CAPTURE_PROTOCOLS.includes(protocol)) {
    // A capture can decode with a different bit count than the library entry
    // for the same code (e.g. Sony SIRC 12 vs 15 vs 20 with zero address bits).
    // Sending the wrong bit count makes TVs ignore it, so when the code matches
    // a library button, use that button's bit count.
    const match = findCaptureMatches(capture)[0];
    const bits = match?.button?.payload?.bits || capture.bits;
    return { kind: 'protocol', protocol, code: capture.code, bits, repeat: protocolMinRepeat(protocol) };
  }
  return { kind: 'raw', carrierKhz: capture.carrierKhz || 38, timings: capture.timings, repeat: 0 };
}

function normalizeCode(code) {
  const value = Number.parseInt(String(code), 16);
  return Number.isNaN(value) ? String(code).toUpperCase() : value.toString(16).toUpperCase();
}

function findCaptureMatches(capture) {
  if (!capture || capture.protocol === 'UNKNOWN') return [];
  const matches = [];
  for (const remote of allRemotes()) {
    for (const button of remote.buttons) {
      const payload = button.payload;
      if (payload.kind !== 'protocol') continue;
      if (payload.protocol.toUpperCase() === capture.protocol.toUpperCase() &&
          normalizeCode(payload.code) === normalizeCode(capture.code)) {
        matches.push({ remote, button });
      }
    }
  }
  return matches;
}

function setListeningStatus(which) {
  const isLearn = which === 'learn';
  const status = $(isLearn ? 'learnStatus' : 'findStatus');
  status.innerHTML = '<span class="listening-dot" aria-hidden="true"></span> Listening — point the physical remote at the receiver and press ' +
    (isLearn ? 'the button. It keeps listening until you stop it.' : 'a button. It keeps listening until you stop it.');
}
let findState = null;
function openFindModal() {
  findState = { presses: [], candidates: null };
  $('findStatus').innerHTML = connected
    ? 'Press “Start listening”, then press a button on the physical remote.'
    : 'The ESP32 is not connected yet. Connect it here — you will stay in the library.';
  syncListeningButtons();
  $('findConnectButton').classList.toggle('hidden', connected);
  $('findResetButton').classList.add('hidden');
  $('findUndoButton').classList.add('hidden');
  $('findResults').innerHTML = '';
  $('findModal').classList.remove('hidden');
}
function closeFindModal() {
  setLearning('find', false);
  findState = null;
  $('findModal').classList.add('hidden');
}
function recomputeFindCandidates() {
  if (!findState.presses.length) {
    findState.candidates = null;
    return;
  }
  let candidates = findState.presses[0].matches;
  for (const press of findState.presses.slice(1)) {
    const ids = new Set(press.matches.map(({ remote }) => remote.id));
    candidates = candidates.filter(({ remote }) => ids.has(remote.id));
  }
  findState.candidates = candidates;
}
function renderFindResults(capture, matches) {
  const presses = findState.presses.map(({ capture: press }) =>
    `<span class="find-press">${escapeHtml(press.protocol)} <code>${escapeHtml(press.code)}</code></span>`).join(' ');
  if (!matches.length) {
    $('findStatus').innerHTML = `No library controller has ${presses}.<br><span class="muted">Try another button, or create a custom remote and learn it.</span>`;
    $('findResults').innerHTML = '';
    return;
  }
  $('findStatus').innerHTML = `${matches.length} controller${matches.length === 1 ? '' : 's'} match${matches.length === 1 ? 'es' : ''} ${presses}.<br><span class="muted">Press another button on the physical remote to narrow it down, or tap a controller to open it.</span>`;
  $('findResults').innerHTML = matches.map(({ remote, button }) => `
    <button class="find-result" data-find-open="${remote.id}">
      <span class="mini-remote" aria-hidden="true">${iconSvg(typeIconForRemote(remote))}</span>
      <span class="find-result-text">
        <strong>${escapeHtml(remote.name)}</strong>
        <span class="muted">${escapeHtml(remote.brand || 'Custom')} · ${escapeHtml(remote.category)}${remote.readonly ? ' · default' : ' · custom'} · matched “${escapeHtml(button.label)}”</span>
      </span>
    </button>`).join('');
  document.querySelectorAll('[data-find-open]').forEach((element) => {
    element.addEventListener('click', () => {
      closeFindModal();
      openRemote(element.dataset.findOpen, null);
    });
  });
}

let testHighlightTimer = null;
function clearTestHighlights() {
  document.querySelectorAll('.remote-button.test-lit').forEach((el) => el.classList.remove('test-lit'));
  document.getElementById('testUnknown')?.classList.remove('lit');
}
function handleTestCapture(capture, matches) {
  clearTestHighlights();
  const mine = matches.filter(({ remote }) => remote.id === session.remoteId);
  if (mine.length) {
    for (const { button } of mine) {
      document.querySelectorAll(`[data-button-id="${button.id}"]`).forEach((el) => el.classList.add('test-lit'));
    }
    log(`Test: ${capture.protocol} ${capture.code} = ${mine.map(({ button }) => button.label).join(', ')} on this controller.`);
  } else {
    document.getElementById('testUnknown')?.classList.add('lit');
    log(`Test: ${capture.protocol} ${capture.code} is not on this controller${matches.length ? ` (found on ${matches[0].remote.name} — ${matches[0].button.label})` : ''}.`);
  }
  clearTimeout(testHighlightTimer);
  testHighlightTimer = setTimeout(clearTestHighlights, 2500);
}

function handleCapture(capture) {
  if (capture.repeat && lastCapture) {
    log('Ignored repeat frame.');
    return;
  }
  lastCapture = capture;
  const matches = findCaptureMatches(capture);
  if (learningOwner === 'test') handleTestCapture(capture, matches);

  if (findState) {
    findState.presses.push({ capture, matches });
    recomputeFindCandidates();
    $('findResetButton').classList.remove('hidden');
    $('findUndoButton').classList.remove('hidden');
    renderFindResults(capture, findState.candidates);
  }

  if (learnModalState) {
    learnModalState.capture = capture;
    learnModalState.copiedButton = null;
    $('learnStatus').innerHTML =
      `Detected: <strong>${escapeHtml(capture.protocol)}</strong> · <code>${escapeHtml(capture.code)}</code> · ${capture.bits} bits` +
      (matches.length ? `<br><span class="muted">Looks like ${escapeHtml(matches[0].remote.name)} — ${escapeHtml(matches[0].button.label)}</span>` : '') +
      '<br><span class="muted">Tap Save to keep it, or press another physical button to replace it.</span>';
    if (!learnModalState.slot && !$('newButtonName').value && matches.length) {
      $('newButtonName').value = matches[0].button.label;
    }
    $('learnSaveButton').disabled = false;
    $('learnReplayButton').classList.remove('hidden');
  }

  log(`Captured ${capture.protocol} ${capture.code} (${capture.bits} bits).`);
}

function handleEvent(message) {
  if (message.type === 'capture') handleCapture(message);
  else if (message.type === 'pong') log(`ESP32 replied: firmware ${message.firmware}, TX GPIO ${message.txPin}, RX GPIO ${message.rxPin}.`);
  else if (message.type === 'ack') log(`ESP32: ${message.message}`);
  else if (message.type === 'error') log(`ESP32 error: ${message.message}`);
  else log(`ESP32 event: ${JSON.stringify(message)}`);
}

function onNotification(event) {
  const value = event.target.value;
  const bytes = new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  if (!bytes.length) return;
  const frame = bytes[0];
  if (frame & 0x01) incomingBytes = [];
  incomingBytes.push(...bytes.slice(1));
  if (frame & 0x02) {
    try {
      handleEvent(JSON.parse(new TextDecoder().decode(new Uint8Array(incomingBytes))));
    } catch (error) {
      log(`Could not parse ESP32 event: ${error.message}`);
    }
    incomingBytes = [];
  }
}

async function connect() {
  if (!navigator.bluetooth) {
    $('bluetoothWarning').classList.remove('hidden');
    log('Web Bluetooth unavailable. On iPhone, use Bluefy.');
    return;
  }
  try {
    log('Looking for PocketIR-ESP32...');
    bluetoothDevice = await navigator.bluetooth.requestDevice({
      filters: [{ services: [SERVICE_UUID] }],
      optionalServices: [SERVICE_UUID]
    });
    bluetoothDevice.addEventListener('gattserverdisconnected', () => {
      connected = false;
      learning = false;
      learningOwner = null;
      pendingLearnSlot = null;
      syncListeningButtons();
      commandCharacteristic = null;
      eventCharacteristic = null;
      setConnectionUi();
      log('ESP32 disconnected.');
    });

    const server = await bluetoothDevice.gatt.connect();
    const service = await server.getPrimaryService(SERVICE_UUID);
    commandCharacteristic = await service.getCharacteristic(COMMAND_UUID);
    eventCharacteristic = await service.getCharacteristic(EVENT_UUID);
    await eventCharacteristic.startNotifications();
    eventCharacteristic.addEventListener('characteristicvaluechanged', onNotification);

    try {
      const infoCharacteristic = await service.getCharacteristic(INFO_UUID);
      const info = await infoCharacteristic.readValue();
      log(`Device info: ${new TextDecoder().decode(info)}`);
    } catch { /* optional */ }

    connected = true;
    log('Connected to ESP32.');
    queueCommand({ id: uid(), type: 'ping' });
    syncListeningButtons();
    if (pendingLearnSlot && !learnModalState) {
      setLearning('learn', true);
      const remote = findRemote(pendingLearnSlot.remoteId);
      log(pendingLearnSlot.label
        ? `Learning into the ${pendingLearnSlot.label} space${remote ? ` on ${remote.name}` : ''} — press that button on the physical remote.`
        : `Learning a new button${remote ? ` for ${remote.name}` : ''} — press a button on the physical remote.`);
    }
    if (findState) {
      $('findStatus').textContent = 'Connected. Press “Start listening”, then press a button on the physical remote.';
      $('findStartButton').disabled = false;
      $('findConnectButton').classList.add('hidden');
    }
    if (learnModalState) {
      $('learnStatus').textContent = 'Connected. Press “Start learning”, then press the button on the physical remote.';
      $('learnStartButton').disabled = false;
      $('learnConnectButton').classList.add('hidden');
    }
    setConnectionUi();
  } catch (error) {
    log(`Connection failed: ${error.message}`);
  }
}

function disconnect() {
  if (bluetoothDevice?.gatt?.connected) bluetoothDevice.gatt.disconnect();
}

/* ---- Wiring ---- */
$('connectButton').addEventListener('click', connect);
$('disconnectButton').addEventListener('click', disconnect);
$('pingButton').addEventListener('click', () => queueCommand({ id: uid(), type: 'ping' }));

/* Learn / new-button modal */
$('learnStartButton').addEventListener('click', () => {
  if (!connected) return;
  if (learningOwner === 'learn') {
    setLearning('learn', false);
    $('learnStatus').textContent = 'Stopped listening. Start again, copy from another controller, or Cancel.';
    return;
  }
  setLearning('learn', true);
  setListeningStatus('learn');
});
$('learnConnectButton').addEventListener('click', connect);
$('learnReplayButton').addEventListener('click', () => {
  if (!learnModalState?.capture) return;
  sendPayload({ label: 'Test send', action: 'test_send', payload: capturePayload(learnModalState.capture) });
});
$('learnCancelButton').addEventListener('click', closeLearnModal);
$('learnModal').addEventListener('click', (event) => {
  if (event.target === $('learnModal')) closeLearnModal();
});
$('copyRemote').addEventListener('change', renderCopyButtons);
$('copyUseButton').addEventListener('click', () => {
  if (!learnModalState) return;
  const source = findRemote($('copyRemote').value);
  const button = source?.buttons.find((item) => item.id === $('copyButton').value);
  if (!button) return;
  learnModalState.copiedButton = clone(button);
  learnModalState.capture = null;
  $('learnStatus').innerHTML = `Will copy <strong>${escapeHtml(button.label)}</strong> from ${escapeHtml(source.name)}. Tap Save to keep it.`;
  if (!learnModalState.slot && !$('newButtonName').value) $('newButtonName').value = button.label;
  $('learnSaveButton').disabled = false;
});
$('learnSaveButton').addEventListener('click', () => {
  const modal = learnModalState;
  const remote = session.draft;
  if (!modal || !remote || remote.id !== modal.remoteId) return;
  const payload = modal.capture
    ? capturePayload(modal.capture)
    : modal.copiedButton?.payload;
  if (!payload) return;
  const label = modal.slot
    ? modal.slot.label
    : ($('newButtonName').value.trim() || modal.copiedButton?.label || 'Learned button');
  pushUndo();
  const button = {
    id: uid(),
    label,
    icon: '◉',
    iconName: modal.slot ? iconForAction(modal.slot.action, label) : modal.icon,
    color: modal.slot ? '' : modal.color,
    action: modal.slot ? modal.slot.action : normalizeAction(label),
    payload: clone(payload)
  };
  if (modal.blankButtonId) {
    const index = remote.buttons.findIndex((item) => item.id === modal.blankButtonId);
    if (index >= 0) remote.buttons[index] = button;
    else remote.buttons.push(button);
  } else if (modal.slot) {
    assignButtonToRemote(remote, button);
  } else {
    remote.buttons.push(button);
  }
  closeLearnModal();
  renderRemote();
  log(`Added "${label}" to ${remote.name}. Tap Save in the toolbar to commit it everywhere, or Undo to take it back.`);
});

document.querySelectorAll('[data-nav]').forEach((el) => {
  el.addEventListener('click', () => showPage(el.dataset.nav));
});
$('openLibraryButton').addEventListener('click', () => showPage('library'));
$('findRemoteButton').addEventListener('click', openFindModal);
$('findCloseButton').addEventListener('click', closeFindModal);
$('findModal').addEventListener('click', (event) => {
  if (event.target === $('findModal')) closeFindModal();
});
$('findConnectButton').addEventListener('click', connect);
$('findResetButton').addEventListener('click', openFindModal);
$('findUndoButton').addEventListener('click', () => {
  if (!findState?.presses.length) return;
  findState.presses.pop();
  recomputeFindCandidates();
  if (!findState.presses.length) {
    $('findStatus').innerHTML = 'Listening… point the physical remote at the receiver and press a button.';
    $('findResults').innerHTML = '';
    $('findResetButton').classList.add('hidden');
    $('findUndoButton').classList.add('hidden');
    return;
  }
  const last = findState.presses[findState.presses.length - 1].capture;
  renderFindResults(last, findState.candidates);
});
$('findStartButton').addEventListener('click', () => {
  if (!connected) return;
  if (learningOwner === 'find') {
    setLearning('find', false);
    $('findStatus').textContent = 'Stopped listening. Start again to keep narrowing, or Close.';
    return;
  }
  setLearning('find', true);
  setListeningStatus('find');
});
$('remoteBackButton').addEventListener('click', () => {
  if (session.dirty && !confirm('You have unsaved changes. Leave without saving?')) return;
  session.dirty = false;
  showPage(session.groupId ? 'home' : 'library');
});
$('remoteGroupSelect').addEventListener('change', (event) => {
  const groupId = event.target.value || null;
  if (!groupId) {
    session.groupId = null;
    renderRemote();
    return;
  }
  const group = findGroup(groupId);
  if (!group) return;
  if (!group.remoteIds.includes(session.remoteId)) {
    if (!confirm(`Add "${session.draft.name}" to ${group.name} and view it there?`)) {
      renderRemote();
      return;
    }
    group.remoteIds.push(session.remoteId);
    saveState();
  }
  session.groupId = group.id;
  renderAll();
});
$('switchPrev').addEventListener('click', () => switchInGroup(-1));
$('switchNext').addEventListener('click', () => switchInGroup(1));

$('addGroupButton').addEventListener('click', () => {
  const name = prompt('Group name', 'Travel');
  if (!name) return;
  state.groups.push({ id: uid(), name, remoteIds: [] });
  saveState();
  renderAll();
  log(`Created group "${name}". Add controllers from the library.`);
});

$('librarySearch').addEventListener('input', renderLibrary);
$('filterType').addEventListener('change', renderLibrary);
$('filterBrand').addEventListener('change', renderLibrary);
$('filterOrigin').addEventListener('change', renderLibrary);

const CREATE_PRESETS = [
  ['tv', 'TV', 'type_tv'], ['ac', 'AC', 'type_ac'], ['led', 'LED', 'type_led'],
  ['speaker', 'Speaker / Soundbar', 'type_speaker'], ['fan', 'Fan', 'type_fan'],
  ['projector', 'Projector', 'type_projector'], ['custom', 'Custom', 'type_custom']
];
let createPreset = 'tv';
function renderPresetPicker() {
  $('presetPicker').innerHTML = CREATE_PRESETS.map(([key, label, icon]) => `
    <button type="button" class="preset-card ${createPreset === key ? 'selected' : ''}" data-preset="${key}" aria-pressed="${createPreset === key}">
      ${iconSvg(icon)}<span>${label}</span>
    </button>`).join('');
  document.querySelectorAll('[data-preset]').forEach((element) => {
    element.addEventListener('click', () => {
      createPreset = element.dataset.preset;
      renderPresetPicker();
    });
  });
}
function openCreateModal() {
  createPreset = 'tv';
  $('createName').value = '';
  $('createBase').innerHTML = '<option value="">Blank — no buttons copied</option>' +
    allRemotes().filter((remote) => remote.buttons.length)
      .map((remote) => `<option value="${remote.id}">${escapeHtml(remote.name)} (${escapeHtml(remote.category)})</option>`).join('');
  renderPresetPicker();
  $('createModal').classList.remove('hidden');
  $('createName').focus();
}
$('createCustomButton').addEventListener('click', openCreateModal);
$('createCancelButton').addEventListener('click', () => $('createModal').classList.add('hidden'));
$('createModal').addEventListener('click', (event) => {
  if (event.target === $('createModal')) $('createModal').classList.add('hidden');
});
$('createSaveButton').addEventListener('click', () => {
  const template = createPreset;
  const name = $('createName').value.trim() || `My ${REMOTE_TEMPLATES[template].label}`;
  const base = findRemote($('createBase').value);
  const remote = {
    id: uid(),
    name,
    brand: base?.brand || 'Custom',
    category: base?.category || REMOTE_TEMPLATES[template].label,
    template: base ? templateForDevice(base) : template,
    readonly: false,
    buttons: base ? clone(base.buttons).map((button) => ({ ...button, id: uid() })) : []
  };
  state.library.push(remote);
  saveState();
  $('createModal').classList.add('hidden');
  log(`Created "${name}" in the library${base ? ` based on "${base.name}"` : ' blank'}. Opening it standalone — it is not in any group.`);
  openRemote(remote.id, null);
});

$('flipperImportInput').addEventListener('change', async (event) => {
  const files = [...event.target.files];
  event.target.value = '';
  if (!files.length || !window.PocketIrFlipper) return;
  let lastImported = null;
  const skipped = [];
  for (const file of files) {
    try {
      const parsed = window.PocketIrFlipper.parseFlipperIr(await file.text());
      skipped.push(...parsed.skipped.map((item) => `${file.name}: ${item}`));
      if (!parsed.buttons.length) continue;
      const name = file.name.replace(/\.ir$/i, '').replace(/[_-]+/g, ' ').trim() || 'Imported remote';
      const category = window.PocketIrFlipper.categoryForFilename(file.name);
      const remote = {
        id: uid(), name, brand: 'Imported', category,
        template: templateForDevice({ category, template: '' }),
        readonly: false,
        buttons: parsed.buttons.map((button) => ({ ...button, id: uid(), wide: false }))
      };
      state.library.push(remote);
      lastImported = remote;
      log(`Imported ${name} into the library: ${remote.buttons.length} buttons.`);
    } catch (error) {
      skipped.push(`${file.name}: ${error.message}`);
    }
  }
  if (lastImported) {
    saveState();
    openRemote(lastImported.id, null);
  }
  if (skipped.length) {
    log(`Skipped ${skipped.length} unsupported button(s): ${skipped.slice(0, 8).join('; ')}${skipped.length > 8 ? '; ...' : ''}`);
  }
  if (!lastImported) alert('No supported buttons found in those .ir files. Supported: NEC, NECext, Samsung32, Sony SIRC, and raw signals.');
});

$('exportButton').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'pocketir-backup.json';
  link.click();
  URL.revokeObjectURL(url);
});

$('importInput').addEventListener('change', async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    if (Array.isArray(parsed.groups) && Array.isArray(parsed.library)) state = parsed;
    else if (parsed.groups?.length && Array.isArray(parsed.devices)) state = migrateLegacy(parsed);
    else throw new Error('Invalid PocketIR backup.');
    saveState();
    session.draft = null;
    showPage('home');
    renderAll();
    log('Imported PocketIR backup.');
  } catch (error) {
    alert(error.message);
  }
  event.target.value = '';
});

$('resetButton').addEventListener('click', () => {
  if (!confirm('Reset groups and your custom library to the demo data?')) return;
  state = defaultState();
  session.draft = null;
  saveState();
  showPage('home');
  renderAll();
  log('Demo data reset.');
});

if (!navigator.bluetooth) $('bluetoothWarning').classList.remove('hidden');
saveState();
renderAll();
log(`PocketIR loaded: ${DEFAULT_LIBRARY.length} default controllers in the library, ${state.library.length} custom.`);

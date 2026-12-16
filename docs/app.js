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
  generic: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.6"/>',
  add: '<path d="M12 5v14M5 12h14"/>'
};

function iconSvg(name) {
  const paths = ICON_PATHS[name] || ICON_PATHS.generic;
  return `<svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}

function iconForAction(action, label = '') {
  const a = `${action || ''} ${label || ''}`.toLowerCase();
  if (/power|standby/.test(a)) return 'power';
  if (/mute/.test(a)) return 'mute';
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
  if (/temp/.test(a)) return 'temp';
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
      [SLOT('power', 'Power', 'round'), SLOT('input', 'Input', 'pill', ['source']), SLOT('menu', 'Menu')],
      [SLOT('home', 'Home'), SLOT('back', 'Back'), SLOT('mute', 'Mute')],
      'dpad',
      ['rocker:volume', 'rocker:channel'],
      [SLOT('play_pause', 'Play/Pause', 'pill', ['play', 'pause']), SLOT('previous', 'Prev'), SLOT('next', 'Next')]
    ]
  },
  ac: {
    label: 'AC',
    rows: [
      [SLOT('power', 'Power', 'round'), SLOT('mode', 'Mode'), SLOT('fan', 'Fan', 'pill', ['fan_speed'])],
      ['rocker:temp'],
      [SLOT('swing', 'Swing', 'pill', ['oscillate', 'direction']), SLOT('timer', 'Timer'), SLOT('sleep', 'Sleep')],
      [SLOT('eco', 'Eco'), SLOT('brightness', 'Display', 'pill', ['display', 'light']), SLOT('settings', 'Settings', 'pill', ['setup'])]
    ]
  },
  led: {
    label: 'LED',
    rows: [
      [SLOT('power_on', 'On', 'round', ['on']), SLOT('power_off', 'Off', 'round', ['off']), SLOT('brightness_up', 'Bright +', 'pill', ['bright_up']), SLOT('brightness_down', 'Bright −', 'pill', ['bright_down'])],
      'colors',
      [SLOT('effect_flash', 'Flash', 'pill', ['flash']), SLOT('effect_strobe', 'Strobe', 'pill', ['strobe']), SLOT('effect_fade', 'Fade', 'pill', ['fade']), SLOT('effect_smooth', 'Smooth', 'pill', ['smooth'])]
    ]
  },
  speaker: {
    label: 'Speaker',
    rows: [
      [SLOT('power', 'Power', 'round'), SLOT('input', 'Input', 'pill', ['source', 'mode']), SLOT('mute', 'Mute')],
      ['rocker:volume'],
      [SLOT('previous', 'Prev'), SLOT('play_pause', 'Play/Pause', 'round-lg', ['play', 'pause']), SLOT('next', 'Next')],
      [SLOT('settings', 'EQ', 'pill', ['eq', 'bass', 'treble']), SLOT('sleep', 'Sleep'), SLOT('timer', 'Timer')]
    ]
  },
  fan: {
    label: 'Fan',
    rows: [
      [SLOT('power', 'Power', 'round'), SLOT('speed', 'Speed', 'pill', ['fan_speed']), SLOT('mode', 'Mode')],
      [SLOT('swing', 'Oscillate', 'pill', ['oscillate', 'rotate']), SLOT('timer', 'Timer'), SLOT('sleep', 'Sleep')]
    ]
  },
  projector: {
    label: 'Projector',
    rows: [
      [SLOT('power', 'Power', 'round'), SLOT('input', 'Source', 'pill', ['source']), SLOT('menu', 'Menu')],
      'dpad',
      [SLOT('back', 'Back'), SLOT('mute', 'Mute'), SLOT('settings', 'Settings', 'pill', ['setup', 'focus', 'zoom'])]
    ]
  },
  custom: {
    label: 'Custom',
    rows: [
      [SLOT('power', 'Power', 'round'), SLOT('menu', 'Menu'), SLOT('back', 'Back')],
      'dpad',
      ['rocker:volume']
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

function startLearningInto(remote, slot) {
  if (remote.readonly) {
    if (confirm(`"${remote.name}" is a default remote and can't be edited. Duplicate it into your library and learn into the copy?`)) {
      const copy = duplicateRemote(remote);
      openRemote(copy.id, session.groupId);
      startLearningInto(copy, slot);
    }
    return;
  }
  pendingLearnSlot = slot
    ? { remoteId: remote.id, action: slot.action, label: slot.label }
    : { remoteId: remote.id, action: null, label: null };
  if (!connected) {
    log(`Connect the ESP32, then press the physical "${slot ? slot.label : 'new'}" button to learn it into ${remote.name}.`);
    showPage('home');
    $('connectButton').focus();
    return;
  }
  if (!learning) {
    learning = true;
    queueCommand({ id: uid(), type: 'learn', enabled: true });
    setConnectionUi();
  }
  log(slot
    ? `Learning into the ${slot.label} space on ${remote.name} — press that button on the physical remote.`
    : `Learning a new button for ${remote.name} — press a button on the physical remote.`);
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
      { id: homeId, name: 'Home', remoteIds: ['lg-tv-generic'] },
      { id: friendId, name: "Friend's Home", remoteIds: ['led-strip-24key'] }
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
  dirty: false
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
  $('learnButton').disabled = !connected;
  $('learnButton').textContent = learning ? 'Stop learning' : 'Start learning';
}

function showPage(page) {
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

function libraryCardHtml(remote) {
  const template = REMOTE_TEMPLATES[templateForDevice(remote)];
  return `<article class="library-card ${remote.readonly ? 'is-default' : 'is-custom'}">
    <button class="library-card-main" data-open-remote="${remote.id}" aria-label="Open ${escapeHtml(remote.name)}">
      <span class="mini-remote" aria-hidden="true">
        <span class="mini-dot"></span><span class="mini-bar"></span><span class="mini-bar short"></span><span class="mini-pad"></span>
      </span>
      <strong>${escapeHtml(remote.name)}</strong>
      <span class="muted">${escapeHtml(remote.brand || 'Custom')} · ${escapeHtml(template.label)} · ${remote.buttons.length} button${remote.buttons.length === 1 ? '' : 's'}</span>
      <span class="origin-tag">${remote.readonly ? 'Default · read-only' : 'Custom · editable'}</span>
    </button>
    <div class="library-card-actions">
      <button class="small" data-duplicate-remote="${remote.id}">Duplicate</button>
      <button class="small" data-add-to-group="${remote.id}">+ Group</button>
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
    el.addEventListener('click', () => addRemoteToGroupPrompt(el.dataset.addToGroup));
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

function addRemoteToGroupPrompt(remoteId) {
  const remote = findRemote(remoteId);
  if (!remote) return;
  if (!state.groups.length) {
    alert('Create a group on the main page first.');
    return;
  }
  const answer = prompt(
    `Add "${remote.name}" to which group?\n${state.groups.map((g, i) => `${i + 1}. ${g.name}`).join('\n')}`,
    '1');
  const group = state.groups[Number.parseInt(answer, 10) - 1];
  if (!group) return;
  if (!group.remoteIds.includes(remote.id)) group.remoteIds.push(remote.id);
  saveState();
  log(`Added "${remote.name}" to ${group.name}.`);
  renderAll();
}

/* ---- Remote page ---- */
function openRemote(remoteId, groupId) {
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
  session.undoStack.push(clone(session.draft.buttons));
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
  session.draft.buttons = previous;
  session.dirty = session.undoStack.length > 0;
  renderRemote();
}

function isRepeatable(button) {
  return /volume|channel|brightness|up|down|left|right|temp/.test(button.action || '');
}

function remoteButtonHtml(button, shape = 'pill', swatch = null) {
  const isPower = /power/.test(button.action || '');
  const style = swatch ? ` style="--swatch:${swatch}"` : '';
  return `<button class="remote-button shape-${shape} ${isPower ? 'power' : ''} ${swatch ? 'swatch' : ''}" data-button-id="${button.id}"${style} title="Long-press to delete this button" aria-label="${escapeHtml(button.label)}">
    ${swatch ? '<span class="swatch-dot"></span>' : iconSvg(iconForAction(button.action, button.label))}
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
    <button class="small" id="toolbarAddGroup">+ Group</button>
    ${group ? '<button class="small" id="toolbarRemoveGroup">Remove from group</button>' : ''}
    <span class="toolbar-spacer"></span>
    <button class="small" id="toolbarUndo" ${session.undoStack.length ? '' : 'disabled'}>Undo</button>
    <button class="small primary" id="toolbarSave" ${session.dirty && !remote.readonly ? '' : 'disabled'}>Save</button>`;
  $('toolbarDuplicate').addEventListener('click', () => {
    const copy = duplicateRemote(remote);
    log(`Duplicated into your library as "${copy.name}".`);
    session.dirty = false;
    openRemote(copy.id, null);
  });
  $('toolbarAddGroup').addEventListener('click', () => addRemoteToGroupPrompt(remote.id));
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
  $('editPanel').classList.toggle('hidden', remote.readonly);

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
      volume: [SLOT('volume_up', 'Vol +', 'rocker', ['vol_up']), 'VOL', SLOT('volume_down', 'Vol −', 'rocker', ['vol_down'])],
      channel: [SLOT('channel_up', 'Ch +', 'rocker', ['ch_up']), 'CH', SLOT('channel_down', 'Ch −', 'rocker', ['ch_down'])],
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
  const extrasHtml = `<div class="remote-extras">
      <h3>More buttons</h3>
      <div class="extras-grid">
        ${extras.map((button) => remoteButtonHtml(button, 'pill')).join('')}
        ${remote.readonly ? '' : `<button class="remote-button shape-pill ghost add-new" data-add-new="1" title="Learn a brand-new button" aria-label="Learn a new button">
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
  renderBuilder();
}

function switchInGroup(direction) {
  const group = session.groupId ? findGroup(session.groupId) : null;
  if (!group || group.remoteIds.length < 2) return;
  const index = group.remoteIds.indexOf(session.remoteId);
  const next = group.remoteIds[(index + direction + group.remoteIds.length) % group.remoteIds.length];
  openRemote(next, group.id);
}

function renderBuilder() {
  const remotes = allRemotes().filter((remote) => remote.buttons.length);
  const currentId = $('builderRemote').value;
  $('builderRemote').innerHTML = remotes.map((remote) =>
    `<option value="${remote.id}">${escapeHtml(remote.name)}</option>`).join('');
  if (remotes.some((remote) => remote.id === currentId)) $('builderRemote').value = currentId;
  renderBuilderButtons();
}

function renderBuilderButtons() {
  const remote = findRemote($('builderRemote').value);
  $('builderButton').innerHTML = (remote?.buttons || []).map((button) =>
    `<option value="${button.id}">${escapeHtml(button.label)} (${escapeHtml(button.action)})</option>`).join('');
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
  if (!isHoldRepeat) log(`Sent ${button.label}.`);
}

const SUPPORTED_CAPTURE_PROTOCOLS = ['NEC', 'SONY', 'RC5', 'RC6', 'SAMSUNG', 'LG', 'JVC', 'DENON', 'COOLIX'];

function capturePayload(capture) {
  const protocol = String(capture.protocol || '').toUpperCase();
  if (protocol !== 'UNKNOWN' && SUPPORTED_CAPTURE_PROTOCOLS.includes(protocol)) {
    return { kind: 'protocol', protocol, code: capture.code, bits: capture.bits, repeat: protocolMinRepeat(protocol) };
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

function handleCapture(capture) {
  if (capture.repeat && lastCapture) {
    log('Ignored repeat frame.');
    return;
  }
  lastCapture = capture;
  const matches = findCaptureMatches(capture);

  if (pendingLearnSlot) {
    const remote = session.draft && session.draft.id === pendingLearnSlot.remoteId
      ? session.draft
      : findRemote(pendingLearnSlot.remoteId);
    if (remote && !remote.readonly) {
      const label = pendingLearnSlot.label ||
        matches[0]?.button.label ||
        prompt('Name this button', 'Learned button');
      if (label) {
        if (session.draft && session.draft.id === remote.id) pushUndo();
        assignButtonToRemote(remote, {
          id: uid(), label, icon: '◉',
          action: pendingLearnSlot.action || normalizeAction(label),
          payload: capturePayload(capture)
        });
        if (!(session.draft && session.draft.id === remote.id)) {
          const index = state.library.findIndex((item) => item.id === remote.id);
          if (index >= 0) state.library[index] = clone(remote);
          saveState();
        }
        log(`Learned "${label}" into ${remote.name}. ${session.dirty ? 'Tap Save to commit it everywhere.' : ''} Tap another dashed space to keep going.`);
      }
    }
    pendingLearnSlot = null;
    if (session.page !== 'remote') showPage('remote');
    renderAll();
  }

  $('captureBox').innerHTML = `
    <strong>${escapeHtml(capture.protocol)}</strong> · <code>${escapeHtml(capture.code)}</code> · ${capture.bits} bits<br>
    <span class="muted">${capture.timings?.length || 0} raw timings · assumed ${capture.carrierKhz || 38} kHz carrier</span>
    ${matches.length
      ? `<p>Possible match: <strong>${escapeHtml(matches[0].remote.name)}</strong> — ${escapeHtml(matches[0].button.label)}${matches.length > 1 ? ` (+${matches.length - 1} more)` : ''}</p>`
      : '<p>No exact library match. Tap a dashed space or “New button” on a custom remote to keep it.</p>'}
  `;
  $('replayCaptureButton').disabled = false;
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
      pendingLearnSlot = null;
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
    if (pendingLearnSlot) {
      learning = true;
      queueCommand({ id: uid(), type: 'learn', enabled: true });
      const remote = findRemote(pendingLearnSlot.remoteId);
      log(pendingLearnSlot.label
        ? `Learning into the ${pendingLearnSlot.label} space${remote ? ` on ${remote.name}` : ''} — press that button on the physical remote.`
        : `Learning a new button${remote ? ` for ${remote.name}` : ''} — press a button on the physical remote.`);
      showPage('remote');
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
$('learnButton').addEventListener('click', () => {
  learning = !learning;
  queueCommand({ id: uid(), type: 'learn', enabled: learning });
  setConnectionUi();
  log(learning ? 'Learning mode on. Press a button on the physical remote.' : 'Learning mode off.');
});
$('replayCaptureButton').addEventListener('click', () => {
  if (!lastCapture) return;
  sendPayload({ label: 'captured signal', action: 'learned', payload: capturePayload(lastCapture) });
});

document.querySelectorAll('[data-nav]').forEach((el) => {
  el.addEventListener('click', () => showPage(el.dataset.nav));
});
$('openLibraryButton').addEventListener('click', () => showPage('library'));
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

$('createCustomButton').addEventListener('click', () => {
  const name = prompt('Remote name', 'My Remote');
  if (!name) return;
  const kindAnswer = (prompt('Layout kind: tv, ac, led, speaker, fan, projector, or custom', 'custom') || 'custom').trim().toLowerCase();
  const template = REMOTE_TEMPLATES[kindAnswer] ? kindAnswer : 'custom';
  const baseAnswer = prompt('Base it on an existing remote? Type part of its name, or leave blank for a blank layout.', '');
  let buttons = [];
  let brand = 'Custom';
  let category = REMOTE_TEMPLATES[template].label;
  if (baseAnswer?.trim()) {
    const base = allRemotes().find((remote) =>
      remote.name.toLowerCase().includes(baseAnswer.trim().toLowerCase()));
    if (base) {
      buttons = clone(base.buttons).map((button) => ({ ...button, id: uid() }));
      brand = base.brand || 'Custom';
      category = base.category;
      log(`Based "${name}" on "${base.name}" (${buttons.length} buttons copied).`);
    } else {
      log(`No remote matching "${baseAnswer}" — starting blank.`);
    }
  }
  const remote = {
    id: uid(), name, brand, category, template,
    readonly: false, buttons
  };
  state.library.push(remote);
  saveState();
  log(`Created "${name}" in the library. Opening it standalone — it is not in any group.`);
  openRemote(remote.id, null);
});

$('builderRemote').addEventListener('change', renderBuilderButtons);
$('addLibraryButton').addEventListener('click', () => {
  const remote = session.draft;
  if (!remote || remote.readonly) return;
  const source = findRemote($('builderRemote').value);
  const sourceButton = source?.buttons.find((button) => button.id === $('builderButton').value);
  if (!sourceButton) return;
  const copied = clone(sourceButton);
  copied.id = uid();
  if ($('builderLabel').value.trim()) {
    copied.label = $('builderLabel').value.trim();
    copied.action = normalizeAction(copied.label);
  }
  pushUndo();
  assignButtonToRemote(remote, copied);
  renderRemote();
  log(`Added ${copied.label} from ${source.name}. Save to commit.`);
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

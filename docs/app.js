const SERVICE_UUID = '7f3a0001-6f2d-4c3b-9a1e-2b5d8f0c1001';
const COMMAND_UUID = '7f3a0002-6f2d-4c3b-9a1e-2b5d8f0c1001';
const EVENT_UUID = '7f3a0003-6f2d-4c3b-9a1e-2b5d8f0c1001';
const INFO_UUID = '7f3a0004-6f2d-4c3b-9a1e-2b5d8f0c1001';
const STORAGE_KEY = 'pocketir-state-v1';
const BLE_CHUNK_PAYLOAD = 160;

const $ = (id) => document.getElementById(id);
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const clone = (value) => JSON.parse(JSON.stringify(value));
const escapeHtml = (value) => String(value ?? '').replace(/[&<>'"]/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
}[char]));

function protocolButton(label, icon, action, protocol, code, bits, repeat = 0, wide = false) {
  return {
    id: uid(),
    label,
    icon,
    action,
    wide,
    payload: { kind: 'protocol', protocol, code, bits, repeat }
  };
}

const SAMPLE_LIBRARY = [
  {
    id: 'lg-tv-generic',
    name: 'LG TV (generic NEC)',
    brand: 'LG',
    category: 'TV',
    template: 'tv',
    buttons: [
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
      protocolButton('OK', '●', 'ok', 'NEC', '0x20DF22DD', 32, 0, true),
      protocolButton('Back', '↩', 'back', 'NEC', '0x20DF14EB', 32, 0, true)
    ]
  },
  {
    id: 'samsung-tv-generic',
    name: 'Samsung TV (generic)',
    brand: 'Samsung',
    category: 'TV',
    template: 'tv',
    buttons: [
      protocolButton('Power', '⏻', 'power', 'SAMSUNG', '0xE0E040BF', 32),
      protocolButton('Source', '⇥', 'input', 'SAMSUNG', '0xE0E0807F', 32),
      protocolButton('Menu', '☰', 'menu', 'SAMSUNG', '0xE0E058A7', 32),
      protocolButton('Mute', '🔇', 'mute', 'SAMSUNG', '0xE0E0F00F', 32),
      protocolButton('Vol +', '🔊', 'volume_up', 'SAMSUNG', '0xE0E0E01F', 32),
      protocolButton('Vol −', '🔉', 'volume_down', 'SAMSUNG', '0xE0E0D02F', 32),
      protocolButton('Ch +', '＋', 'channel_up', 'SAMSUNG', '0xE0E048B7', 32),
      protocolButton('Ch −', '－', 'channel_down', 'SAMSUNG', '0xE0E008F7', 32)
    ]
  },
  {
    id: 'sony-tv-generic',
    name: 'Sony TV (SIRC)',
    brand: 'Sony',
    category: 'TV',
    template: 'tv',
    buttons: [
      protocolButton('Power', '⏻', 'power', 'SONY', '0xA90', 12, 2),
      protocolButton('Mute', '🔇', 'mute', 'SONY', '0x290', 12, 2),
      protocolButton('Vol +', '🔊', 'volume_up', 'SONY', '0x490', 12, 2),
      protocolButton('Vol −', '🔉', 'volume_down', 'SONY', '0xC90', 12, 2),
      protocolButton('Ch +', '＋', 'channel_up', 'SONY', '0x090', 12, 2),
      protocolButton('Ch −', '－', 'channel_down', 'SONY', '0x890', 12, 2)
    ]
  },
  {
    id: 'led-strip-24key',
    name: 'Generic 24-key LED strip',
    brand: 'Generic',
    category: 'LED',
    template: 'led',
    buttons: [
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
    ]
  },
  {
    id: 'generic-speaker-nec',
    name: 'Generic NEC speaker / soundbar',
    brand: 'Generic',
    category: 'Speaker',
    template: 'speaker',
    buttons: [
      protocolButton('Power', '⏻', 'power', 'NEC', '0x00FF02FD', 32),
      protocolButton('Mute', '🔇', 'mute', 'NEC', '0x00FF906F', 32),
      protocolButton('Vol +', '🔊', 'volume_up', 'NEC', '0x00FFA857', 32),
      protocolButton('Vol −', '🔉', 'volume_down', 'NEC', '0x00FFE01F', 32),
      protocolButton('Play/Pause', '⏯', 'play_pause', 'NEC', '0x00FFC23D', 32),
      protocolButton('Next', '⏭', 'next', 'NEC', '0x00FF02FD', 32),
      protocolButton('Previous', '⏮', 'previous', 'NEC', '0x00FF22DD', 32)
    ]
  }
];

function defaultState() {
  const homeId = uid();
  const friendId = uid();
  const tv = deviceFromLibrary(SAMPLE_LIBRARY[0], homeId, 'Living Room TV');
  const leds = deviceFromLibrary(SAMPLE_LIBRARY[3], friendId, 'LED Strip');
  return {
    version: 1,
    groups: [
      { id: homeId, name: 'Home' },
      { id: friendId, name: "Friend's Home" }
    ],
    devices: [tv, leds],
    selectedGroupId: homeId,
    selectedDeviceId: tv.id
  };
}

function deviceFromLibrary(remote, groupId, name = remote.name) {
  return {
    id: uid(),
    name,
    groupId,
    category: remote.category,
    template: remote.template,
    source: remote.id,
    buttons: clone(remote.buttons).map((button) => ({ ...button, id: uid() }))
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    if (!parsed.groups?.length || !Array.isArray(parsed.devices)) return defaultState();
    return parsed;
  } catch {
    return defaultState();
  }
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

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function selectedGroup() {
  return state.groups.find((group) => group.id === state.selectedGroupId) || state.groups[0];
}

function selectedDevice() {
  return state.devices.find((device) => device.id === state.selectedDeviceId) || null;
}

function log(message) {
  const time = new Date().toLocaleTimeString();
  $('log').textContent = `[${time}] ${message}\n` + $('log').textContent;
}

function setConnectionUi() {
  $('connectionDot').className = 'dot' + (connected ? (learning ? ' learning' : ' connected') : '');
  $('connectionText').textContent = connected
    ? (learning ? 'Connected · learning' : 'Connected')
    : 'Not connected';
  $('connectButton').disabled = connected;
  $('disconnectButton').disabled = !connected;
  $('pingButton').disabled = !connected;
  $('learnButton').disabled = !connected;
  $('learnButton').textContent = learning ? 'Stop learning' : 'Start learning';
}

function renderGroups() {
  $('groupList').innerHTML = state.groups.map((group) => {
    const count = state.devices.filter((device) => device.groupId === group.id).length;
    return `<button class="group-chip ${group.id === state.selectedGroupId ? 'active' : ''}" data-group-id="${group.id}">
      <strong>${escapeHtml(group.name)}</strong><br><span>${count} device${count === 1 ? '' : 's'}</span>
    </button>`;
  }).join('');

  document.querySelectorAll('[data-group-id]').forEach((button) => {
    button.addEventListener('click', () => {
      state.selectedGroupId = button.dataset.groupId;
      const first = state.devices.find((device) => device.groupId === state.selectedGroupId);
      state.selectedDeviceId = first?.id || null;
      saveState();
      renderAll();
    });
  });
}

function renderDevices() {
  const devices = state.devices.filter((device) => device.groupId === state.selectedGroupId);
  $('deviceList').innerHTML = devices.length ? devices.map((device) => `
    <button class="device-item ${device.id === state.selectedDeviceId ? 'active' : ''}" data-device-id="${device.id}">
      <strong>${escapeHtml(device.name)}</strong>
      <span>${escapeHtml(device.category)} · ${device.buttons.length} buttons</span>
    </button>`).join('') : '<p class="muted">No devices in this group yet.</p>';

  document.querySelectorAll('[data-device-id]').forEach((button) => {
    button.addEventListener('click', () => {
      state.selectedDeviceId = button.dataset.deviceId;
      saveState();
      renderAll();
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

function startLearningInto(device, slot) {
  pendingLearnSlot = slot
    ? { deviceId: device.id, action: slot.action, label: slot.label }
    : { deviceId: device.id, action: null, label: null };
  if (!connected) {
    log(`Connect the ESP32, then press the physical "${slot ? slot.label : 'new'}" button to learn it into ${device.name}.`);
    $('connectButton').focus();
    return;
  }
  if (!learning) {
    learning = true;
    queueCommand({ id: uid(), type: 'learn', enabled: true });
    setConnectionUi();
  }
  log(slot
    ? `Learning into the ${slot.label} space on ${device.name} — press that button on the physical remote.`
    : `Learning a new button for ${device.name} — press a button on the physical remote.`);
  document.querySelector('.remote-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function assignButtonToDevice(device, button) {
  const slotAction = normalizeAction(button.action);
  const existing = device.buttons.findIndex((item) =>
    normalizeAction(item.action) === slotAction ||
    normalizeAction(item.label) === normalizeAction(button.label));
  if (existing >= 0) device.buttons[existing] = button;
  else device.buttons.push(button);
}

function isRepeatable(button) {
  return /volume|channel|brightness|up|down|left|right/.test(button.action || '');
}

function remoteButtonHtml(button, shape = 'pill', swatch = null) {
  const isPower = /power/.test(button.action || '');
  const style = swatch ? ` style="--swatch:${swatch}"` : '';
  return `<button class="remote-button shape-${shape} ${isPower ? 'power' : ''} ${swatch ? 'swatch' : ''}" data-button-id="${button.id}"${style} title="Long-press to delete this button" aria-label="${escapeHtml(button.label)}">
    ${swatch ? '<span class="swatch-dot"></span>' : iconSvg(iconForAction(button.action, button.label))}
    <span class="label">${escapeHtml(button.label)}</span>
  </button>`;
}

function ghostSlotHtml(slot, shape = 'pill', swatch = null) {
  const style = swatch ? ` style="--swatch:${swatch}"` : '';
  return `<button class="remote-button shape-${shape} ghost ${swatch ? 'swatch' : ''}" data-slot-action="${slot.action}" data-slot-label="${escapeHtml(slot.label)}"${style} title="Tap to learn this button from a physical remote" aria-label="Learn ${escapeHtml(slot.label)}">
    ${swatch ? '<span class="swatch-dot"></span>' : iconSvg(iconForAction(slot.action, slot.label))}
    <span class="label">${escapeHtml(slot.label)}</span>
    <span class="ghost-plus">＋ learn</span>
  </button>`;
}

function renderRemote() {
  const device = selectedDevice();
  $('deleteDeviceButton').disabled = !device;
  if (!device) {
    $('remoteTitle').textContent = 'No device selected';
    $('remoteMeta').textContent = 'Add a sample remote or create a custom one.';
    $('remoteGrid').innerHTML = '<div class="empty">This group is empty. Add a device from the sample library below.</div>';
    return;
  }

  const templateKey = templateForDevice(device);
  const template = REMOTE_TEMPLATES[templateKey];
  $('remoteTitle').textContent = device.name;
  $('remoteMeta').textContent = `${template.label} layout · ${selectedGroup()?.name || ''} · ${device.buttons.length} buttons · tap a dashed space to learn into it`;

  const used = new Set();
  const takeButton = (slot) => {
    const button = device.buttons.find((item) => !used.has(item.id) && buttonMatchesSlot(item, slot));
    if (button) used.add(button.id);
    return button;
  };
  const slotHtml = (slot, shape = slot.shape) => {
    const button = takeButton(slot);
    return button ? remoteButtonHtml(button, shape) : ghostSlotHtml(slot, shape);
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
      return button ? remoteButtonHtml(button, 'swatch', swatch) : ghostSlotHtml(slot, 'swatch', swatch);
    }).join('')}</div>`;

  const rowsHtml = template.rows.map((row) => {
    if (row === 'dpad') return `<div class="remote-row center">${dpadHtml()}</div>`;
    if (row === 'colors') return `<div class="remote-row">${colorsHtml()}</div>`;
    if (Array.isArray(row) && row.every((item) => typeof item === 'string' && item.startsWith('rocker:'))) {
      return `<div class="remote-row rockers">${row.map((item) => rockerHtml(item.slice(7))).join('')}</div>`;
    }
    return `<div class="remote-row cols-${row.length}">${row.map((slot) => slotHtml(slot)).join('')}</div>`;
  }).join('');

  const extras = device.buttons.filter((button) => !used.has(button.id));
  const extrasHtml = `<div class="remote-extras">
      <h3>More buttons</h3>
      <div class="extras-grid">
        ${extras.map((button) => remoteButtonHtml(button, 'pill')).join('')}
        <button class="remote-button shape-pill ghost add-new" data-add-new="1" title="Learn a brand-new button" aria-label="Learn a new button">
          ${iconSvg('add')}<span class="label">New button</span><span class="ghost-plus">＋ learn</span>
        </button>
      </div>
    </div>`;

  $('remoteGrid').innerHTML = `<div class="remote-body template-${templateKey}">${rowsHtml}${extrasHtml}</div>`;

  document.querySelectorAll('[data-slot-action]').forEach((element) => {
    element.addEventListener('click', () => {
      startLearningInto(device, { action: element.dataset.slotAction, label: element.dataset.slotLabel });
    });
  });
  document.querySelectorAll('[data-add-new]').forEach((element) => {
    element.addEventListener('click', () => startLearningInto(device, null));
  });

  document.querySelectorAll('[data-button-id]').forEach((element) => {
    const button = device.buttons.find((item) => item.id === element.dataset.buttonId);
    if (!button) return;
    let longPressTimer = null;
    let longPressed = false;

    element.addEventListener('pointerdown', () => {
      longPressed = false;
      longPressTimer = setTimeout(() => {
        longPressed = true;
        if (confirm(`Delete button "${button.label}"? The space stays and can be re-learned.`)) {
          device.buttons = device.buttons.filter((item) => item.id !== button.id);
          saveState();
          renderAll();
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
}

function renderLibrary() {
  const query = $('librarySearch').value.trim().toLowerCase();
  const matches = SAMPLE_LIBRARY.filter((remote) =>
    `${remote.name} ${remote.brand} ${remote.category}`.toLowerCase().includes(query)
  );

  $('libraryList').innerHTML = matches.length ? matches.map((remote) => `
    <div class="library-item card" style="box-shadow:none">
      <strong>${escapeHtml(remote.name)}</strong>
      <span>${escapeHtml(remote.category)} · ${remote.buttons.length} buttons</span>
      <div class="button-row" style="margin-top:.7rem">
        <button data-add-remote="${remote.id}">Add to ${escapeHtml(selectedGroup()?.name || 'group')}</button>
      </div>
    </div>`).join('') : '<p class="muted">No sample remotes match that search.</p>';

  document.querySelectorAll('[data-add-remote]').forEach((button) => {
    button.addEventListener('click', () => {
      const remote = SAMPLE_LIBRARY.find((item) => item.id === button.dataset.addRemote);
      const name = prompt('Device name', remote.name);
      if (!name) return;
      const device = deviceFromLibrary(remote, state.selectedGroupId, name);
      state.devices.push(device);
      state.selectedDeviceId = device.id;
      saveState();
      renderAll();
      log(`Added ${name} to ${selectedGroup().name}.`);
    });
  });
}

function renderBuilder() {
  const currentRemoteId = $('builderRemote').value || SAMPLE_LIBRARY[0].id;
  $('builderRemote').innerHTML = SAMPLE_LIBRARY.map((remote) =>
    `<option value="${remote.id}">${escapeHtml(remote.name)}</option>`
  ).join('');
  $('builderRemote').value = SAMPLE_LIBRARY.some((remote) => remote.id === currentRemoteId)
    ? currentRemoteId : SAMPLE_LIBRARY[0].id;
  renderBuilderButtons();

  $('captureTarget').innerHTML =
    '<option value="__new__">Create new custom remote</option>' +
    state.devices.map((device) => `<option value="${device.id}">${escapeHtml(device.name)}</option>`).join('');
  if (state.selectedDeviceId) $('captureTarget').value = state.selectedDeviceId;
}

function renderBuilderButtons() {
  const remote = SAMPLE_LIBRARY.find((item) => item.id === $('builderRemote').value) || SAMPLE_LIBRARY[0];
  $('builderButton').innerHTML = remote.buttons.map((button) =>
    `<option value="${button.id}">${escapeHtml(button.label)} (${escapeHtml(button.action)})</option>`
  ).join('');
}

function renderAll() {
  renderGroups();
  renderDevices();
  renderRemote();
  renderLibrary();
  renderBuilder();
  setConnectionUi();
}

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
  // Some receivers ignore a lone frame: Coolix ACs expect the command twice
  // (repeat = 1), and Sony SIRC expects three frames (repeat = 2).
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
        id: uid(),
        type: 'send_raw',
        carrierKhz: payload.carrierKhz || 38,
        timings: payload.timings,
        repeat: isHoldRepeat ? 0 : (payload.repeat || 0)
      }
    : {
        id: uid(),
        type: 'send_protocol',
        protocol: payload.protocol,
        code: payload.code,
        bits: payload.bits,
        repeat: Math.max(
          protocolMinRepeat(String(payload.protocol || '').toUpperCase()),
          isHoldRepeat ? 0 : (payload.repeat || 0)
        )
      };
  queueCommand(message);
  if (!isHoldRepeat) log(`Sent ${button.label}.`);
}

function normalizeCode(code) {
  const value = Number.parseInt(String(code), 16);
  return Number.isNaN(value) ? String(code).toUpperCase() : value.toString(16).toUpperCase();
}

function findCaptureMatches(capture) {
  if (!capture || capture.protocol === 'UNKNOWN') return [];
  const matches = [];
  const remotes = [...SAMPLE_LIBRARY, ...state.devices];
  for (const remote of remotes) {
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
    const device = state.devices.find((item) => item.id === pendingLearnSlot.deviceId);
    if (device) {
      const label = pendingLearnSlot.label ||
        $('captureName').value.trim() ||
        matches[0]?.button.label ||
        prompt('Name this button', 'Learned button');
      if (label) {
        assignButtonToDevice(device, {
          id: uid(),
          label,
          icon: '◉',
          action: pendingLearnSlot.action || normalizeAction(label),
          payload: capturePayload(capture)
        });
        state.selectedGroupId = device.groupId;
        state.selectedDeviceId = device.id;
        saveState();
        log(`Learned "${label}" into ${device.name}. Tap another dashed space to keep going.`);
      }
    }
    pendingLearnSlot = null;
    renderAll();
  }
  $('captureBox').innerHTML = `
    <strong>${escapeHtml(capture.protocol)}</strong> · <code>${escapeHtml(capture.code)}</code> · ${capture.bits} bits<br>
    <span class="muted">${capture.timings?.length || 0} raw timings · assumed ${capture.carrierKhz || 38} kHz carrier</span>
    ${matches.length
      ? `<p>Possible match: <strong>${escapeHtml(matches[0].remote.name)}</strong> — ${escapeHtml(matches[0].button.label)}${matches.length > 1 ? ` (+${matches.length - 1} more)` : ''}</p>`
      : '<p>No exact library match. Save it as a learned button or use it to build a custom remote.</p>'}
  `;
  $('replayCaptureButton').disabled = false;
  $('saveCaptureButton').disabled = false;
  if (!$('captureName').value && matches.length) $('captureName').value = matches[0].button.label;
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
      const text = new TextDecoder().decode(new Uint8Array(incomingBytes));
      handleEvent(JSON.parse(text));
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
    } catch {
      // Info characteristic is optional for the MVP.
    }

    connected = true;
    setConnectionUi();
    log('Connected to ESP32.');
    queueCommand({ id: uid(), type: 'ping' });
  } catch (error) {
    log(`Connection failed: ${error.message}`);
  }
}

function disconnect() {
  if (bluetoothDevice?.gatt?.connected) bluetoothDevice.gatt.disconnect();
}

$('connectButton').addEventListener('click', connect);
$('disconnectButton').addEventListener('click', disconnect);
$('pingButton').addEventListener('click', () => queueCommand({ id: uid(), type: 'ping' }));
$('learnButton').addEventListener('click', () => {
  learning = !learning;
  queueCommand({ id: uid(), type: 'learn', enabled: learning });
  setConnectionUi();
  log(learning ? 'Learning mode on. Press a button on the physical remote.' : 'Learning mode off.');
});

$('addGroupButton').addEventListener('click', () => {
  const name = prompt('Group name', 'Travel');
  if (!name) return;
  const group = { id: uid(), name };
  state.groups.push(group);
  state.selectedGroupId = group.id;
  state.selectedDeviceId = null;
  saveState();
  renderAll();
});

$('deleteDeviceButton').addEventListener('click', () => {
  const device = selectedDevice();
  if (!device || !confirm(`Delete "${device.name}"?`)) return;
  state.devices = state.devices.filter((item) => item.id !== device.id);
  state.selectedDeviceId = state.devices.find((item) => item.groupId === state.selectedGroupId)?.id || null;
  saveState();
  renderAll();
});

$('librarySearch').addEventListener('input', renderLibrary);
$('builderRemote').addEventListener('change', renderBuilderButtons);

$('createCustomButton').addEventListener('click', () => {
  const name = prompt('Custom remote name', 'My Custom Remote');
  if (!name) return;
  const kindAnswer = (prompt('Layout kind: tv, ac, led, speaker, fan, projector, or custom', 'custom') || 'custom').trim().toLowerCase();
  const template = REMOTE_TEMPLATES[kindAnswer] ? kindAnswer : 'custom';
  const device = {
    id: uid(),
    name,
    groupId: state.selectedGroupId,
    category: REMOTE_TEMPLATES[template].label,
    template,
    source: 'custom',
    buttons: []
  };
  state.devices.push(device);
  state.selectedDeviceId = device.id;
  saveState();
  renderAll();
  log(`Created custom remote "${name}".`);
});

$('addLibraryButton').addEventListener('click', () => {
  const device = selectedDevice();
  if (!device) {
    alert('Select or create a device first.');
    return;
  }
  const remote = SAMPLE_LIBRARY.find((item) => item.id === $('builderRemote').value);
  const sourceButton = remote.buttons.find((item) => item.id === $('builderButton').value);
  const copied = clone(sourceButton);
  copied.id = uid();
  if ($('builderLabel').value.trim()) copied.label = $('builderLabel').value.trim();
  assignButtonToDevice(device, copied);
  saveState();
  renderAll();
  log(`Added ${copied.label} from ${remote.name} to ${device.name}.`);
});

const SUPPORTED_CAPTURE_PROTOCOLS = ['NEC', 'SONY', 'RC5', 'RC6', 'SAMSUNG', 'LG', 'JVC', 'DENON', 'COOLIX'];

function capturePayload(capture) {
  const protocol = String(capture.protocol || '').toUpperCase();
  if (protocol !== 'UNKNOWN' && SUPPORTED_CAPTURE_PROTOCOLS.includes(protocol)) {
    return {
      kind: 'protocol',
      protocol,
      code: capture.code,
      bits: capture.bits,
      repeat: protocolMinRepeat(protocol)
    };
  }
  return {
    kind: 'raw',
    carrierKhz: capture.carrierKhz || 38,
    timings: capture.timings,
    repeat: 0
  };
}

$('replayCaptureButton').addEventListener('click', () => {
  if (!lastCapture) return;
  sendPayload({
    label: 'captured signal',
    action: 'learned',
    payload: capturePayload(lastCapture)
  });
});

$('saveCaptureButton').addEventListener('click', () => {
  if (!lastCapture) return;
  const label = $('captureName').value.trim() || 'Learned button';
  let device;
  if ($('captureTarget').value === '__new__') {
    const name = prompt('Custom remote name', 'Learned Remote');
    if (!name) return;
    device = {
      id: uid(),
      name,
      groupId: state.selectedGroupId,
      category: 'Custom',
      template: 'custom',
      source: 'learned',
      buttons: []
    };
    state.devices.push(device);
  } else {
    device = state.devices.find((item) => item.id === $('captureTarget').value);
  }
  if (!device) return;

  assignButtonToDevice(device, {
    id: uid(),
    label,
    icon: '◉',
    action: normalizeAction(label),
    payload: capturePayload(lastCapture)
  });
  state.selectedGroupId = device.groupId;
  state.selectedDeviceId = device.id;
  saveState();
  renderAll();
  log(`Saved learned button "${label}" to ${device.name}.`);
});


$('flipperImportInput').addEventListener('change', async (event) => {
  const files = [...event.target.files];
  event.target.value = '';
  if (!files.length || !window.PocketIrFlipper) return;
  let imported = 0;
  const skipped = [];
  for (const file of files) {
    try {
      const parsed = window.PocketIrFlipper.parseFlipperIr(await file.text());
      skipped.push(...parsed.skipped.map((item) => `${file.name}: ${item}`));
      if (!parsed.buttons.length) continue;
      const name = file.name.replace(/\.ir$/i, '').replace(/[_-]+/g, ' ').trim() || 'Imported remote';
      const device = {
        id: uid(),
        name,
        groupId: state.selectedGroupId,
        category: window.PocketIrFlipper.categoryForFilename(file.name),
        template: templateForDevice({ category: window.PocketIrFlipper.categoryForFilename(file.name), template: '' }),
        source: 'flipper-ir',
        buttons: parsed.buttons.map((button) => ({ ...button, id: uid(), wide: false }))
      };
      state.devices.push(device);
      state.selectedDeviceId = device.id;
      imported += 1;
      log(`Imported ${name}: ${device.buttons.length} buttons into ${selectedGroup()?.name || 'group'}.`);
    } catch (error) {
      skipped.push(`${file.name}: ${error.message}`);
    }
  }
  if (imported) { saveState(); renderAll(); }
  if (skipped.length) {
    log(`Skipped ${skipped.length} unsupported button(s): ${skipped.slice(0, 8).join('; ')}${skipped.length > 8 ? '; ...' : ''}`);
  }
  if (!imported) alert('No supported buttons found in those .ir files. Supported: NEC, NECext, Samsung32, Sony SIRC, and raw signals.');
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
    if (!parsed.groups?.length || !Array.isArray(parsed.devices)) throw new Error('Invalid PocketIR backup.');
    state = parsed;
    saveState();
    renderAll();
    log('Imported PocketIR backup.');
  } catch (error) {
    alert(error.message);
  }
  event.target.value = '';
});

$('resetButton').addEventListener('click', () => {
  if (!confirm('Reset groups/devices to the demo data?')) return;
  state = defaultState();
  saveState();
  renderAll();
  log('Demo data reset.');
});

if (!navigator.bluetooth) $('bluetoothWarning').classList.remove('hidden');
renderAll();
log('PocketIR web MVP loaded.');

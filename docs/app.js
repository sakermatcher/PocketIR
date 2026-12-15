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

function isRepeatable(button) {
  return /volume|channel|brightness|up|down|left|right/.test(button.action || '');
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

  $('remoteTitle').textContent = device.name;
  $('remoteMeta').textContent = `${device.category} · ${selectedGroup()?.name || ''} · ${device.buttons.length} buttons`;
  $('remoteGrid').innerHTML = device.buttons.length ? device.buttons.map((button) => `
    <button class="remote-button ${button.action?.includes('power') ? 'power' : ''} ${button.wide ? 'wide' : ''}" data-button-id="${button.id}" title="Long-press to delete this button">
      <span class="icon">${escapeHtml(button.icon || '•')}</span>
      <span class="label">${escapeHtml(button.label)}</span>
    </button>`).join('') : '<div class="empty">No buttons yet. Add library buttons or save a learned capture.</div>';

  document.querySelectorAll('[data-button-id]').forEach((element) => {
    const button = device.buttons.find((item) => item.id === element.dataset.buttonId);
    let longPressTimer = null;
    let longPressed = false;

    element.addEventListener('pointerdown', () => {
      longPressed = false;
      longPressTimer = setTimeout(() => {
        longPressed = true;
        if (confirm(`Delete button "${button.label}"?`)) {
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
  const device = {
    id: uid(),
    name,
    groupId: state.selectedGroupId,
    category: 'Custom',
    template: 'custom',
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
  device.buttons.push(copied);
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

  device.buttons.push({
    id: uid(),
    label,
    icon: '◉',
    action: label.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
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
        template: 'imported',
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

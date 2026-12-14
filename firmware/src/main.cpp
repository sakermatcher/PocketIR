#include <Arduino.h>
#include <ArduinoJson.h>
#include <IRrecv.h>
#include <IRsend.h>
#include <IRutils.h>
#include <NimBLEDevice.h>
#include <vector>

// Change these to match your wiring.
// IR TX on GPIO 4 works on classic ESP32, ESP32-S3, and ESP32-C3.
// IR RX defaults to GPIO 14 for classic ESP32: GPIO 6-11 are wired to the
// module's SPI flash there and must not be used. The ESP32-S3 and ESP32-C3
// PlatformIO environments override RX to GPIO 10 via build flags; if you
// build in the Arduino IDE on those chips, change the default below to 10.
#ifndef POCKETIR_IR_TX_PIN
#define POCKETIR_IR_TX_PIN 4
#endif
#ifndef POCKETIR_IR_RX_PIN
#define POCKETIR_IR_RX_PIN 14
#endif

static const char *DEVICE_NAME = "PocketIR-ESP32";
static const char *SERVICE_UUID = "7f3a0001-6f2d-4c3b-9a1e-2b5d8f0c1001";
static const char *COMMAND_UUID = "7f3a0002-6f2d-4c3b-9a1e-2b5d8f0c1001";
static const char *EVENT_UUID = "7f3a0003-6f2d-4c3b-9a1e-2b5d8f0c1001";
static const char *INFO_UUID = "7f3a0004-6f2d-4c3b-9a1e-2b5d8f0c1001";

static const uint16_t CAPTURE_BUFFER_SIZE = 2048;
static const uint8_t CAPTURE_TIMEOUT_MS = 80;
static const size_t MAX_MESSAGE_BYTES = 32768;
static const size_t BLE_CHUNK_PAYLOAD = 160;

IRsend irsend(POCKETIR_IR_TX_PIN);
IRrecv irrecv(POCKETIR_IR_RX_PIN, CAPTURE_BUFFER_SIZE, CAPTURE_TIMEOUT_MS, true);
decode_results results;

NimBLECharacteristic *eventCharacteristic = nullptr;
bool deviceConnected = false;
bool learnMode = false;
String incomingMessage;

void sendEventJson(const String &json) {
  if (!deviceConnected || eventCharacteristic == nullptr) return;

  size_t offset = 0;
  if (json.length() == 0) return;

  while (offset < json.length()) {
    size_t chunkLength = min(BLE_CHUNK_PAYLOAD, json.length() - offset);
    bool first = offset == 0;
    bool last = offset + chunkLength >= json.length();
    uint8_t frame = (first ? 0x01 : 0x00) | (last ? 0x02 : 0x00);

    std::vector<uint8_t> packet;
    packet.reserve(chunkLength + 1);
    packet.push_back(frame);
    for (size_t i = 0; i < chunkLength; i++) {
      packet.push_back(static_cast<uint8_t>(json[offset + i]));
    }

    eventCharacteristic->setValue(packet.data(), packet.size());
    eventCharacteristic->notify();
    offset += chunkLength;
    delay(4);  // Small pacing delay helps phone BLE stacks keep up.
  }
}

void sendAck(const String &id, bool ok, const String &message) {
  JsonDocument doc;
  doc["id"] = id;
  doc["type"] = "ack";
  doc["ok"] = ok;
  doc["message"] = message;
  String out;
  serializeJson(doc, out);
  sendEventJson(out);
}

void sendError(const String &id, const String &message) {
  JsonDocument doc;
  doc["id"] = id;
  doc["type"] = "error";
  doc["message"] = message;
  String out;
  serializeJson(doc, out);
  sendEventJson(out);
}

uint64_t parseCode(JsonVariantConst value) {
  if (value.is<const char *>()) {
    return strtoull(value.as<const char *>(), nullptr, 0);
  }
  if (value.is<unsigned long long>()) return value.as<unsigned long long>();
  if (value.is<unsigned long>()) return value.as<unsigned long>();
  if (value.is<unsigned int>()) return value.as<unsigned int>();
  return 0;
}

bool sendProtocol(const String &protocol, uint64_t code, uint16_t bits, uint16_t repeat) {
  String p = protocol;
  p.toUpperCase();

  // Stop listening while transmitting so we do not learn our own signal.
  irrecv.disableIRIn();

  bool ok = true;
  if (p == "NEC") irsend.sendNEC(code, bits ? bits : 32, repeat);
  else if (p == "SONY") irsend.sendSony(code, bits ? bits : 12, repeat);
  else if (p == "RC5") irsend.sendRC5(code, bits ? bits : 12, repeat);
  else if (p == "RC6") irsend.sendRC6(code, bits ? bits : 20, repeat);
  else if (p == "SAMSUNG") irsend.sendSAMSUNG(code, bits ? bits : 32, repeat);
  else if (p == "LG") irsend.sendLG(code, bits ? bits : 28, repeat);
  else if (p == "JVC") irsend.sendJVC(code, bits ? bits : 16, repeat);
  else if (p == "DENON") irsend.sendDenon(code, bits ? bits : 15, repeat);
  else if (p == "COOLIX") irsend.sendCOOLIX(code, bits ? bits : 24, repeat);
  else ok = false;

  delay(40);
  irrecv.enableIRIn();
  return ok;
}

bool sendRaw(JsonArrayConst timings, uint16_t carrierKhz, uint16_t repeat) {
  if (timings.size() == 0 || timings.size() > 1024) return false;

  std::vector<uint16_t> raw;
  raw.reserve(timings.size());
  for (JsonVariantConst item : timings) {
    long value = item.as<long>();
    if (value < 50) value = 50;
    if (value > 65535) value = 65535;  // timings are stored as uint16_t
    raw.push_back(static_cast<uint16_t>(value));
  }

  irrecv.disableIRIn();
  for (uint16_t i = 0; i <= repeat; i++) {
    irsend.sendRaw(raw.data(), raw.size(), carrierKhz ? carrierKhz : 38);
    if (i < repeat) delay(80);
  }
  delay(40);
  irrecv.enableIRIn();
  return true;
}

void handleCommand(const String &json) {
  JsonDocument doc;
  DeserializationError error = deserializeJson(doc, json);
  if (error) {
    sendError("", String("Invalid JSON: ") + error.c_str());
    return;
  }

  String id = doc["id"] | "";
  String type = doc["type"] | "";

  if (type == "ping") {
    JsonDocument reply;
    reply["id"] = id;
    reply["type"] = "pong";
    reply["name"] = DEVICE_NAME;
    reply["firmware"] = "0.1.0";
    reply["txPin"] = POCKETIR_IR_TX_PIN;
    reply["rxPin"] = POCKETIR_IR_RX_PIN;
    String out;
    serializeJson(reply, out);
    sendEventJson(out);
    return;
  }

  if (type == "learn") {
    learnMode = doc["enabled"] | false;
    sendAck(id, true, learnMode ? "learn mode on" : "learn mode off");
    return;
  }

  if (type == "send_protocol") {
    String protocol = doc["protocol"] | "";
    uint64_t code = parseCode(doc["code"]);
    uint16_t bits = doc["bits"] | 0;
    uint16_t repeat = doc["repeat"] | 0;
    bool ok = sendProtocol(protocol, code, bits, repeat);
    if (ok) sendAck(id, true, "sent");
    else sendError(id, "Unsupported protocol: " + protocol);
    return;
  }

  if (type == "send_raw") {
    uint16_t carrierKhz = doc["carrierKhz"] | 38;
    uint16_t repeat = doc["repeat"] | 0;
    bool ok = sendRaw(doc["timings"].as<JsonArrayConst>(), carrierKhz, repeat);
    if (ok) sendAck(id, true, "sent");
    else sendError(id, "Invalid raw timings");
    return;
  }

  sendError(id, "Unknown command type: " + type);
}

// Callback signatures target NimBLE-Arduino 2.x (pinned in platformio.ini).
// The 1.x signatures without NimBLEConnInfo no longer override anything.
class ServerCallbacks : public NimBLEServerCallbacks {
  void onConnect(NimBLEServer *server, NimBLEConnInfo &connInfo) override {
    deviceConnected = true;
    Serial.println("BLE connected");
  }

  void onDisconnect(NimBLEServer *server, NimBLEConnInfo &connInfo, int reason) override {
    deviceConnected = false;
    learnMode = false;
    incomingMessage = "";
    Serial.println("BLE disconnected; advertising again");
    NimBLEDevice::startAdvertising();
  }
};

class CommandCallbacks : public NimBLECharacteristicCallbacks {
  void onWrite(NimBLECharacteristic *characteristic, NimBLEConnInfo &connInfo) override {
    std::string value = characteristic->getValue();
    if (value.empty()) return;

    uint8_t frame = static_cast<uint8_t>(value[0]);
    bool first = frame & 0x01;
    bool last = frame & 0x02;

    if (first) incomingMessage = "";
    if (incomingMessage.length() + value.size() - 1 > MAX_MESSAGE_BYTES) {
      incomingMessage = "";
      sendError("", "Message too large");
      return;
    }

    for (size_t i = 1; i < value.size(); i++) incomingMessage += value[i];

    if (last) {
      String complete = incomingMessage;
      incomingMessage = "";
      handleCommand(complete);
    }
  }
};

void reportCapture() {
  uint16_t *raw = resultToRawArray(&results);
  uint16_t rawLength = getCorrectedRawLength(&results);

  JsonDocument doc;
  doc["type"] = "capture";
  doc["protocol"] = typeToString(results.decode_type);
  char codeBuffer[24];
  snprintf(codeBuffer, sizeof(codeBuffer), "0x%llX",
           static_cast<unsigned long long>(results.value));
  doc["code"] = codeBuffer;
  doc["bits"] = results.bits;
  doc["repeat"] = results.repeat;
  doc["carrierKhz"] = 38;  // Assumption: demodulating receivers do not report carrier.
  JsonArray timings = doc["timings"].to<JsonArray>();
  for (uint16_t i = 0; i < rawLength; i++) timings.add(raw[i]);
  delete[] raw;

  String out;
  serializeJson(doc, out);
  sendEventJson(out);
}

void setup() {
  Serial.begin(115200);
  delay(300);
  Serial.println("PocketIR starting");

  irsend.begin();
  irrecv.enableIRIn();

  NimBLEDevice::init(DEVICE_NAME);
  NimBLEDevice::setMTU(247);

  NimBLEServer *server = NimBLEDevice::createServer();
  server->setCallbacks(new ServerCallbacks());

  NimBLEService *service = server->createService(SERVICE_UUID);

  NimBLECharacteristic *commandCharacteristic = service->createCharacteristic(
      COMMAND_UUID, NIMBLE_PROPERTY::WRITE | NIMBLE_PROPERTY::WRITE_NR);
  commandCharacteristic->setCallbacks(new CommandCallbacks());

  eventCharacteristic = service->createCharacteristic(EVENT_UUID, NIMBLE_PROPERTY::NOTIFY);

  NimBLECharacteristic *infoCharacteristic =
      service->createCharacteristic(INFO_UUID, NIMBLE_PROPERTY::READ);
  infoCharacteristic->setValue("{\"name\":\"PocketIR-ESP32\",\"firmware\":\"0.1.0\",\"protocol\":1}");

  // NimBLE-Arduino 2.x: services start with the server (service->start()
  // is a deprecated no-op) and scan response is enableScanResponse().
  NimBLEAdvertising *advertising = NimBLEDevice::getAdvertising();
  advertising->addServiceUUID(SERVICE_UUID);
  advertising->enableScanResponse(true);
  advertising->setName(DEVICE_NAME);
  advertising->start();

  Serial.printf("Advertising as %s; IR TX GPIO %d, IR RX GPIO %d\n", DEVICE_NAME,
                POCKETIR_IR_TX_PIN, POCKETIR_IR_RX_PIN);
}

void loop() {
  if (learnMode && irrecv.decode(&results)) {
    reportCapture();
    irrecv.resume();
  }
  delay(5);
}

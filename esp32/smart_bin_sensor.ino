/**
 * Smart Waste Management System — ESP32 Bin Sensor Firmware
 *
 * Hardware:
 *   - ESP32 development board
 *   - HC-SR04 ultrasonic sensor (distance measurement)
 *   - DHT22 temperature/humidity sensor (optional, environmental)
 *   - LED status indicator (optional)
 *
 * Wiring:
 *   HC-SR04 TRIG  → GPIO 5
 *   HC-SR04 ECHO  → GPIO 18
 *   DHT22 DATA    → GPIO 4
 *   LED           → GPIO 2 (built-in LED)
 *
 * Function:
 *   Reads fill level via ultrasonic distance measurement, calculates fill
 *   percentage based on bin depth, and posts JSON data to the backend API.
 *   Automatically derives bin status from fill level.
 *   Deep-sleeps between readings to save power.
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include "DHT.h"

// ─── Configuration ────────────────────────────────────────────────────────────

// WiFi credentials — replace with your network
const char* WIFI_SSID     = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";

// Backend API endpoint
// Replace with your deployed API server URL or local IP for development
// Example: "https://your-replit-app.replit.app/api/iot/data"
// Example (local network): "http://192.168.1.100:8080/api/iot/data"
const char* API_ENDPOINT  = "https://YOUR_DOMAIN/api/iot/data";

// Device identity — unique ID for this bin sensor (must match deviceId in DB)
const char* DEVICE_ID     = "ESP32-BIN-001";

// Location metadata (human-readable) — set per deployment
const char* BIN_LOCATION  = "Main Street & 1st Ave";
const float BIN_LAT       = 40.7128;
const float BIN_LNG       = -74.0060;

// Bin physical dimensions
const float BIN_DEPTH_CM  = 80.0;   // Total bin depth in cm (when empty, sensor reads this)
const float SENSOR_OFFSET = 5.0;    // cm from sensor face to bin opening (mounting gap)

// Sensor GPIO pins
const int TRIG_PIN        = 5;
const int ECHO_PIN        = 18;
const int DHT_PIN         = 4;
const int LED_PIN         = 2;      // Built-in LED

// Timing
const int READING_INTERVAL_SEC = 300;   // Post data every 5 minutes
const int WIFI_TIMEOUT_MS      = 15000; // 15 seconds WiFi connect timeout
const int HTTP_TIMEOUT_MS      = 10000; // 10 seconds HTTP request timeout
const int NUM_READINGS         = 5;     // Averaging: take 5 ultrasonic readings

// ─── DHT Sensor Setup ─────────────────────────────────────────────────────────

#define DHT_TYPE DHT22
DHT dht(DHT_PIN, DHT_TYPE);

// ─── Utility Functions ────────────────────────────────────────────────────────

/**
 * Blink the status LED a given number of times.
 */
void blinkLed(int times, int delayMs = 200) {
  for (int i = 0; i < times; i++) {
    digitalWrite(LED_PIN, HIGH);
    delay(delayMs);
    digitalWrite(LED_PIN, LOW);
    delay(delayMs);
  }
}

/**
 * Connect to WiFi. Returns true if connected, false on timeout.
 */
bool connectWifi() {
  Serial.print("[WiFi] Connecting to ");
  Serial.println(WIFI_SSID);

  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  unsigned long startTime = millis();
  while (WiFi.status() != WL_CONNECTED) {
    if (millis() - startTime > WIFI_TIMEOUT_MS) {
      Serial.println("[WiFi] Connection timed out.");
      return false;
    }
    delay(500);
    Serial.print(".");
  }

  Serial.println();
  Serial.print("[WiFi] Connected. IP: ");
  Serial.println(WiFi.localIP());
  blinkLed(2, 100);
  return true;
}

/**
 * Measure distance using HC-SR04 ultrasonic sensor.
 * Returns distance in cm, or -1 on error/timeout.
 */
float measureDistanceCm() {
  // Trigger pulse
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  // Measure echo duration (timeout after 30ms = ~500cm)
  long duration = pulseIn(ECHO_PIN, HIGH, 30000);
  if (duration == 0) {
    return -1.0; // Timeout / no echo
  }

  // Convert to centimeters: speed of sound ~343 m/s = 0.0343 cm/μs, round trip /2
  return (duration * 0.0343) / 2.0;
}

/**
 * Average multiple ultrasonic readings for reliability.
 * Discards readings that are out of physical range.
 */
float getAverageDistanceCm() {
  float sum = 0.0;
  int validCount = 0;

  for (int i = 0; i < NUM_READINGS; i++) {
    float d = measureDistanceCm();
    // Accept readings within valid range (2cm–400cm for HC-SR04)
    if (d >= 2.0 && d <= 400.0) {
      sum += d;
      validCount++;
    }
    delay(60); // Wait between pings to avoid echo interference
  }

  if (validCount == 0) {
    Serial.println("[Sensor] No valid readings — returning -1");
    return -1.0;
  }

  return sum / validCount;
}

/**
 * Calculate fill level percentage from distance.
 *
 * When the bin is empty, the sensor reads BIN_DEPTH_CM (far from sensor).
 * When full, the sensor reads ~SENSOR_OFFSET (close to sensor).
 *
 * fillLevel = ((BIN_DEPTH_CM - distanceCm) / BIN_DEPTH_CM) * 100
 */
int calculateFillLevel(float distanceCm) {
  // Clamp effective distance to bin boundaries
  float effectiveDepth = BIN_DEPTH_CM - SENSOR_OFFSET;
  float fillDistCm = distanceCm - SENSOR_OFFSET;

  if (fillDistCm < 0) fillDistCm = 0;
  if (fillDistCm > effectiveDepth) fillDistCm = effectiveDepth;

  float level = ((effectiveDepth - fillDistCm) / effectiveDepth) * 100.0;
  return (int)level;
}

/**
 * Determine bin status string from fill level percentage.
 * Matches the backend enum: empty | half | full | overflow
 */
String getFillStatus(int fillPercent) {
  if (fillPercent >= 100) return "overflow";
  if (fillPercent >= 75)  return "full";
  if (fillPercent >= 40)  return "half";
  return "empty";
}

/**
 * Determine priority string from fill level percentage.
 * Matches the backend enum: low | medium | high
 */
String getPriority(int fillPercent) {
  if (fillPercent >= 75) return "high";
  if (fillPercent >= 40) return "medium";
  return "low";
}

/**
 * Post sensor data to the backend API.
 * Returns the HTTP response code, or -1 on connection failure.
 */
int postSensorData(int fillLevel, String status, String priority,
                   float tempC, float humidity) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("[HTTP] WiFi not connected, skipping POST.");
    return -1;
  }

  HTTPClient http;
  http.begin(API_ENDPOINT);
  http.addHeader("Content-Type", "application/json");
  http.setTimeout(HTTP_TIMEOUT_MS);

  // Build JSON payload matching IotDataBody schema
  StaticJsonDocument<512> doc;
  doc["deviceId"]  = DEVICE_ID;
  doc["fillLevel"] = fillLevel;
  doc["status"]    = status;
  doc["priority"]  = priority;
  doc["lat"]       = BIN_LAT;
  doc["lng"]       = BIN_LNG;
  doc["location"]  = BIN_LOCATION;

  // Include environmental data if DHT22 readings are valid
  if (!isnan(tempC)) {
    doc["temperature"] = tempC;
  }
  if (!isnan(humidity)) {
    doc["humidity"] = humidity;
  }

  String body;
  serializeJson(doc, body);

  Serial.print("[HTTP] POST ");
  Serial.println(API_ENDPOINT);
  Serial.print("[HTTP] Body: ");
  Serial.println(body);

  int responseCode = http.POST(body);

  if (responseCode > 0) {
    Serial.print("[HTTP] Response code: ");
    Serial.println(responseCode);
    String responseBody = http.getString();
    Serial.print("[HTTP] Response: ");
    Serial.println(responseBody);
  } else {
    Serial.print("[HTTP] Error: ");
    Serial.println(http.errorToString(responseCode));
  }

  http.end();
  return responseCode;
}

// ─── Setup ────────────────────────────────────────────────────────────────────

void setup() {
  Serial.begin(115200);
  Serial.println("\n[Boot] Smart Bin Sensor v1.0 starting...");
  Serial.print("[Boot] Device ID: ");
  Serial.println(DEVICE_ID);

  // Initialize GPIO
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, LOW);

  // Initialize DHT22
  dht.begin();
  Serial.println("[Boot] DHT22 initialized.");

  // Indicate boot
  blinkLed(3, 150);
}

// ─── Main Loop ────────────────────────────────────────────────────────────────

void loop() {
  Serial.println("\n[Loop] Starting sensor cycle...");
  digitalWrite(LED_PIN, HIGH);

  // 1. Read ultrasonic distance
  float distanceCm = getAverageDistanceCm();
  Serial.print("[Sensor] Distance: ");
  Serial.print(distanceCm);
  Serial.println(" cm");

  if (distanceCm < 0) {
    Serial.println("[Sensor] Invalid reading, skipping this cycle.");
    digitalWrite(LED_PIN, LOW);
    delay(READING_INTERVAL_SEC * 1000);
    return;
  }

  // 2. Calculate fill metrics
  int fillLevel     = calculateFillLevel(distanceCm);
  String fillStatus = getFillStatus(fillLevel);
  String priority   = getPriority(fillLevel);

  Serial.print("[Sensor] Fill level: ");
  Serial.print(fillLevel);
  Serial.print("% | Status: ");
  Serial.print(fillStatus);
  Serial.print(" | Priority: ");
  Serial.println(priority);

  // 3. Read environmental sensor (non-blocking — DHT22 can take up to 2s)
  delay(2000); // DHT22 requires at least 1s between reads
  float tempC    = dht.readTemperature();
  float humidity = dht.readHumidity();

  if (!isnan(tempC) && !isnan(humidity)) {
    Serial.print("[DHT22] Temp: ");
    Serial.print(tempC);
    Serial.print(" C | Humidity: ");
    Serial.print(humidity);
    Serial.println(" %");
  } else {
    Serial.println("[DHT22] Read failed (NaN) — skipping env data.");
  }

  // 4. Connect to WiFi and post data
  if (connectWifi()) {
    int code = postSensorData(fillLevel, fillStatus, priority, tempC, humidity);
    if (code == 200 || code == 201) {
      blinkLed(1, 500);  // Long blink = success
      Serial.println("[Loop] Data posted successfully.");
    } else {
      blinkLed(5, 100);  // Rapid blinks = error
      Serial.println("[Loop] Data post failed.");
    }
    WiFi.disconnect(true);
    WiFi.mode(WIFI_OFF);
  } else {
    blinkLed(5, 100);
    Serial.println("[Loop] WiFi connection failed, data not sent.");
  }

  digitalWrite(LED_PIN, LOW);

  // 5. Wait for next cycle
  Serial.print("[Loop] Sleeping for ");
  Serial.print(READING_INTERVAL_SEC);
  Serial.println(" seconds...");
  delay(READING_INTERVAL_SEC * 1000);
}

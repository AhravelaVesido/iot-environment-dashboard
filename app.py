from flask import Flask, render_template, request, jsonify
from pyngrok import ngrok
from datetime import datetime
import os
import time

start_time = time.time()  # Record when the server started (for uptime tracking)

app = Flask(__name__)  # Create the Flask app

# Store all sensor data, stats, controls, and activity log here
sensor_data = {
    "temperature": 0,
    "humidity": 0,
    "light": 0,
    "stats": {
        "temp_max": 0,       # Highest temperature recorded
        "avg_humidity": 0,   # Average humidity across all readings
        "uptime": "0h"       # How long the server has been running
    },
    "controls": {
        "cooling_fan": "OFF",   # Auto-controlled by temperature
        "led_lights": "OFF",    # Auto-controlled by light level
        "exhaust_fan": "OFF",   # Manual control
        "alarm": "OFF"          # Auto-controlled by temperature
    },
    "activity_log": []  # List of recent events (max 10)
}

# Route: serve the dashboard HTML page
@app.route('/')
def index():
    return render_template('index.html')

# Route: return current sensor data as JSON (fetched by the frontend every 5 seconds)
@app.route('/sensor-data')
def get_sensor_data():
    return jsonify(sensor_data)

# Route: receive new sensor data from Wokwi ESP32 via POST request
@app.route('/update', methods=["POST"])
def update_sensor_data():
    global sensor_data

    data = request.get_json()           # Parse incoming JSON from Wokwi
    temp = data.get("temperature", 0)   # Get temperature value
    hum = data.get("humidity", 0)       # Get humidity value
    light = data.get("light", 0)        # Get light value

    # Save latest sensor readings
    sensor_data["temperature"] = temp
    sensor_data["humidity"] = hum
    sensor_data["light"] = light

    # Update temp max if current temp is higher
    if temp > sensor_data["stats"]["temp_max"]:
        sensor_data["stats"]["temp_max"] = temp

    # Keep a running list of humidity readings for averaging
    all_hum = sensor_data.get("_hum_readings", [])
    all_hum.append(hum)
    sensor_data["_hum_readings"] = all_hum
    sensor_data["stats"]["avg_humidity"] = round(sum(all_hum) / len(all_hum))  # Recalculate average

    # Calculate uptime in hours since server started
    elapsed = int((time.time() - start_time) / 3600)
    sensor_data["stats"]["uptime"] = f"{elapsed}h" if elapsed > 0 else "<1h"

    log = sensor_data["activity_log"]  # Reference to the activity log list

    def add_log(message):
        # Store message with current timestamp
        log.insert(0, {"message": message, "time": datetime.now().isoformat()})

    # Cooling fan: ON above 35°C, OFF below 35°C
    if temp >= 35 and sensor_data["controls"]["cooling_fan"] == "OFF":
        sensor_data["controls"]["cooling_fan"] = "ON"
        add_log("Cooling fan activated")
    elif temp < 35 and sensor_data["controls"]["cooling_fan"] == "ON":
        sensor_data["controls"]["cooling_fan"] = "OFF"
        add_log("Cooling fan deactivated")

    # LED lights: ON below 450 lux (dark), OFF above 450 lux
    # Note: threshold is 450 because the Wokwi LDR sensor has a built-in offset
    # that prevents readings from dropping below ~450 even at minimum illumination
    if light < 450 and sensor_data["controls"]["led_lights"] == "OFF":
        sensor_data["controls"]["led_lights"] = "ON"
        add_log("LED lights turned on")
    elif light >= 450 and sensor_data["controls"]["led_lights"] == "ON":
        sensor_data["controls"]["led_lights"] = "OFF"
        add_log("LED lights turned off")

    # Alarm: ON above 40°C, OFF below 40°C
    if temp >= 40 and sensor_data["controls"]["alarm"] == "OFF":
        sensor_data["controls"]["alarm"] = "ON"
        add_log("ALARM triggered! Temp above 40C")
    elif temp < 40 and sensor_data["controls"]["alarm"] == "ON":
        sensor_data["controls"]["alarm"] = "OFF"
        add_log("Alarm cleared")

    sensor_data["activity_log"] = log[:10]  # Keep only the 10 most recent log entries

    print("Updated:", sensor_data)
    return jsonify({"message": "Successfully updated data"}), 200

if __name__ == "__main__":
    # Only start ngrok in the main process, not Flask's reloader child
    if os.environ.get("WERKZEUG_RUN_MAIN") != "true":
        ngrok.kill()  # Kill any existing ngrok tunnels
        public_url = ngrok.connect(addr="5000", proto="http", bind_tls=False)  # Start HTTP tunnel
        print("ngrok URL:", public_url)

    app.run(debug=True, host="0.0.0.0", port=5000)  # Run Flask on all interfaces
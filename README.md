##This project is an IoT Environment Dashboard that integrates ESP32 (Wokwi simulation), Flask backend, and a web dashboard to monitor and control environmental conditions in real time. 

##Tools
-Wokwi → Circuit simulation with ESP32 and sensors.
-MicroPython → ESP32 firmware for sensor reading and device control.
-Flask → Backend server and API endpoints.
-HTML/CSS + JavaScript → Frontend dashboard with live updates.
-Ngrok → Public domain tunneling for Flask server.

##Aim of this project
-Detect temperature, humidity, and light of the environment (simulated via Wokwi).
-Demonstrate automated and manual device control.
-Provide a clean, modern dashboard interface for visualization.

##Hardware Simulation (Wokwi)
-ESP32 microcontroller
-DHT22 sensor → GPIO4 (temperature + humidity)
-LDR (photoresistor) → GPIO34 (ADC input)
-LEDs → GPIO26, GPIO27, GPIO14, GPIO12
-Servo motor → GPIO18 (cooling fan simulation)

- Note on Wokwi LDR: The simulated LDR has a built‑in offset. Readings never drop below ~450 lux, so thresholds are set accordingly.


##Temperature & Humidity Logic
--Temperature:
-Cooling fan turns ON at ≥35°C.
-Alarm triggers at ≥40°C.
-Dashboard shows status badges: High, Normal, Low.

--Humidity:
-Dashboard shows Normal between 30–80%.
-Outside this range, status changes to Warning.
-Average humidity is tracked and displayed in stats.

##Illumination Logic
-Lux values are directly proportional to illumination.
-LED lights act as indicators:
-ON when lux < 450 (dark).
-OFF when lux ≥ 450 (bright enough).

-Note: This offset explains why the threshold starts at 450 lux instead of 0.

##Control Rules
-Cooling Fan → Auto ON ≥35°C, OFF <35°C.
-LED Lights → Auto ON <450 lux, OFF ≥450 lux.
-Alarm → Auto ON ≥40°C, OFF <40°C.
-Exhaust Fan → Manual toggle only.

##Dashboard Features
-Live sensor values with sliders and status badges.
-Device control cards (auto/manual toggles).
-Activity log with timestamps (last 10 events).
-Stats: Max temperature, average humidity, uptime.
-Real‑time clock synced in the UI.

##Setup & Deployment
--Backend
-Install Python 3.10+ and Flask.
-Install pyngrok and set your ngrok authtoken.
-Run on Terminal: python app.py
-Flask starts locally and ngrok provides a public URL.

##Additional Info
--Frontend
-HTML (index.html), CSS (styles.css), and JS (index.js) power the dashboard.
-The dashboard fetches /sensor-data every 5 seconds.

--ESP32 (MicroPython)
-Connect to Wi‑Fi (Wokwi-GUEST).
-Read sensors and send data via POST to Flask /update.
-Update LEDs and servo motor based on thresholds.
-Example endpoint: FLASK_URL = "http://<your-ngrok-url>/update"

--Ngrok Tunneling
-Random tunnels for quick testing.
-Reserved domain for a stable URL (requires ngrok dashboard setup).

Author
Built by Ahravela D. Vesido

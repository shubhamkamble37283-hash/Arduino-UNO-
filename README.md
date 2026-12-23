# SHAKTI App Studio

A free browser-based app hub for:

- **SHAKTI AI** — Arduino UNO and MPU6050 motion dashboard
- **Rock 3D** — gyroscope-controlled 3D simulation game

Open `index.html` in a browser, or serve the repository locally:

```sh
python3 -m http.server 4173
```

Then visit `http://localhost:4173`.

## Arduino setup

Open `arduino/shakti-mpu6050/shakti-mpu6050.ino` in Arduino IDE and upload it to an
Arduino UNO. Wire the MPU6050 SDA/SCL pins to the UNO's A4/A5 pins, connect VCC
to 5 V and GND to GND. The SHAKTI AI dashboard expects a `115200` baud serial stream
in the format `pitch,roll,acceleration`.

## Publish to GitHub Pages

In repository Settings > Pages, set the source to **GitHub Actions**. Pushes to `main`
will publish the complete app hub automatically.

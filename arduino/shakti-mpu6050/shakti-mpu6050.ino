#include <Wire.h>

const int MPU_ADDRESS = 0x68;
float accelScale = 16384.0;

void setup() {
  Serial.begin(115200);
  Wire.begin();

  Wire.beginTransmission(MPU_ADDRESS);
  Wire.write(0x6B);
  Wire.write(0);
  Wire.endTransmission(true);
}

void loop() {
  int16_t rawAccX, rawAccY, rawAccZ;

  Wire.beginTransmission(MPU_ADDRESS);
  Wire.write(0x3B);
  Wire.endTransmission(false);
  Wire.requestFrom(MPU_ADDRESS, 6, true);

  rawAccX = (Wire.read() << 8) | Wire.read();
  rawAccY = (Wire.read() << 8) | Wire.read();
  rawAccZ = (Wire.read() << 8) | Wire.read();

  float ax = rawAccX / accelScale;
  float ay = rawAccY / accelScale;
  float az = rawAccZ / accelScale;

  float pitch = atan2(ay, sqrt(ax * ax + az * az)) * 180.0 / PI;
  float roll = atan2(-ax, az) * 180.0 / PI;
  float acceleration = sqrt(ax * ax + ay * ay + az * az);

  Serial.print(pitch, 2);
  Serial.print(",");
  Serial.print(roll, 2);
  Serial.print(",");
  Serial.println(acceleration, 2);

  delay(50);
}

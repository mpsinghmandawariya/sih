import serial, time

ser = serial.Serial('/dev/ttyUSB0', 9600, timeout=1)
time.sleep(2)  # wait for Arduino

def send_command(throttle, rudder):
    """
    throttle: 0.0 - 1.0
    rudder:  -1.0 (left) to +1.0 (right)
    """
    msg = f"{throttle:.2f},{rudder:.2f}\n"
    ser.write(msg.encode())

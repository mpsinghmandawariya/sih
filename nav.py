import time

pid = PID(1.5, 0.0, 0.3)

# Example target
target = (23.2100, 72.6500)

def current_heading(): 
    # read from IMU/magnetometer
    return 90.0  # placeholder

def current_gps():
    # read from GPS
    return (23.2000, 72.6400)  # placeholder

while True:
    lat, lon = current_gps()
    brg = bearing(lat, lon, *target)
    hdg = current_heading()

    # heading error wrapped [-180,180]
    err = brg - hdg
    if err > 180: err -= 360
    if err < -180: err += 360

    rudder_cmd = pid.update(err, 0.1) / 45.0
    rudder_cmd = max(-1, min(1, rudder_cmd))

    send_command(0.3, rudder_cmd)  # 30% throttle, steer by PID
    time.sleep(0.1)

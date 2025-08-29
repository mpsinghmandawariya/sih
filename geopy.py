class PID:
    def __init__(self, kp, ki, kd):
        self.kp, self.ki, self.kd = kp, ki, kd
        self.i, self.prev_err = 0, 0

    def update(self, error, dt):
        self.i += error * dt
        d = (error - self.prev_err) / dt if dt > 0 else 0
        self.prev_err = error
        return self.kp*error + self.ki*self.i + self.kd*d

import cv2

cap = cv2.VideoCapture(0)

while True:
    ret, frame = cap.read()
    if not ret: break

    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    # Simple obstacle detection placeholder
    _, thresh = cv2.threshold(gray, 200, 255, cv2.THRESH_BINARY)
    if cv2.countNonZero(thresh) > 5000:
        send_command(0.0, 0.5)  # stop and turn right

    cv2.imshow("View", frame)
    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

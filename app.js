const radianToDeg = 180 / Math.PI;

const normalizeAngle = (angle) => ((((angle + 180) % 360) + 360) % 360) - 180;

const eyes = document.querySelectorAll(".left-eye, .right-eye");

document.body.addEventListener("mousemove", (e) => {
  eyes.forEach((eye) => {
    const rect = eye.getBoundingClientRect();
    const targetDeg =
      Math.atan2(
        e.clientY - (rect.top + rect.height / 2),
        e.clientX - (rect.left + rect.width / 2),
      ) * radianToDeg;

    const currentRotation = eye.rotation || 0;
    const newRotation =
      currentRotation + normalizeAngle(targetDeg - currentRotation);
    eye.rotation = newRotation;
    eye.style.transform = `rotate(${newRotation}deg)`;
  });
});

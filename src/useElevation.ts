import { useEffect, useRef, useState } from "react";
import { Accelerometer } from "expo-sensors";

/**
 * Returns the back camera's current elevation angle above the horizontal, in
 * degrees (looking up = positive, looking down = negative). Derived from the
 * gravity vector, so it needs only a standard accelerometer — no ARCore.
 * A light low-pass filter smooths sensor jitter.
 */
export function useElevationAngle(active = true, intervalMs = 50): number {
  const [angle, setAngle] = useState(0);
  const smoothed = useRef(0);
  const initialised = useRef(false);

  useEffect(() => {
    if (!active) return;
    Accelerometer.setUpdateInterval(intervalMs);
    const sub = Accelerometer.addListener(({ x, y, z }) => {
      // Roll-independent elevation: angle of the camera axis above the horizon.
      const raw = Math.atan2(z, Math.hypot(x, y)) * (180 / Math.PI);
      if (!initialised.current) {
        smoothed.current = raw;
        initialised.current = true;
      } else {
        smoothed.current = smoothed.current * 0.82 + raw * 0.18;
      }
      setAngle(smoothed.current);
    });
    return () => sub.remove();
  }, [active, intervalMs]);

  return angle;
}

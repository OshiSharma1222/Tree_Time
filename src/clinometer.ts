/**
 * Tree-height math for the "assumed phone height" sensor method.
 *
 * The phone is held at a known height `h` above the ground. Aiming at the tree
 * BASE gives a downward (depression) angle; aiming at the TOP gives an upward
 * (elevation) angle. With the horizon between them:
 *
 *   distance D = h / tan(|baseAngle|)
 *   height    = D * |tan(topAngle) - tan(baseAngle)|   (= h + D*tan(topAngle))
 *
 * Using magnitudes / an absolute difference makes the result independent of the
 * accelerometer's up/down sign convention across devices.
 */

export const toRad = (deg: number): number => (deg * Math.PI) / 180;

/** Horizontal distance to the tree from phone height + downward base angle. */
export function deriveDistance(
  phoneHeight: number,
  baseAngleDeg: number
): number | null {
  const t = Math.tan(toRad(Math.abs(baseAngleDeg)));
  if (!isFinite(t) || t <= 0.02) return null; // base essentially at the horizon
  return phoneHeight / t;
}

export type Measurement = { distance: number | null; height: number | null };

export function measure(
  phoneHeight: number,
  baseAngleDeg: number,
  topAngleDeg: number
): Measurement {
  const distance = deriveDistance(phoneHeight, baseAngleDeg);
  if (distance == null) return { distance: null, height: null };
  const span = Math.abs(
    Math.tan(toRad(topAngleDeg)) - Math.tan(toRad(baseAngleDeg))
  );
  const height = distance * span;
  return { distance, height: height > 0 ? height : null };
}

export function parsePositive(text: string): number | null {
  const n = parseFloat(text.replace(",", "."));
  return isFinite(n) && n > 0 ? n : null;
}

export const formatMetres = (m: number): string => `${m.toFixed(2)} m`;
export const formatDegrees = (d: number): string => `${d.toFixed(1)}\u00B0`;

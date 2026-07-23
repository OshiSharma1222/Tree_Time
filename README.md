# Tree Time 🌲📏

An **Expo + React Native** app that measures a tree's **height using the phone's
tilt sensor + camera** — no AR, no ARCore, no reference object, nothing to type
each time. It uses a single real-world anchor: your **assumed phone height** (a
constant, default 1.5 m).

## How it works

Stand so you can see the whole tree, hold the phone at a steady height, then:

1. Aim the crosshair at the **base** of the tree → tap **Set base**.
2. Aim at the **top** of the tree → tap **Set top**.
3. The tilt sensor gives both angles and the app computes the height.

The math (phone held height `h` above the ground):

```
distance D = h / tan(|base angle|)
height     = D × |tan(top angle) − tan(base angle)|   (= h + D·tan(top angle))
```

Because `h` provides the scale, you don't need to measure your distance or use a
marker. If the default 1.5 m isn't your real holding height, set it once in the
**Phone height** field.

> Why an anchor is needed: a phone camera + tilt sensor cannot recover real size
> on its own (a small tree up close looks identical to a big tree far away). With
> no ARCore/LiDAR on the device, the assumed phone height is what turns the
> measured angles into metres.

## Run it (Expo Go)

```bash
npm install
npx expo start
```

Scan the QR with **Expo Go** and grant camera permission.

### Standalone APK (EAS)

```bash
eas build -p android --profile preview
```

## Project structure

- `App.tsx` — camera + crosshair, aim base/top flow, phone-height input, live result.
- `src/useElevation.ts` — accelerometer hook → camera elevation angle (sign-robust, smoothed).
- `src/clinometer.ts` — distance/height trigonometry.

## Accuracy tips

- Keep the phone at the **same height** you set (eye level ≈ 1.5 m).
- Aim carefully: the **base** should be clearly below the horizon (step back if the
  angle is near 0°) and the **top** clearly above it.
- Stand on **level ground** with the tree; slopes reduce accuracy.
- Hold steady when tapping. Expect roughly ±10–20% — good for estimates, not
  survey-grade.

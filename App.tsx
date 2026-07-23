import React, { useMemo, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useElevationAngle } from "./src/useElevation";
import {
  formatDegrees,
  formatMetres,
  measure,
  parsePositive,
} from "./src/clinometer";

type Phase = "base" | "top" | "done";

export default function App() {
  const [permission, requestPermission] = useCameraPermissions();
  const angle = useElevationAngle();

  const [phase, setPhase] = useState<Phase>("base");
  const [baseAngle, setBaseAngle] = useState<number | null>(null);
  const [topAngle, setTopAngle] = useState<number | null>(null);
  const [heightInput, setHeightInput] = useState("1.5");

  const phoneHeight = useMemo(
    () => parsePositive(heightInput) ?? 1.5,
    [heightInput]
  );

  const result = useMemo(() => {
    if (baseAngle == null || topAngle == null)
      return { distance: null, height: null };
    return measure(phoneHeight, baseAngle, topAngle);
  }, [phoneHeight, baseAngle, topAngle]);

  const onAction = () => {
    if (phase === "base") {
      setBaseAngle(angle);
      setPhase("top");
    } else if (phase === "top") {
      setTopAngle(angle);
      setPhase("done");
    } else {
      setBaseAngle(null);
      setTopAngle(null);
      setPhase("base");
    }
  };

  if (!permission) return <View style={styles.center} />;
  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.permTitle}>Camera access needed</Text>
        <Text style={styles.permText}>
          Tree Time uses the camera to aim at the tree while the tilt sensor
          measures its height.
        </Text>
        <Pressable style={styles.primaryBtn} onPress={requestPermission}>
          <Text style={styles.btnText}>Grant camera permission</Text>
        </Pressable>
      </View>
    );
  }

  const instruction =
    phase === "base"
      ? "Aim the crosshair at the BASE of the tree (where it meets the ground), then tap Set base."
      : phase === "top"
      ? "Now aim at the very TOP of the tree, then tap Set top."
      : "Measurement complete. Adjust phone height if needed, or tap Measure again.";

  const actionLabel =
    phase === "base" ? "Set base" : phase === "top" ? "Set top" : "Measure again";

  const baseWarning =
    phase !== "base" &&
    baseAngle != null &&
    Math.abs(baseAngle) < 3
      ? "The base was almost level with the phone — step back or aim lower for a reliable result."
      : null;

  return (
    <View style={styles.container}>
      <CameraView style={StyleSheet.absoluteFill} facing="back" />

      {/* Crosshair */}
      <View pointerEvents="none" style={styles.crosshairWrap}>
        <View style={styles.crossH} />
        <View style={styles.crossV} />
        <Text style={styles.liveAngle}>{formatDegrees(angle)}</Text>
      </View>

      {/* Top info */}
      <View pointerEvents="none" style={styles.topCard}>
        <Text style={styles.title}>Tree Time</Text>
        <Text style={styles.instruction}>{instruction}</Text>
        <View style={styles.chipRow}>
          <Text style={styles.chip}>
            Base {baseAngle == null ? "—" : formatDegrees(baseAngle)}
          </Text>
          <Text style={styles.chip}>
            Top {topAngle == null ? "—" : formatDegrees(topAngle)}
          </Text>
          {result.distance != null && (
            <Text style={styles.chip}>Dist {formatMetres(result.distance)}</Text>
          )}
        </View>
      </View>

      {/* Bottom controls / result */}
      <View style={styles.bottom}>
        {phase === "done" && (
          <View style={styles.resultCard}>
            <Text style={styles.resultLabel}>Estimated tree height</Text>
            <Text style={styles.resultValue}>
              {result.height != null ? formatMetres(result.height) : "—"}
            </Text>
            {baseWarning && <Text style={styles.warn}>{baseWarning}</Text>}
            {result.height == null && !baseWarning && (
              <Text style={styles.warn}>
                Couldn't compute — make sure you aimed below the base and above
                the top.
              </Text>
            )}
          </View>
        )}

        <View style={styles.heightRow}>
          <Text style={styles.heightLabel}>Phone height (m)</Text>
          <TextInput
            style={styles.heightInput}
            value={heightInput}
            onChangeText={setHeightInput}
            keyboardType="decimal-pad"
            inputMode="decimal"
          />
        </View>

        <Pressable style={styles.primaryBtn} onPress={onAction}>
          <Text style={styles.btnText}>{actionLabel}</Text>
        </Pressable>
      </View>

      <StatusBar style="light" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  center: {
    flex: 1,
    backgroundColor: "#0b0b0c",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  permTitle: { color: "#fff", fontSize: 22, fontWeight: "700", marginBottom: 8 },
  permText: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 15,
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 21,
  },

  crosshairWrap: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  crossH: {
    position: "absolute",
    width: 60,
    height: 2,
    backgroundColor: "rgba(255,214,10,0.95)",
  },
  crossV: {
    position: "absolute",
    width: 2,
    height: 60,
    backgroundColor: "rgba(255,214,10,0.95)",
  },
  liveAngle: {
    position: "absolute",
    top: "50%",
    marginTop: 40,
    color: "#FFD60A",
    fontSize: 30,
    fontWeight: "800",
    textShadowColor: "rgba(0,0,0,0.8)",
    textShadowRadius: 4,
  },

  topCard: {
    position: "absolute",
    top: 56,
    left: 16,
    right: 16,
    backgroundColor: "rgba(0,0,0,0.55)",
    borderRadius: 16,
    padding: 16,
  },
  title: { color: "#fff", fontSize: 22, fontWeight: "800", marginBottom: 4 },
  instruction: { color: "#fff", fontSize: 14, lineHeight: 20 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  chip: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "700",
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    overflow: "hidden",
  },

  bottom: {
    position: "absolute",
    bottom: 36,
    left: 16,
    right: 16,
    gap: 12,
  },
  resultCard: {
    backgroundColor: "rgba(52,199,89,0.92)",
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 18,
    alignItems: "center",
  },
  resultLabel: { color: "#fff", fontSize: 13, fontWeight: "600" },
  resultValue: { color: "#fff", fontSize: 40, fontWeight: "800" },
  warn: {
    color: "#fff",
    fontSize: 12,
    marginTop: 6,
    textAlign: "center",
    lineHeight: 17,
  },

  heightRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(0,0,0,0.55)",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  heightLabel: { color: "rgba(255,255,255,0.85)", fontSize: 14, fontWeight: "600" },
  heightInput: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "800",
    minWidth: 70,
    textAlign: "right",
    paddingVertical: 2,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.3)",
  },

  primaryBtn: {
    backgroundColor: "#0A84FF",
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  btnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});

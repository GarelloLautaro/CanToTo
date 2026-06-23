import { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { G, Path, Text as SvgText, Polygon } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  runOnJS,
} from 'react-native-reanimated';

// Paleta basada en el logo: rojo y dorado como colores dominantes
const COLORS = [
  '#CC1A1A', '#F0AE00', '#A01212', '#B07E00',
  '#E84444', '#FFD000', '#8B0000', '#E8A800',
  '#FF6B6B', '#FFC107',
];

const SPIN_DURATION = 4000;
const EXTRA_SPINS = 6;
const START_OFFSET = -90; // first segment starts at top (12 o'clock)

type WheelProps = {
  segments: string[];
  // When this changes to a valid index, triggers a spin to that segment
  spinToIndex: number | null;
  onSpinEnd: () => void;
  size?: number;
};

function toRad(deg: number) {
  return (deg * Math.PI) / 180;
}

function arcPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const startRad = toRad(startDeg);
  const endRad = toRad(endDeg);
  const x1 = cx + r * Math.cos(startRad);
  const y1 = cy + r * Math.sin(startRad);
  const x2 = cx + r * Math.cos(endRad);
  const y2 = cy + r * Math.sin(endRad);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
}

export default function Wheel({ segments, spinToIndex, onSpinEnd, size = 300 }: WheelProps) {
  const rotation = useSharedValue(0);
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 8;
  const n = segments.length;
  const segAngle = n > 0 ? 360 / n : 360;

  useEffect(() => {
    if (spinToIndex === null || n === 0) return;

    // Target visual angle (mod 360) where winner's midpoint lands at the pointer (top).
    // Formula: after rotating by θ, segment i's mid = START_OFFSET + (i+0.5)*segAngle + θ ≡ -90 (top)
    // → targetMod = (-START_OFFSET - (i+0.5)*segAngle) mod 360
    //             = (90 - (i+0.5)*segAngle) mod 360
    // But START_OFFSET=-90, pointer is at -90°=270°, so we want the mid at 270°:
    // targetMod = (270 - (START_OFFSET + (i+0.5)*segAngle)) mod 360
    //           = (270 - (-90 + (i+0.5)*segAngle)) mod 360
    //           = (360 - (i+0.5)*segAngle) mod 360
    const targetMod = ((360 - (spinToIndex + 0.5) * segAngle) % 360 + 360) % 360;
    const currentMod = ((rotation.value % 360) + 360) % 360;
    const delta = ((targetMod - currentMod) % 360 + 360) % 360;
    const finalRotation = rotation.value + delta + EXTRA_SPINS * 360;

    rotation.value = withTiming(
      finalRotation,
      { duration: SPIN_DURATION, easing: Easing.out(Easing.cubic) },
      (finished) => {
        if (finished) runOnJS(onSpinEnd)();
      }
    );
  }, [spinToIndex]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  if (n === 0) return null;

  return (
    <View style={styles.wrapper}>
      {/* Fixed pointer arrow at top */}
      <View style={styles.pointerWrap}>
        <Svg width={28} height={36} viewBox="0 0 28 36">
          <Polygon points="14,36 0,0 28,0" fill="#1F2937" />
        </Svg>
      </View>

      {/* Rotating wheel */}
      <Animated.View style={[{ width: size, height: size }, animStyle]}>
        <Svg width={size} height={size}>
          <G>
            {segments.map((name, i) => {
              const startDeg = START_OFFSET + i * segAngle;
              const endDeg = START_OFFSET + (i + 1) * segAngle;
              const midDeg = START_OFFSET + (i + 0.5) * segAngle;
              const midRad = toRad(midDeg);
              const textR = r * 0.63;
              const tx = cx + textR * Math.cos(midRad);
              const ty = cy + textR * Math.sin(midRad);
              const color = COLORS[i % COLORS.length];
              const fontSize = n <= 4 ? 16 : n <= 8 ? 13 : 10;
              const maxChars = n <= 5 ? 10 : n <= 8 ? 7 : 5;
              const label = name.length > maxChars ? name.slice(0, maxChars - 1) + '…' : name;

              return (
                <G key={`${i}-${name}`}>
                  <Path
                    d={arcPath(cx, cy, r, startDeg, endDeg)}
                    fill={color}
                    stroke="#fff"
                    strokeWidth={2}
                  />
                  <SvgText
                    x={tx}
                    y={ty}
                    textAnchor="middle"
                    alignmentBaseline="middle"
                    fontSize={fontSize}
                    fontWeight="600"
                    fill="#fff"
                    transform={`rotate(${midDeg + 90}, ${tx}, ${ty})`}
                  >
                    {label}
                  </SvgText>
                </G>
              );
            })}
          </G>
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
  },
  pointerWrap: {
    alignItems: 'center',
    zIndex: 10,
    marginBottom: -4,
  },
});

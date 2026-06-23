import { useEffect, useRef, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { G, Path, Text as SvgText, Polygon } from 'react-native-svg';

const COLORS = [
  '#CC1A1A', '#F0AE00', '#A01212', '#B07E00',
  '#E84444', '#FFD000', '#8B0000', '#E8A800',
  '#FF6B6B', '#FFC107',
];

const START_OFFSET = -90;

type WheelProps = {
  segments: string[];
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
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 8;
  const n = segments.length;
  const segAngle = n > 0 ? 360 / n : 360;

  const [rotation, setRotation] = useState(0);
  const spinning = useRef(false);

  useEffect(() => {
    if (spinToIndex === null || n === 0 || spinning.current) return;

    spinning.current = true;
    const targetMod = ((360 - (spinToIndex + 0.5) * segAngle) % 360 + 360) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const delta = ((targetMod - currentMod) % 360 + 360) % 360;
    const finalRotation = rotation + delta + 6 * 360;

    // CSS transition: animamos vía estilo inline en web
    setRotation(finalRotation);
    const timer = setTimeout(() => {
      spinning.current = false;
      onSpinEnd();
    }, 4000);
    return () => clearTimeout(timer);
  }, [spinToIndex]);

  if (n === 0) return null;

  return (
    <View style={styles.wrapper}>
      <View style={styles.pointerWrap}>
        <Svg width={28} height={36} viewBox="0 0 28 36">
          <Polygon points="14,36 0,0 28,0" fill="#1F2937" />
        </Svg>
      </View>

      {/* En web usamos el style transform directamente con CSS transition */}
      <div
        style={{
          width: size,
          height: size,
          transform: `rotate(${rotation}deg)`,
          transition: spinning.current ? 'transform 4s cubic-bezier(0.17, 0.67, 0.12, 1)' : 'none',
        }}
      >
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
      </div>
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

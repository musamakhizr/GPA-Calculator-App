import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

type Props = {
  size: number;
  thickness: number;
  /** 0 is empty, 1 is a full ring. */
  progress: number;
  color: string;
  trackColor: string;
  label: string;
  children: ReactNode;
};

export function Ring({ size, thickness, progress, color, trackColor, label, children }: Props) {
  const radius = (size - thickness) / 2;
  const around = 2 * Math.PI * radius;
  const filled = Math.min(1, Math.max(0, progress));
  const circle = { cx: size / 2, cy: size / 2, r: radius, strokeWidth: thickness, fill: 'none' };
  return (
    <View accessible accessibilityLabel={label} style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle {...circle} stroke={trackColor} />
        {filled > 0 ? <Circle {...circle} stroke={color} strokeDasharray={[around * filled, around]} /> : null}
      </Svg>
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>{children}</View>
    </View>
  );
}

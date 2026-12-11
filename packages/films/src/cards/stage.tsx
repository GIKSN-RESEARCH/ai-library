import type { CSSProperties, ReactNode, SVGProps } from 'react';
import { CANVAS, FILM_COLOURS, FONTS, TYPE_MIN } from '@ai-library/design/film';

// The approved storyboard uses these coordinates. Remotion scales them to the film canvas.
export const VIEW = { width: 1600, height: 900 };
export const SCALE = VIEW.width / CANVAS.width;
export const TYPE = {
  label: TYPE_MIN.label * SCALE,
  body: TYPE_MIN.body * SCALE,
  equation: TYPE_MIN.equation * SCALE,
};
export type Palette = (typeof FILM_COLOURS)[keyof typeof FILM_COLOURS];

type LabelProps = SVGProps<SVGTextElement> & { size?: number; data?: boolean };

export function Label({ size = TYPE.label, data, children, ...props }: LabelProps) {
  return (
    <text fontFamily={data ? FONTS.mono : FONTS.sans} fontSize={size} textAnchor="middle"
      dominantBaseline="central" fontVariant="tabular-nums" {...props}>{children}</text>
  );
}

type OverlayProps = {
  x: number;
  y: number;
  size: number;
  children: ReactNode;
  opacity?: number;
  scale?: number;
  style?: CSSProperties;
};

export function Overlay({ x, y, size, children, opacity = 1, scale = 1, style }: OverlayProps) {
  if (opacity <= 0) return null;

  return (
    <foreignObject width={VIEW.width} height={VIEW.height} pointerEvents="none" opacity={opacity}>
      <div style={{
        position: 'absolute', left: x, top: y, fontSize: size, textAlign: 'center',
        whiteSpace: 'nowrap', transform: 'translate(-50%, -50%) scale(' + scale + ')', ...style,
      }}>{children}</div>
    </foreignObject>
  );
}

export function Badge({ x, y, text, colours }: {
  x: number; y: number; text: string; colours: Palette;
}) {
  return (
    <Overlay x={x} y={y} size={TYPE.label} style={{
      color: colours.mute, border: '1px solid ' + colours.line,
      borderRadius: 99, padding: '.15em .6em',
    }}>{text}</Overlay>
  );
}

export function DrawnPath({ drawn, ...props }: SVGProps<SVGPathElement> & { drawn: number }) {
  if (drawn <= 0) return null;
  return (
    <path fill="none" strokeLinecap="round" pathLength={1}
      strokeDasharray={1} strokeDashoffset={1 - drawn} {...props} />
  );
}

export function plot(samples: number, point: (fraction: number) => [number, number]) {
  return Array.from({ length: samples + 1 }, (_, index) => {
    const [x, y] = point(index / samples);
    return (index === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1);
  }).join('');
}

import { memo, useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { Overlay, TYPE, type Palette } from './stage';

export const FormulaCard = memo(function FormulaCard({
  tex, x, y, opacity = 1, colours, notation,
}: {
  tex: string; x: number; y: number; opacity?: number; colours: Palette; notation?: 'ours' | 'paper';
}) {
  const html = useMemo(() => katex.renderToString(tex, { throwOnError: true }), [tex]);
  if (opacity <= 0) return null;
  return (
    <Overlay x={x} y={y} size={TYPE.equation} opacity={opacity} style={{ color: colours.ink }}>
      <div style={{ fontSize: TYPE.equation / 1.21 }} dangerouslySetInnerHTML={{ __html: html }} />
      {notation === 'ours' && (
        <div style={{ color: colours.mute, fontSize: TYPE.label, marginTop: 9 }}>Our notation</div>
      )}
    </Overlay>
  );
});

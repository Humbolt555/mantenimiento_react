import { withAlpha } from '../utils/color.js';

const GlowBlob = ({ size, color, className = '' }) => {
  return (
    <div
      className={`glow-blob ${className}`.trim()}
      style={{
        width: size,
        height: size,
        backgroundColor: withAlpha(color, 0.7),
        boxShadow: `0 0 80px ${withAlpha(color, 0.45)}`,
      }}
    />
  );
};

export default GlowBlob;

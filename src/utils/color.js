const normalizeHex = (value) => {
  if (typeof value !== 'string') {
    return null;
  }
  const trimmed = value.trim();
  const hex6 = /^#?([0-9a-fA-F]{6})$/;
  const hex8 = /^#?([0-9a-fA-F]{8})$/;
  if (hex6.test(trimmed)) {
    return trimmed.startsWith('#') ? trimmed : `#${trimmed}`;
  }
  if (hex8.test(trimmed)) {
    const hex = trimmed.startsWith('#') ? trimmed.slice(1) : trimmed;
    return `#${hex.slice(2)}`;
  }
  return null;
};

export const parseColor = (value, fallback = '#5E8B7E') => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    const hex = (value >>> 0).toString(16).padStart(8, '0');
    return `#${hex.slice(2)}`;
  }
  const normalized = normalizeHex(value);
  if (normalized) {
    return normalized;
  }
  return fallback;
};

export const hexToRgb = (color) => {
  const safe = parseColor(color);
  const hex = safe.slice(1);
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  return { r, g, b };
};

export const withAlpha = (color, alpha) => {
  const { r, g, b } = hexToRgb(color);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

import { seedEntities } from './seedEntities.js';
import { parseColor } from '../utils/color.js';

const STORAGE_KEY = 'canvas_entities_storage';

const toSafeNumber = (value, fallback) =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;

const normalizeEntity = (raw, index) => {
  const position = raw?.position ?? {};
  return {
    id: String(raw?.id ?? `E${index + 1}`),
    name: String(raw?.name ?? 'Activo'),
    type: String(raw?.type ?? ''),
    status: String(raw?.status ?? ''),
    owner: String(raw?.owner ?? ''),
    notes: String(raw?.notes ?? ''),
    position: {
      dx: toSafeNumber(position.dx, 0.5),
      dy: toSafeNumber(position.dy, 0.5),
    },
    color: parseColor(raw?.color),
  };
};

export const canvasEntitiesRepository = {
  fetchEntities() {
    return new Promise((resolve) => {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        resolve(seedEntities);
        return;
      }
      try {
        const decoded = JSON.parse(raw);
        if (!Array.isArray(decoded)) {
          resolve(seedEntities);
          return;
        }
        resolve(decoded.map(normalizeEntity));
      } catch (error) {
        resolve(seedEntities);
      }
    });
  },
  saveEntities(entities) {
    return new Promise((resolve) => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entities));
      resolve();
    });
  },
};

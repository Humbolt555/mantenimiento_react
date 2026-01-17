import { withAlpha } from '../utils/color.js';

const statusColor = (status) => {
  const normalized = status.toLowerCase();
  if (normalized.includes('alerta') || normalized.includes('problema')) {
    return '#E05F5C';
  }
  if (normalized.includes('planificada') || normalized.includes('planificado')) {
    return '#F2A541';
  }
  return '#5E8B7E';
};

const StatusPill = ({ status }) => {
  const color = statusColor(status);
  return (
    <span
      className="status-pill"
      style={{
        backgroundColor: withAlpha(color, 0.2),
        borderColor: withAlpha(color, 0.6),
      }}
    >
      {status}
    </span>
  );
};

export default StatusPill;

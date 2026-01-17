import { useRef } from 'react';

import { withAlpha } from '../utils/color.js';

const EntityMarker = ({
  entity,
  viewportSize,
  virtualSize,
  onTap,
  onPanUpdate,
}) => {
  const dragState = useRef({
    active: false,
    moved: false,
    lastX: 0,
    lastY: 0,
  });

  const handlePointerDown = (event) => {
    event.stopPropagation();
    dragState.current = {
      active: true,
      moved: false,
      lastX: event.clientX,
      lastY: event.clientY,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event) => {
    if (!dragState.current.active) {
      return;
    }
    event.stopPropagation();
    const dx = event.clientX - dragState.current.lastX;
    const dy = event.clientY - dragState.current.lastY;
    dragState.current.lastX = event.clientX;
    dragState.current.lastY = event.clientY;
    if (Math.abs(dx) + Math.abs(dy) > 1) {
      dragState.current.moved = true;
    }
    onPanUpdate({ dx, dy });
  };

  const handlePointerUp = (event) => {
    if (!dragState.current.active) {
      return;
    }
    event.stopPropagation();
    if (!dragState.current.moved) {
      onTap();
    }
    dragState.current.active = false;
    event.currentTarget.releasePointerCapture(event.pointerId);
  };

  const markerWidth = 150;
  const markerHeight = 70;
  const left = entity.position.dx * viewportSize.width - markerWidth / 2;
  const top = entity.position.dy * viewportSize.height - markerHeight / 2;
  const clampedLeft = Math.min(
    Math.max(left, 8),
    virtualSize.width - markerWidth - 8
  );
  const clampedTop = Math.min(
    Math.max(top, 8),
    virtualSize.height - markerHeight - 8
  );

  return (
    <div
      className="entity-marker"
      style={{
        left: clampedLeft,
        top: clampedTop,
        background: `linear-gradient(135deg, ${withAlpha(
          entity.color,
          0.98
        )}, ${withAlpha(entity.color, 0.68)})`,
        boxShadow: `0 12px 18px ${withAlpha(entity.color, 0.4)}`,
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <div className="entity-marker-title">{entity.name}</div>
      <div className="entity-marker-subtitle">
        {entity.type} - {entity.status}
      </div>
    </div>
  );
};

export default EntityMarker;

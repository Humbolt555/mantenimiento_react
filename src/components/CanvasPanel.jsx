import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';

import CanvasTag from './CanvasTag.jsx';
import EntityMarker from './EntityMarker.jsx';

const MIN_SCALE = 0.5;
const MAX_SCALE = 4.0;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const CanvasPanel = ({ entities, onEdit, onDrag, filterActive }) => {
  const containerRef = useRef(null);
  const viewportRef = useRef(null);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const [transform, setTransform] = useState({
    scale: 1,
    translateX: 0,
    translateY: 0,
  });
  const panState = useRef({ active: false, lastX: 0, lastY: 0 });

  useLayoutEffect(() => {
    if (!containerRef.current) {
      return undefined;
    }
    const element = containerRef.current;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) {
        return;
      }
      const { width, height } = entry.contentRect;
      setContainerSize({ width, height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const { canvasWidth, canvasHeight } = useMemo(() => {
    const maxWidth = containerSize.width;
    const maxHeight = containerSize.height;
    if (!maxWidth || !maxHeight) {
      return { canvasWidth: 0, canvasHeight: 0 };
    }
    const targetRatio = 1.6;
    let width = maxWidth;
    let height = maxHeight;
    if (maxWidth / maxHeight > targetRatio) {
      width = maxHeight * targetRatio;
    } else {
      height = maxWidth / targetRatio;
    }
    return { canvasWidth: width, canvasHeight: height };
  }, [containerSize.height, containerSize.width]);

  const { viewportSize, virtualSize, canPan } = useMemo(() => {
    const maxDx = entities.reduce(
      (acc, entity) => Math.max(acc, entity.position.dx),
      1
    );
    const maxDy = entities.reduce(
      (acc, entity) => Math.max(acc, entity.position.dy),
      1
    );
    const extraPadding = 0.5;
    const maxExtent = 4.0;
    const widthFactor = clamp(maxDx + extraPadding, 1, maxExtent);
    const heightFactor = clamp(maxDy + extraPadding, 1, maxExtent);
    const viewport = { width: canvasWidth, height: canvasHeight };
    const virtual = {
      width: canvasWidth * widthFactor,
      height: canvasHeight * heightFactor,
    };
    return {
      viewportSize: viewport,
      virtualSize: virtual,
      canPan: widthFactor > 1 || heightFactor > 1,
    };
  }, [canvasHeight, canvasWidth, entities]);

  const applyScale = useCallback(
    (scaleDelta, focalPoint) => {
      setTransform((previous) => {
        const nextScale = clamp(previous.scale * scaleDelta, MIN_SCALE, MAX_SCALE);
        if (nextScale === previous.scale) {
          return previous;
        }
        const worldX = (focalPoint.x - previous.translateX) / previous.scale;
        const worldY = (focalPoint.y - previous.translateY) / previous.scale;
        return {
          scale: nextScale,
          translateX: focalPoint.x - worldX * nextScale,
          translateY: focalPoint.y - worldY * nextScale,
        };
      });
    },
    []
  );

  const handleZoomIn = () => {
    applyScale(1.2, { x: viewportSize.width / 2, y: viewportSize.height / 2 });
  };

  const handleZoomOut = () => {
    applyScale(1 / 1.2, { x: viewportSize.width / 2, y: viewportSize.height / 2 });
  };

  const handleReset = () => {
    setTransform({ scale: 1, translateX: 0, translateY: 0 });
  };

  const handlePointerDown = (event) => {
    if (!canPan) {
      return;
    }
    if (event.target.closest('.entity-marker')) {
      return;
    }
    panState.current = {
      active: true,
      lastX: event.clientX,
      lastY: event.clientY,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event) => {
    if (!panState.current.active) {
      return;
    }
    const dx = event.clientX - panState.current.lastX;
    const dy = event.clientY - panState.current.lastY;
    panState.current.lastX = event.clientX;
    panState.current.lastY = event.clientY;
    setTransform((previous) => ({
      ...previous,
      translateX: previous.translateX + dx,
      translateY: previous.translateY + dy,
    }));
  };

  const handlePointerUp = (event) => {
    if (!panState.current.active) {
      return;
    }
    panState.current.active = false;
    event.currentTarget.releasePointerCapture(event.pointerId);
  };

  const handleWheel = (event) => {
    if (!event.ctrlKey && !event.metaKey) {
      return;
    }
    event.preventDefault();
    const rect = viewportRef.current?.getBoundingClientRect();
    if (!rect) {
      return;
    }
    const focal = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
    const delta = event.deltaY < 0 ? 1.1 : 1 / 1.1;
    applyScale(delta, focal);
  };

  const handleEntityDrag = useCallback(
    (id, delta) => {
      if (!viewportSize.width || !viewportSize.height) {
        return;
      }
      const adjustedDelta = {
        dx: delta.dx / transform.scale,
        dy: delta.dy / transform.scale,
      };
      onDrag(id, adjustedDelta, viewportSize);
    },
    [onDrag, transform.scale, viewportSize]
  );

  const accentSize = Math.min(virtualSize.width, virtualSize.height) * 0.72;

  return (
    <div className="canvas-panel" ref={containerRef}>
      <div
        className="canvas-shell"
        style={{ width: canvasWidth, height: canvasHeight }}
      >
        <div
          className="canvas-viewport"
          ref={viewportRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
        >
          <div
            className="canvas-board"
            style={{
              width: virtualSize.width,
              height: virtualSize.height,
              transform: `translate(${transform.translateX}px, ${transform.translateY}px) scale(${transform.scale})`,
            }}
          >
            <div className="canvas-grid" />
            <div
              className="canvas-accent"
              style={{
                width: accentSize,
                height: accentSize,
                marginLeft: accentSize ? -accentSize / 2 : 0,
                marginTop: accentSize ? -accentSize / 2 : 0,
              }}
            />
            {entities.map((entity) => (
              <EntityMarker
                key={entity.id}
                entity={entity}
                viewportSize={viewportSize}
                virtualSize={virtualSize}
                onTap={() => onEdit(entity)}
                onPanUpdate={(delta) => handleEntityDrag(entity.id, delta)}
              />
            ))}
          </div>
        </div>
        <div className="canvas-overlay">
          <CanvasTag
            className="canvas-tag-top"
            text={filterActive ? 'Vista filtrada' : 'Tablero de ubicacion'}
          />
          <CanvasTag
            className="canvas-tag-bottom"
            text="Arrastra para mover - Toca para editar"
            light
          />
          <div className="canvas-controls">
            <button
              type="button"
              className="control-button"
              onClick={handleZoomOut}
              aria-label="Alejar"
              title="Alejar"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <line x1="6" y1="12" x2="18" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
            <button
              type="button"
              className="control-button"
              onClick={handleZoomIn}
              aria-label="Acercar"
              title="Acercar"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <line x1="12" y1="6" x2="12" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <line x1="6" y1="12" x2="18" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
            <button
              type="button"
              className="control-button"
              onClick={handleReset}
              aria-label="Restablecer"
              title="Restablecer"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path
                  d="M6 13a6 6 0 1 0 1.3-3.7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <polyline
                  points="6 4 6 10 12 10"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CanvasPanel;

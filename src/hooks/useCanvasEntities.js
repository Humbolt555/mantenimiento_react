import { useCallback, useEffect, useMemo, useReducer } from 'react';

import { canvasEntitiesRepository } from '../data/canvasEntitiesRepository.js';

const palette = [
  '#5E8B7E',
  '#3A6EA5',
  '#E05F5C',
  '#7F5AF0',
  '#F2A541',
  '#1F7A8C',
];

const initialState = {
  status: 'initial',
  entities: [],
  filterText: '',
};

function reducer(state, action) {
  switch (action.type) {
    case 'LOAD_START':
      return { ...state, status: 'loading' };
    case 'LOAD_SUCCESS':
      return { ...state, status: 'ready', entities: action.entities };
    case 'LOAD_FAILURE':
      return { ...state, status: 'failure' };
    case 'SET_ENTITIES':
      return { ...state, entities: action.entities, status: 'ready' };
    case 'FILTER_CHANGED':
      return { ...state, filterText: action.value };
    default:
      return state;
  }
}

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

export function useCanvasEntities() {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    let active = true;
    dispatch({ type: 'LOAD_START' });
    canvasEntitiesRepository
      .fetchEntities()
      .then((entities) => {
        if (!active) {
          return;
        }
        dispatch({ type: 'LOAD_SUCCESS', entities });
      })
      .catch(() => {
        if (!active) {
          return;
        }
        dispatch({ type: 'LOAD_FAILURE' });
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredEntities = useMemo(() => {
    const query = state.filterText.trim().toLowerCase();
    if (!query) {
      return state.entities;
    }
    return state.entities.filter((entity) => {
      return (
        entity.name.toLowerCase().includes(query) ||
        entity.type.toLowerCase().includes(query) ||
        entity.status.toLowerCase().includes(query) ||
        entity.owner.toLowerCase().includes(query) ||
        entity.notes.toLowerCase().includes(query)
      );
    });
  }, [state.entities, state.filterText]);

  const filterActive = state.filterText.trim().length > 0;

  const addEntity = useCallback(async () => {
    const color = palette[state.entities.length % palette.length];
    const newEntity = {
      id: Date.now().toString(),
      name: `Activo nuevo ${state.entities.length + 1}`,
      type: 'Inspeccion',
      status: 'Planificada',
      owner: 'Sin asignar',
      notes: 'Toca para editar la descripcion.',
      position: { dx: 0.5, dy: 0.5 },
      color,
    };
    const updatedEntities = [...state.entities, newEntity];
    await canvasEntitiesRepository.saveEntities(updatedEntities);
    dispatch({ type: 'SET_ENTITIES', entities: updatedEntities });
    return newEntity;
  }, [state.entities]);

  const updateEntity = useCallback(
    async (entity) => {
      const index = state.entities.findIndex((item) => item.id === entity.id);
      if (index === -1) {
        return;
      }
      const updatedEntities = [...state.entities];
      updatedEntities[index] = entity;
      await canvasEntitiesRepository.saveEntities(updatedEntities);
      dispatch({ type: 'SET_ENTITIES', entities: updatedEntities });
    },
    [state.entities]
  );

  const deleteEntity = useCallback(
    async (id) => {
      const updatedEntities = state.entities.filter((entity) => entity.id !== id);
      if (updatedEntities.length === state.entities.length) {
        return;
      }
      await canvasEntitiesRepository.saveEntities(updatedEntities);
      dispatch({ type: 'SET_ENTITIES', entities: updatedEntities });
    },
    [state.entities]
  );

  const updatePosition = useCallback(
    async (id, delta, canvasSize) => {
      const index = state.entities.findIndex((entity) => entity.id === id);
      if (index === -1) {
        return;
      }
      const entity = state.entities[index];
      const nextDx =
        (entity.position.dx * canvasSize.width + delta.dx) / canvasSize.width;
      const nextDy =
        (entity.position.dy * canvasSize.height + delta.dy) / canvasSize.height;
      const updatedEntity = {
        ...entity,
        position: {
          dx: clamp(nextDx, 0, 4),
          dy: clamp(nextDy, 0, 4),
        },
      };
      const updatedEntities = [...state.entities];
      updatedEntities[index] = updatedEntity;
      await canvasEntitiesRepository.saveEntities(updatedEntities);
      dispatch({ type: 'SET_ENTITIES', entities: updatedEntities });
    },
    [state.entities]
  );

  const setFilterText = useCallback((value) => {
    dispatch({ type: 'FILTER_CHANGED', value });
  }, []);

  return {
    state,
    filteredEntities,
    filterActive,
    actions: {
      addEntity,
      updateEntity,
      deleteEntity,
      updatePosition,
      setFilterText,
    },
  };
}

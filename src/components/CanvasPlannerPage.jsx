import { useState } from 'react';

import CanvasPanel from './CanvasPanel.jsx';
import EntityEditorSheet from './EntityEditorSheet.jsx';
import EntityPanel from './EntityPanel.jsx';
import GlowBlob from './GlowBlob.jsx';
import HeaderSection from './HeaderSection.jsx';

const CanvasPlannerPage = ({
  state,
  filteredEntities,
  filterActive,
  actions,
}) => {
  const [editorEntity, setEditorEntity] = useState(null);

  const handleAdd = async () => {
    const entity = await actions.addEntity();
    setEditorEntity(entity);
  };

  const handleEdit = (entity) => {
    setEditorEntity(entity);
  };

  const handleSave = async (updated) => {
    await actions.updateEntity(updated);
    setEditorEntity(null);
  };

  const handleDelete = async (id) => {
    await actions.deleteEntity(id);
    setEditorEntity(null);
  };

  const handleCancel = () => {
    setEditorEntity(null);
  };

  if (state.status === 'initial' || state.status === 'loading') {
    return (
      <div className="planner-page">
        <div className="page-center">
          <div className="spinner" role="status" aria-label="Cargando" />
        </div>
      </div>
    );
  }

  if (state.status === 'failure') {
    return (
      <div className="planner-page">
        <div className="page-center">
          <p className="page-message">
            No se pudieron cargar las entidades guardadas.
          </p>
        </div>
      </div>
    );
  }

  const totalCount = state.entities.length;
  const filteredCount = filteredEntities.length;

  return (
    <div className="planner-page">
      <GlowBlob className="blob blob-left" size={240} color="#FFD8A8" />
      <GlowBlob className="blob blob-right" size={280} color="#C6E6E2" />
      <div className="planner-content">
        <HeaderSection
          onAdd={handleAdd}
          totalCount={totalCount}
          filteredCount={filteredCount}
        />
        <div className="planner-layout">
          <div className="panel-wrapper">
            <EntityPanel
              filterText={state.filterText}
              totalCount={totalCount}
              filteredCount={filteredCount}
              entities={filteredEntities}
              onFilterChanged={actions.setFilterText}
              onClearFilter={() => actions.setFilterText('')}
              onSelect={handleEdit}
            />
          </div>
          <div className="canvas-wrapper">
            <CanvasPanel
              entities={filteredEntities}
              filterActive={filterActive}
              onEdit={handleEdit}
              onDrag={actions.updatePosition}
            />
          </div>
        </div>
      </div>
      {editorEntity ? (
        <EntityEditorSheet
          entity={editorEntity}
          onSave={handleSave}
          onCancel={handleCancel}
          onDelete={() => handleDelete(editorEntity.id)}
        />
      ) : null}
    </div>
  );
};

export default CanvasPlannerPage;

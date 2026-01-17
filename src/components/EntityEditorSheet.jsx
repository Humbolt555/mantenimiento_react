import { useEffect, useState } from 'react';

const EntityEditorSheet = ({ entity, onSave, onCancel, onDelete }) => {
  const [name, setName] = useState(entity.name);
  const [type, setType] = useState(entity.type);
  const [status, setStatus] = useState(entity.status);
  const [owner, setOwner] = useState(entity.owner);
  const [notes, setNotes] = useState(entity.notes);
  const [error, setError] = useState('');

  useEffect(() => {
    setName(entity.name);
    setType(entity.type);
    setStatus(entity.status);
    setOwner(entity.owner);
    setNotes(entity.notes);
    setError('');
  }, [entity]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!name.trim()) {
      setError('El nombre es obligatorio');
      return;
    }
    onSave({
      ...entity,
      name: name.trim(),
      type: type.trim(),
      status: status.trim(),
      owner: owner.trim(),
      notes: notes.trim(),
    });
  };

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget) {
      onCancel();
    }
  };

  return (
    <div className="sheet-backdrop" onClick={handleBackdropClick}>
      <div className="sheet">
        <form onSubmit={handleSubmit}>
          <div className="sheet-header">
            <span
              className="entity-color"
              style={{ backgroundColor: entity.color }}
            />
            <h3>Editar entidad</h3>
          </div>
          <div className="form-group">
            <label htmlFor="entity-name">Nombre</label>
            <input
              id="entity-name"
              className="text-input"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            {error ? <span className="field-error">{error}</span> : null}
          </div>
          <div className="form-group">
            <label htmlFor="entity-type">Tipo</label>
            <input
              id="entity-type"
              className="text-input"
              value={type}
              onChange={(event) => setType(event.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="entity-status">Estado</label>
            <input
              id="entity-status"
              className="text-input"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="entity-owner">Responsable</label>
            <input
              id="entity-owner"
              className="text-input"
              value={owner}
              onChange={(event) => setOwner(event.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="entity-notes">Descripcion</label>
            <textarea
              id="entity-notes"
              className="text-input"
              rows={3}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
            />
          </div>
          <button className="btn btn-primary full" type="submit">
            Guardar cambios
          </button>
          <button className="btn btn-ghost full" type="button" onClick={onCancel}>
            Cancelar
          </button>
          <button className="btn btn-danger full" type="button" onClick={onDelete}>
            Eliminar entidad
          </button>
        </form>
      </div>
    </div>
  );
};

export default EntityEditorSheet;

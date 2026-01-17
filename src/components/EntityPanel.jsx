import EntityCard from './EntityCard.jsx';

const EntityPanel = ({
  filterText,
  totalCount,
  filteredCount,
  entities,
  onFilterChanged,
  onClearFilter,
  onSelect,
}) => {
  return (
    <div className="entity-panel">
      <div>
        <h2>Panel de entidades</h2>
        <p>
          Filtra la lista para enfocarte en activos criticos.
        </p>
      </div>
      <div className="input-field">
        <span className="input-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" role="img" focusable="false">
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" fill="none" />
            <line
              x1="16.5"
              y1="16.5"
              x2="21"
              y2="21"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <input
          className="text-input"
          type="text"
          placeholder="Buscar nombre, tipo, responsable, estado o descripcion"
          value={filterText}
          onChange={(event) => onFilterChanged(event.target.value)}
        />
        {filterText ? (
          <button
            className="clear-button"
            type="button"
            onClick={onClearFilter}
            aria-label="Limpiar filtro"
          >
            x
          </button>
        ) : null}
      </div>
      <p className="panel-count">
        Mostrando {filteredCount} de {totalCount} entidades
      </p>
      <div className="entity-list">
        {entities.map((entity) => (
          <EntityCard key={entity.id} entity={entity} onSelect={onSelect} />
        ))}
      </div>
    </div>
  );
};

export default EntityPanel;

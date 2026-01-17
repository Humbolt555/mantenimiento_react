import StatusPill from './StatusPill.jsx';

const EntityCard = ({ entity, onSelect }) => {
  return (
    <button type="button" className="entity-card" onClick={() => onSelect(entity)}>
      <div className="entity-card-header">
        <span className="entity-color" style={{ backgroundColor: entity.color }} />
        <span className="entity-title">{entity.name}</span>
        <StatusPill status={entity.status} />
      </div>
      <div className="entity-meta">{entity.type} - {entity.owner}</div>
      <div className="entity-notes">{entity.notes}</div>
    </button>
  );
};

export default EntityCard;

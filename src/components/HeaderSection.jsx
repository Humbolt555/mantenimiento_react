import InfoChip from './InfoChip.jsx';

const HeaderSection = ({ onAdd, totalCount, filteredCount }) => {
  return (
    <div className="header-section">
      <div className="header-copy">
        <h1>Mantenimiento Panoramic</h1>
        <p>
          Arrastra tarjetas para ubicar entidades. Toca un marcador para editar.
        </p>
        <div className="info-chip-row">
          <InfoChip
            label={`Total: ${totalCount}`}
            color="rgba(12, 59, 74, 0.12)"
            textColor="var(--color-primary)"
          />
          <InfoChip
            label={`Visibles: ${filteredCount}`}
            color="rgba(224, 107, 60, 0.2)"
            textColor="var(--color-secondary)"
          />
        </div>
      </div>
      <button className="btn btn-primary" type="button" onClick={onAdd}>
        <span className="btn-icon">+</span>
        Agregar entidad
      </button>
    </div>
  );
};

export default HeaderSection;

const InfoChip = ({ label, color, textColor }) => {
  return (
    <span className="info-chip" style={{ backgroundColor: color, color: textColor }}>
      {label}
    </span>
  );
};

export default InfoChip;

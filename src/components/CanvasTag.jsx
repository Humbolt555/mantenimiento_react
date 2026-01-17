const CanvasTag = ({ text, light = false, className = '' }) => {
  const classes = `canvas-tag ${light ? 'canvas-tag-light' : ''} ${className}`
    .trim()
    .replace(/\s+/g, ' ');
  return <span className={classes}>{text}</span>;
};

export default CanvasTag;

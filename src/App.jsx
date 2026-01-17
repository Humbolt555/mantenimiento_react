import CanvasPlannerPage from './components/CanvasPlannerPage.jsx';
import { useCanvasEntities } from './hooks/useCanvasEntities.js';

const App = () => {
  const { state, filteredEntities, filterActive, actions } = useCanvasEntities();

  return (
    <CanvasPlannerPage
      state={state}
      filteredEntities={filteredEntities}
      filterActive={filterActive}
      actions={actions}
    />
  );
};

export default App;

import { Navigate, Route, Routes } from 'react-router-dom';
import { useAppSelector } from './app/hooks';
import { Header } from './components/Header';
import { WinnerBanner } from './components/WinnerBanner';
import {
  selectHasActiveCars,
  selectRaceState,
} from './features/race/raceSlice';
import { GaragePage } from './pages/GaragePage';
import { WinnersPage } from './pages/WinnersPage';

const App = () => {
  const locked = useAppSelector(selectHasActiveCars);
  const race = useAppSelector(selectRaceState);

  return (
    <div className="app-shell">
      <WinnerBanner winner={race.winner} />
      <Header locked={locked} />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Navigate to="/garage" replace />} />
          <Route path="/garage" element={<GaragePage />} />
          <Route path="/winners" element={<WinnersPage />} />
        </Routes>
      </main>
      <footer className="app-footer">
        Backend endpoint: <code>http://127.0.0.1:3000</code>
      </footer>
    </div>
  );
};

export default App;

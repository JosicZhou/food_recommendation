import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/common/Navbar';
import MusicPlayer from './components/MusicPlayer/MusicPlayer';
import HomePage from './pages/HomePage';
import MapPage from './pages/MapPage';
import RankingPage from './pages/RankingPage';
import RecommendPage from './pages/RecommendPage';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app">
        <Navbar />
        <MusicPlayer />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/recommend" element={<RecommendPage />} />
          <Route path="/ranking" element={<RankingPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;

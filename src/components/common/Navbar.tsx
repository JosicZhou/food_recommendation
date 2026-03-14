import { Link, useLocation } from 'react-router-dom';
import './Navbar.css';

const Navbar = () => {
  const location = useLocation();

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">🍜</span>
          <span className="brand-text">大学城美食</span>
        </Link>
        <div className="navbar-menu">
          <Link to="/" className={`nav-item ${location.pathname === '/' ? 'active' : ''}`}>
            首页
          </Link>
          <Link to="/map" className={`nav-item ${location.pathname === '/map' ? 'active' : ''}`}>
            地图
          </Link>
          <Link to="/recommend" className={`nav-item ${location.pathname === '/recommend' ? 'active' : ''}`}>
            推荐
            <span className="nav-ai-badge">AI</span>
          </Link>
          <Link to="/ranking" className={`nav-item ${location.pathname === '/ranking' ? 'active' : ''}`}>
            排行
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

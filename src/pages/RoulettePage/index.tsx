import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { mockRestaurants } from '../../data/mockRestaurants';
import './RoulettePage.css';

const RoulettePage = () => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedRestaurant, setSelectedRestaurant] = useState<string | null>(null);
  const [hasSpun, setHasSpun] = useState(false);
  const [rouletteType, setRouletteType] = useState<'food' | 'drink'>('food');
  const navigate = useNavigate();

  const foodRestaurants = mockRestaurants.filter(r => r.cuisine !== '奶茶');
  const drinkRestaurants = mockRestaurants.filter(r => r.cuisine === '奶茶');

  const handleSpin = () => {
    if (isSpinning) return;

    setIsSpinning(true);
    setSelectedRestaurant(null);
    setHasSpun(false);

    setTimeout(() => {
      const restaurants = rouletteType === 'food' ? foodRestaurants : drinkRestaurants;
      const randomIndex = Math.floor(Math.random() * restaurants.length);
      setSelectedRestaurant(restaurants[randomIndex].id);
      setIsSpinning(false);
      setHasSpun(true);
    }, 3000);
  };

  const getSelectedRestaurantData = () => {
    if (!selectedRestaurant) return null;
    return mockRestaurants.find(r => r.id === selectedRestaurant);
  };

  const selectedData = getSelectedRestaurantData();

  return (
    <div className="roulette-page">
      <div className="roulette-content">
        {/* 标题区域 */}
        <div className="title-area">
          <span className="title-emoji">🎡</span>
          <h1>今天吃什么？</h1>
          <p>让转盘帮你决定吧~</p>
        </div>

        {/* 转盘容器 */}
        <div className={`wheel-container ${isSpinning ? 'spinning' : ''}`}>
          {isSpinning ? (
            <>
              <span className="wheel-emoji">🍜</span>
              <div className="wheel-text">转转转...</div>
            </>
          ) : selectedData ? (
            <>
              <span className="wheel-emoji">🍜</span>
              <h2 className="wheel-name">{selectedData.name}</h2>
              <p className="wheel-desc">{selectedData.description}</p>
            </>
          ) : (
            <>
              <span className="wheel-emoji">🍜</span>
              <h2 className="wheel-name">川味轩</h2>
              <p className="wheel-desc">正宗川菜 · 麻辣鲜香</p>
            </>
          )}
        </div>

        {/* 切换按钮 */}
        <div className="switch-buttons">
          <button
            className={`switch-btn ${rouletteType === 'food' ? 'active' : ''}`}
            onClick={() => setRouletteType('food')}
          >
            <span>🍱</span>
            <span>美食</span>
          </button>
          <button
            className={`switch-btn ${rouletteType === 'drink' ? 'active' : ''}`}
            onClick={() => setRouletteType('drink')}
          >
            <span>🧋</span>
            <span>饮料</span>
          </button>
        </div>

        {/* 开始按钮 */}
        <button
          className="spin-button"
          onClick={handleSpin}
          disabled={isSpinning}
        >
          <span className="spin-btn-icon">🎲</span>
          <span className="spin-btn-text">{isSpinning ? '转动中...' : '开始'}</span>
        </button>

        {/* 转盘结束后引导区域 */}
        {hasSpun && !isSpinning && (
          <div className="guidance-section">
            <p className="guidance-text">不满意？</p>
            <button
              className="guidance-btn"
              onClick={() => navigate('/')}
            >
              <span>🗺️</span>
              <span>查看更多</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RoulettePage;

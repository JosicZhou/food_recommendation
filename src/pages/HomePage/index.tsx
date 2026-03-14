import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AMapLoader from '@amap/amap-jsapi-loader';
import './HomePage.css';

// 五所高校中心点
const CAMPUS_CENTERS: [number, number][] = [
  [113.4016, 23.0467],
  [113.4036, 23.0475],
  [113.3847, 23.0462],
  [113.3997, 23.0432],
  [113.3909, 23.0501],
];

interface Restaurant {
  id: string;
  name: string;
  type: string;
  emoji: string;
  location?: { lng: number; lat: number };
}

// 静态美食数据
const STATIC_FOODS: Restaurant[] = [
  { id: 'f1', name: '川味轩', type: '川菜', emoji: '🍜' },
  { id: 'f2', name: '粤味茶餐厅', type: '粤菜', emoji: '🍛' },
  { id: 'f3', name: '兰州拉面', type: '面食', emoji: '🍜' },
  { id: 'f4', name: '海底捞火锅', type: '火锅', emoji: '🍲' },
  { id: 'f5', name: '味千拉面', type: '日料', emoji: '🍣' },
  { id: 'f6', name: '老乡鸡', type: '快餐', emoji: '🍔' },
  { id: 'f7', name: '黄焖鸡米饭', type: '中餐', emoji: '🍛' },
  { id: 'f8', name: '沙县小吃', type: '小吃', emoji: '🍜' },
  { id: 'f9', name: '必胜客', type: '西餐', emoji: '🍝' },
  { id: 'f10', name: '肯德基', type: '快餐', emoji: '🍔' },
  { id: 'f11', name: '麦当劳', type: '快餐', emoji: '🍔' },
  { id: 'f12', name: '烤肉季', type: '烧烤', emoji: '🔥' },
  { id: 'f13', name: '云南过桥米线', type: '米线', emoji: '🍜' },
  { id: 'f14', name: '东北饺子馆', type: '饺子', emoji: '🥟' },
  { id: 'f15', name: '重庆小面', type: '面食', emoji: '🍜' },
];

// 静态饮料数据
const STATIC_DRINKS: Restaurant[] = [
  { id: 'd1', name: '喜茶', type: '奶茶', emoji: '🧋' },
  { id: 'd2', name: '奈雪的茶', type: '奶茶', emoji: '🧋' },
  { id: 'd3', name: '蜜雪冰城', type: '奶茶', emoji: '🧋' },
  { id: 'd4', name: '星巴克', type: '咖啡', emoji: '☕' },
  { id: 'd5', name: '瑞幸咖啡', type: '咖啡', emoji: '☕' },
  { id: 'd6', name: '库迪咖啡', type: '咖啡', emoji: '☕' },
  { id: 'd7', name: '茶百道', type: '奶茶', emoji: '🧋' },
  { id: 'd8', name: '古茗', type: '奶茶', emoji: '🧋' },
  { id: 'd9', name: '书亦烧仙草', type: '奶茶', emoji: '🧋' },
  { id: 'd10', name: '益禾堂', type: '奶茶', emoji: '🧋' },
  { id: 'd11', name: '霸王茶姬', type: '奶茶', emoji: '🧋' },
  { id: 'd12', name: 'CoCo都可', type: '奶茶', emoji: '🧋' },
  { id: 'd13', name: '一点点', type: '奶茶', emoji: '🧋' },
  { id: 'd14', name: '幸运咖', type: '咖啡', emoji: '☕' },
  { id: 'd15', name: '太平洋咖啡', type: '咖啡', emoji: '☕' },
];

// 根据类型返回 emoji
function getEmojiByType(type: string, name = ''): string {
  const t = type + name;
  if (t.includes('奶茶') || t.includes('茶饮')) return '🧋';
  if (t.includes('咖啡')) return '☕';
  if (t.includes('蛋糕') || t.includes('甜品')) return '🍰';
  if (t.includes('火锅')) return '🍲';
  if (t.includes('日本') || t.includes('寿司')) return '🍣';
  if (t.includes('烧烤')) return '🔥';
  if (t.includes('面') || t.includes('粉')) return '🍜';
  if (t.includes('快餐') || t.includes('汉堡')) return '🍔';
  if (t.includes('炒饭') || t.includes('中餐')) return '🍛';
  if (t.includes('西餐') || t.includes('披萨')) return '🍝';
  return '🍽️';
}

const HomePage = () => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [hasSpun, setHasSpun] = useState(false);
  const [rouletteType, setRouletteType] = useState<'food' | 'drink'>('food');
  const [showGuidance, setShowGuidance] = useState(false);
  const navigate = useNavigate();

  const foodList = STATIC_FOODS;
  const drinkList = STATIC_DRINKS;

  const handleSpin = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setSelectedRestaurant(null);
    setHasSpun(false);
    setShowGuidance(false);

    setTimeout(() => {
      const list = rouletteType === 'food' ? foodList : drinkList;
      if (list.length > 0) {
        const pick = list[Math.floor(Math.random() * list.length)];
        setSelectedRestaurant(pick);
        setHasSpun(true);
        // 延迟显示引导气泡
        setTimeout(() => setShowGuidance(true), 500);
      }
      setIsSpinning(false);
    }, 3000);
  };

  const handleTypeChange = (type: 'food' | 'drink') => {
    setRouletteType(type);
    setSelectedRestaurant(null);
    setHasSpun(false);
    setShowGuidance(false);
  };

  const handleNavigate = () => {
    if (selectedRestaurant) {
      // 静态数据没有坐标，直接搜索店名
      window.open(
        `https://uri.amap.com/search?keyword=${encodeURIComponent(selectedRestaurant.name)}&city=广州`,
        '_blank'
      );
    }
  };

  return (
    <div className="home-page">
      {/* 插画背景 */}
      <div className="home-bg" />

      {/* 底部版权栏 */}
      <div className="home-footer">
        <span>🌱</span>
        <span>Copyright © 2024 Zhou Jing</span>
        <span>🌿</span>
        <span>josic20020903@outlook.com</span>
        <span>🌱</span>
      </div>

      {/* 中心转盘卡片 */}
      <div className="home-card">
        {/* 标题 */}
        <div className="home-title">
          <span className="home-title-emoji">🎡</span>
          <h1>今天吃什么？</h1>
          <p>让转盘帮你决定吧~</p>
        </div>

        {/* 转盘 */}
        <div className={`home-wheel ${isSpinning ? 'spinning' : ''}`}>
          {isSpinning ? (
            <>
              <span className="home-wheel-emoji">🍜</span>
              <p className="home-wheel-spinning">转转转...</p>
            </>
          ) : selectedRestaurant ? (
            <>
              <span className="home-wheel-emoji">{selectedRestaurant.emoji}</span>
              <h2 className="home-wheel-name">{selectedRestaurant.name}</h2>
              <p className="home-wheel-desc">{selectedRestaurant.type}</p>
            </>
          ) : (
            <>
              <span className="home-wheel-emoji">🍜</span>
              <h2 className="home-wheel-name">开始转盘</h2>
              <p className="home-wheel-desc">点击下方按钮</p>
            </>
          )}
        </div>

        {/* 分类切换 */}
        <div className="home-switch">
          <button
            className={`home-switch-btn ${rouletteType === 'food' ? 'active' : ''}`}
            onClick={() => handleTypeChange('food')}
          >
            <span>🍱</span><span>美食</span>
          </button>
          <button
            className={`home-switch-btn ${rouletteType === 'drink' ? 'active' : ''}`}
            onClick={() => handleTypeChange('drink')}
          >
            <span>🧋</span><span>饮料</span>
          </button>
        </div>

        {/* 开始按钮 */}
        <button className="home-spin-btn" onClick={handleSpin} disabled={isSpinning}>
          <span className="home-spin-icon">🎲</span>
          <span>{isSpinning ? '转动中...' : '开始'}</span>
        </button>

        {/* 引导气泡 */}
        {showGuidance && hasSpun && !isSpinning && (
          <div className="home-bubble-wrap">
            <div className="home-bubble">
              <button className="home-bubble-close" onClick={() => setShowGuidance(false)}>✕</button>
              <p className="home-bubble-text">不满意？试试这些~</p>
              <div className="home-bubble-btns">
                <button className="home-bubble-btn" onClick={handleSpin}>
                  <span>🎲</span> 再转一次
                </button>
                <button className="home-bubble-btn" onClick={handleNavigate}>
                  <span>🧭</span> 导航去这
                </button>
                <button className="home-bubble-btn" onClick={() => navigate('/map')}>
                  <span>🗺️</span> 查看更多
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;

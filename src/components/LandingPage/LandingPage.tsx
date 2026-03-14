import { useState, useEffect } from 'react';
import './LandingPage.css';

interface LandingPageProps {
  onExplore: () => void;
}

const LandingPage = ({ onExplore }: LandingPageProps) => {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    if (isExiting) {
      const timer = setTimeout(() => onExplore(), 600);
      return () => clearTimeout(timer);
    }
  }, [isExiting, onExplore]);

  const handleStart = () => {
    setIsExiting(true);
  };

  return (
    <div className={`landing-page ${isExiting ? 'exiting' : ''}`}>
      {/* 插画背景 */}
      <div className="landing-bg" />

      {/* 底部草地装饰 */}
      <div className="landing-grass">
        🌱🌿🌱🌿🌱🌿🌱🌿🌱🌿🌱🌿🌱🌿🌱🌿🌱🌿🌱🌿
      </div>

      {/* 左下角店铺 */}
      <img className="deco-shop-left"  src="/images/generated-1773489575609.png" alt="" />
      {/* 右下角店铺 */}
      <img className="deco-shop-right" src="/images/generated-1773489597811.png" alt="" />
      {/* 树 */}
      <img className="deco-tree-left"  src="/images/generated-1773489611884.png" alt="" />
      <img className="deco-tree-right" src="/images/generated-1773489628157.png" alt="" />

      {/* 导航栏 */}
      <nav className="landing-nav">
        <div className="landing-nav-logo">
          <span>🍜</span>
          <span>大学城美食</span>
        </div>
        <div className="landing-nav-links">
          <span>地图</span>
          <span className="active">转盘</span>
          <span>推荐</span>
          <span>排行</span>
        </div>
      </nav>

      {/* 中心转盘卡片 */}
      <div className="landing-card">
        {/* 标题 */}
        <div className="landing-card-title">
          <h1>今天吃什么？</h1>
          <p>让转盘帮你决定吧~</p>
        </div>

        {/* 转盘圆圈 */}
        <div className="landing-wheel">
          <span className="landing-wheel-emoji">🍜</span>
          <h2>川味轩</h2>
          <p>正宗川菜 · 麻辣鲜香</p>
        </div>

        {/* 分类切换 */}
        <div className="landing-switch">
          <button className="landing-switch-btn active">
            <span>🍱</span><span>美食</span>
          </button>
          <button className="landing-switch-btn">
            <span>🧋</span><span>饮料</span>
          </button>
        </div>

        {/* 开始按钮 */}
        <button className="landing-start-btn" onClick={handleStart}>
          <span>🎲</span>
          <span>开始探索</span>
        </button>
      </div>

      {/* 退出遮罩 */}
      {isExiting && <div className="landing-exit-mask" />}
    </div>
  );
};

export default LandingPage;

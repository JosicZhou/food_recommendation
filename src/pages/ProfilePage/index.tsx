import { useState, useEffect } from 'react';
import { mockRestaurants } from '../../data/mockRestaurants';
import { getFavorites, getBrowseHistory, getLocalReviews } from '../../utils/storage';
import './ProfilePage.css';

const ProfilePage = () => {
  const [activeTab, setActiveTab] = useState<'favorites' | 'history' | 'reviews'>('favorites');
  const [favorites, setFavorites] = useState(getFavorites());
  const [history, setHistory] = useState(getBrowseHistory());
  const [reviews, setReviews] = useState(getLocalReviews());

  useEffect(() => {
    // 刷新数据
    setFavorites(getFavorites());
    setHistory(getBrowseHistory());
    setReviews(getLocalReviews());
  }, [activeTab]);

  const getRestaurantById = (id: string) => {
    return mockRestaurants.find(r => r.id === id);
  };

  const favoriteRestaurants = favorites
    .map(f => getRestaurantById(f.restaurantId))
    .filter(Boolean);

  const historyRestaurants = history
    .map(h => getRestaurantById(h.restaurantId))
    .filter(Boolean);

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div className="profile-avatar">👤</div>
        <h1>我的美食档案</h1>
        <p>记录你的美食足迹</p>
      </div>

      <div className="profile-tabs">
        <button
          className={`tab-btn ${activeTab === 'favorites' ? 'active' : ''}`}
          onClick={() => setActiveTab('favorites')}
        >
          ❤️ 我的收藏 ({favorites.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          🕛 浏览记录 ({history.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'reviews' ? 'active' : ''}`}
          onClick={() => setActiveTab('reviews')}
        >
          💬 我的评论 ({reviews.length})
        </button>
      </div>

      <div className="profile-content">
        {activeTab === 'favorites' && (
          <div className="favorites-section">
            {favoriteRestaurants.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">❤️</div>
                <p>还没有收藏任何餐厅</p>
                <p className="empty-hint">去地图页面发现美食吧！</p>
              </div>
            ) : (
              <div className="restaurant-grid">
                {favoriteRestaurants.map(restaurant => (
                  <div key={restaurant!.id} className="profile-restaurant-card">
                    <div className="card-img">
                      <img src={restaurant!.image} alt={restaurant!.name} />
                    </div>
                    <div className="card-body">
                      <h3>{restaurant!.name}</h3>
                      <p>{restaurant!.description}</p>
                      <div className="card-footer">
                        <span>⭐ {restaurant!.rating}</span>
                        <span>💰 ¥{restaurant!.avgPrice}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="history-section">
            {historyRestaurants.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🕛</div>
                <p>还没有浏览记录</p>
                <p className="empty-hint">开始探索美食地图吧！</p>
              </div>
            ) : (
              <div className="history-list">
                {historyRestaurants.map((restaurant, index) => (
                  <div key={`${restaurant!.id}-${index}`} className="history-item">
                    <div className="history-img">
                      <img src={restaurant!.image} alt={restaurant!.name} />
                    </div>
                    <div className="history-info">
                      <h4>{restaurant!.name}</h4>
                      <p>{restaurant!.cuisine} · {restaurant!.location.campus}</p>
                      <div className="history-meta">
                        <span>⭐ {restaurant!.rating}</span>
                        <span>💰 ¥{restaurant!.avgPrice}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="reviews-section">
            {reviews.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">💬</div>
                <p>还没有发表评论</p>
                <p className="empty-hint">去榜单页面分享你的想法吧！</p>
              </div>
            ) : (
              <div className="reviews-list">
                {reviews.map(review => {
                  const restaurant = getRestaurantById(review.restaurantId);
                  return (
                    <div key={review.id} className="review-item">
                      <div className="review-header">
                        <h4>{restaurant?.name || '未知餐厅'}</h4>
                        <span className="review-rating">⭐ {review.rating}</span>
                      </div>
                      <p className="review-content">{review.content}</p>
                      <div className="review-footer">
                        <span>{review.campus}</span>
                        <span>{new Date(review.timestamp).toLocaleDateString()}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;

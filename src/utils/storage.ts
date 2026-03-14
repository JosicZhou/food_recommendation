import type { Favorite, BrowseHistory, Review } from '../types';

const FAVORITES_KEY = 'food_map_favorites';
const HISTORY_KEY = 'food_map_history';
const REVIEWS_KEY = 'food_map_reviews';

// 收藏相关
export const getFavorites = (): Favorite[] => {
  const data = localStorage.getItem(FAVORITES_KEY);
  return data ? JSON.parse(data) : [];
};

export const addFavorite = (restaurantId: string): void => {
  const favorites = getFavorites();
  if (!favorites.find(f => f.restaurantId === restaurantId)) {
    favorites.push({ restaurantId, timestamp: Date.now() });
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }
};

export const removeFavorite = (restaurantId: string): void => {
  const favorites = getFavorites().filter(f => f.restaurantId !== restaurantId);
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
};

export const isFavorite = (restaurantId: string): boolean => {
  return getFavorites().some(f => f.restaurantId === restaurantId);
};

// 浏览记录相关
export const getBrowseHistory = (): BrowseHistory[] => {
  const data = localStorage.getItem(HISTORY_KEY);
  return data ? JSON.parse(data) : [];
};

export const addBrowseHistory = (restaurantId: string): void => {
  let history = getBrowseHistory();
  // 移除旧记录
  history = history.filter(h => h.restaurantId !== restaurantId);
  // 添加新记录到开头
  history.unshift({ restaurantId, timestamp: Date.now() });
  // 只保留最近50条
  history = history.slice(0, 50);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
};

// 评论相关
export const getLocalReviews = (): Review[] => {
  const data = localStorage.getItem(REVIEWS_KEY);
  return data ? JSON.parse(data) : [];
};

export const addLocalReview = (review: Review): void => {
  const reviews = getLocalReviews();
  reviews.push(review);
  localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
};

export const getReviewsByRestaurant = (restaurantId: string): Review[] => {
  return getLocalReviews().filter(r => r.restaurantId === restaurantId);
};

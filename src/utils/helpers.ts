import type { Restaurant, FilterOptions } from '../types';

// 计算两点之间的距离（米）
export const calculateDistance = (
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number => {
  const R = 6371e3; // 地球半径（米）
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lng2 - lng1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};

// 根据筛选条件过滤餐厅
export const filterRestaurants = (
  restaurants: Restaurant[],
  filters: FilterOptions,
  userLocation?: { lat: number; lng: number }
): Restaurant[] => {
  return restaurants.filter(restaurant => {
    // 距离筛选
    if (filters.distance && userLocation) {
      const distance = calculateDistance(
        userLocation.lat,
        userLocation.lng,
        restaurant.location.lat,
        restaurant.location.lng
      );
      if (distance > filters.distance) return false;
    }

    // 评分筛选
    if (filters.rating && restaurant.rating < filters.rating) {
      return false;
    }

    // 价格筛选
    if (filters.maxPrice && restaurant.avgPrice > filters.maxPrice) {
      return false;
    }

    // 菜系筛选
    if (filters.cuisine && filters.cuisine !== '全部' && restaurant.cuisine !== filters.cuisine) {
      return false;
    }

    // 校区筛选
    if (filters.campus && restaurant.location.campus !== filters.campus) {
      return false;
    }

    return true;
  });
};

// 格式化距离显示
export const formatDistance = (meters: number): string => {
  if (meters < 1000) {
    return `${Math.round(meters)}m`;
  }
  return `${(meters / 1000).toFixed(1)}km`;
};

// 生成随机推荐
export const getRandomRestaurants = (
  restaurants: Restaurant[],
  count: number = 3
): Restaurant[] => {
  const shuffled = [...restaurants].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
};

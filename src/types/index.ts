// 餐厅类型定义
export interface Restaurant {
  id: string;
  name: string;
  cuisine: string; // 菜系
  location: {
    lat: number;
    lng: number;
    address: string;
    campus: string; // 所属校区
  };
  rating: number; // 评分
  avgPrice: number; // 人均价格
  distance?: number; // 距离（米）
  image: string;
  description: string;
  tags: string[];
  reviews: Review[];
}

// 评论类型
export interface Review {
  id: string;
  restaurantId: string;
  content: string;
  rating: number;
  timestamp: number;
  campus: string;
}

// 校区类型
export type Campus = '中山大学' | '华南理工大学' | '广东外语外贸大学' | '广州大学' | '华南师范大学';

// 筛选条件
export interface FilterOptions {
  distance?: number; // 距离范围（米）
  rating?: number; // 最低评分
  maxPrice?: number; // 最高人均
  cuisine?: string; // 菜系
  campus?: Campus; // 校区
}

// 收藏项
export interface Favorite {
  restaurantId: string;
  timestamp: number;
}

// 浏览记录
export interface BrowseHistory {
  restaurantId: string;
  timestamp: number;
}

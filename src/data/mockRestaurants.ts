import type { Restaurant } from '../types';

// 模拟餐厅数据
export const mockRestaurants: Restaurant[] = [
  {
    id: '1',
    name: '川味轩',
    cuisine: '川菜',
    location: {
      lat: 23.0489,
      lng: 113.3950,
      address: '广州大学城中环西路',
      campus: '中山大学'
    },
    rating: 4.5,
    avgPrice: 35,
    image: 'https://via.placeholder.com/300x200?text=川味轩',
    description: '正宗川菜，麻辣鲜香，推荐水煮鱼和麻婆豆腐',
    tags: ['川菜', '辣', '人气'],
    reviews: [
      {
        id: 'r1',
        restaurantId: '1',
        content: '水煮鱼超级好吃！',
        rating: 5,
        timestamp: Date.now() - 86400000,
        campus: '中山大学'
      }
    ]
  },
  {
    id: '2',
    name: '喜茶',
    cuisine: '奶茶',
    location: {
      lat: 23.0520,
      lng: 113.3980,
      address: '广州大学城贝岗村',
      campus: '华南理工大学'
    },
    rating: 4.8,
    avgPrice: 25,
    image: 'https://via.placeholder.com/300x200?text=喜茶',
    description: '新鲜水果茶，推荐多肉葡萄和芝芝莓莓',
    tags: ['奶茶', '网红', '清爽'],
    reviews: [
      {
        id: 'r2',
        restaurantId: '2',
        content: '多肉葡萄yyds！',
        rating: 5,
        timestamp: Date.now() - 172800000,
        campus: '华南理工大学'
      }
    ]
  },
  {
    id: '3',
    name: '兰州拉面',
    cuisine: '面食',
    location: {
      lat: 23.0450,
      lng: 113.3920,
      address: '广州大学城南亭村',
      campus: '广东外语外贸大学'
    },
    rating: 4.2,
    avgPrice: 18,
    image: 'https://via.placeholder.com/300x200?text=兰州拉面',
    description: '手工拉面，汤鲜味美，性价比高',
    tags: ['面食', '实惠', '快餐'],
    reviews: [
      {
        id: 'r3',
        restaurantId: '3',
        content: '便宜又好吃，学生党首选',
        rating: 4,
        timestamp: Date.now() - 259200000,
        campus: '广东外语外贸大学'
      }
    ]
  },
  {
    id: '4',
    name: '海底捞',
    cuisine: '火锅',
    location: {
      lat: 23.0500,
      lng: 113.3900,
      address: '广州大学城中心区',
      campus: '广州大学'
    },
    rating: 4.7,
    avgPrice: 80,
    image: 'https://via.placeholder.com/300x200?text=海底捞',
    description: '服务一流的火锅店，学生有优惠',
    tags: ['火锅', '服务好', '聚餐'],
    reviews: [
      {
        id: 'r4',
        restaurantId: '4',
        content: '服务太好了，生日还送长寿面',
        rating: 5,
        timestamp: Date.now() - 345600000,
        campus: '广州大学'
      }
    ]
  },
  {
    id: '5',
    name: '粤味茶餐厅',
    cuisine: '粤菜',
    location: {
      lat: 23.0470,
      lng: 113.3970,
      address: '广州大学城北亭村',
      campus: '华南师范大学'
    },
    rating: 4.3,
    avgPrice: 40,
    image: 'https://via.placeholder.com/300x200?text=粤味茶餐厅',
    description: '地道粤菜，推荐白切鸡和艇仔粥',
    tags: ['粤菜', '地道', '早茶'],
    reviews: [
      {
        id: 'r5',
        restaurantId: '5',
        content: '白切鸡很嫩，粥也好喝',
        rating: 4,
        timestamp: Date.now() - 432000000,
        campus: '华南师范大学'
      }
    ]
  }
];

// 菜系列表
export const cuisineTypes = [
  '全部',
  '川菜',
  '粤菜',
  '火锅',
  '奶茶',
  '面食',
  '简餐',
  '烧烤',
  '日料',
  '西餐'
];

// 校区列表
export const campusList = [
  '中山大学',
  '华南理工大学',
  '广东外语外贸大学',
  '广州大学',
  '华南师范大学'
];

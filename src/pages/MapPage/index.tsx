import { useEffect, useRef, useState, useCallback } from 'react';
import AMapLoader from '@amap/amap-jsapi-loader';
import './MapPage.css';

// 广州大学城整体中心（用于初始视野）
const UNIV_TOWN_CENTER: [number, number] = [113.3970, 23.0475];

// 五所高校配置（名称 + 坐标）
const CAMPUSES = [
  { name: '全部学校',       center: null                    as [number,number] | null },
  { name: '中山大学',       center: [113.4016, 23.0467]     as [number,number] },
  { name: '华南理工大学',   center: [113.4036, 23.0475]     as [number,number] },
  { name: '广东外语外贸大学', center: [113.3847, 23.0462]   as [number,number] },
  { name: '广州大学',       center: [113.3997, 23.0432]     as [number,number] },
  { name: '华南师范大学',   center: [113.3909, 23.0501]     as [number,number] },
];

// 搜索时使用的坐标列表（全部 = 五所学校，单校 = 只用该校坐标）
const ALL_CAMPUS_CENTERS = CAMPUSES.slice(1).map(c => c.center as [number, number]);

const SEARCH_RADIUS = 3000; // 单校区 3km，足够覆盖校园及周边

// 分类配置：poiType 必须是单一类型码，defaultKeyword 精确匹配细分品类
const CATEGORIES = [
  { label: '全部',    emoji: '🗺️', poiType: '050000', defaultKeyword: '',  color: '#FF6B9D' },
  { label: '餐厅',    emoji: '🍜', poiType: '050100', defaultKeyword: '',  color: '#FF6B9D' },
  { label: '奶茶甜品', emoji: '🧋', poiType: '050400', defaultKeyword: '',  color: '#4A90D9' },
  { label: '咖啡',    emoji: '☕', poiType: '050500', defaultKeyword: '',  color: '#8B5E3C' },
  { label: '快餐',    emoji: '🥡', poiType: '050300', defaultKeyword: '',  color: '#9B59B6' },
  { label: '便利店',  emoji: '🏪', poiType: '',        defaultKeyword: '便利店', color: '#27AE60' },
];

// 根据 POI 名称和类型返回 emoji
function getEmojiByType(type: string, name = ''): string {
  const t = type + name;
  if (t.includes('奶茶') || t.includes('茶饮') || t.includes('贡茶') || t.includes('喜茶') || t.includes('霸王茶') || t.includes('蜜雪')) return '🧋';
  if (t.includes('咖啡') || t.includes('星巴克') || t.includes('瑞幸') || t.includes('库迪')) return '☕';
  if (t.includes('蛋糕') || t.includes('甜品') || t.includes('烘焙') || t.includes('面包')) return '🍰';
  if (t.includes('火锅') || t.includes('串串') || t.includes('冒菜')) return '🍲';
  if (t.includes('日本') || t.includes('寿司') || t.includes('日料') || t.includes('拉面')) return '🍣';
  if (t.includes('烧烤') || t.includes('炭烤') || t.includes('烤肉')) return '🔥';
  if (t.includes('面') || t.includes('粉') || t.includes('米线')) return '🍜';
  if (t.includes('快餐') || t.includes('汉堡') || t.includes('麦当劳') || t.includes('肯德基')) return '🍔';
  if (t.includes('便利') || t.includes('超市') || t.includes('全家') || t.includes('711') || t.includes('罗森')) return '🏪';
  if (t.includes('炒饭') || t.includes('炒菜') || t.includes('中餐')) return '🍛';
  if (t.includes('水果') || t.includes('果汁')) return '🍓';
  if (t.includes('西餐') || t.includes('披萨') || t.includes('意面')) return '🍝';
  if (t.includes('饮品') || t.includes('冷饮') || t.includes('果茶')) return '🥤';
  return '🍽️';
}

interface POI {
  id: string;
  name: string;
  type: string;
  address: string;
  location: { lng: number; lat: number };
  tel?: string;
  distance?: number;
  photos?: Array<{ url: string; title?: string }>;
}

const MapPage = () => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);

  const [pois, setPois] = useState<POI[]>([]);
  const [selectedPoi, setSelectedPoi] = useState<POI | null>(null);
  const [activeCategory, setActiveCategory] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [campusIdx, setCampusIdx] = useState(0);       // 0 = 全部学校
  const [campusMenuOpen, setCampusMenuOpen] = useState(false);
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 清除地图上所有标记
  const clearMarkers = useCallback(() => {
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];
  }, []);

  // 在地图上添加自定义标记
  const addMarkers = useCallback((list: POI[], AMap: any) => {
    clearMarkers();
    const newMarkers = list.map((poi) => {
      const emoji = getEmojiByType(poi.type, poi.name);
      const markerEl = document.createElement('div');
      markerEl.className = 'map-marker-wrap';
      markerEl.innerHTML = `
        <div class="map-marker-bubble">
          <span class="map-marker-emoji">${emoji}</span>
          <span class="map-marker-name">${poi.name.length > 6 ? poi.name.slice(0, 6) + '…' : poi.name}</span>
        </div>
        <div class="map-marker-tail"></div>
      `;

      const marker = new AMap.Marker({
        position: [poi.location.lng, poi.location.lat],
        content: markerEl,
        anchor: 'bottom-center',
        offset: [0, 0],
      });

      markerEl.addEventListener('click', () => setSelectedPoi(poi));
      mapRef.current.add(marker);
      return marker;
    });
    markersRef.current = newMarkers;
  }, [clearMarkers]);

  // 单个搜索点 → Promise<POI[]>
  const searchOneCenter = useCallback((
    keyword: string,
    defaultKeyword: string,
    poiType: string,
    center: [number, number],
    AMap: any
  ): Promise<POI[]> => {
    return new Promise((resolve) => {
      const config: any = { pageSize: 25, pageIndex: 1 };
      if (poiType) config.type = poiType;  // 为空时不传 type，纯关键词搜索
      const placeSearch = new AMap.PlaceSearch(config);
      // keyword 和 defaultKeyword 都为空时，传空字符串让高德按 type 返回全部
      const query = keyword.trim() || defaultKeyword;
      placeSearch.searchNearBy(query || ' ', center, SEARCH_RADIUS, (status: string, result: any) => {
        if (status === 'complete' && result.poiList?.pois?.length) {
          const list: POI[] = result.poiList.pois.map((p: any) => ({
            id: p.id,
            name: p.name,
            type: p.type || '',
            address: p.address || p.name,
            location: { lng: p.location.lng, lat: p.location.lat },
            tel: p.tel,
            distance: p.distance,
            photos: p.photos || [],
          }));
          resolve(list);
        } else {
          resolve([]);
        }
      });
    });
  }, []);

  // 搜索附近 POI（centers 为空时搜全部学校，否则只搜指定校区）
  const searchPOI = useCallback((
    keyword: string,
    poiType: string,
    defaultKeyword: string,
    AMap: any,
    centers: [number, number][] = ALL_CAMPUS_CENTERS,
  ) => {
    setLoading(true);
    setSelectedPoi(null);

    Promise.all(
      centers.map(center => searchOneCenter(keyword, defaultKeyword, poiType, center, AMap))
    ).then((results) => {
      const seen = new Set<string>();
      const merged: POI[] = [];
      for (const list of results) {
        for (const poi of list) {
          if (!seen.has(poi.id)) {
            seen.add(poi.id);
            merged.push(poi);
          }
        }
      }
      setLoading(false);
      setPois(merged);
      if (merged.length > 0) addMarkers(merged, AMap);
      else clearMarkers();
    });
  }, [searchOneCenter, addMarkers, clearMarkers]);

  // 初始化高德地图
  useEffect(() => {
    // 设置安全密钥（JS API v2.0 要求）
    (window as any)._AMapSecurityConfig = {
      securityJsCode: import.meta.env.VITE_AMAP_SECURITY_CODE,
    };

    AMapLoader.load({
      key: import.meta.env.VITE_AMAP_KEY,
      version: '2.0',
      plugins: ['AMap.PlaceSearch', 'AMap.Geolocation', 'AMap.AutoComplete'],
    }).then((AMap) => {
      if (!mapContainerRef.current) return;

      const map = new AMap.Map(mapContainerRef.current, {
        zoom: 14,
        center: UNIV_TOWN_CENTER,
        mapStyle: 'amap://styles/macaron', // 马卡龙风格
        zooms: [10, 20],
      });
      mapRef.current = map;

      // 初始搜索（全部分类）
      searchPOI('', CATEGORIES[0].poiType, CATEGORIES[0].defaultKeyword, AMap);

      // 点击地图空白处关闭弹窗
      map.on('click', () => setSelectedPoi(null));
    }).catch(console.error);

    return () => {
      mapRef.current?.destroy();
    };
  }, [searchPOI]);

  // 获取当前校区的搜索中心列表
  const getCurrentCenters = useCallback((idx: number): [number, number][] => {
    const campus = CAMPUSES[idx];
    return campus.center ? [campus.center] : ALL_CAMPUS_CENTERS;
  }, []);

  // 切换分类
  const handleCategoryChange = (idx: number) => {
    setActiveCategory(idx);
    const AMap = (window as any).AMap;
    if (!AMap) return;
    const cat = CATEGORIES[idx];
    searchPOI(searchKeyword, cat.poiType, cat.defaultKeyword, AMap, getCurrentCenters(campusIdx));
  };

  // 切换校区：飞到对应位置 + 重新搜索
  const handleCampusChange = (idx: number) => {
    setCampusIdx(idx);
    setCampusMenuOpen(false);
    const campus = CAMPUSES[idx];
    if (campus.center) {
      mapRef.current?.setCenter(campus.center, true);
      mapRef.current?.setZoom(15);
    } else {
      mapRef.current?.setCenter(UNIV_TOWN_CENTER, true);
      mapRef.current?.setZoom(14);
    }
    const AMap = (window as any).AMap;
    if (!AMap) return;
    const cat = CATEGORIES[activeCategory];
    const centers = campus.center ? [campus.center] : ALL_CAMPUS_CENTERS;
    searchPOI(searchKeyword, cat.poiType, cat.defaultKeyword, AMap, centers);
  };

  // 搜索框输入（防抖）
  const handleSearchInput = (val: string) => {
    setSearchKeyword(val);
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => {
      const AMap = (window as any).AMap;
      if (!AMap) return;
      const cat = CATEGORIES[activeCategory];
      searchPOI(val, cat.poiType, cat.defaultKeyword, AMap, getCurrentCenters(campusIdx));
    }, 500);
  };

  // 点击标记的餐厅卡片 → 地图飞到该位置
  const handlePoiCardClick = (poi: POI) => {
    setSelectedPoi(poi);
    mapRef.current?.setCenter([poi.location.lng, poi.location.lat], true);
    mapRef.current?.setZoom(17);
    setDrawerOpen(false);
  };

  // 打开高德导航
  const handleNavigate = (poi: POI) => {
    const url = `https://uri.amap.com/navigation?to=${poi.location.lng},${poi.location.lat},${encodeURIComponent(poi.name)}&mode=walk&callnative=1`;
    window.open(url, '_blank');
  };

  return (
    <div className="map-page">
      {/* 全屏地图容器 */}
      <div ref={mapContainerRef} className="map-container" />

      {/* 顶部搜索浮层 */}
      <div className="map-search-wrap">
        <div className="map-search-bar">
          <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="#FF6B9D" strokeWidth="2.5">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            className="search-input"
            placeholder="搜索附近美食、奶茶、餐厅..."
            value={searchKeyword}
            onChange={e => handleSearchInput(e.target.value)}
          />
          {searchKeyword && (
            <button className="search-clear" onClick={() => handleSearchInput('')}>✕</button>
          )}
        </div>
      </div>

      {/* 分类 Chips */}
      <div className="map-chips-wrap">
        {CATEGORIES.map((cat, idx) => (
          <button
            key={idx}
            className={`map-chip ${activeCategory === idx ? 'active' : ''}`}
            style={activeCategory === idx ? { background: cat.color } : {}}
            onClick={() => handleCategoryChange(idx)}
          >
            {cat.emoji} {cat.label}
          </button>
        ))}
      </div>

      {/* 左下：校区选择器 */}
      <div className="campus-selector">
        <button
          className="campus-badge"
          onClick={() => setCampusMenuOpen(o => !o)}
        >
          <svg viewBox="0 0 24 24" fill="#FF6B9D" width="14" height="14">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
          </svg>
          <span>{CAMPUSES[campusIdx].name}</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="2.5" width="12" height="12"
            style={{ transform: campusMenuOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
            <path d="m6 9 6 6 6-6"/>
          </svg>
        </button>

        {campusMenuOpen && (
          <div className="campus-menu">
            {CAMPUSES.map((c, i) => (
              <button
                key={i}
                className={`campus-menu-item ${campusIdx === i ? 'active' : ''}`}
                onClick={() => handleCampusChange(i)}
              >
                {i === 0 ? '🗺️' : '🏫'} {c.name}
                {campusIdx === i && <span className="campus-check">✓</span>}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 右侧：缩放 + 定位 */}
      <div className="map-controls">
        <button className="map-ctrl-btn" onClick={() => mapRef.current?.zoomIn()}>+</button>
        <button className="map-ctrl-btn" onClick={() => mapRef.current?.zoomOut()}>−</button>
        <button
          className="map-ctrl-btn locate-btn"
          onClick={() => mapRef.current?.setCenter(UNIV_TOWN_CENTER)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="#FF6B9D" strokeWidth="2.5" width="18" height="18">
            <circle cx="12" cy="12" r="3"/>
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>
            <circle cx="12" cy="12" r="9" opacity=".3"/>
          </svg>
        </button>
      </div>

      {/* 点击标记后弹出的信息卡 */}
      {selectedPoi && (
        <div className="poi-popup" onClick={e => e.stopPropagation()}>
          <button className="popup-close" onClick={() => setSelectedPoi(null)}>✕</button>
          <div className="popup-img-wrap">
            {selectedPoi.photos?.[0]?.url
              ? <img src={selectedPoi.photos[0].url} alt={selectedPoi.name} className="popup-img" />
              : <div className="popup-img-placeholder">{getEmojiByType(selectedPoi.type, selectedPoi.name)}</div>
            }
          </div>
          <div className="popup-info">
            <h3 className="popup-name">{selectedPoi.name}</h3>
            <p className="popup-type">{selectedPoi.type?.split(';')[0]}</p>
            <p className="popup-addr">📍 {selectedPoi.address}</p>
            {selectedPoi.tel && <p className="popup-tel">📞 {selectedPoi.tel}</p>}
            {selectedPoi.distance != null && (
              <p className="popup-dist">🚶 距你约 {selectedPoi.distance}m</p>
            )}
            <button className="popup-nav-btn" onClick={() => handleNavigate(selectedPoi)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" width="14" height="14">
                <path d="M3 11l19-9-9 19-2-8-8-2z"/>
              </svg>
              导航去这里
            </button>
          </div>
        </div>
      )}

      {/* 底部抽屉 */}
      <div className={`bottom-drawer ${drawerOpen ? 'open' : ''}`}>
        {/* 拖拽把手 */}
        <div className="drawer-handle-wrap" onClick={() => setDrawerOpen(o => !o)}>
          <div className="drawer-handle" />
          <div className="drawer-header">
            <span className="drawer-title">
              📍 附近美食
              <span className="drawer-count">{pois.length}家</span>
            </span>
            <span className="drawer-toggle">{drawerOpen ? '收起 ▼' : '展开 ▲'}</span>
          </div>
        </div>

        {/* 卡片列表 */}
        {loading ? (
          <div className="drawer-loading">
            <span className="loading-spin">🍜</span> 正在搜索附近美食…
          </div>
        ) : pois.length === 0 ? (
          <div className="drawer-empty">😢 附近暂无相关餐厅</div>
        ) : (
          <div className={`drawer-cards ${drawerOpen ? 'expanded' : 'collapsed'}`}>
            {pois.map(poi => (
              <div key={poi.id} className="poi-card" onClick={() => handlePoiCardClick(poi)}>
                <div className="poi-card-img">
                  {poi.photos?.[0]?.url
                    ? <img src={poi.photos[0].url} alt={poi.name} />
                    : <div className="poi-card-emoji">{getEmojiByType(poi.type, poi.name)}</div>
                  }
                </div>
                <div className="poi-card-info">
                  <p className="poi-card-name">{poi.name}</p>
                  <p className="poi-card-type">{poi.type?.split(';')[0]}</p>
                  {poi.distance != null && (
                    <p className="poi-card-dist">🚶 {poi.distance}m</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MapPage;

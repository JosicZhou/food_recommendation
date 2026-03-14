import { useState, useEffect, useRef } from 'react';
import AMapLoader from '@amap/amap-jsapi-loader';
import './RankingPage.css';

// 五所高校配置
const CAMPUSES = [
  { name: '中山大学',       center: [113.4016, 23.0467] as [number, number] },
  { name: '华南理工大学',   center: [113.4036, 23.0475] as [number, number] },
  { name: '广东外语外贸大学', center: [113.3847, 23.0462] as [number, number] },
  { name: '广州大学',       center: [113.3997, 23.0432] as [number, number] },
  { name: '华南师范大学',   center: [113.3909, 23.0501] as [number, number] },
];

interface POI {
  id: string;
  name: string;
  type: string;
  address: string;
  location: { lng: number; lat: number };
}

interface Comment {
  id: number;
  text: string;
  x: number;
  y: number;
  isUser?: boolean;
}

const RankingPage = () => {
  const [selectedCampus, setSelectedCampus] = useState(0);
  const [activeTab, setActiveTab] = useState<'hot' | 'shit'>('hot');
  const [newComment, setNewComment] = useState('');
  const [comments, setComments] = useState<Comment[]>([
    { id: 1, text: '川味轩的水煮鱼太好吃了！', x: 15, y: 25 },
    { id: 2, text: '喜茶多肉葡萄yyds', x: 55, y: 45 },
    { id: 3, text: '海底捞服务真的绝了', x: 35, y: 65 },
    { id: 4, text: '兰州拉面性价比超高', x: 75, y: 35 },
    { id: 5, text: '粤味茶餐厅的早茶很正宗', x: 25, y: 55 },
    { id: 6, text: '这家奶茶店环境超赞', x: 65, y: 70 },
    { id: 7, text: '烤肉店分量足味道好', x: 45, y: 30 },
    { id: 8, text: '便利店24小时营业太方便', x: 20, y: 75 },
  ]);
  const [hotList, setHotList] = useState<POI[]>([]);
  const [shitList, setShitList] = useState<POI[]>([]);
  const [loading, setLoading] = useState(true);
  const commentIdRef = useRef(9);

  // 获取高德 POI 数据
  useEffect(() => {
    const fetchPOIs = async () => {
      setLoading(true);
      try {
        (window as any)._AMapSecurityConfig = {
          securityJsCode: import.meta.env.VITE_AMAP_SECURITY_CODE,
        };

        const AMap = await AMapLoader.load({
          key: import.meta.env.VITE_AMAP_KEY,
          version: '2.0',
          plugins: ['AMap.PlaceSearch'],
        });

        const campus = CAMPUSES[selectedCampus];
        const ps = new AMap.PlaceSearch({ type: '050000', pageSize: 50 });

        ps.searchNearBy(' ', campus.center, 3000, (status: string, result: any) => {
          if (status === 'complete' && result.poiList?.pois?.length) {
            const pois: POI[] = result.poiList.pois.map((p: any) => ({
              id: p.id,
              name: p.name,
              type: p.type?.split(';')[0] || '餐饮',
              address: p.address || campus.name,
              location: { lng: p.location.lng, lat: p.location.lat },
            }));

            // 模拟评分：前10个为夯榜，后10个为避雷榜
            setHotList(pois.slice(0, 10));
            setShitList(pois.slice(10, 20));

            // 根据学校更新评论
            updateCommentsForCampus(campus.name, pois);
          }
          setLoading(false);
        });
      } catch (e) {
        console.error(e);
        setLoading(false);
      }
    };

    fetchPOIs();
  }, [selectedCampus]);

  // 根据学校更新评论
  const updateCommentsForCampus = (campusName: string, pois: POI[]) => {
    const newComments: Comment[] = [
      { id: 1, text: `${campusName}的美食真不错！`, x: 15, y: 25 },
      { id: 2, text: `${pois[0]?.name || '这家店'}超好吃`, x: 55, y: 45 },
      { id: 3, text: `推荐${pois[1]?.name || '附近餐厅'}`, x: 35, y: 65 },
      { id: 4, text: '性价比很高', x: 75, y: 35 },
      { id: 5, text: `${campusName}周边选择多`, x: 25, y: 55 },
      { id: 6, text: `${pois[2]?.name || '奶茶店'}环境不错`, x: 65, y: 70 },
      { id: 7, text: '分量足味道好', x: 45, y: 30 },
      { id: 8, text: '24小时营业很方便', x: 20, y: 75 },
    ];
    setComments(newComments);
    commentIdRef.current = 9;
  };

  // 提交评论
  const handleSubmitComment = () => {
    if (newComment.trim()) {
      // 生成更随机的位置，避开已有评论
      const existingPositions = comments.map(c => ({ x: c.x, y: c.y }));
      let x, y, attempts = 0;

      do {
        x = Math.random() * 80 + 5;  // 5-85%
        y = Math.random() * 75 + 5;  // 5-80%
        attempts++;
      } while (
        attempts < 20 &&
        existingPositions.some(pos =>
          Math.abs(pos.x - x) < 15 && Math.abs(pos.y - y) < 15
        )
      );

      const newCommentObj: Comment = {
        id: commentIdRef.current++,
        text: newComment.trim(),
        x,
        y,
        isUser: true,
      };
      setComments(prev => [...prev, newCommentObj]);
      setNewComment('');
    }
  };

  // 导航到餐厅
  const handleNavigate = (poi: POI) => {
    const url = `https://uri.amap.com/navigation?to=${poi.location.lng},${poi.location.lat},${encodeURIComponent(poi.name)}&mode=walk&callnative=1`;
    window.open(url, '_blank');
  };

  const currentList = activeTab === 'hot' ? hotList : shitList;

  return (
    <div className="ranking-page">
      <div className="content-grid">
        <div className="comment-cloud-section">
          <h3>💬 评论云图</h3>
          <div className="comment-cloud">
            {comments.map(comment => (
              <div
                key={comment.id}
                className={`floating-comment ${comment.isUser ? 'user-comment' : ''}`}
                style={{
                  left: `${comment.x}%`,
                  top: `${comment.y}%`,
                  animationDelay: `${(comment.id % 5) * 0.5}s`
                }}
              >
                {comment.text}
              </div>
            ))}
          </div>

          <div className="comment-input-section">
            <input
              type="text"
              placeholder="写下你的评论..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSubmitComment()}
            />
            <button onClick={handleSubmitComment}>发送</button>
          </div>
        </div>

        <div className="ranking-section">
          <div className="ranking-header">
            <div className="ranking-title-wrap">
              <span className="ranking-emoji">🏆</span>
              <select
                className="ranking-campus-select"
                value={selectedCampus}
                onChange={(e) => setSelectedCampus(Number(e.target.value))}
              >
                {CAMPUSES.map((campus, idx) => (
                  <option key={idx} value={idx}>{campus.name}</option>
                ))}
              </select>
              <span className="ranking-text">榜单</span>
            </div>
            <div className="tab-switch">
              <button
                className={`tab-btn ${activeTab === 'hot' ? 'active' : ''}`}
                onClick={() => setActiveTab('hot')}
              >
                夯榜
              </button>
              <button
                className={`tab-btn ${activeTab === 'shit' ? 'active' : ''}`}
                onClick={() => setActiveTab('shit')}
              >
                💩
              </button>
            </div>
          </div>

          {loading ? (
            <div className="ranking-loading">
              <span className="loading-spin">🍜</span> 加载中...
            </div>
          ) : (
            <div className="ranking-list">
              {currentList.map((poi, idx) => (
                <div key={poi.id} className={`ranking-item rank-${idx + 1}`}>
                  <div className="rank-number">{idx + 1}</div>
                  <div className="rank-info">
                    <div className="rank-name">{poi.name}</div>
                    <div className="rank-type">{poi.type}</div>
                  </div>
                  <button className="rank-nav-btn" onClick={() => handleNavigate(poi)}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="12" height="12">
                      <path d="M3 11l19-9-9 19-2-8-8-2z"/>
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 底部版权栏 */}
      <div className="ranking-footer">
        <span>🌱</span>
        <span>Copyright © 2024 Zhou Jing</span>
        <span>🌿</span>
        <span>josic20020903@outlook.com</span>
        <span>🌱</span>
      </div>
    </div>
  );
};

export default RankingPage;

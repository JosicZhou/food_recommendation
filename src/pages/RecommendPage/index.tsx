import { useState, useRef } from 'react';
import AMapLoader from '@amap/amap-jsapi-loader';
import './RecommendPage.css';

// ─── 常量 ────────────────────────────────────────────────────────────────────
const UNIV_TOWN_CENTER: [number, number] = [113.3970, 23.0475];
const CAMPUS_CENTERS: [number, number][] = [
  [113.4016, 23.0467],
  [113.4036, 23.0475],
  [113.3847, 23.0462],
  [113.3997, 23.0432],
  [113.3909, 23.0501],
];

// 预设标签（含价格区间特殊项）
const PRESET_TAGS = [
  { id: 'spicy',    label: '想吃辣的',   emoji: '🌶️' },
  { id: 'rating',   label: '高评分',     emoji: '⭐' },
  { id: 'cheap',    label: '人均20以下', emoji: '💸' },
  { id: 'gather',   label: '适合聚餐',   emoji: '👥' },
  { id: 'night',    label: '宵夜首选',   emoji: '🌙' },
  { id: 'light',    label: '清淡健康',   emoji: '🥗' },
  { id: 'fast',     label: '出餐快',     emoji: '⚡' },
  { id: 'student',  label: '学生优惠',   emoji: '🎓' },
  { id: 'photo',    label: '环境好打卡', emoji: '📸' },
  { id: 'snack',    label: '地道小吃',   emoji: '🥟' },
  { id: 'noodle',   label: '粉面主食',   emoji: '🍜' },
  { id: 'tea',      label: '下午茶',     emoji: '☕' },
  { id: 'dessert',  label: '甜品奶茶',   emoji: '🧋' },
  { id: 'price',    label: '价格区间',   emoji: '💰', isPrice: true },
] as const;

type TagId = typeof PRESET_TAGS[number]['id'];

// ─── 可选模型列表 ─────────────────────────────────────────────────────────────
const MODELS = [
  { id: 'gpt-4o',              label: 'GPT-4o',              icon: '🟢' },
  { id: 'gpt-4o-mini',         label: 'GPT-4o Mini',         icon: '🔵' },
  { id: 'gpt-5',               label: 'GPT-5',               icon: '⚡' },
] as const;
type ModelId = typeof MODELS[number]['id'];
interface AIRecommendation {
  name: string;
  type: string;
  address: string;
  reason: string;
}
interface AIResult {
  summary: string;
  recommendations: AIRecommendation[];
}

// ─── 高德 POI 获取 ─────────────────────────────────────────────────────────────
async function fetchNearbyPOIsRaw(): Promise<any[]> {
  (window as any)._AMapSecurityConfig = {
    securityJsCode: import.meta.env.VITE_AMAP_SECURITY_CODE,
  };

  const AMap = await AMapLoader.load({
    key: import.meta.env.VITE_AMAP_KEY,
    version: '2.0',
    plugins: ['AMap.PlaceSearch'],
  });

  const searchOne = (center: [number, number]): Promise<any[]> =>
    new Promise(resolve => {
      const ps = new AMap.PlaceSearch({ type: '050000', pageSize: 25 });
      ps.searchNearBy(' ', center, 3000, (status: string, result: any) => {
        resolve(status === 'complete' ? result.poiList?.pois ?? [] : []);
      });
    });

  const results = await Promise.all(CAMPUS_CENTERS.map(searchOne));

  const seen = new Set<string>();
  const pois: any[] = [];
  for (const list of results) {
    for (const p of list) {
      if (!seen.has(p.id)) {
        seen.add(p.id);
        pois.push(p);
      }
    }
  }
  return pois;
}

// ─── 调用 AI ───────────────────────────────────────────────────────────────────
async function callAI(userInput: string, poiContext: string, model: ModelId): Promise<AIResult> {
  const systemPrompt = `你是广州大学城美食推荐助手。以下是附近真实餐饮数据（来自高德地图）：

${poiContext}

请严格从上述列表中选出最符合用户需求的3家，按以下JSON格式返回，不包含任何其他内容、不加代码块标记：
{"summary":"根据你[简述需求]的需求，为你推荐以下三家：","recommendations":[{"name":"店名","type":"类型","address":"地址","reason":"推荐理由，不超过25字"},{"name":"店名","type":"类型","address":"地址","reason":"推荐理由，不超过25字"},{"name":"店名","type":"类型","address":"地址","reason":"推荐理由，不超过25字"}]}`;

  const res = await fetch(`${import.meta.env.VITE_AI_API_BASE}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${import.meta.env.VITE_AI_API_KEY}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userInput },
      ],
      temperature: 0.7,
    }),
  });

  if (!res.ok) throw new Error(`AI 接口错误 ${res.status}`);
  const data = await res.json();
  const text: string = data.choices?.[0]?.message?.content ?? '';

  // 提取 JSON（防止 AI 偶尔加了 markdown 代码块）
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('AI 返回格式异常');
  return JSON.parse(match[0]) as AIResult;
}

// ─── 组件 ──────────────────────────────────────────────────────────────────────
const CARD_EMOJIS: Record<string, string> = {
  '中餐': '🍜', '西餐': '🍝', '火锅': '🍲', '日料': '🍣',
  '快餐': '🍔', '饮品': '🧋', '咖啡': '☕', '甜品': '🍰',
  '烧烤': '🔥', '便利': '🏪',
};
function cardEmoji(type: string) {
  for (const [k, v] of Object.entries(CARD_EMOJIS)) {
    if (type.includes(k)) return v;
  }
  return '🍽️';
}

export default function RecommendPage() {
  const [inputText, setInputText]       = useState('');
  const [activeTags, setActiveTags]     = useState<Set<TagId>>(new Set());
  const [priceRange, setPriceRange]     = useState<[number, number]>([10, 80]);
  const [showPriceSlider, setShowPriceSlider] = useState(false);
  const [selectedModel, setSelectedModel] = useState<ModelId>('gpt-4o');
  const [loading, setLoading]           = useState(false);
  const [result, setResult]             = useState<AIResult | null>(null);
  const [error, setError]               = useState('');
  const poiMapRef = useRef<Map<string, any>>(new Map());
  const resultRef = useRef<HTMLDivElement>(null);

  // 点击预设标签 → 写入输入框（逗号分隔）
  const handleTagClick = (tag: typeof PRESET_TAGS[number]) => {
    if (tag.isPrice) {
      setShowPriceSlider(s => !s);
      const priceText = `价格区间¥${priceRange[0]}-¥${priceRange[1]}`;
      appendToInput(priceText, 'price');
      return;
    }
    const id = tag.id as TagId;
    const text = `${tag.emoji}${tag.label}`;
    if (activeTags.has(id)) {
      // 取消：从输入框移除
      setActiveTags(prev => { const s = new Set(prev); s.delete(id); return s; });
      setInputText(prev =>
        prev.split('，').filter(t => t.trim() !== text).join('，')
      );
    } else {
      setActiveTags(prev => new Set([...prev, id]));
      appendToInput(text, id);
    }
  };

  const appendToInput = (text: string, id: string) => {
    setInputText(prev => {
      const parts = prev.split('，').map(s => s.trim()).filter(Boolean);
      // 如果已有此项则替换（价格区间场景）
      const newParts = parts.filter(p => !p.startsWith('价格区间') || id !== 'price');
      return [...newParts, text].join('，');
    });
  };

  // 价格滑动条变化
  const handleMinPrice = (v: number) => {
    const min = Math.min(v, priceRange[1] - 5);
    setPriceRange([min, priceRange[1]]);
    updatePriceInInput(min, priceRange[1]);
  };
  const handleMaxPrice = (v: number) => {
    const max = Math.max(v, priceRange[0] + 5);
    setPriceRange([priceRange[0], max]);
    updatePriceInInput(priceRange[0], max);
  };
  const updatePriceInInput = (min: number, max: number) => {
    setInputText(prev => {
      const parts = prev.split('，').map(s => s.trim()).filter(Boolean);
      const filtered = parts.filter(p => !p.startsWith('价格区间'));
      return [...filtered, `价格区间¥${min}-¥${max}`].join('，');
    });
  };

  // 点击 AI 推荐按钮
  const handleRecommend = async () => {
    if (!inputText.trim()) {
      setError('请先输入或选择你的需求～');
      return;
    }
    setError('');
    setLoading(true);
    setResult(null);
    try {
      const rawPois = await fetchNearbyPOIsRaw();
      // 建立 name → poi 映射，供点击卡片导航用
      const map = new Map<string, any>();
      rawPois.forEach(p => map.set(p.name, p));
      poiMapRef.current = map;
      const poiContext = rawPois.slice(0, 80).map((p, i) => {
        const type = p.type?.split(';')[0] ?? '餐饮';
        const addr = p.address || '广州大学城';
        return `${i + 1}. ${p.name} | ${type} | ${addr}`;
      }).join('\n');
      const aiResult = await callAI(inputText, poiContext, selectedModel);
      setResult(aiResult);
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    } catch (e: any) {
      setError(e.message || 'AI 推荐失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  // 点击推荐卡片 → 高德导航
  const handleCardNav = (name: string) => {
    const poi = poiMapRef.current.get(name);
    if (poi?.location) {
      const { lng, lat } = poi.location;
      window.open(
        `https://uri.amap.com/navigation?to=${lng},${lat},${encodeURIComponent(name)}&mode=walk&callnative=1`,
        '_blank'
      );
    } else {
      // fallback：高德搜索
      window.open(
        `https://uri.amap.com/search?keyword=${encodeURIComponent(name)}&city=广州`,
        '_blank'
      );
    }
  };

  return (
    <div className="rec-page">
      <div className="rec-container">

        {/* 标题 */}
        <div className="rec-header">
          <div className="rec-badge">✨ AI 智能推荐</div>
          <h1 className="rec-title">今天吃什么？</h1>
          <p className="rec-subtitle">告诉我你的偏好，我来帮你从大学城真实餐厅里挑三家</p>
        </div>

        {/* 对话框卡片 */}
        <div className="chat-card">
          <textarea
            className="chat-input"
            placeholder="请告诉我你今天的口味偏好、心情或预算，我来为你私人定制～✨"
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            rows={3}
          />

          {/* 预设标签 */}
          <div className="preset-wrap">
            <p className="preset-label">快速选择</p>
            <div className="preset-tags">
              {PRESET_TAGS.map(tag => (
                <button
                  key={tag.id}
                  className={`preset-tag ${activeTags.has(tag.id as TagId) || (tag.isPrice && showPriceSlider) ? 'active' : ''}`}
                  onClick={() => handleTagClick(tag)}
                >
                  {tag.emoji} {tag.label}
                </button>
              ))}
            </div>
          </div>

          {/* 价格滑动条（展开态） */}
          {showPriceSlider && (
            <div className="price-slider-wrap">
              <div className="price-display">
                💰 人均价格：<strong>¥{priceRange[0]}</strong> ~ <strong>¥{priceRange[1]}</strong>
              </div>
              <div className="slider-row">
                <span className="slider-label">最低</span>
                <input
                  type="range" min={5} max={150} step={5}
                  value={priceRange[0]}
                  onChange={e => handleMinPrice(Number(e.target.value))}
                  className="price-range"
                />
                <span className="slider-label">最高</span>
                <input
                  type="range" min={5} max={150} step={5}
                  value={priceRange[1]}
                  onChange={e => handleMaxPrice(Number(e.target.value))}
                  className="price-range"
                />
              </div>
            </div>
          )}

          {error && <p className="rec-error">⚠️ {error}</p>}

          {/* 模型选择 + 推荐按钮 */}
          <div className="bottom-row">
            <div className="model-select-wrap">
              <span className="model-label">🤖</span>
              <select
                className="model-select"
                value={selectedModel}
                onChange={e => setSelectedModel(e.target.value as ModelId)}
              >
                {MODELS.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.icon} {m.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              className={`ai-recommend-btn ${loading ? 'loading' : ''}`}
              onClick={handleRecommend}
              disabled={loading}
            >
              {loading
                ? <><span className="btn-spin">🍜</span> AI 分析中…</>
                : <><span>✨</span> AI 智能推荐</>
              }
            </button>
          </div>
        </div>

        {/* AI 推荐结果 */}
        {result && (
          <div className="ai-result" ref={resultRef}>
            <div className="result-summary">
              <span className="summary-icon">🤖</span>
              <p>{result.summary}</p>
            </div>

            <div className="result-cards">
              {result.recommendations.map((r, i) => (
                <div key={i} className="rec-card">
                  <div className="rec-card-rank">0{i + 1}</div>
                  <div className="rec-card-emoji">{cardEmoji(r.type)}</div>
                  <div className="rec-card-info">
                    <h3 className="rec-card-name">{r.name}</h3>
                    <span className="rec-card-type">{r.type}</span>
                    <p className="rec-card-addr">📍 {r.address}</p>
                    <p className="rec-card-reason">💬 {r.reason}</p>
                  </div>
                  <button className="rec-card-nav-btn" onClick={() => handleCardNav(r.name)}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" width="14" height="14">
                      <path d="M3 11l19-9-9 19-2-8-8-2z"/>
                    </svg>
                    导航去这里
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* 底部版权栏 */}
      <div className="rec-footer">
        <span>🌱</span>
        <span>Copyright © 2024 Zhou Jing</span>
        <span>🌿</span>
        <span>josic20020903@outlook.com</span>
        <span>🌱</span>
      </div>
    </div>
  );
}

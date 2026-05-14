'use client';

import { useEffect, useState } from 'react';
import { NATION_LABELS } from '@/lib/constants';

const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316', '#84cc16', '#6366f1'];

interface PredictionsData {
  brGaps: { nation: string; gaps: { from: number; to: number }[] }[];
  rankGaps: { nation: string; missing: number[]; total: number }[];
  topFamilies: { prefix: string; count: number; nations: string[]; examples: string[] }[];
  needScores: { nation: string; total: number; gapCount: number; score: number }[];
}

export default function PredictionsPage() {
  const [data, setData] = useState<PredictionsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/predictions')
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); });
  }, []);

  if (loading) return <div className="max-w-6xl mx-auto px-4 py-20 text-center text-gray-400">分析中...</div>;
  if (!data) return <div className="max-w-6xl mx-auto px-4 py-20 text-center text-gray-400">暂无数据</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">更新预测</h1>
      <p className="text-sm text-gray-500 mb-6">基于 BR 缺口、等级缺口、系列补全可能性，分析未来最可能加入的载具</p>

      {/* Need Score Ranking */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
        <h2 className="font-semibold text-gray-900 mb-3">最需要补充的国家</h2>
        <p className="text-xs text-gray-400 mb-4">缺口越多、总载具越少 → 优先级越高</p>
        <div className="space-y-2">
          {data.needScores.map((n, i) => (
            <div key={n.nation} className="flex items-center gap-3">
              <span className="text-xs text-gray-400 w-5">{i + 1}</span>
              <span className="text-sm font-medium w-20">{NATION_LABELS[n.nation] || n.nation}</span>
              <div className="flex-1 bg-gray-100 rounded-full h-5 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${Math.min(100, n.score)}%`,
                    backgroundColor: COLORS[i % COLORS.length],
                  }}
                />
              </div>
              <span className="text-xs text-gray-500 w-32 text-right">
                {n.total}架 · {n.gapCount}个缺口
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* BR Gaps */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="font-semibold text-gray-900 mb-3">BR 覆盖缺口</h2>
          <p className="text-xs text-gray-400 mb-3">同一国家内 BR 跨度过大的区间（&gt;0.7），存在补全新载具的空间</p>
          <div className="space-y-2">
            {data.brGaps.slice(0, 10).map((bg) => (
              <div key={bg.nation} className="text-sm">
                <span className="font-medium">{NATION_LABELS[bg.nation] || bg.nation}</span>
                <span className="text-gray-400 ml-2">
                  {bg.gaps.map((g) => `${g.from} → ${g.to}`).join('  ·  ')}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Rank Gaps */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="font-semibold text-gray-900 mb-3">等级缺口</h2>
          <p className="text-xs text-gray-400 mb-3">完全没有载具的等级，大概率会被优先填补</p>
          <div className="space-y-2">
            {data.rankGaps.map((rg) => (
              <div key={rg.nation} className="text-sm">
                <span className="font-medium">{NATION_LABELS[rg.nation] || rg.nation}</span>
                <span className="text-gray-400 ml-2">
                  缺 Rank {rg.missing.join(', ')}
                </span>
                <span className="text-gray-300 ml-1">({rg.total}架)</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Families */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h2 className="font-semibold text-gray-900 mb-3">大型系列（有补全新变体的可能）</h2>
        <p className="text-xs text-gray-400 mb-3">已有 ≥3 架同系列飞机，历史上该系列还有未收录的变体</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {data.topFamilies.map((f) => (
            <div key={f.prefix} className="border border-gray-100 rounded-md p-3">
              <div className="font-medium text-sm">{f.prefix}</div>
              <div className="text-xs text-gray-400">{f.count} 架 · {f.nations.map((n) => NATION_LABELS[n] || n).join('/')}</div>
              <div className="text-xs text-gray-300 mt-1 truncate">{f.examples.slice(0, 3).join(', ')}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

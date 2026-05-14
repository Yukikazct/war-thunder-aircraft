'use client';

import { useEffect, useState } from 'react';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer,
} from 'recharts';
import { NATION_LABELS, TYPE_LABELS } from '@/lib/constants';

interface MakerData {
  makers: { name: string; count: number }[];
  other: number;
}

const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316', '#84cc16', '#6366f1'];

interface StatsData {
  overview: { total: number; nations: number };
  nationStats: { nation: string; count: number }[];
  typeStats: { type: string; count: number }[];
  engineStats: { engine_type: string; count: number }[];
  rankStats: { rank: number; count: number }[];
}

export default function StatsPage() {
  const [data, setData] = useState<StatsData | null>(null);
  const [makers, setMakers] = useState<MakerData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/stats').then((r) => r.json()),
      fetch('/api/makers').then((r) => r.json()),
    ]).then(([statsData, makersData]) => {
      setData(statsData);
      setMakers(makersData);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return <div className="max-w-6xl mx-auto px-4 py-20 text-center text-gray-400">加载中...</div>;
  }

  if (!data) {
    return <div className="max-w-6xl mx-auto px-4 py-20 text-center text-gray-400">暂无统计数据</div>;
  }

  const nationData = data.nationStats.map((n) => ({
    name: NATION_LABELS[n.nation] || n.nation,
    value: n.count,
  }));

  const typeData = data.typeStats.map((t) => ({
    name: TYPE_LABELS[t.type] || t.type,
    count: t.count,
  }));

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">数据统计</h1>
        <p className="text-sm text-gray-500">
          收录 {data.overview.total} 架飞机，{data.overview.nations} 个国家
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Nation Distribution */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="font-semibold text-gray-900 mb-4">国家/阵营分布</h2>
          <ResponsiveContainer width="100%" height={350}>
            <PieChart>
              <Pie
                data={nationData}
                cx="50%" cy="50%"
                innerRadius={60} outerRadius={120}
                paddingAngle={2}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {nationData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Type Distribution */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="font-semibold text-gray-900 mb-4">飞机类型分布</h2>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={typeData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} name="数量" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Rank Distribution */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
        <h2 className="font-semibold text-gray-900 mb-4">等级分布</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data.rankStats.map((r) => ({ name: `Rank ${r.rank}`, count: r.count }))}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="数量" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Manufacturer Distribution */}
      {makers && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
          <h2 className="font-semibold text-gray-900 mb-4">制造商/设计局分布</h2>
          <ResponsiveContainer width="100%" height={Math.max(400, makers.makers.slice(0, 20).length * 28)}>
            <BarChart
              data={makers.makers.slice(0, 20).map((m) => ({ name: m.name, count: m.count }))}
              layout="vertical"
              margin={{ left: 80, right: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" allowDecimals={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={80} />
              <Tooltip />
              <Bar dataKey="count" fill="#f59e0b" radius={[0, 4, 4, 0]} name="数量" />
            </BarChart>
          </ResponsiveContainer>
          <p className="text-xs text-gray-400 mt-2">基于飞机名称前缀自动分类，{makers.other} 架未能匹配</p>
        </div>
      )}
    </div>
  );
}

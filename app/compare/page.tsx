'use client';

import { useState, useCallback } from 'react';
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  Radar, Legend, ResponsiveContainer, Tooltip,
} from 'recharts';
import { NATION_LABELS, TYPE_LABELS } from '@/lib/constants';

interface AircraftCompare {
  id: number;
  name: string;
  nation: string;
  type: string;
  rank: number;
  br_realistic: number;
  max_speed_kmh: number | null;
  turn_time_s: number | null;
  climb_rate_ms: number | null;
}

const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

function buildRadarData(aircraft: AircraftCompare[]) {
  // Normalize each dimension against the best value among selected aircraft
  const maxSpeed = Math.max(...aircraft.map((a) => a.max_speed_kmh || 0));
  const maxClimb = Math.max(...aircraft.map((a) => a.climb_rate_ms || 0));
  const maxTurnPerf = Math.max(...aircraft.map((a) => a.turn_time_s ? 1 / a.turn_time_s : 0));

  const norm = (value: number, max: number) => max > 0 ? Math.round((value / max) * 100) : 0;

  return [
    {
      dimension: '最大速度',
      ...Object.fromEntries(aircraft.map((a) => [a.name, a.max_speed_kmh ? norm(a.max_speed_kmh, maxSpeed) : 0])),
    },
    {
      dimension: '爬升率',
      ...Object.fromEntries(aircraft.map((a) => [a.name, a.climb_rate_ms ? norm(a.climb_rate_ms, maxClimb) : 0])),
    },
    {
      dimension: '回转性能',
      ...Object.fromEntries(aircraft.map((a) => [a.name, a.turn_time_s ? norm(1 / a.turn_time_s, maxTurnPerf) : 0])),
    },
  ];
}

export default function ComparePage() {
  const [selected, setSelected] = useState<AircraftCompare[]>([]);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<AircraftCompare[]>([]);
  const [searching, setSearching] = useState(false);

  const handleSearch = useCallback(async (q: string) => {
    setQuery(q);
    if (q.length < 2) {
      setResults([]);
      return;
    }
    setSearching(true);
    try {
      const res = await fetch(`/api/aircraft?search=${encodeURIComponent(q)}&limit=8`);
      const data = await res.json();
      // Filter to only aircraft with complete stats
      setResults(data.filter((a: AircraftCompare) => a.max_speed_kmh && a.turn_time_s && a.climb_rate_ms));
    } catch {}
    setSearching(false);
  }, []);

  const addAircraft = (a: AircraftCompare) => {
    if (selected.length >= 6) return;
    if (selected.find((s) => s.id === a.id)) return;
    setSelected([...selected, a]);
    setQuery('');
    setResults([]);
  };

  const removeAircraft = (id: number) => {
    setSelected(selected.filter((a) => a.id !== id));
  };

  const radarData = selected.length >= 2 ? buildRadarData(selected) : null;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">飞机对比</h1>
      <p className="text-sm text-gray-500 mb-6">选择 2–6 架飞机，雷达图对比飞行性能</p>

      {/* Search */}
      <div className="relative mb-6">
        <input
          type="text"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="输入飞机名称搜索（至少2个字符）..."
          className="w-full max-w-md px-4 py-2 border border-gray-200 rounded-lg outline-none focus:border-gray-400 text-sm"
        />
        {results.length > 0 && (
          <div className="absolute top-full mt-1 w-full max-w-md bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-64 overflow-y-auto">
            {results.map((a) => (
              <button
                key={a.id}
                onClick={() => addAircraft(a)}
                className="w-full text-left px-4 py-2 hover:bg-gray-50 text-sm flex items-center justify-between"
              >
                <span>
                  <span className="font-medium">{a.name}</span>
                  <span className="text-gray-400 ml-2">{NATION_LABELS[a.nation]}</span>
                </span>
                <span className="text-gray-400">{TYPE_LABELS[a.type]} · Rank {a.rank}</span>
              </button>
            ))}
          </div>
        )}
        {searching && <span className="text-xs text-gray-400 mt-1">搜索中...</span>}
      </div>

      {/* Selected aircraft */}
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          {selected.map((a, i) => (
            <span
              key={a.id}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium text-white"
              style={{ backgroundColor: COLORS[i] }}
            >
              {a.name}
              <button
                onClick={() => removeAircraft(a.id)}
                className="ml-1 hover:opacity-70 text-lg leading-none"
              >
                ×
              </button>
            </span>
          ))}
          {selected.length < 6 && (
            <span className="text-xs text-gray-400 self-center ml-2">
              还可添加 {6 - selected.length} 架
            </span>
          )}
        </div>
      )}

      {/* Radar Chart */}
      {radarData ? (
        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
          <ResponsiveContainer width="100%" height={500}>
            <RadarChart data={radarData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 14, fontWeight: 500 }} />
              <PolarRadiusAxis angle={90} domain={[0, 100]} tick={false} />
              {selected.map((a, i) => (
                <Radar
                  key={a.id}
                  name={a.name}
                  dataKey={a.name}
                  stroke={COLORS[i]}
                  fill={COLORS[i]}
                  fillOpacity={0.15}
                  strokeWidth={2}
                />
              ))}
              <Tooltip formatter={(value: number) => `${value}%`} />
              <Legend />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      ) : selected.length === 1 ? (
        <div className="text-center py-16 text-gray-400">再选至少1架飞机即可对比</div>
      ) : (
        <div className="text-center py-16 text-gray-400">搜索并选择飞机开始对比</div>
      )}

      {/* Data Table */}
      {selected.length >= 2 && (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-4 py-3 text-left font-medium text-gray-500">指标</th>
                {selected.map((a, i) => (
                  <th key={a.id} className="px-4 py-3 text-left font-medium" style={{ color: COLORS[i] }}>
                    {a.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {[
                ['国家', (a: AircraftCompare) => NATION_LABELS[a.nation]],
                ['类型', (a: AircraftCompare) => TYPE_LABELS[a.type]],
                ['等级', (a: AircraftCompare) => `Rank ${a.rank}`],
                ['BR(历史)', (a: AircraftCompare) => a.br_realistic],
                ['最大速度', (a: AircraftCompare) => a.max_speed_kmh ? `${a.max_speed_kmh} km/h` : '—'],
                ['回转时间', (a: AircraftCompare) => a.turn_time_s ? `${a.turn_time_s}s` : '—'],
                ['爬升率', (a: AircraftCompare) => a.climb_rate_ms ? `${a.climb_rate_ms} m/s` : '—'],
              ].map(([label, fn]) => (
                <tr key={label as string}>
                  <td className="px-4 py-2 text-gray-500">{(label as string)}</td>
                  {selected.map((a) => (
                    <td key={a.id} className="px-4 py-2 font-medium text-gray-900">
                      {String((fn as (a: AircraftCompare) => string | number)(a))}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

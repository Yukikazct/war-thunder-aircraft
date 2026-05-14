'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Aircraft, NATION_LABELS, TYPE_LABELS, ENGINE_TYPE_LABELS } from '@/lib/constants';

export default function AdminForm({ initial }: { initial?: Aircraft }) {
  const router = useRouter();
  const isEditing = !!initial;
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Aircraft>({
    name: initial?.name || '',
    historical_name: initial?.historical_name || '',
    nation: initial?.nation || 'US',
    type: initial?.type || 'fighter',
    rank: initial?.rank || 1,
    br_arcade: initial?.br_arcade || 1.0,
    br_realistic: initial?.br_realistic || 1.0,
    br_simulator: initial?.br_simulator || 1.0,
    year_designed: initial?.year_designed ?? null,
    year_service: initial?.year_service ?? null,
    max_speed_kmh: initial?.max_speed_kmh ?? null,
    turn_time_s: initial?.turn_time_s ?? null,
    climb_rate_ms: initial?.climb_rate_ms ?? null,
    engine_type: initial?.engine_type || 'piston',
    engine_count: initial?.engine_count || 1,
    armament: initial?.armament || '',
    historical_bg: initial?.historical_bg || '',
    image_url: initial?.image_url || '',
  });

  const set = (key: keyof Aircraft, value: string | number | null) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const url = isEditing ? `/api/aircraft/${initial!.id}` : '/api/aircraft';
    const method = isEditing ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });

    setSaving(false);
    if (res.ok) {
      router.push('/admin');
      router.refresh();
    }
  };

  const input = (label: string, key: keyof Aircraft, type = 'text') => (
    <div>
      <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
      <input
        type={type}
        value={form[key] ?? ''}
        onChange={(e) => set(key, type === 'number' ? parseFloat(e.target.value) || null : e.target.value)}
        className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded-md outline-none focus:border-gray-400"
      />
    </div>
  );

  const select = (label: string, key: keyof Aircraft, options: Record<string, string>) => (
    <div>
      <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
      <select
        value={String(form[key])}
        onChange={(e) => set(key, e.target.value)}
        className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded-md outline-none focus:border-gray-400 bg-white"
      >
        {Object.entries(options).map(([k, v]) => (
          <option key={k} value={k}>{v}</option>
        ))}
      </select>
    </div>
  );

  const textarea = (label: string, key: keyof Aircraft) => (
    <div>
      <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
      <textarea
        value={String(form[key])}
        onChange={(e) => set(key, e.target.value)}
        rows={3}
        className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded-md outline-none focus:border-gray-400 resize-y"
      />
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-lg p-6 space-y-4">
      <h2 className="text-lg font-semibold text-gray-900">
        {isEditing ? '编辑飞机' : '添加飞机'}
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {input('游戏内名称', 'name')}
        {input('历史原型名称', 'historical_name')}
        {select('国家', 'nation', NATION_LABELS)}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {select('类型', 'type', TYPE_LABELS)}
        {select('发动机类型', 'engine_type', ENGINE_TYPE_LABELS)}
        {input('等级 (1-8)', 'rank', 'number')}
        {input('发动机数量', 'engine_count', 'number')}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {input('BR 街机', 'br_arcade', 'number')}
        {input('BR 历史', 'br_realistic', 'number')}
        {input('BR 全真', 'br_simulator', 'number')}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {input('设计年份', 'year_designed', 'number')}
        {input('服役年份', 'year_service', 'number')}
        {input('最大速度 (km/h)', 'max_speed_kmh', 'number')}
        {input('回转时间 (秒)', 'turn_time_s', 'number')}
      </div>

      <div className="grid grid-cols-1 gap-4">
        {input('爬升率 (m/s)', 'climb_rate_ms', 'number')}
      </div>

      {textarea('武器配置', 'armament')}
      {textarea('历史背景', 'historical_bg')}
      {input('图片URL', 'image_url')}

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 bg-gray-900 text-white text-sm rounded-md hover:bg-gray-800 disabled:opacity-50"
        >
          {saving ? '保存中...' : '保存'}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="px-4 py-2 border border-gray-200 text-sm rounded-md hover:bg-gray-50"
        >
          取消
        </button>
      </div>
    </form>
  );
}

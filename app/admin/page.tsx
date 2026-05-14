'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { NATION_LABELS, TYPE_LABELS } from '@/lib/constants';

interface AircraftItem {
  id: number;
  name: string;
  historical_name: string;
  nation: string;
  type: string;
  rank: number;
  br_arcade: number;
  br_realistic: number;
  br_simulator: number;
}

export default function AdminListPage() {
  const router = useRouter();
  const [aircraft, setAircraft] = useState<AircraftItem[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    fetch('/api/aircraft')
      .then((r) => {
        if (!r.ok) throw new Error('Unauthorized');
        return r.json();
      })
      .then((data) => {
        setAircraft(data);
        setAuthenticated(true);
        setLoading(false);
      })
      .catch(() => {
        router.push('/admin/login');
      });
  }, [router]);

  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState('');

  const handleSyncWiki = async () => {
    if (!confirm('将从Wiki重新同步所有飞机数据，可能需要一分钟。确定继续？')) return;
    setSyncing(true);
    setSyncResult('');
    try {
      const pw = prompt('请输入管理密码：');
      const res = await fetch('/api/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pw }),
      });
      const data = await res.json();
      if (data.success) {
        setSyncResult('同步完成！刷新页面查看新数据。');
        // Refresh the list
        const r2 = await fetch('/api/aircraft');
        setAircraft(await r2.json());
      } else {
        setSyncResult('同步失败：' + (data.error || data.detail));
      }
    } catch (err) {
      setSyncResult('同步出错：' + (err as Error).message);
    }
    setSyncing(false);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定删除？')) return;
    await fetch(`/api/aircraft/${id}`, { method: 'DELETE' });
    setAircraft((prev) => prev.filter((a) => a.id !== id));
  };

  const norm = (s: string) => s.toLowerCase().replace(/[-_\s.()]/g, '');
  const q = norm(search);
  const filtered = aircraft.filter(
    (a) =>
      norm(a.name).includes(q) ||
      norm(a.historical_name).includes(q)
  );

  if (loading) {
    return <div className="max-w-6xl mx-auto px-4 py-20 text-center text-gray-400">加载中...</div>;
  }

  if (!authenticated) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">飞机管理</h1>
          <p className="text-sm text-gray-500">共 {aircraft.length} 架</p>
          {syncResult && (
            <p className={`text-sm mt-1 ${syncResult.includes('失败') || syncResult.includes('出错') ? 'text-red-500' : 'text-green-600'}`}>
              {syncResult}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleSyncWiki}
            disabled={syncing}
            className="px-4 py-2 border border-gray-200 text-sm rounded-md hover:bg-gray-50 disabled:opacity-50"
          >
            {syncing ? '同步中...' : '从Wiki同步'}
          </button>
          <Link
            href="/admin/edit"
            className="px-4 py-2 bg-gray-900 text-white text-sm rounded-md hover:bg-gray-800"
          >
            + 添加飞机
          </Link>
        </div>
      </div>

      <div className="mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="搜索..."
          className="w-64 px-3 py-1.5 text-sm border border-gray-200 rounded-md outline-none focus:border-gray-400"
        />
      </div>

      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-left">
              <th className="px-4 py-3 font-medium text-gray-500">ID</th>
              <th className="px-4 py-3 font-medium text-gray-500">游戏名称</th>
              <th className="px-4 py-3 font-medium text-gray-500">历史原型</th>
              <th className="px-4 py-3 font-medium text-gray-500">国家</th>
              <th className="px-4 py-3 font-medium text-gray-500">类型</th>
              <th className="px-4 py-3 font-medium text-gray-500">等级</th>
              <th className="px-4 py-3 font-medium text-gray-500">BR(街)</th>
              <th className="px-4 py-3 font-medium text-gray-500">BR(历)</th>
              <th className="px-4 py-3 font-medium text-gray-500">BR(全)</th>
              <th className="px-4 py-3 font-medium text-gray-500">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.map((a) => (
              <tr key={a.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-400">{a.id}</td>
                <td className="px-4 py-3 font-medium text-gray-900">{a.name}</td>
                <td className="px-4 py-3 text-gray-500">{a.historical_name || '—'}</td>
                <td className="px-4 py-3 text-gray-500">{NATION_LABELS[a.nation] || a.nation}</td>
                <td className="px-4 py-3 text-gray-500">{TYPE_LABELS[a.type] || a.type}</td>
                <td className="px-4 py-3 text-gray-500">{a.rank}</td>
                <td className="px-4 py-3 text-gray-500">{a.br_arcade}</td>
                <td className="px-4 py-3 text-gray-500">{a.br_realistic}</td>
                <td className="px-4 py-3 text-gray-500">{a.br_simulator}</td>
                <td className="px-4 py-3 space-x-2">
                  <Link
                    href={`/admin/edit/${a.id}`}
                    className="text-blue-600 hover:text-blue-800 text-xs"
                  >
                    编辑
                  </Link>
                  <button
                    onClick={() => handleDelete(a.id)}
                    className="text-red-500 hover:text-red-700 text-xs"
                  >
                    删除
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-gray-400 text-sm">
            {search ? '没有匹配结果' : '暂无数据，点击上方按钮添加'}
          </div>
        )}
      </div>
    </div>
  );
}

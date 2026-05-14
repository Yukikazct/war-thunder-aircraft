'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { NATION_LABELS, TYPE_LABELS, ENGINE_TYPE_LABELS } from '@/lib/constants';

export default function FilterBar() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const update = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.delete('page');
    router.push(`/catalog?${params.toString()}`);
  };

  return (
    <div className="flex flex-wrap gap-3 items-end">
      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">搜索</label>
        <input
          type="text"
          defaultValue={searchParams.get('search') || ''}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              update('search', (e.target as HTMLInputElement).value);
            }
          }}
          placeholder="飞机名称/武器..."
          className="w-44 px-3 py-1.5 text-sm border border-gray-200 rounded-md outline-none focus:border-gray-400"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">国家</label>
        <select
          value={searchParams.get('nation') || ''}
          onChange={(e) => update('nation', e.target.value)}
          className="px-3 py-1.5 text-sm border border-gray-200 rounded-md outline-none focus:border-gray-400 bg-white"
        >
          <option value="">全部</option>
          {Object.entries(NATION_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">类型</label>
        <select
          value={searchParams.get('type') || ''}
          onChange={(e) => update('type', e.target.value)}
          className="px-3 py-1.5 text-sm border border-gray-200 rounded-md outline-none focus:border-gray-400 bg-white"
        >
          <option value="">全部</option>
          {Object.entries(TYPE_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">发动机</label>
        <select
          value={searchParams.get('engine_type') || ''}
          onChange={(e) => update('engine_type', e.target.value)}
          className="px-3 py-1.5 text-sm border border-gray-200 rounded-md outline-none focus:border-gray-400 bg-white"
        >
          <option value="">全部</option>
          {Object.entries(ENGINE_TYPE_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-500 mb-1">
          等级: {searchParams.get('rank_min') || '1'} - {searchParams.get('rank_max') || '9'}
        </label>
        <div className="flex gap-2">
          <input
            type="range"
            min="1" max="9"
            value={searchParams.get('rank_min') || '1'}
            onChange={(e) => update('rank_min', e.target.value)}
            className="w-20"
          />
          <input
            type="range"
            min="1" max="9"
            value={searchParams.get('rank_max') || '8'}
            onChange={(e) => update('rank_max', e.target.value)}
            className="w-20"
          />
        </div>
      </div>

      <button
        onClick={() => router.push('/catalog')}
        className="px-3 py-1.5 text-sm text-gray-500 hover:text-gray-700 border border-gray-200 rounded-md"
      >
        重置
      </button>
    </div>
  );
}

import Link from 'next/link';
import { NATION_LABELS, TYPE_LABELS, ENGINE_TYPE_LABELS } from '@/lib/db';

async function getAircraft(id: string) {
  try {
    const base = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    const res = await fetch(`${base}/api/aircraft/${id}`, { cache: 'no-store' });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function AircraftDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const a = await getAircraft(id);

  if (!a) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <p className="text-lg text-gray-400">未找到该飞机</p>
        <Link href="/catalog" className="text-sm text-gray-500 hover:text-gray-700 mt-2 inline-block">
          返回图鉴
        </Link>
      </div>
    );
  }

  const DataRow = ({ label, value }: { label: string; value: string | number | null | undefined }) => (
    <div className="flex justify-between py-2 border-b border-gray-100">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm font-medium text-gray-900">{value ?? '—'}</span>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link href="/catalog" className="text-sm text-gray-400 hover:text-gray-600 mb-4 inline-block">
        ← 返回图鉴
      </Link>

      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{a.name}</h1>
            <p className="text-gray-500 mt-1">{a.historical_name || '—'}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700">
                {NATION_LABELS[a.nation] || a.nation}
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600">
                {TYPE_LABELS[a.type] || a.type}
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600">
                Rank {a.rank}
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600">
                {ENGINE_TYPE_LABELS[a.engine_type] || a.engine_type}
              </span>
            </div>
          </div>
          {a.image_url && (
            <img
              src={a.image_url}
              alt={a.name}
              className="w-48 h-32 object-cover rounded-md border border-gray-200"
            />
          )}
        </div>
      </div>

      {/* Game data vs Historical data */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="font-semibold text-gray-900 mb-4">游戏数据</h2>
          <div className="space-y-1">
            <DataRow label="街机 BR" value={a.br_arcade} />
            <DataRow label="历史 BR" value={a.br_realistic} />
            <DataRow label="全真 BR" value={a.br_simulator} />
            <DataRow label="最大速度" value={a.max_speed_kmh ? `${a.max_speed_kmh} km/h` : null} />
            <DataRow label="回转时间" value={a.turn_time_s ? `${a.turn_time_s}s` : null} />
            <DataRow label="爬升率" value={a.climb_rate_ms ? `${a.climb_rate_ms} m/s` : null} />
            <DataRow label="发动机" value={`${ENGINE_TYPE_LABELS[a.engine_type] || a.engine_type} x${a.engine_count}`} />
            <DataRow label="武器配置" value={a.armament} />
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="font-semibold text-gray-900 mb-4">历史原型</h2>
          <div className="space-y-1">
            <DataRow label="设计年份" value={a.year_designed} />
            <DataRow label="服役年份" value={a.year_service} />
            <DataRow label="发动机类型" value={ENGINE_TYPE_LABELS[a.engine_type] || a.engine_type} />
            <DataRow label="发动机数量" value={a.engine_count} />
            <DataRow label="最大速度" value={a.max_speed_kmh ? `${a.max_speed_kmh} km/h` : null} />
          </div>
        </div>
      </div>

      {/* Historical background */}
      {a.historical_bg && (
        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
          <h2 className="font-semibold text-gray-900 mb-3">历史背景</h2>
          <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">{a.historical_bg}</p>
        </div>
      )}
    </div>
  );
}

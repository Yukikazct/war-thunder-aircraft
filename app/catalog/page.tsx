import { Suspense } from 'react';
import AircraftCard from '@/components/AircraftCard';
import FilterBar from '@/components/FilterBar';
import { Aircraft } from '@/lib/db';

async function getAircraft(searchParams: Record<string, string>) {
  try {
    const base = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    const params = new URLSearchParams(searchParams);
    const res = await fetch(`${base}/api/aircraft?${params.toString()}`, {
      cache: 'no-store',
    });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

function CatalogContent({ aircraft }: { aircraft: Aircraft[] }) {
  if (aircraft.length === 0) {
    return (
      <div className="text-center py-20 text-gray-400">
        <p className="text-lg">暂无数据</p>
        <p className="text-sm mt-2">请先通过后台添加飞机数据</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {aircraft.map((a) => (
        <AircraftCard key={a.id} aircraft={a} />
      ))}
    </div>
  );
}

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) {
  const params = await searchParams;
  const filters: Record<string, string> = {};
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined) filters[k] = v;
  }
  const aircraft = await getAircraft(filters);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">飞机图鉴</h1>
        <p className="text-sm text-gray-500">共 {aircraft.length} 架飞机</p>
      </div>

      <div className="mb-6">
        <FilterBar />
      </div>

      <Suspense fallback={<div className="text-center py-20 text-gray-400">加载中...</div>}>
        <CatalogContent aircraft={aircraft} />
      </Suspense>
    </div>
  );
}

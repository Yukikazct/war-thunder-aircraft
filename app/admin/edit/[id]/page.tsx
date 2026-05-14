import AdminForm from '@/components/AdminForm';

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

export default async function AdminEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const aircraft = await getAircraft(id);

  if (!aircraft) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-gray-400">
        未找到该飞机
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <AdminForm initial={aircraft} />
    </div>
  );
}

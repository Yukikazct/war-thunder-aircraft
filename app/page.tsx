import Link from 'next/link';

async function getOverview() {
  try {
    const base = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    const res = await fetch(`${base}/api/stats`, { cache: 'no-store' });
    if (!res.ok) return null;
    const data = await res.json();
    return data.overview;
  } catch {
    return null;
  }
}

export default async function HomePage() {
  const overview = await getOverview();

  const stats = [
    { label: '收录飞机', value: overview?.total || 0 },
    { label: '涵盖国家', value: overview?.nations || 0 },
    { label: '等级范围', value: overview ? `I - ${overview.rank_max}` : '—' },
    { label: 'BR 范围', value: overview ? `${overview.br_min} - ${overview.br_max}` : '—' },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-20 text-center">
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight mb-4">
            战争雷霆飞机考证
          </h1>
          <p className="text-lg text-gray-500 max-w-2xl mx-auto mb-8">
            深入考证《战争雷霆》中每一架飞机的历史原型，对比游戏内数据，
            从国家分布、年代演进、权重规律等多维度分析统计规律。
          </p>
          <div className="flex gap-3 justify-center">
            <Link
              href="/catalog"
              className="px-5 py-2.5 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-gray-800 transition-colors"
            >
              浏览图鉴
            </Link>
            <Link
              href="/stats"
              className="px-5 py-2.5 border border-gray-200 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-50 transition-colors"
            >
              查看统计
            </Link>
          </div>
        </div>
      </section>

      {/* Overview cards */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="bg-white border border-gray-200 rounded-lg p-5 text-center"
            >
              <div className="text-2xl font-bold text-gray-900">{s.value}</div>
              <div className="text-sm text-gray-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Feature sections */}
      <section className="max-w-6xl mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="font-semibold text-gray-900 mb-2">历史考证</h3>
            <p className="text-sm text-gray-500 leading-relaxed">
              每架飞机均标注历史原型名称、设计年份、服役时间，以及真实历史背景介绍。
              对比游戏中的表现与历史上的真实数据。
            </p>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="font-semibold text-gray-900 mb-2">游戏数据</h3>
            <p className="text-sm text-gray-500 leading-relaxed">
              收录街机、历史、全真三种模式的战斗等级(BR)、最大速度、回转时间、
              爬升率、武器配置等核心游戏参数。
            </p>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="font-semibold text-gray-900 mb-2">统计分析</h3>
            <p className="text-sm text-gray-500 leading-relaxed">
              从国家/阵营分布、历史年代演进、BR权重与性能关系等多维度
              进行可视化统计分析，发现游戏设计中的规律。
            </p>
          </div>
        </div>
      </section>

      <footer className="border-t border-gray-200 py-8 text-center text-sm text-gray-400">
        WT Aircraft Archive — 数据来源: War Thunder Wiki & 公开历史资料
      </footer>
    </div>
  );
}

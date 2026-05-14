import Link from 'next/link';
import { Aircraft, NATION_LABELS, TYPE_LABELS } from '@/lib/db';

export default function AircraftCard({ aircraft }: { aircraft: Aircraft }) {
  return (
    <Link
      href={`/catalog/${aircraft.id}`}
      className="block bg-white border border-gray-200 rounded-lg p-5 hover:shadow-md hover:border-gray-300 transition-all"
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-semibold text-gray-900">{aircraft.name}</h3>
          <p className="text-sm text-gray-400 mt-0.5">{aircraft.historical_name}</p>
        </div>
        <span className="text-sm text-gray-400">{NATION_LABELS[aircraft.nation] || aircraft.nation}</span>
      </div>

      <div className="flex flex-wrap gap-2 mb-3">
        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700">
          {TYPE_LABELS[aircraft.type] || aircraft.type}
        </span>
        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600">
          Rank {aircraft.rank}
        </span>
        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-50 text-amber-700" title="街机">
          街 {aircraft.br_arcade}
        </span>
        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-orange-50 text-orange-700" title="历史">
          历 {aircraft.br_realistic}
        </span>
        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-50 text-red-700" title="全真">
          全 {aircraft.br_simulator}
        </span>
        {aircraft.year_service && (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-50 text-green-700">
            {aircraft.year_service}
          </span>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2 text-xs text-gray-500">
        {aircraft.max_speed_kmh && (
          <div>
            <span className="block text-gray-400">最大速度</span>
            <span className="font-medium text-gray-700">{aircraft.max_speed_kmh} km/h</span>
          </div>
        )}
        {aircraft.turn_time_s && (
          <div>
            <span className="block text-gray-400">回转时间</span>
            <span className="font-medium text-gray-700">{aircraft.turn_time_s}s</span>
          </div>
        )}
        {aircraft.climb_rate_ms && (
          <div>
            <span className="block text-gray-400">爬升率</span>
            <span className="font-medium text-gray-700">{aircraft.climb_rate_ms} m/s</span>
          </div>
        )}
      </div>
    </Link>
  );
}

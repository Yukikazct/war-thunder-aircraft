import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  const db = getDb();

  // Nation distribution
  const nationStats = db.prepare(`
    SELECT nation, COUNT(*) as count
    FROM aircraft
    GROUP BY nation
    ORDER BY count DESC
  `).all();

  // Type distribution
  const typeStats = db.prepare(`
    SELECT type, COUNT(*) as count
    FROM aircraft
    GROUP BY type
    ORDER BY count DESC
  `).all();

  // Era distribution (by decade)
  const eraStats = db.prepare(`
    SELECT
      CASE
        WHEN year_service < 1930 THEN '1920s以前'
        WHEN year_service < 1940 THEN '1930s'
        WHEN year_service < 1950 THEN '1940s'
        WHEN year_service < 1960 THEN '1950s'
        WHEN year_service < 1970 THEN '1960s'
        WHEN year_service < 1980 THEN '1970s'
        WHEN year_service < 1990 THEN '1980s'
        ELSE '1990s+'
      END as era,
      COUNT(*) as count
    FROM aircraft
    WHERE year_service IS NOT NULL
    GROUP BY era
    ORDER BY era
  `).all();

  // BR vs performance data for scatter
  const brPerformance = db.prepare(`
    SELECT name, nation, type, br_realistic, max_speed_kmh, turn_time_s, climb_rate_ms, engine_type
    FROM aircraft
    WHERE max_speed_kmh IS NOT NULL AND br_realistic IS NOT NULL
    ORDER BY br_realistic
  `).all();

  // Engine type distribution
  const engineStats = db.prepare(`
    SELECT engine_type, COUNT(*) as count
    FROM aircraft
    WHERE engine_type != ''
    GROUP BY engine_type
    ORDER BY count DESC
  `).all();

  // Rank distribution
  const rankStats = db.prepare(`
    SELECT rank, COUNT(*) as count
    FROM aircraft
    GROUP BY rank
    ORDER BY rank
  `).all();

  // Overview
  const overview = db.prepare(`
    SELECT
      COUNT(*) as total,
      COUNT(DISTINCT nation) as nations,
      MIN(br_realistic) as br_min,
      MAX(br_realistic) as br_max,
      MIN(rank) as rank_min,
      MAX(rank) as rank_max
    FROM aircraft
  `).get();

  return NextResponse.json({
    overview,
    nationStats,
    typeStats,
    eraStats,
    brPerformance,
    engineStats,
    rankStats,
  });
}

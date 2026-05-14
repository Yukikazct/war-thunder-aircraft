import { NextRequest, NextResponse } from 'next/server';
import { getDb, Aircraft } from '@/lib/db';

export async function GET(request: NextRequest) {
  const db = getDb();
  const { searchParams } = new URL(request.url);

  let sql = 'SELECT * FROM aircraft WHERE 1=1';
  const params: (string | number)[] = [];

  const nation = searchParams.get('nation');
  const type = searchParams.get('type');
  const engineType = searchParams.get('engine_type');
  const rankMin = searchParams.get('rank_min');
  const rankMax = searchParams.get('rank_max');
  const yearMin = searchParams.get('year_min');
  const yearMax = searchParams.get('year_max');
  const search = searchParams.get('search');

  if (nation) {
    sql += ' AND nation = ?';
    params.push(nation);
  }
  if (type) {
    sql += ' AND type = ?';
    params.push(type);
  }
  if (engineType) {
    sql += ' AND engine_type = ?';
    params.push(engineType);
  }
  if (rankMin) {
    sql += ' AND rank >= ?';
    params.push(Number(rankMin));
  }
  if (rankMax) {
    sql += ' AND rank <= ?';
    params.push(Number(rankMax));
  }
  if (yearMin) {
    sql += ' AND year_service >= ?';
    params.push(Number(yearMin));
  }
  if (yearMax) {
    sql += ' AND year_service <= ?';
    params.push(Number(yearMax));
  }
  if (search) {
    // Normalize: strip hyphens and spaces for fuzzy matching
    // "f-16" → "f16", matches "F-16A", "␗F-16A MLU", "F16" etc.
    const q = search.toLowerCase().replace(/[-_\s.()]/g, '');
    const pattern = `%${q}%`;
    const normExpr = `REPLACE(REPLACE(LOWER(name), '-', ''), ' ', '')`;
    sql += ` AND (${normExpr} LIKE ? OR REPLACE(REPLACE(LOWER(historical_name), '-', ''), ' ', '') LIKE ?)`;
    params.push(pattern, pattern);
  }

  sql += ' ORDER BY nation, rank, name';

  const limit = searchParams.get('limit');
  if (limit) {
    sql += ' LIMIT ?';
    params.push(Number(limit));
  }

  const aircraft = db.prepare(sql).all(...params);
  return NextResponse.json(aircraft);
}

export async function POST(request: NextRequest) {
  const db = getDb();
  const body: Aircraft = await request.json();

  const stmt = db.prepare(`
    INSERT INTO aircraft (name, historical_name, nation, type, rank, br_arcade, br_realistic, br_simulator, year_designed, year_service, max_speed_kmh, turn_time_s, climb_rate_ms, engine_type, engine_count, armament, historical_bg, image_url)
    VALUES (@name, @historical_name, @nation, @type, @rank, @br_arcade, @br_realistic, @br_simulator, @year_designed, @year_service, @max_speed_kmh, @turn_time_s, @climb_rate_ms, @engine_type, @engine_count, @armament, @historical_bg, @image_url)
  `);

  const result = stmt.run({
    name: body.name,
    historical_name: body.historical_name || '',
    nation: body.nation || '',
    type: body.type || '',
    rank: body.rank || 1,
    br_arcade: body.br_arcade || 1.0,
    br_realistic: body.br_realistic || 1.0,
    br_simulator: body.br_simulator || 1.0,
    year_designed: body.year_designed || null,
    year_service: body.year_service || null,
    max_speed_kmh: body.max_speed_kmh || null,
    turn_time_s: body.turn_time_s || null,
    climb_rate_ms: body.climb_rate_ms || null,
    engine_type: body.engine_type || '',
    engine_count: body.engine_count || 1,
    armament: body.armament || '',
    historical_bg: body.historical_bg || '',
    image_url: body.image_url || '',
  });

  return NextResponse.json({ id: result.lastInsertRowid }, { status: 201 });
}

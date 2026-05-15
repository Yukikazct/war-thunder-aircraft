import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const db = getDb();
  const { id } = await params;
  const aircraft = db.prepare('SELECT * FROM aircraft WHERE id = ?').get(Number(id));

  if (!aircraft) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  return NextResponse.json(aircraft);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const db = getDb();
  const { id } = await params;
  const body = await request.json();

  const existing = db.prepare('SELECT id FROM aircraft WHERE id = ?').get(Number(id));
  if (!existing) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  db.prepare(`
    UPDATE aircraft SET
      name = @name, historical_name = @historical_name, nation = @nation,
      type = @type, rank = @rank, br_arcade = @br_arcade,
      br_realistic = @br_realistic, br_simulator = @br_simulator,
      year_designed = @year_designed, year_service = @year_service,
      max_speed_kmh = @max_speed_kmh, turn_time_s = @turn_time_s,
      climb_rate_ms = @climb_rate_ms, engine_type = @engine_type,
      engine_count = @engine_count, armament = @armament,
      historical_bg = @historical_bg, image_url = @image_url,
      user_edited = 1,
      updated_at = datetime('now','localtime')
    WHERE id = @id
  `).run({ ...body, id: Number(id) });

  return NextResponse.json({ success: true });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const db = getDb();
  const { id } = await params;

  const existing = db.prepare('SELECT id FROM aircraft WHERE id = ?').get(Number(id));
  if (!existing) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  db.prepare('DELETE FROM aircraft WHERE id = ?').run(Number(id));
  return NextResponse.json({ success: true });
}

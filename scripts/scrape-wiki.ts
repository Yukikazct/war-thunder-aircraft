/**
 * War Thunder Wiki Scraper
 *
 * Fetches aircraft data from wiki.warthunder.com and updates the SQLite database.
 *
 * Usage: npx tsx scripts/scrape-wiki.ts [--full]
 *   --full  Scrape detail pages for all aircraft (slow, ~400 pages)
 *   (default) Only update unit list from aviation page (fast)
 */

import Database from 'better-sqlite3';
import path from 'path';

const DB_PATH = path.join(__dirname, '..', 'data.db');
const BASE_URL = 'https://wiki.warthunder.com';
const CONCURRENCY = 8;

// ── Types ──────────────────────────────────────────────

interface WikiUnit {
  id: string;
  name: string;
  nation: string;
  rank: number;
  br: { ab: number; rb: number; trb: number; sb: number; tsb: number };
  isPremium: boolean;
  type: string;
  cost: string;
}

interface UnitDetail {
  maxSpeedKmh: number | null;
  turnTimeS: number | null;
  climbRateMs: number | null;
  maxAltitudeM: number | null;
  engineName: string;
  engineType: string;
  engineCount: number;
  armament: string;
  description: string;
}

// ── Helpers ─────────────────────────────────────────────

const NATION_MAP: Record<string, string> = {
  usa: 'US', germany: 'DE', ussr: 'USSR', britain: 'GB',
  japan: 'JP', china: 'CN', italy: 'IT', france: 'FR',
  sweden: 'SE', israel: 'IL',
};

const TYPE_MAP: Record<string, string> = {
  fighter: 'fighter', bomber: 'bomber', assault: 'attacker',
  interceptor: 'interceptor', strike_fighter: 'strike',
};

function mapNation(raw: string): string {
  return NATION_MAP[raw] || raw;
}

function mapType(raw: string): string {
  return TYPE_MAP[raw] || raw;
}

// Wiki convertBR formula: (raw / 3 + 1) rounded to 1 decimal
function convertBR(raw: number | undefined | null): number {
  if (raw == null) return 1.0;
  return parseFloat((Math.round((raw / 3) * 10) / 10 + 1).toFixed(1));
}

function extractNumber(html: string): number | null {
  const match = html.match(/([\d,.]+)/);
  if (!match) return null;
  return parseFloat(match[1].replace(/,/g, ''));
}

async function fetchPage(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.text();
}

// ── Step 1: Get unit list ───────────────────────────────

async function fetchUnitList(): Promise<WikiUnit[]> {
  console.log('Fetching aviation page...');
  const html = await fetchPage(`${BASE_URL}/aviation`);

  const match = html.match(/WT_UnitList\s*=\s*'(.*?)';/s);
  if (!match) throw new Error('Could not find WT_UnitList in page');

  // Fix escape sequences: \\uXXXX → \\uXXXX, \\' → '
  const jsonStr = match[1]
    .replace(/\\'/g, "'")
    .replace(/\\\\/g, '\\');
  const raw = JSON.parse(jsonStr) as any[];
  console.log(`Found ${raw.length} units in aviation page`);

  const units: WikiUnit[] = [];
  for (const u of raw) {
    const br = u[4] || {};
    const typeRaw = (u[7] as any[])?.[0]?.[0] as string || '';
    const nationRaw = u[2] as string;

    // Skip non-aircraft nations/types
    if (!NATION_MAP[nationRaw]) continue;

    units.push({
      id: u[0] as string,
      name: String(u[1])
        .replace(/^[^a-zA-Z0-9(]+/, '')  // strip leading non-ASCII prefix chars
        .replace(/&#0*39;/g, "'")
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/\s+/g, ' ')
        .trim(),
      nation: mapNation(nationRaw),
      rank: (u[3] as number) || 1,
      // Wiki convertBR: (raw/3 + 1) rounded to 1 decimal
      br: {
        ab: convertBR(br.ab),
        rb: convertBR(br.rb),
        trb: convertBR(br.trb),
        sb: convertBR(br.sb),
        tsb: convertBR(br.tsb),
      },
      isPremium: (u[5] as number) === 1,
      type: mapType(typeRaw) || 'fighter',
      cost: ((u[7] as any[])?.[1]?.[1] as string) || '',
    });
  }

  console.log(`Filtered to ${units.length} aircraft`);
  return units;
}

// ── Step 2: Scrape unit detail ──────────────────────────

// Extract the realistic-mode reference value (fully upgraded) from a chars-value span
function extractRbRef(html: string, header: string): number | null {
  // Find header, then find closest show-char-rb-mod-ref after it
  const headerIdx = html.indexOf(`>${header}<`);
  if (headerIdx === -1) return null;

  const after = html.slice(headerIdx);
  const refMatch = after.match(/show-char-rb-mod-ref[^>]*>([\d,.]+)</);
  if (refMatch) return extractNumber(refMatch[1]);

  // Fallback: plain number in next game-unit_chars-value
  const valMatch = after.match(/game-unit_chars-value[^>]*>([\d,.]+)/);
  if (valMatch) return extractNumber(valMatch[1]);

  return null;
}

function parseUnitDetail(html: string, unitId: string): UnitDetail {
  const detail: UnitDetail = {
    maxSpeedKmh: extractRbRef(html, 'Max speed'),
    turnTimeS: extractRbRef(html, 'Turn time'),
    climbRateMs: extractRbRef(html, 'Rate of Climb'),
    maxAltitudeM: extractRbRef(html, 'Max altitude'),
    engineName: '',
    engineType: '',
    engineCount: 1,
    armament: '',
    description: '',
  };

  // Engine name — inside a button with data-feature-popover
  const engMatch = html.match(/game-unit_chars-header[^>]*>\s*Engine\s*<[\s\S]*?gunit_specs-table_btn[^>]*>([^<]+)</);
  if (engMatch) detail.engineName = engMatch[1].trim();

  // Engine count from name like "2 × Jumo 004"
  const countMatch = detail.engineName.match(/(\d+)\s*[x×]/i);
  if (countMatch) detail.engineCount = parseInt(countMatch[1]);

  // Engine type from popover data
  const typeMatch = html.match(/Engine[^}]*?Type[^>]*>([^<]+)</);
  if (typeMatch) {
    const t = typeMatch[1].toLowerCase();
    if (t.includes('radial') || t.includes('inline') || t.includes('v-') || t.includes('piston')) {
      detail.engineType = 'piston';
    } else if (t.includes('jet') || t.includes('turbojet') || t.includes('turbofan')) {
      detail.engineType = 'jet';
    } else if (t.includes('turboprop') || t.includes('turboshaft')) {
      detail.engineType = 'turboprop';
    } else if (t.includes('rocket')) {
      detail.engineType = 'rocket';
    }
  }

  // Fallback: search near engine section only (not whole page which has weapons etc.)
  if (!detail.engineType) {
    const engIdx = html.indexOf(detail.engineName);
    const window = engIdx > 0 ? html.slice(Math.max(0, engIdx - 2000), engIdx + 3000) : html.slice(0, 5000);
    if (/rocket\s*(engine|motor|propulsion)/i.test(window)) detail.engineType = 'rocket';
    else if (/turboprop|turboshaft/i.test(window)) detail.engineType = 'turboprop';
    else if (/jet|turbojet|turbofan/i.test(window)) detail.engineType = 'jet';
    else if (/piston|radial|inline/i.test(window)) detail.engineType = 'piston';
  }

  // Armament: find Offensive armament section, extract calibre + count
  const offArmMatch = html.match(/Offensive armament[\s\S]{0,2000}?<\/tbody>/i);
  if (offArmMatch) {
    const weps = offArmMatch[0];
    const calibreRegex = /Caliber[^>]*>\s*([\d.]+)\s*(?:&nbsp;)?\s*mm/gi;
    const countRegex = /(\d+)\s*[x×]\s*<\/td>/gi;

    const calibres: string[] = [];
    let cm;
    while ((cm = calibreRegex.exec(weps)) !== null) {
      calibres.push(cm[1] + 'mm');
    }

    if (calibres.length > 0) {
      // Count weapons from the header
      const hdrMatch = weps.match(/(\d+)\s*[x×]\s*([\d.]+)\s*mm/);
      if (hdrMatch) {
        detail.armament = `${hdrMatch[1]}x ${hdrMatch[2]}mm`;
      } else {
        detail.armament = calibres.join('+');
      }
    }
  }

  // Fallback armament: look for weapon table header
  if (!detail.armament) {
    const hdrMatch = html.match(/Offensive[^<]*<[^>]*>\s*(\d+)\s*[x×]\s*([\d.]+)\s*mm\s*([A-Za-z0-9-/ ]+)/i);
    if (hdrMatch) {
      detail.armament = `${hdrMatch[1]}x ${hdrMatch[2]}mm ${hdrMatch[3].trim()}`;
    }
  }

  // Description from meta
  const descMatch = html.match(/<meta name="description" content="([^"]+)"/);
  if (descMatch) {
    detail.description = descMatch[1].replace(/&#039;/g, "'").replace(/&quot;/g, '"');
  }

  return detail;
}

async function scrapeUnitDetail(unit: WikiUnit): Promise<UnitDetail | null> {
  try {
    const html = await fetchPage(`${BASE_URL}/unit/${unit.id}`);
    return parseUnitDetail(html, unit.id);
  } catch (err) {
    console.error(`  Failed: ${unit.id} - ${(err as Error).message}`);
    return null;
  }
}

// ── Step 3: Update database ─────────────────────────────

function upsertAircraft(db: Database.Database, unit: WikiUnit, detail: UnitDetail | null) {
  // Match by display name
  const existing = db.prepare('SELECT id, user_edited FROM aircraft WHERE name = ?').get(unit.name) as any;

  const data = {
    name: unit.name,
    historical_name: '',
    nation: unit.nation,
    type: unit.type,
    rank: unit.rank,
    br_arcade: unit.br.ab,
    br_realistic: unit.br.rb,
    br_simulator: unit.br.sb,
    year_designed: null,
    year_service: null,
    max_speed_kmh: detail?.maxSpeedKmh ?? null,
    turn_time_s: detail?.turnTimeS ?? null,
    climb_rate_ms: detail?.climbRateMs ?? null,
    engine_type: detail?.engineType || '',
    engine_count: detail?.engineCount || 1,
    armament: detail?.armament || '',
    historical_bg: detail?.description || '',
    image_url: '',
  };

  if (existing) {
    // Only update detail fields if we have them (don't overwrite with null)
    if (detail) {
      if (existing.user_edited) {
        // User/AI has edited this record — only update wiki-authoritative fields
        db.prepare(`
          UPDATE aircraft SET
            nation = @nation, type = @type, rank = @rank,
            br_arcade = @br_arcade, br_realistic = @br_realistic, br_simulator = @br_simulator,
            max_speed_kmh = @max_speed_kmh, turn_time_s = @turn_time_s,
            climb_rate_ms = @climb_rate_ms, image_url = @image_url,
            updated_at = datetime('now','localtime')
          WHERE name = @name
        `).run(data);
      } else {
        db.prepare(`
          UPDATE aircraft SET
            nation = @nation, type = @type, rank = @rank,
            br_arcade = @br_arcade, br_realistic = @br_realistic, br_simulator = @br_simulator,
            max_speed_kmh = @max_speed_kmh, turn_time_s = @turn_time_s,
            climb_rate_ms = @climb_rate_ms, engine_type = @engine_type,
            engine_count = @engine_count, armament = @armament,
            historical_bg = @historical_bg, image_url = @image_url,
            updated_at = datetime('now','localtime')
          WHERE name = @name
        `).run(data);
      }
    } else {
      db.prepare(`
        UPDATE aircraft SET
          nation = @nation, type = @type, rank = @rank,
          br_arcade = @br_arcade, br_realistic = @br_realistic, br_simulator = @br_simulator,
          updated_at = datetime('now','localtime')
        WHERE name = @name
      `).run(data);
    }
  } else {
    db.prepare(`
      INSERT INTO aircraft (name, historical_name, nation, type, rank,
        br_arcade, br_realistic, br_simulator,
        year_designed, year_service, max_speed_kmh, turn_time_s, climb_rate_ms,
        engine_type, engine_count, armament, historical_bg, image_url)
      VALUES (@name, @historical_name, @nation, @type, @rank,
        @br_arcade, @br_realistic, @br_simulator,
        @year_designed, @year_service, @max_speed_kmh, @turn_time_s, @climb_rate_ms,
        @engine_type, @engine_count, @armament, @historical_bg, @image_url)
    `).run(data);
  }
}

// ── Main ────────────────────────────────────────────────

async function main() {
  const args = process.argv.slice(2);
  const fullScrape = args.includes('--full');

  console.log('WT Wiki Scraper');
  console.log('===============\n');

  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');

  // Ensure schema exists
  db.exec(`
    CREATE TABLE IF NOT EXISTS aircraft (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      historical_name TEXT NOT NULL DEFAULT '',
      nation TEXT NOT NULL DEFAULT '',
      type TEXT NOT NULL DEFAULT '',
      rank INTEGER NOT NULL DEFAULT 1,
      br_arcade REAL NOT NULL DEFAULT 1.0,
      br_realistic REAL NOT NULL DEFAULT 1.0,
      br_simulator REAL NOT NULL DEFAULT 1.0,
      year_designed INTEGER,
      year_service INTEGER,
      max_speed_kmh INTEGER,
      turn_time_s REAL,
      climb_rate_ms REAL,
      engine_type TEXT NOT NULL DEFAULT '',
      engine_count INTEGER NOT NULL DEFAULT 1,
      armament TEXT NOT NULL DEFAULT '',
      historical_bg TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now','localtime')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now','localtime'))
    )
  `);

  // Step 1: Get unit list
  const units = await fetchUnitList();
  console.log(`Parsed ${units.length} aircraft\n`);

  // Step 2: Update basic data for all units
  console.log('Updating basic data...');
  for (const unit of units) {
    upsertAircraft(db, unit, null);
  }
  console.log(`Updated ${units.length} aircraft in database\n`);

  // Step 3: If --full, scrape detail pages
  if (fullScrape) {
    console.log(`Scraping detail pages (concurrency: ${CONCURRENCY})...`);
    let completed = 0;
    const total = units.length;

    // Process in batches
    for (let i = 0; i < units.length; i += CONCURRENCY) {
      const batch = units.slice(i, i + CONCURRENCY);
      const results = await Promise.all(
        batch.map(async (unit) => {
          const detail = await scrapeUnitDetail(unit);
          if (detail) upsertAircraft(db, unit, detail);
          completed++;
          if (completed % 20 === 0 || completed === total) {
            console.log(`  Progress: ${completed}/${total} (${Math.round(completed / total * 100)}%)`);
          }
        })
      );
      // Small delay between batches
      if (i + CONCURRENCY < units.length) {
        await new Promise((r) => setTimeout(r, 500));
      }
    }
    console.log(`\nDetail scrape complete.`);
  }

  // Show summary
  const count = db.prepare('SELECT COUNT(*) as c FROM aircraft').get() as any;
  const nations = db.prepare('SELECT DISTINCT nation FROM aircraft').all() as any[];
  console.log(`\nDatabase now has ${count.c} aircraft from ${nations.length} nations.`);

  db.close();
  console.log('Done.');
}

main().catch(console.error);

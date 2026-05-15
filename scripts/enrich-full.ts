/**
 * 完整数据充实流水线
 *
 * 1. 从 wiki 抓取每架飞机的英文介绍
 * 2. 调用 DeepSeek API：翻译 + 历史考证 + 矛盾标注 + 判断发动机类型
 * 3. 写入数据库
 *
 * 配置：.env.local 中 DEEPSEEK_API_KEY=sk-xxx
 *
 * 用法：
 *   npx tsx scripts/enrich-full.ts           # 处理全部
 *   npx tsx scripts/enrich-full.ts --limit 5 # 只处理前N架（测试用）
 */

import Database from 'better-sqlite3';
import path from 'path';
import { readFileSync } from 'fs';

const DB_PATH = path.join(__dirname, '..', 'data.db');
const ENV_PATH = path.join(__dirname, '..', '.env.local');

function loadApiKey(): string {
  try {
    const env = readFileSync(ENV_PATH, 'utf-8');
    const m = env.match(/DEEPSEEK_API_KEY=(.+)/);
    if (m) return m[1].trim();
  } catch {}
  return process.env.DEEPSEEK_API_KEY || '';
}

const API_KEY = loadApiKey();
const API_BASE = 'https://api.deepseek.com';
const MODEL = 'deepseek-chat';

interface AircraftRow {
  id: number;
  name: string;
  nation: string;
  type: string;
  rank: number;
}

const NATION_NAMES: Record<string, string> = {
  US: '美国', DE: '德国', USSR: '苏联', GB: '英国',
  JP: '日本', CN: '中国', IT: '意大利', FR: '法国',
  SE: '瑞典', IL: '以色列',
};

// ── 名称 → wiki ID 映射表 ───────────────────────────────

let _idMap: Map<string, string> | null = null;

async function getIdMap(): Promise<Map<string, string>> {
  if (_idMap) return _idMap;

  console.log('加载 wiki unit ID 映射...');
  const html = await (await fetch('https://wiki.warthunder.com/aviation')).text();
  const match = html.match(/WT_UnitList\s*=\s*'(.*?)';/s);
  if (!match) throw new Error('找不到 WT_UnitList');

  const jsonStr = match[1].replace(/\\'/g, "'").replace(/\\\\/g, '\\');
  const raw = JSON.parse(jsonStr) as any[];

  _idMap = new Map();
  for (const u of raw) {
    const displayName = String(u[1])
      .replace(/[␀-⟿]/g, '')
      .replace(/&#0*39;/g, "'")
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    _idMap.set(displayName, u[0] as string);
  }

  console.log(`已加载 ${_idMap.size} 条映射`);
  return _idMap;
}

// ── Step 1: 抓取 wiki 介绍 ──────────────────────────────

async function fetchWikiDescription(displayName: string, idMap: Map<string, string>): Promise<string> {
  const unitId = idMap.get(displayName);
  if (!unitId) {
    // Try fuzzy: find key that contains this name
    for (const [k, v] of idMap) {
      if (k.includes(displayName) || displayName.includes(k)) {
        return fetchFromWiki(v);
      }
    }
    return '';
  }
  return fetchFromWiki(unitId);
}

async function fetchFromWiki(unitId: string): Promise<string> {
  const url = `https://wiki.warthunder.com/unit/${unitId}`;
  try {
    const res = await fetch(url);
    if (!res.ok) return '';

    const html = await res.text();

    const descMatch = html.match(/<div class="content-markdown">([\s\S]*?)<\/div>\s*<\/div>\s*(?:<div class="arrow-scroll"|$)/);
    if (!descMatch) return '';

    const text = descMatch[1]
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&#0*39;/g, "'")
      .replace(/&quot;/g, '"')
      .replace(/&nbsp;/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    return text;
  } catch {
    return '';
  }
}

// ── Step 2: AI 翻译 + 考证 ──────────────────────────────

function buildPrompt(aircraft: AircraftRow, wikiDesc: string): string {
  const nation = NATION_NAMES[aircraft.nation] || aircraft.nation;
  const typeMap: Record<string, string> = { fighter: '战斗机', bomber: '轰炸机', attacker: '攻击机' };
  const type = typeMap[aircraft.type] || aircraft.type;

  return `你是一位航空历史专家。以下是战争雷霆Wiki对${nation}${type}"${aircraft.name}"的英文介绍：

"""
${wikiDesc}
"""

请完成以下任务，返回纯JSON（不要markdown包裹）：

{
  "wiki_summary_zh": "将wiki介绍翻译为中文（保留原意）",
  "historical_name": "这架飞机的历史原型全称",
  "year_designed": 设计年份数字(查不到填0),
  "year_service": 服役年份数字(查不到填0),
  "engine_type": "发动机分类：piston(活塞)/jet(喷气)/turboprop(涡桨)/rocket(火箭)",
  "engine_name": "发动机型号名称",
  "engine_count": 发动机数量,
  "historical_bg": "综合wiki介绍和历史资料，用中文写一段200字左右的历史背景",
  "contradictions": "如果wiki介绍与历史事实有矛盾，在此说明；没有则填空字符串"
}`;
}

interface EnrichResult {
  wiki_summary_zh: string;
  historical_name: string;
  year_designed: number;
  year_service: number;
  engine_type: string;
  engine_name: string;
  engine_count: number;
  historical_bg: string;
  contradictions: string;
}

function parseResponse(content: string): EnrichResult | null {
  try {
    let json = content.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
    const obj = JSON.parse(json);

    // Validate engine_type
    const validEngineTypes = ['piston', 'jet', 'turboprop', 'rocket'];
    const engineType = validEngineTypes.includes(obj.engine_type?.toLowerCase())
      ? obj.engine_type.toLowerCase()
      : '';

    return {
      wiki_summary_zh: String(obj.wiki_summary_zh || ''),
      historical_name: String(obj.historical_name || ''),
      year_designed: typeof obj.year_designed === 'number' && obj.year_designed > 1900 ? obj.year_designed : 0,
      year_service: typeof obj.year_service === 'number' && obj.year_service > 1900 ? obj.year_service : 0,
      engine_type: engineType,
      engine_name: String(obj.engine_name || ''),
      engine_count: typeof obj.engine_count === 'number' && obj.engine_count > 0 ? obj.engine_count : 1,
      historical_bg: String(obj.historical_bg || ''),
      contradictions: String(obj.contradictions || ''),
    };
  } catch {
    return null;
  }
}

async function callDeepSeek(prompt: string): Promise<string> {
  const res = await fetch(`${API_BASE}/v1/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 1200,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`API ${res.status}: ${err.slice(0, 200)}`);
  }

  const data = await res.json();
  return data.choices[0].message.content;
}

// ── 主流程 ──────────────────────────────────────────────

async function main() {
  const args = process.argv.slice(2);
  const limitIdx = args.findIndex((a) => a.startsWith('--limit'));
  const limit = limitIdx >= 0
    ? parseInt(args[limitIdx].split('=')[1] || args[limitIdx + 1] || '0')
    : 0;

  if (!API_KEY) {
    console.log('错误：请在 .env.local 中设置 DEEPSEEK_API_KEY=sk-xxx');
    process.exit(1);
  }

  console.log('完整数据充实流水线');
  console.log('==================\n');

  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');

  // Ensure wiki_description column exists
  try {
    db.exec("ALTER TABLE aircraft ADD COLUMN wiki_description TEXT NOT NULL DEFAULT ''");
    console.log('已添加 wiki_description 列');
  } catch {}

  // Ensure contradictions column exists
  try {
    db.exec("ALTER TABLE aircraft ADD COLUMN contradictions TEXT NOT NULL DEFAULT ''");
    console.log('已添加 contradictions 列');
  } catch {}

  // Load wiki ID mapping
  const idMap = await getIdMap();

  // Get aircraft to process
  let sql = `
    SELECT id, name, nation, type, rank FROM aircraft
    WHERE wiki_description = '' OR wiki_description IS NULL
    ORDER BY nation, rank, name
  `;
  if (limit > 0) sql += ` LIMIT ${limit}`;

  const aircraft = db.prepare(sql).all() as AircraftRow[];
  console.log(`待处理: ${aircraft.length} 架\n`);

  let success = 0;
  let fail = 0;

  for (let i = 0; i < aircraft.length; i++) {
    const a = aircraft[i];
    console.log(`[${i + 1}/${aircraft.length}] ${a.name}`);

    // Step 1: fetch wiki description
    let wikiDesc = db.prepare("SELECT wiki_description FROM aircraft WHERE id = ?").get(a.id) as any;
    if (!wikiDesc?.wiki_description) {
      wikiDesc = { wiki_description: await fetchWikiDescription(a.name, idMap) };
      if (wikiDesc.wiki_description) {
        db.prepare("UPDATE aircraft SET wiki_description = ? WHERE id = ?")
          .run(wikiDesc.wiki_description, a.id);
      }
    }

    const desc = wikiDesc.wiki_description || '';
    if (!desc) {
      console.log(`  ✗ 无wiki介绍，跳过`);
      fail++;
      continue;
    }

    console.log(`  wiki介绍: ${desc.length} 字符`);

    // Step 2: AI translate + research
    try {
      const prompt = buildPrompt(a, desc);
      const content = await callDeepSeek(prompt);
      const result = parseResponse(content);

      if (!result) {
        console.log(`  ✗ AI返回解析失败`);
        fail++;
        continue;
      }

      // Build historical_bg with contradictions if any
      let bg = result.historical_bg;
      if (result.contradictions) {
        bg += `\n\n【考证备注】${result.contradictions}`;
      }

      db.prepare(`
        UPDATE aircraft SET
          historical_name = ?,
          year_designed = ?,
          year_service = ?,
          engine_type = ?,
          engine_count = ?,
          historical_bg = ?,
          contradictions = ?,
          user_edited = 1,
          updated_at = datetime('now','localtime')
        WHERE id = ?
      `).run(
        result.historical_name,
        result.year_designed || null,
        result.year_service || null,
        result.engine_type,
        result.engine_count,
        bg,
        result.contradictions,
        a.id,
      );

      console.log(`  ✓ ${result.historical_name} | ${result.engine_type} | ${result.year_service}`);
      success++;
    } catch (err) {
      console.log(`  ✗ ${(err as Error).message}`);
      fail++;
    }

    // Small delay
    if (i < aircraft.length - 1) {
      await new Promise((r) => setTimeout(r, 200));
    }
  }

  db.close();

  console.log(`\n完成: 成功 ${success}, 失败 ${fail}`);
  console.log(`预估费用: ¥${(success * 0.003).toFixed(2)}`);
}

main().catch(console.error);

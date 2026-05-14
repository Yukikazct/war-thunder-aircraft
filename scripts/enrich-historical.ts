/**
 * AI 历史资料充实脚本
 *
 * 使用 DeepSeek API 批量查询飞机的历史原型信息。
 * DeepSeek API 兼容 OpenAI SDK 格式。
 *
 * 前置条件：.env.local 中配置 DEEPSEEK_API_KEY
 *
 * 用法：
 *   npx tsx scripts/enrich-historical.ts          # 处理全部（逐条）
 *   npx tsx scripts/enrich-historical.ts --batch 4 # 批量模式，每批4架
 *   npx tsx scripts/enrich-historical.ts --dry     # 预览，不写数据库
 */

import Database from 'better-sqlite3';
import path from 'path';
import { readFileSync } from 'fs';

const DB_PATH = path.join(__dirname, '..', 'data.db');
const ENV_PATH = path.join(__dirname, '..', '.env.local');

function loadApiKey(): string {
  try {
    const env = readFileSync(ENV_PATH, 'utf-8');
    const match = env.match(/DEEPSEEK_API_KEY=(.+)/);
    if (match) return match[1].trim();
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

interface HistoricalData {
  historical_name: string;
  year_designed: number | null;
  year_service: number | null;
  historical_bg: string;
}

const NATION_NAMES: Record<string, string> = {
  US: '美国', DE: '德国', USSR: '苏联', GB: '英国',
  JP: '日本', CN: '中国', IT: '意大利', FR: '法国',
  SE: '瑞典', IL: '以色列',
};

function buildPrompt(a: AircraftRow): string {
  const nation = NATION_NAMES[a.nation] || a.nation;
  const typeMap: Record<string, string> = { fighter: '战斗机', bomber: '轰炸机', attacker: '攻击机', interceptor: '截击机', strike: '战斗轰炸机' };
  const type = typeMap[a.type] || a.type;

  return `请查询${nation}${type}"${a.name}"的历史资料，返回JSON（不要markdown包裹，只要纯JSON）：

{
  "historical_name": "历史原型全称/型号",
  "year_designed": 设计年份数字,
  "year_service": 服役年份数字,
  "historical_bg": "200字以内的历史背景简介"
}

注意：年份填数字不要填null，如果查不到就填0。介绍用中文。`;
}

function parseResponse(content: string, aircraft: AircraftRow): HistoricalData | null {
  try {
    let json = content.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
    const obj = JSON.parse(json);

    const name = String(obj.historical_name || '');
    // Reject empty or "unknown" responses
    if (!name || name === '无' || name === '无此型号' || name === '无对应型号' || name === aircraft.name) {
      return null;
    }

    return {
      historical_name: name,
      year_designed: typeof obj.year_designed === 'number' && obj.year_designed > 1900 ? obj.year_designed : null,
      year_service: typeof obj.year_service === 'number' && obj.year_service > 1900 ? obj.year_service : null,
      historical_bg: String(obj.historical_bg || '').slice(0, 500),
    };
  } catch {
    return null;
  }
}

async function queryDeepSeek(prompt: string): Promise<string> {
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
      max_tokens: 800,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`API error ${res.status}: ${err.slice(0, 200)}`);
  }

  const data = await res.json();
  return data.choices[0].message.content;
}

async function enrichSingle(
  aircraft: AircraftRow,
  db: Database.Database,
  dry: boolean,
): Promise<boolean> {
  const prompt = buildPrompt(aircraft);
  try {
    const content = await queryDeepSeek(prompt);
    const data = parseResponse(content, aircraft);
    if (!data) {
      console.log(`  ✗ ${aircraft.name}: JSON解析失败`);
      return false;
    }

    if (dry) {
      console.log(`  → ${aircraft.name}: ${data.historical_name} (${data.year_service})`);
      return true;
    }

    db.prepare(`
      UPDATE aircraft SET
        historical_name = @historical_name,
        year_designed = @year_designed,
        year_service = @year_service,
        historical_bg = @historical_bg,
        updated_at = datetime('now','localtime')
      WHERE id = @id
    `).run({ ...data, id: aircraft.id });

    console.log(`  ✓ ${aircraft.name} → ${data.historical_name}`);
    return true;
  } catch (err) {
    console.log(`  ✗ ${aircraft.name}: ${(err as Error).message}`);
    return false;
  }
}

async function enrichBatch(
  batch: AircraftRow[],
  db: Database.Database,
  dry: boolean,
): Promise<number> {
  const names = batch.map((a) => a.name).join('、');
  const singlePrompt = buildPrompt(batch[0]);
  const prompt = `请分别查询以下飞机的历史资料，返回JSON数组（不要markdown包裹，只要纯JSON数组）：\n\n${batch.map((a) => `${a.name} (${NATION_NAMES[a.nation]})`).join('\n')}\n\n每条格式：{"name":"游戏内名称","historical_name":"历史原型全称","year_designed":年份,"year_service":年份,"historical_bg":"200字背景"}\n\n年份查不到填0。背景用中文。`;

  try {
    const content = await queryDeepSeek(prompt);
    let json = content.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
    const results = JSON.parse(json) as any[];

    let success = 0;
    for (const item of results) {
      const aircraft = batch.find((a) => a.name === item.name);
      if (!aircraft) continue;

      const data: HistoricalData = {
        historical_name: String(item.historical_name || ''),
        year_designed: typeof item.year_designed === 'number' && item.year_designed > 1900 ? item.year_designed : null,
        year_service: typeof item.year_service === 'number' && item.year_service > 1900 ? item.year_service : null,
        historical_bg: String(item.historical_bg || '').slice(0, 500),
      };

      if (dry) {
        console.log(`  → ${aircraft.name}: ${data.historical_name} (${data.year_service})`);
      } else {
        db.prepare(`
          UPDATE aircraft SET
            historical_name = @historical_name,
            year_designed = @year_designed,
            year_service = @year_service,
            historical_bg = @historical_bg,
            updated_at = datetime('now','localtime')
          WHERE id = @id
        `).run({ ...data, id: aircraft.id });
        console.log(`  ✓ ${aircraft.name} → ${data.historical_name}`);
      }
      success++;
    }
    return success;
  } catch (err) {
    console.log(`  ✗ batch: ${(err as Error).message}`);
    return 0;
  }
}

async function main() {
  const args = process.argv.slice(2);
  const dry = args.includes('--dry');

  if (!API_KEY) {
    console.log('错误：未配置 DEEPSEEK_API_KEY');
    console.log('请在 .env.local 中添加：DEEPSEEK_API_KEY=sk-xxx');
    process.exit(1);
  }

  console.log('AI 历史资料充实');
  console.log('================\n');

  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');

  const aircraft = db.prepare(`
    SELECT id, name, nation, type, rank FROM aircraft
    WHERE historical_bg = '' OR historical_bg IS NULL
       OR historical_bg LIKE 'The %'  -- wiki English descriptions need Chinese replacement
       OR historical_bg LIKE 'In %'
    ORDER BY nation, rank, name
  `).all() as AircraftRow[];

  console.log(`待处理 ${aircraft.length} 架（跳过已有中文数据的）`);
  if (dry) console.log('【预览模式，不写入数据库】\n');

  let success = 0;
  let fail = 0;

  for (let i = 0; i < aircraft.length; i++) {
    const a = aircraft[i];
    console.log(`[${i + 1}/${aircraft.length}] ${a.name}`);
    const ok = await enrichSingle(a, db, dry);
    if (ok) success++; else fail++;

    if (i < aircraft.length - 1) {
      await new Promise((r) => setTimeout(r, 100)); // API rate limit
    }
  }

  db.close();

  console.log(`\n完成：成功 ${success}，失败 ${fail}`);
  console.log(`预估费用：约 ¥${(success * 0.002).toFixed(1)}（DeepSeek 按输入输出token计费）`);
}

main().catch(console.error);

import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  const db = getDb();

  // 1. BR gaps per nation
  const nationBrGaps = db.prepare(`
    WITH br_list AS (
      SELECT nation, br_realistic, COUNT(*) as count
      FROM aircraft
      GROUP BY nation, br_realistic
    )
    SELECT nation, br_realistic, count FROM br_list ORDER BY nation, br_realistic
  `).all() as { nation: string; br_realistic: number; count: number }[];

  // Group by nation, find gaps > 0.7
  const byNation: Record<string, number[]> = {};
  for (const r of nationBrGaps) {
    if (!byNation[r.nation]) byNation[r.nation] = [];
    byNation[r.nation].push(r.br_realistic);
  }

  const brGaps: { nation: string; gaps: { from: number; to: number }[] }[] = [];
  for (const [nation, brs] of Object.entries(byNation)) {
    brs.sort((a, b) => a - b);
    const gaps: { from: number; to: number }[] = [];
    for (let i = 1; i < brs.length; i++) {
      if (brs[i] - brs[i - 1] > 0.7) {
        gaps.push({ from: brs[i - 1], to: brs[i] });
      }
    }
    if (gaps.length > 0) brGaps.push({ nation, gaps });
  }
  brGaps.sort((a, b) => b.gaps.length - a.gaps.length);

  // 2. Rank gaps per nation
  const rankData = db.prepare(`
    SELECT nation, rank, COUNT(*) as count FROM aircraft GROUP BY nation, rank ORDER BY nation, rank
  `).all() as { nation: string; rank: number; count: number }[];

  const nationRanks: Record<string, Set<number>> = {};
  const nationCounts: Record<string, number> = {};
  for (const r of rankData) {
    if (!nationRanks[r.nation]) { nationRanks[r.nation] = new Set(); nationCounts[r.nation] = 0; }
    nationRanks[r.nation].add(r.rank);
    nationCounts[r.nation] += r.count;
  }

  const rankGaps: { nation: string; missing: number[]; total: number }[] = [];
  for (const [nation, ranks] of Object.entries(nationRanks)) {
    const missing: number[] = [];
    for (let r = 1; r <= 9; r++) {
      if (!ranks.has(r)) missing.push(r);
    }
    if (missing.length > 0) rankGaps.push({ nation, missing, total: nationCounts[nation] });
  }
  rankGaps.sort((a, b) => b.missing.length - a.missing.length);

  // 3. Big families (series with potential for more variants)
  const allNames = db.prepare('SELECT name, nation FROM aircraft').all() as { name: string; nation: string }[];
  const families: Record<string, { names: string[]; nations: Set<string> }> = {};
  for (const { name, nation } of allNames) {
    const m = name.match(/^([A-Za-z]+[- ]?\d+)/);
    if (m) {
      const prefix = m[1];
      if (!families[prefix]) families[prefix] = { names: [], nations: new Set() };
      families[prefix].names.push(name);
      families[prefix].nations.add(nation);
    }
  }

  const topFamilies = Object.entries(families)
    .filter(([_, v]) => v.names.length >= 3)
    .map(([prefix, v]) => ({
      prefix,
      count: v.names.length,
      nations: [...v.nations],
      examples: v.names.slice(0, 5),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 20);

  // 4. Rank nations by "need score" (more gaps + fewer total = higher need)
  const needScores = Object.entries(nationCounts)
    .map(([nation, total]) => {
      const bg = brGaps.find((g) => g.nation === nation);
      const rg = rankGaps.find((g) => g.nation === nation);
      const gapCount = (bg?.gaps.length || 0) + (rg?.missing.length || 0);
      return { nation, total, gapCount, score: Math.round((gapCount / Math.max(1, total)) * 1000) };
    })
    .sort((a, b) => b.score - a.score);

  return NextResponse.json({
    brGaps,
    rankGaps,
    topFamilies,
    needScores,
  });
}

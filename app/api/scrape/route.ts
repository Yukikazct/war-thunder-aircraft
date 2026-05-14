import { NextRequest, NextResponse } from 'next/server';
import { execSync } from 'child_process';
import path from 'path';

export async function POST(request: NextRequest) {
  const { password } = await request.json();
  if (password !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const scriptPath = path.join(process.cwd(), 'scripts', 'scrape-wiki.ts');
    const output = execSync(`npx tsx ${scriptPath}`, {
      cwd: process.cwd(),
      timeout: 120000,
      encoding: 'utf-8',
    });
    return NextResponse.json({ success: true, output });
  } catch (err) {
    return NextResponse.json({
      error: 'Scrape failed',
      detail: (err as Error).message,
    }, { status: 500 });
  }
}

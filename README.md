# WT Aircraft Archive — 战争雷霆飞机考证

考证《战争雷霆》中出现的飞机，涵盖游戏数据、历史原型、以及多维度统计规律分析。

数据来源为 [War Thunder Wiki](https://wiki.warthunder.com/aviation)，历史资料由 DeepSeek AI 补充。

## 功能

**公开页面**
- **首页** `/` — 数据总览
- **飞机图鉴** `/catalog` — 筛选（国家/类型/等级/BR）+ 模糊搜索 + 卡片展示
- **飞机详情** `/catalog/[id]` — 游戏数据 vs 历史原型对比
- **数据统计** `/stats` — 国家分布、类型分布、等级分布、制造商分布
- **飞机对比** `/compare` — 选 2–6 架，雷达图对比速度/爬升/回转
- **更新预测** `/predictions` — BR 缺口、等级缺口、大型系列分析

**后台管理** `/admin`
- 表格列表 + 搜索 + 删除
- 添加/编辑飞机
- 一键从 Wiki 同步数据
- 密码保护

## 技术栈

| 层面 | 选择 |
|------|------|
| 框架 | Next.js 16 (App Router) |
| 语言 | TypeScript |
| 数据库 | SQLite (better-sqlite3) |
| 样式 | Tailwind CSS |
| 图表 | Recharts |
| AI | DeepSeek API |
| 数据源 | wiki.warthunder.com |

## 快速开始（Fork 后首次运行）

项目不包含 `data.db` 和 `.env.local`，需执行以下步骤：

```bash
# 1. 安装依赖
npm install

# 2. 配置环境变量
echo 'ADMIN_PASSWORD=your_password' > .env.local
echo 'DEEPSEEK_API_KEY=sk-xxx' >> .env.local  # 可选，AI 充实需要

# 3. 从 Wiki 同步数据（约 30 秒）
npx tsx scripts/scrape-wiki.ts

# 4. （可选）抓取详细飞行参数（约 10 分钟）
npx tsx scripts/scrape-wiki.ts --full

# 5. （可选）AI 充实历史资料（约 2 小时，需要 API Key）
npx tsx scripts/enrich-full.ts

# 6. 启动
npm run dev
```

浏览器打开 `http://localhost:3000`。

## 数据流水线

```
wiki.warthunder.com
       ↓ scrape-wiki.ts
  游戏数据 (名称/BR/类型/等级)
       ↓ scrape-wiki.ts --full
  飞行参数 (速度/爬升/回转/引擎)
       ↓ enrich-full.ts
  AI 翻译 + 历史考证 + 矛盾标注 + 引擎分类
       ↓
  完整的飞机档案
```

### 脚本说明

| 命令 | 说明 | 耗时 |
|------|------|------|
| `npx tsx scripts/scrape-wiki.ts` | Wiki 同步基本数据 | ~30s |
| `npx tsx scripts/scrape-wiki.ts --full` | + 抓取详细飞行参数 | ~10min |
| `npx tsx scripts/enrich-full.ts` | AI 翻译 + 历史考证 + 引擎分类 | ~2h |
| `npx tsx scripts/enrich-full.ts --limit 10` | 测试模式，只处理 10 架 | <1min |
| `npx tsx scripts/seed.ts` | 25 架手工整理数据（演示用） | <1s |

### 数据保护机制

Wiki 同步默认全覆盖所有字段。为防止 AI 修正后的简介被后续同步覆盖，项目使用 `user_edited` 标记：

- **管理后台编辑** 或 **AI 充实脚本** 处理过的记录，`user_edited` 自动设为 `1`
- Wiki 同步时，`user_edited = 1` 的记录**只更新** BR/等级/速度等 Wiki 权威字段，**跳过** `historical_bg`、`armament`、`engine_type`、`engine_count`
- 新入库的记录 `user_edited = 0`，Wiki 同步正常全覆盖

### AI 充实做了什么

1. 抓取 wiki 每架飞机的英文介绍 → 保存为 `wiki_description`
2. 调用 DeepSeek API：翻译 + 查找历史资料 + 判断发动机类型
3. wiki 与历史事实有矛盾时，在 `contradictions` 字段标注两份观点
4. 根据研究结果自动分类发动机：`piston` / `jet` / `turboprop` / `rocket`

## 项目结构

```
├── app/
│   ├── layout.tsx                   # 根布局 + 导航
│   ├── page.tsx                     # 首页
│   ├── globals.css                  # Tailwind
│   ├── catalog/
│   │   ├── page.tsx                 # 飞机图鉴
│   │   └── [id]/page.tsx            # 飞机详情
│   ├── stats/page.tsx               # 数据统计
│   ├── compare/page.tsx             # 飞机对比（雷达图）
│   ├── predictions/page.tsx         # 更新预测
│   ├── admin/
│   │   ├── page.tsx                 # 管理列表
│   │   ├── login/page.tsx           # 登录
│   │   └── edit/
│   │       ├── page.tsx             # 新增
│   │       └── [id]/page.tsx        # 编辑
│   └── api/
│       ├── aircraft/route.ts        # GET/POST
│       ├── aircraft/[id]/route.ts   # GET/PUT/DELETE
│       ├── stats/route.ts           # 统计
│       ├── makers/route.ts          # 制造商分布
│       ├── predictions/route.ts     # 更新预测
│       ├── auth/route.ts            # 登录验证
│       └── scrape/route.ts          # 触发 Wiki 同步
├── components/
│   ├── Navbar.tsx                   # 导航栏
│   ├── AircraftCard.tsx             # 飞机卡片
│   ├── FilterBar.tsx                # 筛选栏
│   └── AdminForm.tsx                # 管理表单
├── lib/
│   ├── db.ts                        # SQLite 连接
│   └── constants.ts                 # 类型 + 标签
├── scripts/
│   ├── scrape-wiki.ts               # Wiki 同步
│   ├── enrich-full.ts               # AI 充实（翻译+考证+分类）
│   ├── enrich-historical.ts         # （旧版）AI 充实
│   └── seed.ts                      # 种子数据
└── .env.local                       # 配置（不提交）
```

## 后台管理

访问 `/admin/login`，默认密码通过 `.env.local` 中 `ADMIN_PASSWORD` 设置。

## 数据模型

`aircraft` 表：

| 字段 | 类型 | 说明 |
|------|------|------|
| name | TEXT | 游戏内名称 |
| historical_name | TEXT | 历史原型名称（AI 考证） |
| nation | TEXT | 国家 |
| type | TEXT | 类型 |
| rank | INTEGER | 等级 I–IX |
| br_arcade / br_realistic / br_simulator | REAL | 三种模式 BR |
| year_designed / year_service | INTEGER | 设计/服役年份 |
| max_speed_kmh / turn_time_s / climb_rate_ms | — | 飞行参数 |
| engine_type / engine_count | — | 发动机分类 / 数量 |
| armament | TEXT | 武器配置 |
| historical_bg | TEXT | 中文历史背景 |
| wiki_description | TEXT | Wiki 英文原文 |
| contradictions | TEXT | AI 标注的矛盾点 |
| user_edited | INTEGER | 是否已人工/AI 编辑（1=保护，0=未编辑） |

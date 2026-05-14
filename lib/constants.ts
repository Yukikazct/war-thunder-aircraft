export interface Aircraft {
  id?: number;
  name: string;
  historical_name: string;
  nation: string;
  type: string;
  rank: number;
  br_arcade: number;
  br_realistic: number;
  br_simulator: number;
  year_designed: number | null;
  year_service: number | null;
  max_speed_kmh: number | null;
  turn_time_s: number | null;
  climb_rate_ms: number | null;
  engine_type: string;
  engine_count: number;
  armament: string;
  historical_bg: string;
  image_url: string;
  created_at?: string;
  updated_at?: string;
}

export const NATION_LABELS: Record<string, string> = {
  US: '美国',
  DE: '德国',
  USSR: '苏联',
  GB: '英国',
  JP: '日本',
  CN: '中国',
  IT: '意大利',
  FR: '法国',
  SE: '瑞典',
  IL: '以色列',
};

export const TYPE_LABELS: Record<string, string> = {
  fighter: '战斗机',
  attacker: '攻击机',
  bomber: '轰炸机',
  interceptor: '截击机',
  strike: '战斗轰炸机',
  aa: '对地攻击机',
};

export const ENGINE_TYPE_LABELS: Record<string, string> = {
  piston: '活塞式',
  jet: '喷气式',
  turboprop: '涡桨',
  rocket: '火箭',
};

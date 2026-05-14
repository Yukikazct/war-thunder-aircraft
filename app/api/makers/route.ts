import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

const PREFIX_MAP: Record<string, string> = {
  'Bf 109': '梅塞施密特', 'Bf 110': '梅塞施密特', 'Me 163': '梅塞施密特', 'Me 262': '梅塞施密特', 'Me 410': '梅塞施密特',
  'Fw 190': '福克-沃尔夫', 'Ta 152': '福克-沃尔夫', 'Ta 154': '福克-沃尔夫',
  'Ju 87': '容克斯', 'Ju 88': '容克斯', 'Ju 188': '容克斯', 'Ju 288': '容克斯',
  'He 51': '亨克尔', 'He 100': '亨克尔', 'He 111': '亨克尔', 'He 112': '亨克尔', 'He 162': '亨克尔', 'He 177': '亨克尔', 'He 219': '亨克尔',
  'Do 17': '道尼尔', 'Do 217': '道尼尔', 'Do 335': '道尼尔',
  'Ho 229': '霍顿', 'Ar 196': '阿拉多', 'Ar 234': '阿拉多', 'Hs 123': '亨舍尔', 'Hs 129': '亨舍尔',
  'P-26': '波音', 'P-36': '柯蒂斯', 'P-40': '柯蒂斯', 'P-38': '洛克希德', 'P-39': '贝尔', 'P-63': '贝尔',
  'P-47': '共和', 'P-51': '北美航空', 'P-61': '诺斯罗普', 'F-80': '洛克希德', 'F-82': '北美航空',
  'F-84': '共和', 'F-86': '北美航空', 'F-100': '北美航空', 'F-104': '洛克希德',
  'F-4': '麦克唐纳', 'F-5': '诺斯罗普', 'F-8': '沃特', 'F-14': '格鲁曼', 'F-15': '麦克唐纳', 'F-16': '通用动力',
  'F-105': '共和', 'F-111': '通用动力',
  'A-20': '道格拉斯', 'A-26': '道格拉斯', 'A-36': '北美航空', 'A-4': '道格拉斯', 'A-6': '格鲁曼', 'A-7': '沃特', 'A-10': '费尔柴尔德',
  'B-17': '波音', 'B-24': '联合飞机', 'B-25': '北美航空', 'B-26': '马丁', 'B-29': '波音', 'B-34': '洛克希德',
  'B-57': '马丁', 'F2A': '布鲁斯特', 'F3F': '格鲁曼', 'F4F': '格鲁曼', 'F4U': '沃特',
  'F6F': '格鲁曼', 'F7F': '格鲁曼', 'F8F': '格鲁曼', 'F9F': '格鲁曼', 'TBD': '道格拉斯', 'SBD': '道格拉斯',
  'SB2C': '柯蒂斯', 'PBJ': '北美航空', 'PBY': '联合飞机', 'OS2U': '沃特', 'PBM': '马丁', 'AM-1': '马丁',
  'FJ-4': '北美航空', 'F3H': '麦克唐纳', 'F-89': '诺斯罗普', 'A-1H': '道格拉斯', 'A2D': '道格拉斯', 'AD-': '道格拉斯',
  'Spitfire': '超级马林', 'Typhoon': '霍克', 'Tempest': '霍克', 'Hurricane': '霍克', 'Sea Fury': '霍克',
  'Mosquito': '德哈维兰', 'Hornet': '德哈维兰', 'Vampire': '德哈维兰', 'Venom': '德哈维兰',
  'Lancaster': '阿弗罗', 'Lincoln': '阿弗罗', 'Shackleton': '阿弗罗', 'Halifax': '汉德利-佩奇',
  'Beaufighter': '布里斯托', 'Beaufort': '布里斯托', 'Blenheim': '布里斯托', 'Brigand': '布里斯托',
  'Gladiator': '格洛斯特', 'Meteor': '格洛斯特', 'Javelin': '格洛斯特',
  'Swordfish': '费尔雷', 'Firefly': '费尔雷', 'Barracuda': '费尔雷',
  'Wyvern': '韦斯特兰', 'Whirlwind': '韦斯特兰', 'Welkin': '韦斯特兰',
  'Boomerang': '联邦飞机', 'Wirraway': '联邦飞机',
  'Hunter': '霍克', 'Harrier': '霍克', 'Jaguar': 'SEPECAT', 'Tornado': '帕那维亚', 'Typhoon FGR': '欧洲战斗机',
  'Lightning': '英国电气', 'Canberra': '英国电气', 'Buccaneer': '布莱克本', 'Scimitar': '超级马林', 'Swift': '超级马林',
  'Sea Hawk': '霍克', 'Sea Venom': '德哈维兰', 'Sea Vixen': '德哈维兰', 'Attacker': '超级马林', 'Gannet': '费尔雷',
  'Yak-': '雅科夫列夫', 'La-': '拉沃奇金', 'MiG-': '米高扬', 'Su-': '苏霍伊', 'Il-': '伊留申',
  'Tu-': '图波列夫', 'Pe-': '佩特利亚科夫', 'Yer-': '叶尔莫拉耶夫', 'DB-': '图波列夫', 'SB ': '图波列夫',
  'Po-2': '波利卡尔波夫', 'I-15': '波利卡尔波夫', 'I-16': '波利卡尔波夫', 'I-153': '波利卡尔波夫',
  'I-185': '波利卡尔波夫', 'Be-6': '别里耶夫',
  'A6M': '三菱重工', 'A7M': '三菱重工', 'J2M': '三菱重工', 'Ki-21': '三菱重工', 'Ki-46': '三菱重工',
  'Ki-51': '三菱重工', 'Ki-67': '三菱重工', 'Ki-83': '三菱重工', 'Ki-109': '三菱重工', 'F-1': '三菱重工', 'T-2': '三菱重工',
  'Ki-43': '中岛飞行机', 'Ki-44': '中岛飞行机', 'Ki-49': '中岛飞行机', 'Ki-84': '中岛飞行机',
  'Ki-87': '中岛飞行机', 'Ki-27': '中岛飞行机', 'B5N': '中岛飞行机', 'B6N': '中岛飞行机',
  'Ki-45': '川崎航空机', 'Ki-61': '川崎航空机', 'Ki-100': '川崎航空机', 'Ki-102': '川崎航空机',
  'N1K': '川西航空机', 'H8K': '川西航空机', 'H6K': '川西航空机',
  'J7W': '九州飞行机', 'B7A': '爱知航空机', 'D4Y': '横须贺海军工厂',
  'D.37': '德瓦蒂纳', 'D.500': '德瓦蒂纳', 'D.501': '德瓦蒂纳', 'D.510': '德瓦蒂纳', 'D.520': '德瓦蒂纳',
  'M.S.': '莫拉纳-索尼耶', 'M.B.': '布洛赫', 'V.G.': '维拉库布莱', 'N.C.': 'SNCAC',
  'V-156': '沃特', 'H-75': '柯蒂斯', 'F-222': '法尔芒',
  'Mirage': '达索', 'Etendard': '达索', 'Mystere': '达索', 'Ouragan': '达索',
  'Vautour': '达索', 'Rafale': '达索',
  'C.200': '马基', 'C.202': '马基', 'C.205': '马基', 'G.50': '菲亚特', 'G.55': '菲亚特', 'G.91': '菲亚特',
  'Re.2000': '雷贾内', 'Re.2001': '雷贾内', 'Re.2005': '雷贾内',
  'S.M.79': '萨沃亚-马切蒂', 'S.M.91': '萨沃亚-马切蒂', 'S.M.92': '萨沃亚-马切蒂',
  'B.R.20': '菲亚特', 'Z.1007': '坎特',
  'J29': '萨博', 'J32': '萨博', 'J35': '萨博', 'JA37': '萨博', 'AJS37': '萨博',
  'AJ37': '萨博', 'J21': '萨博', 'J22': 'FFVS', 'J26': '北美航空', 'J8': '格洛斯特', 'SK60': '萨博', 'Saab': '萨博',
  'J-2': '米高扬', 'J-4': '米高扬', 'J-5': '沈阳飞机', 'J-6': '沈阳飞机', 'J-7': '成都飞机',
  'J-8': '沈阳飞机', 'J-10': '成都飞机', 'J-11': '沈阳飞机', 'J-15': '沈阳飞机', 'J-16': '沈阳飞机',
  'JH-7': '西安飞机', 'H-5': '哈尔滨飞机', 'Q-5': '南昌飞机', 'Wing Loong': '成都飞机', 'H-6': '西安飞机',
  'Sakeen': 'IAI', 'Kfir': 'IAI', 'Nesher': 'IAI', 'Shahak': '达索', 'A-4H': '道格拉斯',
  'M.D.450': '达索', 'Sa\'ar': 'IAI',
};

// Normalize historical_name first segment to standard manufacturer name
function extractMaker(historicalName: string): string | null {
  if (!historicalName) return null;

  // Direct Chinese manufacturer matches
  const cnPatterns: [RegExp, string][] = [
    [/^三菱/, '三菱重工'], [/^中岛/, '中岛飞行机'], [/^川崎/, '川崎航空机'], [/^川西/, '川西航空机'],
    [/^雅克/, '雅科夫列夫'], [/^雅科夫列夫/, '雅科夫列夫'], [/^拉沃奇金/, '拉沃奇金'], [/^拉[-\s]/, '拉沃奇金'],
    [/^米高扬/, '米高扬'], [/^米格/, '米高扬'], [/^苏霍伊/, '苏霍伊'], [/^伊留申/, '伊留申'],
    [/^图波列夫/, '图波列夫'], [/^佩特利亚科夫/, '佩特利亚科夫'], [/^波利卡尔波夫/, '波利卡尔波夫'],
    [/^梅塞施密特/, '梅塞施密特'], [/^福克[-\s]?沃尔夫/, '福克-沃尔夫'], [/^容克斯/, '容克斯'],
    [/^亨克尔/, '亨克尔'], [/^道尼尔/, '道尼尔'], [/^阿拉多/, '阿拉多'], [/^亨舍尔/, '亨舍尔'],
    [/^北美/, '北美航空'], [/^洛克希德/, '洛克希德'], [/^波音/, '波音'], [/^道格拉斯/, '道格拉斯'],
    [/^格鲁曼/, '格鲁曼'], [/^沃特/, '沃特'], [/^柯蒂斯/, '柯蒂斯'], [/^共和/, '共和'],
    [/^贝尔/, '贝尔'], [/^诺斯罗普/, '诺斯罗普'], [/^通用动力/, '通用动力'], [/^麦克唐纳/, '麦克唐纳'],
    [/^费尔柴尔德/, '费尔柴尔德'], [/^马丁/, '马丁'], [/^联合/, '联合飞机'],
    [/^超级马林/, '超级马林'], [/^霍克/, '霍克'], [/^德[-\s]?哈维兰/, '德哈维兰'],
    [/^阿弗罗/, '阿弗罗'], [/^布里斯托/, '布里斯托'], [/^格洛斯特/, '格洛斯特'],
    [/^费尔雷/, '费尔雷'], [/^韦斯特兰/, '韦斯特兰'], [/^英国电气/, '英国电气'], [/^布莱克本/, '布莱克本'],
    [/^汉德利/, '汉德利-佩奇'], [/^帕那维亚/, '帕那维亚'], [/^欧洲战斗机/, '欧洲战斗机'],
    [/^达索/, '达索'], [/^德瓦蒂纳/, '德瓦蒂纳'], [/^布洛赫/, '布洛赫'], [/^莫拉纳/, '莫拉纳-索尼耶'],
    [/^马基/, '马基'], [/^菲亚特/, '菲亚特'], [/^雷贾内/, '雷贾内'], [/^萨沃亚/, '萨沃亚-马切蒂'],
    [/^萨博/, '萨博'], [/^FFVS/, 'FFVS'],
    [/^沈阳/, '沈阳飞机'], [/^成都/, '成都飞机'], [/^西安/, '西安飞机'], [/^南昌/, '南昌飞机'],
    [/^哈尔滨/, '哈尔滨飞机'], [/^IAI/, 'IAI'],
    // Chinese aircraft designations (no manufacturer prefix in historical_name)
    [/^歼-?[568]/, '沈阳飞机'], [/^歼-?1[156]/, '沈阳飞机'], [/^歼-?7/, '成都飞机'],
    [/^歼-?10/, '成都飞机'], [/^歼-?20/, '成都飞机'], [/^歼轰/, '西安飞机'],
    [/^[Jj]-?[568]/, '沈阳飞机'], [/^[Jj]-?1[156]/, '沈阳飞机'], [/^[Jj]-?7/, '成都飞机'],
    [/^[Jj]-?10/, '成都飞机'], [/^[Jj]-?20/, '成都飞机'],
    [/^强-?5/, '南昌飞机'], [/^[AaQq]-?5/, '南昌飞机'],
    [/^轰-?5/, '哈尔滨飞机'], [/^[Hh]-?5/, '哈尔滨飞机'], [/^轰-?6/, '西安飞机'], [/^[Hh]-?6/, '西安飞机'],
    [/^青-?6/, '南昌飞机'], [/^[Qq]ing-?6/, '南昌飞机'],
    [/^JH-?7/, '西安飞机'], [/^Q-?5/, '南昌飞机'],
    [/^F-?6/, '沈阳飞机'], [/^F-?7/, '成都飞机'], [/^F-?8/, '沈阳飞机'],
    [/^成都飞机工业/, '成都飞机'], [/^中島/, '中岛飞行机'], [/^中岛/, '中岛飞行机'],
    [/^川崎/, '川崎航空机'], [/^キ/, '川崎航空机'],
  ];

  for (const [re, maker] of cnPatterns) {
    if (re.test(historicalName)) return maker;
  }

  // English manufacturer matches
  const enPatterns: [RegExp, string][] = [
    [/^North American/, '北美航空'], [/^Lockheed/, '洛克希德'], [/^Boeing/, '波音'],
    [/^Douglas/, '道格拉斯'], [/^Grumman/, '格鲁曼'], [/^Vought/, '沃特'],
    [/^Curtiss/, '柯蒂斯'], [/^Republic/, '共和'], [/^Bell(?! A)/, '贝尔'],
    [/^Northrop/, '诺斯罗普'], [/^General Dynamics/, '通用动力'], [/^McDonnell/, '麦克唐纳'],
    [/^Fairchild/, '费尔柴尔德'], [/^Martin/, '马丁'], [/^Consolidated/, '联合飞机'],
    [/^Supermarine/, '超级马林'], [/^Hawker/, '霍克'], [/^de Havilland/, '德哈维兰'],
    [/^Avro/, '阿弗罗'], [/^Bristol/, '布里斯托'], [/^Gloster/, '格洛斯特'],
    [/^Fairey/, '费尔雷'], [/^Westland/, '韦斯特兰'], [/^English Electric/, '英国电气'],
    [/^Blackburn/, '布莱克本'], [/^Handley/, '汉德利-佩奇'],
    [/^Messerschmitt/, '梅塞施密特'], [/^Focke-Wulf/, '福克-沃尔夫'], [/^Junkers/, '容克斯'],
    [/^Heinkel/, '亨克尔'], [/^Dornier/, '道尼尔'], [/^Arado/, '阿拉多'], [/^Henschel/, '亨舍尔'],
    [/^Mikoyan/, '米高扬'], [/^MiG/, '米高扬'], [/^Yakovlev/, '雅科夫列夫'],
    [/^Lavochkin/, '拉沃奇金'], [/^Sukhoi/, '苏霍伊'], [/^Ilyushin/, '伊留申'],
    [/^Tupolev/, '图波列夫'], [/^Petlyakov/, '佩特利亚科夫'], [/^Polikarpov/, '波利卡尔波夫'],
    [/^Mitsubishi/, '三菱重工'], [/^Nakajima/, '中岛飞行机'], [/^Kawasaki/, '川崎航空机'],
    [/^Kawanishi/, '川西航空机'], [/^Aichi/, '爱知航空机'], [/^Yokosuka/, '横须贺海军工厂'],
    [/^Dassault/, '达索'], [/^Dewoitine/, '德瓦蒂纳'], [/^Bloch/, '布洛赫'],
    [/^Macchi/, '马基'], [/^Fiat/, '菲亚特'], [/^Reggiane/, '雷贾内'], [/^Savoia/, '萨沃亚-马切蒂'],
    [/^SAAB/, '萨博'], [/^Saab/, '萨博'], [/^Shenyang/, '沈阳飞机'], [/^Chengdu/, '成都飞机'],
    [/^Xian/, '西安飞机'], [/^Nanchang/, '南昌飞机'],
    [/^Panavia/, '帕那维亚'], [/^SEPECAT/, 'SEPECAT'], [/^Eurofighter/, '欧洲战斗机'],
    [/^Brewster/, '布鲁斯特'], [/^Vultee/, '沃特'],
  ];

  for (const [re, maker] of enPatterns) {
    if (re.test(historicalName)) return maker;
  }

  return null;
}

// Extract manufacturer from historical_bg text patterns like "XX公司研制"
function extractFromBg(bg: string): string | null {
  if (!bg) return null;

  // Pattern: "XX公司研制/设计/生产" or "XX设计局"
  const m1 = bg.match(/([一-鿿]{2,6})(?:公司|设计局|飞机(?:制造)?厂|航空工业(?:集团)?)(?:研制|设计|生产|开发)/);
  if (m1) return m1[1];

  // Pattern: "*是XX公司..." or "*由XX公司..."
  const m2 = bg.match(/[是由]([一-鿿]{2,6})(?:公司|设计局|飞机厂)/);
  if (m2) return m2[1];

  // Pattern: "格鲁曼公司" "达索公司" etc
  const m3 = bg.match(/([A-Za-z一-鿿]{2,6})(?:公司|设计局|工厂)(?:研制|设计|生产|开发|的)/);
  if (m3) return m3[1];

  // English: "developed by North American" / "designed by Mitsubishi"
  const m4 = bg.match(/(?:developed|designed|built|produced)\s+by\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,2})/i);
  if (m4) {
    const enMap: Record<string, string> = {
      'North American': '北美航空', 'Lockheed': '洛克希德', 'Boeing': '波音', 'Douglas': '道格拉斯',
      'Grumman': '格鲁曼', 'Vought': '沃特', 'Curtiss': '柯蒂斯', 'Republic': '共和',
      'Bell': '贝尔', 'Northrop': '诺斯罗普', 'McDonnell': '麦克唐纳', 'Fairchild': '费尔柴尔德',
      'Martin': '马丁', 'Consolidated': '联合飞机', 'Supermarine': '超级马林', 'Hawker': '霍克',
      'de Havilland': '德哈维兰', 'Avro': '阿弗罗', 'Bristol': '布里斯托', 'Gloster': '格洛斯特',
      'Messerschmitt': '梅塞施密特', 'Focke': '福克-沃尔夫', 'Junkers': '容克斯', 'Heinkel': '亨克尔',
      'Dornier': '道尼尔', 'Mikoyan': '米高扬', 'Yakovlev': '雅科夫列夫', 'Lavochkin': '拉沃奇金',
      'Sukhoi': '苏霍伊', 'Ilyushin': '伊留申', 'Tupolev': '图波列夫', 'Mitsubishi': '三菱重工',
      'Nakajima': '中岛飞行机', 'Kawasaki': '川崎航空机', 'Dassault': '达索', 'Dewoitine': '德瓦蒂纳',
      'Macchi': '马基', 'Fiat': '菲亚特', 'Reggiane': '雷贾内', 'SAAB': '萨博',
      'Shenyang': '沈阳飞机', 'Chengdu': '成都飞机', 'Xian': '西安飞机', 'Nanchang': '南昌飞机',
    };
    return enMap[m4[1]] || m4[1];
  }

  return null;
}

// Normalize common manufacturer names
function normalizeMaker(name: string): string {
  // Strip national prefixes
  name = name.replace(/^(苏联|俄罗斯|美国|英国|法国|德国|日本|意大利|瑞典|中国|以色列)/, '');

  const map: Record<string, string> = {
    '': '',
    '三菱': '三菱重工', '中岛': '中岛飞行机', '川崎': '川崎航空机', '川西': '川西航空机', '九州': '九州飞行机',
    '北美': '北美航空', '格鲁曼': '格鲁曼', '麦克唐纳': '麦克唐纳', '道格拉斯': '道格拉斯',
    '洛克希德': '洛克希德', '波音': '波音', '柯蒂斯': '柯蒂斯', '沃特': '沃特',
    '共和': '共和', '贝尔': '贝尔', '诺斯罗普': '诺斯罗普', '马丁': '马丁', '费尔柴尔德': '费尔柴尔德',
    '梅塞施密特': '梅塞施密特', '福克沃尔夫': '福克-沃尔夫', '容克斯': '容克斯',
    '亨克尔': '亨克尔', '道尼尔': '道尼尔', '阿拉多': '阿拉多', '亨舍尔': '亨舍尔',
    '雅科夫列夫': '雅科夫列夫', '雅克': '雅科夫列夫', '拉沃奇金': '拉沃奇金',
    '米高扬': '米高扬', '米格': '米高扬', '苏霍伊': '苏霍伊', '伊留申': '伊留申',
    '图波列夫': '图波列夫', '佩特利亚科夫': '佩特利亚科夫', '波利卡尔波夫': '波利卡尔波夫',
    '霍克': '霍克', '德哈维兰': '德哈维兰', '超级马林': '超级马林',
    '格洛斯特': '格洛斯特', '阿弗罗': '阿弗罗', '布里斯托': '布里斯托',
    '达索': '达索', '德瓦蒂纳': '德瓦蒂纳', '布洛赫': '布洛赫',
    '马基': '马基', '菲亚特': '菲亚特', '雷贾内': '雷贾内',
    '萨博': '萨博',
    '沈阳': '沈阳飞机', '成都': '成都飞机', '西安': '西安飞机', '南昌': '南昌飞机',
    '哈尔滨': '哈尔滨飞机',
  };
  return map[name] || name;
}

export async function GET() {
  const db = getDb();
  const all = db.prepare('SELECT name, historical_name, historical_bg FROM aircraft').all() as {
    name: string; historical_name: string; historical_bg: string;
  }[];

  const makerCount: Record<string, number> = {};
  let other = 0;

  for (const a of all) {
    // 1. Try extracting manufacturer from historical_bg text
    let maker = extractFromBg(a.historical_bg);
    if (maker) {
      maker = normalizeMaker(maker);
      makerCount[maker] = (makerCount[maker] || 0) + 1;
      continue;
    }

    // 2. Try historical_name prefix
    maker = extractMaker(a.historical_name);
    if (maker) {
      makerCount[maker] = (makerCount[maker] || 0) + 1;
      continue;
    }

    // 3. Fallback to name prefix
    let found = false;
    const prefixEntries = Object.entries(PREFIX_MAP).sort((a, b) => b[0].length - a[0].length);
    for (const [prefix, m] of prefixEntries) {
      if (a.name.startsWith(prefix)) {
        makerCount[m] = (makerCount[m] || 0) + 1;
        found = true;
        break;
      }
    }
    if (!found) other++;
  }

  const makers = Object.entries(makerCount)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  return NextResponse.json({ makers, other });
}

import Database from 'better-sqlite3';
import path from 'path';

const db = new Database(path.join(__dirname, '..', 'data.db'));
db.pragma('journal_mode = WAL');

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

const insert = db.prepare(`
  INSERT INTO aircraft (name, historical_name, nation, type, rank, br_arcade, br_realistic, br_simulator, year_designed, year_service, max_speed_kmh, turn_time_s, climb_rate_ms, engine_type, engine_count, armament, historical_bg)
  VALUES (@name, @historical_name, @nation, @type, @rank, @br_arcade, @br_realistic, @br_simulator, @year_designed, @year_service, @max_speed_kmh, @turn_time_s, @climb_rate_ms, @engine_type, @engine_count, @armament, @historical_bg)
`);

const seed = () => {
  const aircraft = [
    {
      name: 'P-51D-5 Mustang',
      historical_name: 'North American P-51D Mustang',
      nation: 'US', type: 'fighter', rank: 4, br_arcade: 4.0, br_realistic: 4.0, br_simulator: 4.0,
      year_designed: 1940, year_service: 1944, max_speed_kmh: 703, turn_time_s: 20.3, climb_rate_ms: 16.3,
      engine_type: 'piston', engine_count: 1,
      armament: '6x 12.7mm M2 Browning机枪，可挂载2x 1000lb炸弹或10x 127mm火箭弹',
      historical_bg: 'P-51野马是二战中最著名的战斗机之一。D型换装了气泡式座舱盖，大幅改善了飞行员视野。配合梅林发动机的两级两速增压器，P-51D具备了高空护航所需的优异高空性能，成为美国陆航第八航空队护航B-17轰炸机深入德国领空的主力机型。',
    },
    {
      name: 'Bf 109 G-6',
      historical_name: 'Messerschmitt Bf 109 G-6',
      nation: 'DE', type: 'fighter', rank: 4, br_arcade: 4.7, br_realistic: 4.7, br_simulator: 4.7,
      year_designed: 1941, year_service: 1943, max_speed_kmh: 640, turn_time_s: 19.8, climb_rate_ms: 20.1,
      engine_type: 'piston', engine_count: 1,
      armament: '1x 20mm MG151/20机炮 + 2x 13mm MG131机枪',
      historical_bg: 'Bf 109 G系列（古斯塔夫）是109家族产量最大的型号。G-6作为其中坚型号，装备了DB 605A发动机和加强火力。尽管在1943年时面对盟军新式战斗机已不再具备全面优势，但它仍然是一种危险的高空拦截机，尤其在东线战场和帝国防空战中大量使用。',
    },
    {
      name: 'Spitfire F Mk IX',
      historical_name: 'Supermarine Spitfire Mk IX',
      nation: 'GB', type: 'fighter', rank: 4, br_arcade: 4.3, br_realistic: 4.3, br_simulator: 4.3,
      year_designed: 1942, year_service: 1942, max_speed_kmh: 657, turn_time_s: 16.8, climb_rate_ms: 23.9,
      engine_type: 'piston', engine_count: 1,
      armament: '2x 20mm Hispano Mk.II机炮 + 4x 7.7mm Browning机枪',
      historical_bg: 'Mk IX是应对Fw 190威胁而紧急开发的型号。通过为Mk V机身安装梅林61发动机（带两级两速增压器），喷火重新获得了对德国战斗机的高空性能优势。它在1942年夏季服役后迅速成为皇家空军的主力空优战斗机，一直服役到战争结束。',
    },
    {
      name: 'Yak-3',
      historical_name: 'Yakovlev Yak-3',
      nation: 'USSR', type: 'fighter', rank: 4, br_arcade: 4.3, br_realistic: 4.3, br_simulator: 4.3,
      year_designed: 1943, year_service: 1944, max_speed_kmh: 655, turn_time_s: 17.0, climb_rate_ms: 20.0,
      engine_type: 'piston', engine_count: 1,
      armament: '1x 20mm ShVAK机炮 + 2x 12.7mm Berezin UBS机枪',
      historical_bg: 'Yak-3是雅克系列战斗机的巅峰之作。通过极致的减重设计和对Yak-1气动外形的精细化改进，Yak-3在低空拥有惊人的机动性和加速性。在东线低空战场上，它是德军飞行员最不愿遇到的对手之一。诺曼底-涅曼团的法国飞行员对Yak-3评价极高。',
    },
    {
      name: 'A6M5 Ko Reisen',
      historical_name: 'Mitsubishi A6M5 Zero Model 52',
      nation: 'JP', type: 'fighter', rank: 3, br_arcade: 3.3, br_realistic: 3.3, br_simulator: 3.7,
      year_designed: 1943, year_service: 1943, max_speed_kmh: 565, turn_time_s: 15.2, climb_rate_ms: 14.5,
      engine_type: 'piston', engine_count: 1,
      armament: '2x 20mm Type 99 Mk.2机炮 + 2x 7.7mm Type 97机枪',
      historical_bg: 'A6M5是零战家族中产量最大的型号。相比早期的A6M2，五二型加强了机翼蒙皮、提高了俯冲速度限制，并换装了排气管推力式喷管以获得额外推力。然而到1944年，零战在速度和防护上的劣势已无法逆转，逐渐被F6F和F4U压制。',
    },
    {
      name: 'F-86F-25 Sabre',
      historical_name: 'North American F-86F Sabre',
      nation: 'US', type: 'fighter', rank: 5, br_arcade: 8.3, br_realistic: 8.3, br_simulator: 8.3,
      year_designed: 1947, year_service: 1953, max_speed_kmh: 1091, turn_time_s: 24.0, climb_rate_ms: 46.0,
      engine_type: 'jet', engine_count: 1,
      armament: '6x 12.7mm M3 Browning机枪',
      historical_bg: 'F-86佩刀是朝鲜战争中最著名的喷气式战斗机，也是第一代后掠翼喷气战斗机的代表作。F型采用了"6-3"硬翼设计（无前缘缝翼），提高了高速性能。在朝鲜战场上，F-86与MiG-15展开了历史上首次大规模喷气机空战，依靠优秀的雷达瞄准具和飞行员素质取得优势。',
    },
    {
      name: 'MiG-15bis',
      historical_name: 'Mikoyan-Gurevich MiG-15bis',
      nation: 'USSR', type: 'fighter', rank: 5, br_arcade: 8.7, br_realistic: 8.7, br_simulator: 8.7,
      year_designed: 1947, year_service: 1950, max_speed_kmh: 1076, turn_time_s: 21.5, climb_rate_ms: 50.0,
      engine_type: 'jet', engine_count: 1,
      armament: '1x 37mm N-37D机炮 + 2x 23mm NR-23机炮',
      historical_bg: 'MiG-15是苏联第一代后掠翼喷气战斗机，由英国罗尔斯-罗伊斯Nene发动机的苏联仿制版RD-45提供动力。bis型号换装了更强大的VK-1发动机。在朝鲜战争中，MiG-15的高空性能和火力给联合国军造成了极大威胁，催生了著名的"MiG Alley"。',
    },
    {
      name: 'Fw 190 D-9',
      historical_name: 'Focke-Wulf Fw 190 D-9 Dora',
      nation: 'DE', type: 'fighter', rank: 4, br_arcade: 5.3, br_realistic: 5.3, br_simulator: 5.3,
      year_designed: 1943, year_service: 1944, max_speed_kmh: 710, turn_time_s: 20.5, climb_rate_ms: 17.5,
      engine_type: 'piston', engine_count: 1,
      armament: '2x 20mm MG151/20机炮 + 2x 13mm MG131机枪',
      historical_bg: '"多拉"是Fw 190系列由空冷BMW 801发动机转向液冷Jumo 213发动机的重大改型。加长的机鼻容纳了Jumo 213A-1发动机和环形散热器，使D-9在5000米以上高度性能大幅优于A系列。它是二战末期德国空军最优秀的活塞战斗机之一，但数量太少、出现太晚。',
    },
    {
      name: 'B-17G Flying Fortress',
      historical_name: 'Boeing B-17G Flying Fortress',
      nation: 'US', type: 'bomber', rank: 3, br_arcade: 4.0, br_realistic: 4.0, br_simulator: 4.7,
      year_designed: 1934, year_service: 1943, max_speed_kmh: 462, turn_time_s: 32.0, climb_rate_ms: 6.0,
      engine_type: 'piston', engine_count: 4,
      armament: '13x 12.7mm M2 Browning机枪，载弹量最大8000lb',
      historical_bg: 'B-17空中堡垒是二战期间美国陆军航空队对德战略轰炸的主力机型。G型是最終产量最大的型号，标志性特征是机首下方的遥控炮塔（下巴炮塔），解决了早期型号正面防御薄弱的问题。B-17以结构坚固著称，经常能带重度战损返回基地。',
    },
    {
      name: 'IL-2M Type 3',
      historical_name: 'Ilyushin IL-2M3 Shturmovik',
      nation: 'USSR', type: 'attacker', rank: 3, br_arcade: 3.3, br_realistic: 3.3, br_simulator: 3.3,
      year_designed: 1941, year_service: 1943, max_speed_kmh: 414, turn_time_s: 28.0, climb_rate_ms: 7.5,
      engine_type: 'piston', engine_count: 1,
      armament: '2x 23mm VYa-23机炮 + 2x 7.62mm ShKAS机枪 + 后座1x 12.7mm UBT机枪，可挂载火箭弹和炸弹',
      historical_bg: 'IL-2是二战中产量最高的军用飞机（超过36,000架），苏联称之为"飞行坦克"。M3型增加了后座机枪手解决了早期型号的致命弱点。IL-2的装甲座舱能抵御小口径火力，在东线对德军坦克纵队和地面部队造成了极大杀伤，斯大林称其"如同红军的面包和空气一样必要"。',
    },
    {
      name: 'Me 262 A-1a',
      historical_name: 'Messerschmitt Me 262 Schwalbe',
      nation: 'DE', type: 'fighter', rank: 5, br_arcade: 7.0, br_realistic: 7.0, br_simulator: 7.0,
      year_designed: 1939, year_service: 1944, max_speed_kmh: 870, turn_time_s: 28.0, climb_rate_ms: 20.0,
      engine_type: 'jet', engine_count: 2,
      armament: '4x 30mm MK 108机炮',
      historical_bg: 'Me 262是世界首款投入实战的喷气式战斗机。其Jumo 004涡喷发动机虽然寿命极短（约25小时），但给予了它超越所有盟军活塞战斗机的速度。希特勒坚持将其作为"闪电轰炸机"使用的决策延误了其作为战斗机的服役。尽管如此，它在1944年下半年仍然给盟军轰炸机编队造成了极大震撼。',
    },
    {
      name: 'Mitsubishi A7M2 Reppu',
      historical_name: 'Mitsubishi A7M2 Reppu (Sam)',
      nation: 'JP', type: 'fighter', rank: 4, br_arcade: 4.7, br_realistic: 4.7, br_simulator: 4.7,
      year_designed: 1942, year_service: 1945, max_speed_kmh: 640, turn_time_s: 17.0, climb_rate_ms: 16.3,
      engine_type: 'piston', engine_count: 1,
      armament: '2x 20mm Type 99 Mk.2机炮 + 2x 13.2mm Type 3机枪',
      historical_bg: 'A7M烈风是零战的正式后继机。设计初衷是解决零战后期动力不足和防护薄弱的问题。换装三菱Ha-43发动机后，烈风在保持良好机动性的同时大幅提高了速度和防护水平。但由于地震和生产延误，烈风仅完成了10架原型机，未能投入量产。',
    },
    {
      name: 'F-4E Phantom II',
      historical_name: 'McDonnell Douglas F-4E Phantom II',
      nation: 'US', type: 'fighter', rank: 7, br_arcade: 11.0, br_realistic: 11.0, br_simulator: 11.0,
      year_designed: 1953, year_service: 1967, max_speed_kmh: 2370, turn_time_s: 26.0, climb_rate_ms: 210.0,
      engine_type: 'jet', engine_count: 2,
      armament: '1x 20mm M61A1 Vulcan机炮 + 可挂载AIM-7麻雀和AIM-9响尾蛇导弹',
      historical_bg: 'F-4鬼怪II是冷战时期最著名的多用途战斗机之一。E型是最重要的改进型，在前机身内安装了内置M61机炮，弥补了早期型号缺乏固定武器的缺陷。F-4在越南战争中作为美国空军和海军的主力制空战斗机，取得了大量战果，也是"雷鸟"和"蓝天使"飞行表演队的座机。',
    },
    {
      name: 'MiG-21bis',
      historical_name: 'Mikoyan-Gurevich MiG-21bis',
      nation: 'USSR', type: 'fighter', rank: 7, br_arcade: 10.7, br_realistic: 10.7, br_simulator: 10.7,
      year_designed: 1969, year_service: 1972, max_speed_kmh: 2230, turn_time_s: 34.0, climb_rate_ms: 225.0,
      engine_type: 'jet', engine_count: 1,
      armament: '1x 23mm GSh-23L双管机炮 + R-60/R-13M空空导弹',
      historical_bg: 'MiG-21是产量最大的超音速战斗机（超过11,000架），在60多个国家服役。bis是最终的改进型，换装了R-25-300涡喷发动机，推力和可靠性显著提升。尽管航程和载弹量有限，但其轻巧的机体和优秀的爬升率使其在近距离格斗中极具威胁。至今仍有部分国家在使用MiG-21。',
    },
    {
      name: 'Hawker Typhoon Mk Ib/L',
      historical_name: 'Hawker Typhoon Mk Ib',
      nation: 'GB', type: 'attacker', rank: 3, br_arcade: 4.3, br_realistic: 4.3, br_simulator: 4.3,
      year_designed: 1937, year_service: 1941, max_speed_kmh: 663, turn_time_s: 21.0, climb_rate_ms: 14.2,
      engine_type: 'piston', engine_count: 1,
      armament: '4x 20mm Hispano Mk.II机炮 + 可挂载8x RP-3火箭弹或2x 1000lb炸弹',
      historical_bg: '台风原本设计为高空截击机，但由于厚机翼在高空性能不佳，最终成为了出色的低空战斗轰炸机。1944年诺曼底登陆后，装备火箭弹的台风对德军装甲部队和运输线发动了毁灭性的低空攻击。德军在法莱斯口袋中的惨重损失很大程度归功于台风中队的猎杀。',
    },
    {
      name: 'P-47D-28 Thunderbolt',
      historical_name: 'Republic P-47D Thunderbolt',
      nation: 'US', type: 'fighter', rank: 3, br_arcade: 3.7, br_realistic: 3.7, br_simulator: 4.0,
      year_designed: 1940, year_service: 1943, max_speed_kmh: 700, turn_time_s: 23.5, climb_rate_ms: 13.5,
      engine_type: 'piston', engine_count: 1,
      armament: '8x 12.7mm M2 Browning机枪，挂载2500lb炸弹 + 10x 127mm火箭弹',
      historical_bg: 'P-47雷电是二战中最重的单发战斗机。其普惠R-2800双黄蜂发动机配合涡轮增压器，使它在高空速度表现出色。P-47以结构极其坚固著称，能承受严重的战损。D-28型引入水滴座舱盖后视野大幅改善。在欧洲战场，P-47作为战斗轰炸机摧毁了大量德军地面目标。',
    },
    {
      name: 'La-7',
      historical_name: 'Lavochkin La-7',
      nation: 'USSR', type: 'fighter', rank: 4, br_arcade: 4.7, br_realistic: 4.7, br_simulator: 4.7,
      year_designed: 1943, year_service: 1944, max_speed_kmh: 680, turn_time_s: 18.5, climb_rate_ms: 18.5,
      engine_type: 'piston', engine_count: 1,
      armament: '3x 20mm Berezin B-20机炮',
      historical_bg: 'La-7是拉沃奇金系列战斗机的终极发展型。通过对La-5FN进行全面的气动减阻优化（包括密封发动机整流罩和重新设计滑油散热器进气道），La-7在低空获得了出色的速度和机动性。苏联头号王牌伊万·阔日杜布驾驶La-7取得了62次击坠中的大部分战绩。',
    },
    {
      name: 'C.202 Folgore',
      historical_name: 'Macchi C.202 Folgore',
      nation: 'IT', type: 'fighter', rank: 2, br_arcade: 2.7, br_realistic: 2.7, br_simulator: 2.7,
      year_designed: 1940, year_service: 1941, max_speed_kmh: 600, turn_time_s: 17.5, climb_rate_ms: 16.0,
      engine_type: 'piston', engine_count: 1,
      armament: '2x 12.7mm Breda-SAFAT机枪',
      historical_bg: 'C.202闪电是二战中意大利最优秀的战斗机之一。马基公司在C.200的基础上安装德国DB 601A-1液冷发动机，大幅改善了气动外形和速度。在北非和地中海战场上，C.202凭借出色的机动性和操控品质给盟军留下了深刻印象。其主要弱点是火力不足（仅两挺12.7mm机枪）。',
    },
    {
      name: 'D.520',
      historical_name: 'Dewoitine D.520',
      nation: 'FR', type: 'fighter', rank: 2, br_arcade: 2.3, br_realistic: 2.3, br_simulator: 2.3,
      year_designed: 1936, year_service: 1940, max_speed_kmh: 535, turn_time_s: 17.0, climb_rate_ms: 14.0,
      engine_type: 'piston', engine_count: 1,
      armament: '1x 20mm HS.404机炮 + 4x 7.5mm MAC 1934机枪',
      historical_bg: 'D.520是1940年法国战役中法军最优秀的战斗机。它在速度和机动性上都优于MS.406，在某些方面甚至可以与Bf 109E匹敌。但法国战败前仅有约400架交付，且飞行员训练不足，未能发挥全部潜力。维希法国空军和自由法国空军后来都继续使用D.520。',
    },
    {
      name: 'J26 (P-51D)',
      historical_name: 'North American P-51D Mustang (Swedish Service)',
      nation: 'SE', type: 'fighter', rank: 4, br_arcade: 4.0, br_realistic: 4.0, br_simulator: 4.0,
      year_designed: 1940, year_service: 1945, max_speed_kmh: 703, turn_time_s: 20.3, climb_rate_ms: 16.3,
      engine_type: 'piston', engine_count: 1,
      armament: '6x 12.7mm M2 Browning机枪',
      historical_bg: '瑞典在二战后购买了约160架P-51D野马，命名为J26。这些飞机在瑞典空军一直服役到1950年代，是瑞典战后第一代喷气机（J29）服役前的主力战斗机。瑞典对J26进行了改装，适配瑞典的维护和作战体系。',
    },
    {
      name: 'Ki-84 Ko Hayate',
      historical_name: 'Nakajima Ki-84 Hayate (Frank)',
      nation: 'JP', type: 'fighter', rank: 4, br_arcade: 4.3, br_realistic: 4.3, br_simulator: 4.3,
      year_designed: 1942, year_service: 1944, max_speed_kmh: 687, turn_time_s: 18.0, climb_rate_ms: 19.0,
      engine_type: 'piston', engine_count: 1,
      armament: '2x 20mm Ho-5机炮 + 2x 12.7mm Ho-103机枪',
      historical_bg: 'Ki-84疾风是日本陆军航空队在二战末期的王牌战斗机。中岛公司在设计时全面吸收了前线经验，Ha-45发动机提供了充沛动力，使其在速度和机动性上都达到了盟军战斗机的水平。但由于战争后期的材料短缺和生产质量下降，量产型疾风的可靠性远低于原型机。',
    },
    {
      name: 'Ju 87 D-5 Stuka',
      historical_name: 'Junkers Ju 87 D-5',
      nation: 'DE', type: 'attacker', rank: 2, br_arcade: 2.3, br_realistic: 2.3, br_simulator: 2.3,
      year_designed: 1933, year_service: 1942, max_speed_kmh: 410, turn_time_s: 25.0, climb_rate_ms: 6.5,
      engine_type: 'piston', engine_count: 1,
      armament: '2x 20mm MG151/20机炮 + 后座1x 7.92mm MG81Z机枪，可挂载1800kg炸弹',
      historical_bg: 'Ju 87斯图卡是二战中最著名的俯冲轰炸机，其标志性的倒鸥翼和俯冲时发出的尖啸声（由安装在起落架上的"耶利哥号角"产生）成为闪电战的符号。D-5型延伸了机翼并更换了更强的机炮，更适合对地攻击任务。虽然在有制空权时威力巨大，但在不列颠之战中暴露出对战斗机的脆弱性。',
    },
    {
      name: 'F-14A Tomcat',
      historical_name: 'Grumman F-14A Tomcat',
      nation: 'US', type: 'fighter', rank: 8, br_arcade: 12.7, br_realistic: 12.7, br_simulator: 12.7,
      year_designed: 1968, year_service: 1974, max_speed_kmh: 2485, turn_time_s: 22.0, climb_rate_ms: 230.0,
      engine_type: 'jet', engine_count: 2,
      armament: '1x 20mm M61A1 Vulcan机炮 + AIM-54不死鸟/AIM-7麻雀/AIM-9响尾蛇导弹',
      historical_bg: 'F-14雄猫是美国海军在冷战后期的传奇舰载截击机。其可变后掠翼设计兼顾了高速截击和低速着舰需求，而AWG-9雷达配合AIM-54不死鸟导弹使其能同时跟踪24个目标并攻击6个。尽管A型装备的TF30发动机推力不足且不可靠，但F-14仍然是1970-2000年代海上霸权的象征。',
    },
    {
      name: 'Tempest Mk V',
      historical_name: 'Hawker Tempest Mk V',
      nation: 'GB', type: 'fighter', rank: 4, br_arcade: 5.7, br_realistic: 5.7, br_simulator: 5.7,
      year_designed: 1941, year_service: 1944, max_speed_kmh: 700, turn_time_s: 19.5, climb_rate_ms: 17.8,
      engine_type: 'piston', engine_count: 1,
      armament: '4x 20mm Hispano Mk.V机炮',
      historical_bg: '暴风V是台风的重大改进型，采用了全新的薄型层流翼面，大幅改善了高空性能。使用Napier Sabre IIB发动机，在低空速度极快，是少数能在低空追上V-1飞弹的盟军战斗机。战后英国皇家空军将暴风作为主力战斗机一直使用到喷气时代来临。',
    },
    {
      name: 'J29F Tunnan',
      historical_name: 'SAAB J29F Tunnan',
      nation: 'SE', type: 'fighter', rank: 5, br_arcade: 7.7, br_realistic: 7.7, br_simulator: 7.7,
      year_designed: 1946, year_service: 1951, max_speed_kmh: 1060, turn_time_s: 23.0, climb_rate_ms: 32.0,
      engine_type: 'jet', engine_count: 1,
      armament: '4x 20mm Hispano Mk.V机炮',
      historical_bg: 'J29"飞行酒桶"是瑞典第一款国产喷气战斗机，也是西欧最早的后掠翼喷气机之一。其标志性的粗短机身（因此得名"Tunnan"，意为酒桶）内安装了英国德哈维兰鬼怪涡喷发动机的瑞典授权版。F型加装了后缘锯齿和加力燃烧室，是J29的终极改型。J29在1950年代联合国刚果行动中执行了战斗任务。',
    },
  ];

  const deleteAll = db.prepare('DELETE FROM aircraft');
  deleteAll.run();

  const insertMany = db.transaction((items: typeof aircraft) => {
    for (const item of items) {
      insert.run(item);
    }
  });

  insertMany(aircraft);
  console.log(`Seeded ${aircraft.length} aircraft.`);
};

seed();
db.close();

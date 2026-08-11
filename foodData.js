// ===== 小饭团辅食 - 食物数据库 =====
// 数据来源：中国营养学会《中国居民膳食指南(2022)》、国家卫健委《婴幼儿喂养健康教育核心信息》、
//           WS/T 579-2017《0-5岁儿童睡眠卫生指南》、GB 7718-2025八大致敏原清单、9个月实战喂养经验

// ===== 已试敏安全食物（21种+梨试敏中） =====
const SAFE_FOODS = {
  grains: [
    { name: "高铁米粉", minMonth: 6, nutrients: ["铁", "碳水"], allergyRisk: "low", cal: 370, iron: 6.0, texture: ["泥状","糊状"], note: "6月龄首选强化铁辅食", source: "中国营养学会建议6月龄起首选强化铁辅食" },
    { name: "小米粥", minMonth: 6, nutrients: ["碳水", "B族维生素"], allergyRisk: "low", cal: 46, iron: 0.4, texture: ["泥状","糊状","碎末"], note: "软烂易消化，养胃" },
    { name: "大米粥", minMonth: 6, nutrients: ["碳水"], allergyRisk: "low", cal: 46, iron: 0.1, texture: ["泥状","糊状","碎末"], note: "基础主食，低敏" },
    { name: "二米粥", minMonth: 7, nutrients: ["碳水", "B族维生素"], allergyRisk: "low", cal: 47, iron: 0.3, texture: ["糊状","碎末"], note: "大米+小米混合，营养互补" }
  ],
  vegetables: [
    { name: "胡萝卜", minMonth: 6, nutrients: ["维生素A", "膳食纤维"], allergyRisk: "low", cal: 32, iron: 0.5, texture: ["泥状","碎末","小块"], note: "维生素A丰富，护眼" },
    { name: "菠菜", minMonth: 7, nutrients: ["铁", "叶酸", "维生素C"], allergyRisk: "low", cal: 24, iron: 1.8, texture: ["泥状","碎末"], note: "焯水去草酸再制作" },
    { name: "油菜", minMonth: 7, nutrients: ["钙", "维生素K"], allergyRisk: "low", cal: 23, iron: 1.2, texture: ["泥状","碎末"], note: "钙含量较高" },
    { name: "西蓝花", minMonth: 7, nutrients: ["维生素C", "叶酸"], allergyRisk: "low", cal: 36, iron: 1.0, texture: ["泥状","碎末","小块"], note: "维C丰富，促铁吸收" },
    { name: "白菜", minMonth: 7, nutrients: ["维生素C", "膳食纤维"], allergyRisk: "low", cal: 17, iron: 0.3, texture: ["泥状","碎末"], note: "清淡易消化" },
    { name: "冬瓜", minMonth: 7, nutrients: ["水分", "钾"], allergyRisk: "low", cal: 12, iron: 0.1, texture: ["泥状","碎末"], note: "水分大、低敏，已确认安全" },
    { name: "黄瓜", minMonth: 8, nutrients: ["水分", "维生素K"], allergyRisk: "low", cal: 15, iron: 0.2, texture: ["泥状","碎末"], note: "清爽，可生食（需确认消化能力）" },
    { name: "大头菜", minMonth: 7, nutrients: ["维生素C", "维生素U"], allergyRisk: "low", cal: 22, iron: 0.4, texture: ["泥状","碎末"], note: "养胃蔬菜" },
    { name: "西葫芦", minMonth: 7, nutrients: ["维生素C", "钾"], allergyRisk: "low", cal: 16, iron: 0.2, texture: ["泥状","碎末"], note: "水分足，易消化" }
  ],
  roots: [
    { name: "土豆", minMonth: 6, nutrients: ["碳水", "钾", "维生素C"], allergyRisk: "low", cal: 77, iron: 0.4, texture: ["泥状","碎末","小块"], note: "可做主食替代，饱腹感强" },
    { name: "南瓜", minMonth: 6, nutrients: ["维生素A", "碳水"], allergyRisk: "low", cal: 26, iron: 0.4, texture: ["泥状","碎末","小块"], note: "天然甜味，宝宝接受度高" },
    { name: "山药", minMonth: 7, nutrients: ["碳水", "黏蛋白"], allergyRisk: "low", cal: 57, iron: 0.3, texture: ["泥状","碎末"], note: "健脾养胃，过敏体质需确认（黏液可能刺激皮肤）" }
  ],
  proteins: [
    { name: "猪肉", minMonth: 7, nutrients: ["蛋白质", "铁", "锌", "B族维生素"], allergyRisk: "low", cal: 143, iron: 1.6, texture: ["肉泥","肉末"], note: "首选肉类，低敏，铁锌丰富。肉量以生重计，蒸熟缩至约70%", source: "中国营养学会建议7-9月龄肉禽鱼>=25g/天" },
    { name: "猪肝粉", minMonth: 7, nutrients: ["铁", "维生素A", "锌"], allergyRisk: "low", cal: 129, iron: 7.8, texture: ["粉状"], note: "补铁利器，每周1-2次，维A勿过量" },
    { name: "蛋黄", minMonth: 7, nutrients: ["蛋白质", "铁", "卵磷脂", "胆固醇"], allergyRisk: "medium", cal: 160, iron: 2.5, texture: ["泥状"], note: "1/2个/天，5天/周。与黑芝麻永不同天（过敏原负荷叠加）", source: "指南推荐7-9月龄蛋黄>=1个/天，过敏体质暂保守给1/2" }
  ],
  fruits: [
    { name: "苹果", minMonth: 6, nutrients: ["维生素C", "果胶", "膳食纤维"], allergyRisk: "low", cal: 53, iron: 0.1, texture: ["泥状","碎末","小块"], note: "低敏水果，蒸软更易消化" },
    { name: "香蕉", minMonth: 6, nutrients: ["钾", "碳水", "维生素B6"], allergyRisk: "low", cal: 89, iron: 0.3, texture: ["泥状","碎末","小块"], note: "通便，不宜空腹大量食用" },
    { name: "梨", minMonth: 6, nutrients: ["水分", "膳食纤维", "钾"], allergyRisk: "low", cal: 50, iron: 0.2, texture: ["泥状","碎末"], note: "低敏水果，润肺。蒸软更温和", safe: false, testingNote: "8/7-8/9试敏中" }
  ],
  others: [
    { name: "黑芝麻", minMonth: 7, nutrients: ["铁", "钙", "维生素E", "不饱和脂肪酸"], allergyRisk: "medium", cal: 573, iron: 22.7, texture: ["粉状","酱状"], note: "单独吃安全。1勺/次，2天/周，与蛋黄永不同天（过敏原负荷叠加，7/29实证确认）", source: "7/29实测：黑芝麻+蛋黄同吃触发过敏，单独吃安全" }
  ]
};

// ===== 试敏路线图 v10（待试敏食物） =====
const ROADMAP = [
  { name: "梨", category: "fruit", minMonth: 6, risk: "low", dates: "8/7-8/9", status: "testing", note: "低敏水果，润肺" },
  { name: "芋头", category: "root", minMonth: 8, risk: "low", dates: "8/11-8/13", status: "new", note: "根茎类，软糯易消化" },
  { name: "莲藕", category: "root", minMonth: 8, risk: "low", dates: "8/15-8/17", status: "new", note: "根茎类，含铁和维生素C" },
  { name: "紫薯", category: "root", minMonth: 8, risk: "low", dates: "8/19-8/21", status: "new", note: "根茎类，花青素丰富" },
  { name: "牛油果", category: "fruit", minMonth: 8, risk: "medium", dates: "8/24-8/26", status: "pending", note: "好脂肪，中等致敏" },
  { name: "鸡肉", category: "protein", minMonth: 9, risk: "low", dates: "8/29-8/31", status: "pending", note: "蛋白质类开始，低敏肉类" },
  { name: "牛肉", category: "protein", minMonth: 9, risk: "medium", dates: "9/3-9/5", status: "pending", note: "富铁，过敏风险略高" },
  { name: "鸡肝", category: "protein", minMonth: 9, risk: "low", dates: "9/8-9/10", status: "pending", note: "富铁富维A" },
  { name: "豆腐", category: "protein", minMonth: 9, risk: "high", dates: "9/12-9/14", status: "pending", note: "大豆蛋白，GB7718八大过敏原之一", source: "GB 7718-2025八大致敏原清单" },
  { name: "燕麦", category: "grain", minMonth: 10, risk: "low", dates: "9/17-9/19", status: "pending", note: "无麸质谷物，膳食纤维" },
  { name: "黑米", category: "grain", minMonth: 10, risk: "low", dates: "9/22-9/24", status: "pending", note: "富铁，适合缺铁宝宝" },
  { name: "玉米碴子", category: "grain", minMonth: 10, risk: "low", dates: "9/27-9/29", status: "pending", note: "粗粮，促消化" },
  { name: "藜麦", category: "grain", minMonth: 10, risk: "low", dates: "10/2-10/4", status: "pending", note: "完全蛋白，过敏宝宝适合" },
  { name: "糙米", category: "grain", minMonth: 10, risk: "low", dates: "10/7-10/9", status: "pending", note: "B族维生素丰富" },
  { name: "紫米", category: "grain", minMonth: 10, risk: "low", dates: "10/12-10/14", status: "pending", note: "富铁，黑芝麻好搭档" }
];

// ===== 过敏规则 =====
const ALLERGY_RULES = {
  // 冲突搭配：不能同天食用
  conflictPairs: [
    { food1: "蛋黄", food2: "黑芝麻", reason: "过敏原负荷叠加——两种本身不过敏的食物同时摄入，过敏原总量超过宝宝耐受阈值，触发反应。7/29实证确认" }
  ],
  // 永久排除
  banned: [
    { name: "面粉", reason: "四次过敏确认（爷爷农场3次+小皮面条1次）" },
    { name: "小麦", reason: "与面粉同源，交叉过敏" }
  ],
  // 暂缓
  delayed: [
    { name: "红薯", reason: "太甜，控糖暂缓" }
  ],
  // 高风险（1-2岁后再试）
  highRisk: [
    { name: "鸡蛋白", reason: "蛋白过敏风险高，建议1岁后试" },
    { name: "海鲜（鱼虾蟹）", reason: "高致敏，建议1-2岁后试" },
    { name: "花生", reason: "高致敏，建议1-2岁后试" },
    { name: "坚果", reason: "高致敏+窒息风险，建议1-2岁后试" }
  ],
  // 母乳传递过敏
  breastMilkAllergy: "哺乳期宝妈吃海鲜类高敏食物（如鱿鱼丝）后喂奶，过敏原可通过母乳传递给宝宝（7/31确认）。哺乳期宝妈需避海鲜类高敏食物。"
};

// ===== 肉量渐进表（6周，4g→30g） =====
const MEAT_PLAN = [
  { week: 1, date: "第1周", amount: "6-8g", progress: 20, note: "温和起步，+4g" },
  { week: 2, date: "第2周", amount: "10-12g", progress: 30, note: "+4g，观察消化" },
  { week: 3, date: "第3周", amount: "15g", progress: 40, note: "+3g，逐步适应" },
  { week: 4, date: "第4周", amount: "20g", progress: 55, note: "+5g" },
  { week: 5, date: "第5周", amount: "25g", progress: 70, note: "★达到指南最低值！鸡肉试敏期", source: "中国营养学会7-9月龄肉禽鱼>=25g/天" },
  { week: 6, date: "第6周", amount: "30g", progress: 85, note: "★达到目标！仍在25-75g推荐范围内" }
];

// ===== 蛋黄黑芝麻错天轮换方案 =====
const EGG_SESAME_SCHEDULE = {
  // 周五-周六-周日-周一-周二-周三-周四
  pattern: ["蛋黄", "黑芝麻", "蛋黄", "蛋黄", "蛋黄", "黑芝麻", "蛋黄"],
  rule: "蛋黄5天/周 + 黑芝麻2天/周，永不同天。猪肉每天都给，不受轮换影响。"
};

// ===== 热量计算参数 =====
const CALORIE_CONFIG = {
  // 6-12月龄每日热量需求：80-100千卡/公斤体重
  calPerKg: { min: 80, mid: 90, max: 100 },
  // 奶的热量密度（千卡/ml）
  milkCalDensity: {
    formula: 0.67,  // 奶粉
    breast: 0.70,   // 母乳
    mixed: 0.685     // 混合（取平均）
  },
  // 辅食热量分配比例
  distribution: {
    carb: 0.50,      // 碳水50%
    protein: 0.15,   // 蛋白质15%
    vegFruit: 0.35   // 蔬菜水果35%
  },
  // 热量转换（千卡/g）
  calPerGram: {
    carb: 4,         // 碳水4千卡/g
    protein: 4,      // 蛋白质4千卡/g
    vegFruit: 0.5    // 蔬菜水果约0.5千卡/g（粗略估算）
  },
  // 母乳不确定时的估算
  breastMilkEstimate: 150 // ml/公斤体重
};

// ===== 月龄参考标准 =====
const MONTH_AGE_STANDARDS = {
  6: {
    mealsPerDay: 1,
    foodTexture: "泥状",
    meatAmount: "暂不加肉（脾胃优先可延至7月）",
    eggYolk: "1/4个起（如无过敏史）",
    milkMin: 600,
    foodAmountNote: "初期1-2勺，以尝试为主",
    grainAmount: "10-20g",
    vegAmount: "5-10g"
  },
  7: {
    mealsPerDay: 1,
    foodTexture: "泥状/糊状",
    meatAmount: "4-8g起（渐进）",
    eggYolk: "1/4-1/2个",
    milkMin: 600,
    foodAmountNote: "辅食量逐渐增加",
    grainAmount: "20-30g",
    vegAmount: "10-15g"
  },
  8: {
    mealsPerDay: 2,
    foodTexture: "碎末状",
    meatAmount: "10-20g",
    eggYolk: "1/2个",
    milkMin: 600,
    foodAmountNote: "2顿辅食，量逐步增加",
    grainAmount: "30-40g",
    vegAmount: "10-15g"
  },
  9: {
    mealsPerDay: 2,
    foodTexture: "碎末/小颗粒",
    meatAmount: "15-25g",
    eggYolk: "1/2个",
    milkMin: 600,
    foodAmountNote: "2顿辅食稳定，肉量渐进",
    grainAmount: "40-50g",
    vegAmount: "10-15g"
  },
  10: {
    mealsPerDay: 2,
    foodTexture: "小颗粒/小块",
    meatAmount: "25-30g",
    eggYolk: "1/2-1个",
    milkMin: 500,
    foodAmountNote: "可逐步加第3顿",
    grainAmount: "50-60g",
    vegAmount: "15-20g"
  },
  11: {
    mealsPerDay: 3,
    foodTexture: "小块状",
    meatAmount: "25-40g",
    eggYolk: "1个",
    milkMin: 500,
    foodAmountNote: "3顿辅食过渡",
    grainAmount: "50-70g",
    vegAmount: "15-20g"
  },
  12: {
    mealsPerDay: 3,
    foodTexture: "小块/手指食物",
    meatAmount: "25-50g",
    eggYolk: "1个",
    milkMin: 500,
    foodAmountNote: "向成人饮食过渡",
    grainAmount: "60-80g",
    vegAmount: "20-30g"
  }
};

// ===== 三天法则说明 =====
const THREE_DAY_RULE = {
  day1: "1/4量，观察有无红疹/呕吐/腹泻",
  day2: "1/2量，继续观察",
  day3: "全量，如无异常则判定安全",
  interval: "两种不同新食物之间至少间隔2天",
  rule: "一次只试一种新食物，新辅食和新水果不同时引入"
};

// ===== 权威来源 =====
const SOURCES = [
  { name: "中国营养学会《中国居民膳食指南(2022)》", desc: "7-24月龄婴幼儿喂养指南：7-9月龄肉禽鱼>=25g/天、蛋黄>=1个/天、奶量>=600ml/天" },
  { name: "国家卫健委《婴幼儿喂养健康教育核心信息》", desc: "每次只加一种新食物，2-3日适应后再加另一种" },
  { name: "WS/T 579-2017《0-5岁儿童睡眠卫生指南》", desc: "喂养时间与作息同步" },
  { name: "GB 7718-2025八大致敏原清单", desc: "大豆（豆腐）为强制标注过敏原" },
  { name: "WHO《婴幼儿喂养全球策略》", desc: "6月龄起添加辅食，继续母乳喂养至2岁或以上" }
];

// ===== 免责声明 =====
const DISCLAIMER = "本工具基于中国营养学会《中国居民膳食指南》及9个月实战喂养经验生成辅食搭配参考。每个宝宝发育进度、消化能力、过敏情况不同，本计划为通用参考，不替代专业医疗建议。如宝宝有特殊健康状况，请遵医嘱。家长应根据宝宝实际反应灵活调整。";

// ===== 喂养注意事项 =====
const FEEDING_TIPS = [
  "所有食物温热喂食，不喂冷食冷饮，粥要软烂，蔬菜蒸煮至能用手指碾碎的软度",
  "猪肉打成细腻肉泥（料理机+少量温水），不要给肉块，9月龄咀嚼能力有限",
  "每次辅食进食不超过20分钟，宝宝扭头、闭嘴、推勺子=饱了，不追喂不硬塞",
  "新食物试敏期间，下午水果只吃已安全的水果，不同时试两种新食物",
  "哺乳期宝妈继续避海鲜类高敏食物",
  "肉量增加后观察大便：便秘/干硬->减缓增速+多喂温水；腹泻/未消化残渣->减量回退",
  "富含维C的蔬菜和含铁食材（如猪肝粉）同餐搭配，有助于铁的吸收"
];

// 导出供app.js使用
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    SAFE_FOODS, ROADMAP, ALLERGY_RULES, MEAT_PLAN,
    EGG_SESAME_SCHEDULE, CALORIE_CONFIG, MONTH_AGE_STANDARDS,
    THREE_DAY_RULE, SOURCES, DISCLAIMER, FEEDING_TIPS
  };
}

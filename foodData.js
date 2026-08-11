// ===== 小饭团辅食 - 食物数据库（ comprehensive 版）=====
// 数据来源：中国营养学会《中国居民膳食指南(2022)》、国家卫健委《婴幼儿喂养健康教育核心信息》、
//           WHO《婴幼儿喂养全球策略》、GB 7718-2025八大致敏原清单、9个月实战喂养经验

// ===== 宝宝辅食食物数据库 =====
// 字段说明：
// - name: 食物名称（用户输入时优先匹配）
// - aliases: 别名数组，用于智能联想（如"红萝卜"也能匹配"胡萝卜"）
// - category: 类别（grains主食/vegetables蔬菜/roots根茎/proteins蛋白质/fruits水果/others其他）
// - minMonth: 最早可尝试月龄
// - nutrients: 主要营养素标签
// - allergyRisk: 过敏风险 low/medium/high
// - cal: 热量（千卡/100g，估算）
// - iron: 铁含量（mg/100g，估算）
// - texture: 适合质地
// - note: 备注说明
// - source: 权威来源标注（可选）
// - tags: 额外标签（如seasonal应季、ironRich高铁等）

const SAFE_FOODS = {
  grains: [
    { name: "高铁米粉", aliases: ["米粉", "婴儿米粉", "强化铁米粉"], minMonth: 6, nutrients: ["铁", "碳水"], allergyRisk: "low", cal: 370, iron: 6.0, texture: ["泥状","糊状"], note: "6月龄首选强化铁辅食", source: "中国营养学会建议6月龄起首选强化铁辅食", tags: ["ironRich"] },
    { name: "大米粥", aliases: ["白粥", "粥"], minMonth: 6, nutrients: ["碳水"], allergyRisk: "low", cal: 46, iron: 0.1, texture: ["泥状","糊状","碎末"], note: "基础主食，低敏，易消化" },
    { name: "小米粥", aliases: ["黄米粥"], minMonth: 6, nutrients: ["碳水", "B族维生素"], allergyRisk: "low", cal: 46, iron: 0.4, texture: ["泥状","糊状","碎末"], note: "软烂易消化，养胃" },
    { name: "二米粥", aliases: ["大米小米粥"], minMonth: 7, nutrients: ["碳水", "B族维生素"], allergyRisk: "low", cal: 47, iron: 0.3, texture: ["糊状","碎末"], note: "大米+小米混合，营养互补" },
    { name: "南瓜粥", aliases: [], minMonth: 7, nutrients: ["碳水", "维生素A"], allergyRisk: "low", cal: 40, iron: 0.3, texture: ["糊状","碎末"], note: "自然甜味，宝宝接受度高" },
    { name: "山药粥", aliases: [], minMonth: 7, nutrients: ["碳水", "黏蛋白"], allergyRisk: "low", cal: 55, iron: 0.3, texture: ["糊状","碎末"], note: "健脾养胃" },
    { name: "胡萝卜粥", aliases: [], minMonth: 7, nutrients: ["碳水", "维生素A"], allergyRisk: "low", cal: 45, iron: 0.4, texture: ["糊状","碎末"], note: "胡萝卜素丰富" },
    { name: "菠菜粥", aliases: [], minMonth: 7, nutrients: ["铁", "叶酸"], allergyRisk: "low", cal: 40, iron: 1.5, texture: ["糊状","碎末"], note: "菠菜焯水后煮粥，去草酸" },
    { name: "燕麦粥", aliases: ["燕麦片粥"], minMonth: 10, nutrients: ["碳水", "膳食纤维", "B族维生素"], allergyRisk: "low", cal: 68, iron: 4.7, texture: ["糊状","碎末","小颗粒"], note: "无麸质燕麦适合过敏宝宝", tags: ["ironRich"] },
    { name: "黑米粥", aliases: ["黑米糊"], minMonth: 10, nutrients: ["碳水", "铁", "花青素"], allergyRisk: "low", cal: 71, iron: 1.6, texture: ["糊状","碎末"], note: "富铁，适合缺铁宝宝", tags: ["ironRich"] },
    { name: "糙米粥", aliases: ["糙米糊"], minMonth: 10, nutrients: ["碳水", "B族维生素", "膳食纤维"], allergyRisk: "low", cal: 70, iron: 1.5, texture: ["糊状","碎末"], note: "B族维生素丰富，需煮软烂" },
    { name: "藜麦粥", aliases: ["藜麦饭"], minMonth: 10, nutrients: ["碳水", "完全蛋白", "膳食纤维"], allergyRisk: "low", cal: 120, iron: 4.6, texture: ["糊状","碎末","小颗粒"], note: "完全蛋白，过敏宝宝适合", tags: ["ironRich"] },
    { name: "紫米粥", aliases: ["紫米糊"], minMonth: 10, nutrients: ["碳水", "铁", "花青素"], allergyRisk: "low", cal: 70, iron: 1.6, texture: ["糊状","碎末"], note: "富铁，适合搭配黑芝麻", tags: ["ironRich"] },
    { name: "玉米碴子粥", aliases: ["玉米粥", "玉米糊糊"], minMonth: 10, nutrients: ["碳水", "膳食纤维"], allergyRisk: "low", cal: 65, iron: 1.2, texture: ["糊状","碎末"], note: "粗粮，促消化" },
    { name: "碎碎面（无小麦）", aliases: ["无小麦面", "小米面", "大米面"], minMonth: 9, nutrients: ["碳水"], allergyRisk: "low", cal: 150, iron: 0.5, texture: ["碎末","小颗粒"], note: "无小麦配方，面粉过敏宝宝可用" },
    { name: "粒粒面", aliases: ["颗粒面"], minMonth: 9, nutrients: ["碳水"], allergyRisk: "low", cal: 150, iron: 0.5, texture: ["小颗粒"], note: "锻炼咀嚼过渡" },
    { name: "宝宝面（无小麦）", aliases: ["婴儿面条", "无麸质面条"], minMonth: 10, nutrients: ["碳水"], allergyRisk: "low", cal: 150, iron: 0.8, texture: ["小颗粒","小块"], note: "选择无小麦/无鸡蛋配方" }
  ],
  vegetables: [
    { name: "胡萝卜", aliases: ["红萝卜"], minMonth: 6, nutrients: ["维生素A", "膳食纤维"], allergyRisk: "low", cal: 32, iron: 0.5, texture: ["泥状","碎末","小块"], note: "维生素A丰富，护眼" },
    { name: "菠菜", aliases: ["菠菱菜"], minMonth: 7, nutrients: ["铁", "叶酸", "维生素C"], allergyRisk: "low", cal: 24, iron: 1.8, texture: ["泥状","碎末"], note: "焯水去草酸再制作", tags: ["ironRich"] },
    { name: "油菜", aliases: ["上海青", "小青菜"], minMonth: 7, nutrients: ["钙", "维生素K"], allergyRisk: "low", cal: 23, iron: 1.2, texture: ["泥状","碎末"], note: "钙含量较高" },
    { name: "西蓝花", aliases: ["西兰花", "绿花菜"], minMonth: 7, nutrients: ["维生素C", "叶酸"], allergyRisk: "low", cal: 36, iron: 1.0, texture: ["泥状","碎末","小块"], note: "维C丰富，促铁吸收" },
    { name: "白菜", aliases: ["大白菜", "小白菜"], minMonth: 7, nutrients: ["维生素C", "膳食纤维"], allergyRisk: "low", cal: 17, iron: 0.3, texture: ["泥状","碎末"], note: "清淡易消化" },
    { name: "冬瓜", aliases: [], minMonth: 7, nutrients: ["水分", "钾"], allergyRisk: "low", cal: 12, iron: 0.1, texture: ["泥状","碎末"], note: "水分大、低敏" },
    { name: "黄瓜", aliases: [], minMonth: 8, nutrients: ["水分", "维生素K"], allergyRisk: "low", cal: 15, iron: 0.2, texture: ["泥状","碎末"], note: "清爽，需确认消化能力" },
    { name: "大头菜", aliases: ["卷心菜", "包菜", "甘蓝"], minMonth: 7, nutrients: ["维生素C", "维生素U"], allergyRisk: "low", cal: 22, iron: 0.4, texture: ["泥状","碎末"], note: "养胃蔬菜" },
    { name: "西葫芦", aliases: ["角瓜"], minMonth: 7, nutrients: ["维生素C", "钾"], allergyRisk: "low", cal: 16, iron: 0.2, texture: ["泥状","碎末"], note: "水分足，易消化" },
    { name: "生菜", aliases: [], minMonth: 7, nutrients: ["维生素K", "水分"], allergyRisk: "low", cal: 15, iron: 0.5, texture: ["泥状","碎末"], note: "低热量，水分大" },
    { name: "油麦菜", aliases: [], minMonth: 7, nutrients: ["钙", "维生素A"], allergyRisk: "low", cal: 15, iron: 1.2, texture: ["泥状","碎末"], note: "钙含量较高" },
    { name: "芹菜", aliases: [], minMonth: 8, nutrients: ["膳食纤维", "钾"], allergyRisk: "low", cal: 14, iron: 0.2, texture: ["泥状","碎末"], note: "纤维较多，少量添加" },
    { name: "茼蒿", aliases: [], minMonth: 8, nutrients: ["钙", "维生素A"], allergyRisk: "low", cal: 24, iron: 2.5, texture: ["泥状","碎末"], note: "铁含量较高", tags: ["ironRich"] },
    { name: "苋菜", aliases: [], minMonth: 8, nutrients: ["铁", "钙", "叶酸"], allergyRisk: "low", cal: 25, iron: 2.8, texture: ["泥状","碎末"], note: "焯水去草酸", tags: ["ironRich"] },
    { name: "西红柿", aliases: ["番茄"], minMonth: 8, nutrients: ["维生素C", "番茄红素"], allergyRisk: "low", cal: 18, iron: 0.4, texture: ["泥状","碎末"], note: "酸味可能影响接受度" },
    { name: "茄子", aliases: [], minMonth: 9, nutrients: ["膳食纤维", "钾"], allergyRisk: "low", cal: 25, iron: 0.4, texture: ["泥状","碎末","小块"], note: "需蒸软烂" },
    { name: "青椒", aliases: ["甜椒"], minMonth: 10, nutrients: ["维生素C"], allergyRisk: "low", cal: 22, iron: 0.4, texture: ["碎末","小块"], note: "维C丰富，去皮去籽" },
    { name: "彩椒", aliases: [], minMonth: 10, nutrients: ["维生素C"], allergyRisk: "low", cal: 26, iron: 0.4, texture: ["碎末","小块"], note: "色彩丰富，吸引宝宝" },
    { name: "洋葱", aliases: [], minMonth: 10, nutrients: ["膳食纤维"], allergyRisk: "low", cal: 40, iron: 0.2, texture: ["碎末","小块"], note: "少量调味，观察接受度" },
    { name: "蘑菇", aliases: ["鲜蘑菇"], minMonth: 10, nutrients: ["蛋白质", "B族维生素"], allergyRisk: "medium", cal: 22, iron: 0.5, texture: ["碎末","小块"], note: "需彻底煮熟" },
    { name: "香菇", aliases: [], minMonth: 10, nutrients: ["蛋白质", "维生素D"], allergyRisk: "medium", cal: 26, iron: 0.3, texture: ["碎末","小块"], note: "香味浓，少量添加" },
    { name: "金针菇", aliases: [], minMonth: 11, nutrients: ["膳食纤维"], allergyRisk: "medium", cal: 32, iron: 1.4, texture: ["小块"], note: "纤维粗，需切细碎" },
    { name: "海带", aliases: [], minMonth: 10, nutrients: ["碘", "钙"], allergyRisk: "medium", cal: 13, iron: 0.9, texture: ["碎末"], note: "碘含量高，少量添加" },
    { name: "紫菜", aliases: [], minMonth: 10, nutrients: ["碘", "铁"], allergyRisk: "medium", cal: 35, iron: 54.9, texture: ["粉状"], note: "碘和铁含量极高，极少量", tags: ["ironRich"] }
  ],
  roots: [
    { name: "土豆", aliases: ["马铃薯"], minMonth: 6, nutrients: ["碳水", "钾", "维生素C"], allergyRisk: "low", cal: 77, iron: 0.4, texture: ["泥状","碎末","小块"], note: "可做主食替代，饱腹感强" },
    { name: "南瓜", aliases: ["倭瓜"], minMonth: 6, nutrients: ["维生素A", "碳水"], allergyRisk: "low", cal: 26, iron: 0.4, texture: ["泥状","碎末","小块"], note: "天然甜味，宝宝接受度高" },
    { name: "山药", aliases: [], minMonth: 7, nutrients: ["碳水", "黏蛋白"], allergyRisk: "low", cal: 57, iron: 0.3, texture: ["泥状","碎末"], note: "健脾养胃" },
    { name: "红薯", aliases: ["地瓜", "番薯"], minMonth: 8, nutrients: ["碳水", "膳食纤维", "维生素A"], allergyRisk: "low", cal: 86, iron: 0.5, texture: ["泥状","碎末","小块"], note: "较甜，注意控制量" },
    { name: "紫薯", aliases: [], minMonth: 8, nutrients: ["碳水", "花青素"], allergyRisk: "low", cal: 70, iron: 1.0, texture: ["泥状","碎末"], note: "花青素丰富" },
    { name: "芋头", aliases: [], minMonth: 8, nutrients: ["碳水", "膳食纤维"], allergyRisk: "low", cal: 56, iron: 0.3, texture: ["泥状","碎末"], note: "软糯易消化，需蒸透" },
    { name: "莲藕", aliases: [], minMonth: 8, nutrients: ["碳水", "铁", "维生素C"], allergyRisk: "low", cal: 47, iron: 0.5, texture: ["泥状","碎末"], note: "需煮软烂" },
    { name: "玉米", aliases: ["玉米粒"], minMonth: 9, nutrients: ["碳水", "膳食纤维"], allergyRisk: "low", cal: 86, iron: 1.2, texture: ["碎末","小颗粒"], note: "需打碎或切粒" },
    { name: "豌豆", aliases: ["豌豆泥"], minMonth: 9, nutrients: ["蛋白质", "碳水"], allergyRisk: "medium", cal: 81, iron: 1.5, texture: ["泥状","碎末"], note: "需去皮压泥" },
    { name: "蚕豆", aliases: [], minMonth: 10, nutrients: ["蛋白质", "碳水"], allergyRisk: "medium", cal: 108, iron: 2.2, texture: ["泥状","碎末"], note: "蚕豆病宝宝禁食" }
  ],
  proteins: [
    { name: "猪肉", aliases: ["猪里脊", "猪瘦肉"], minMonth: 7, nutrients: ["蛋白质", "铁", "锌", "B族维生素"], allergyRisk: "low", cal: 143, iron: 1.6, texture: ["肉泥","肉末"], note: "首选肉类，低敏，铁锌丰富。肉量以生重计", source: "中国营养学会建议7-9月龄肉禽鱼>=25g/天", tags: ["ironRich"] },
    { name: "猪肝粉", aliases: ["猪肝"], minMonth: 7, nutrients: ["铁", "维生素A", "锌"], allergyRisk: "low", cal: 129, iron: 7.8, texture: ["粉状"], note: "补铁利器，每周1-2次，维A勿过量", tags: ["ironRich"] },
    { name: "猪肝泥", aliases: [], minMonth: 7, nutrients: ["铁", "维生素A"], allergyRisk: "low", cal: 129, iron: 7.8, texture: ["泥状"], note: "补铁效果好，每周1-2次", tags: ["ironRich"] },
    { name: "鸡肉", aliases: ["鸡胸", "鸡腿肉"], minMonth: 9, nutrients: ["蛋白质", "磷", "B族维生素"], allergyRisk: "low", cal: 167, iron: 0.9, texture: ["肉泥","肉末","小块"], note: "低敏肉类，易消化" },
    { name: "牛肉", aliases: ["牛里脊", "牛瘦肉"], minMonth: 9, nutrients: ["蛋白质", "铁", "锌"], allergyRisk: "medium", cal: 125, iron: 2.6, texture: ["肉泥","肉末"], note: "富铁，过敏风险略高，需做细腻", tags: ["ironRich"] },
    { name: "羊肉", aliases: [], minMonth: 10, nutrients: ["蛋白质", "铁", "锌"], allergyRisk: "medium", cal: 203, iron: 2.3, texture: ["肉末","小块"], note: "性温热，少量尝试" },
    { name: "鸡肝", aliases: [], minMonth: 9, nutrients: ["铁", "维生素A"], allergyRisk: "low", cal: 121, iron: 12.0, texture: ["泥状"], note: "富铁富维A，每周1次即可", tags: ["ironRich"] },
    { name: "鸭肝", aliases: [], minMonth: 9, nutrients: ["铁", "维生素A"], allergyRisk: "low", cal: 129, iron: 23.1, texture: ["泥状"], note: "维A极高，极少量", tags: ["ironRich"] },
    { name: "蛋黄", aliases: ["鸡蛋黄"], minMonth: 7, nutrients: ["蛋白质", "铁", "卵磷脂"], allergyRisk: "medium", cal: 160, iron: 2.5, texture: ["泥状"], note: "1/2个/天，5天/周。与黑芝麻错天", source: "指南推荐7-9月龄蛋黄>=1个/天，过敏体质暂保守给1/2", tags: ["ironRich"] },
    { name: "豆腐", aliases: ["北豆腐"], minMonth: 9, nutrients: ["蛋白质", "钙"], allergyRisk: "high", cal: 76, iron: 1.9, texture: ["泥状","碎末"], note: "大豆蛋白，GB7718八大过敏原之一", source: "GB 7718-2025八大致敏原清单" },
    { name: "嫩豆腐", aliases: ["南豆腐"], minMonth: 9, nutrients: ["蛋白质", "钙"], allergyRisk: "high", cal: 56, iron: 1.5, texture: ["泥状"], note: "大豆蛋白，过敏体质谨慎" },
    { name: "鸡蛋羹", aliases: ["蒸蛋"], minMonth: 9, nutrients: ["蛋白质"], allergyRisk: "medium", cal: 60, iron: 0.9, texture: ["泥状","碎末"], note: "可用蛋黄做，蛋白过敏宝宝暂不用蛋白" },
    { name: "银鳕鱼", aliases: ["鳕鱼"], minMonth: 10, nutrients: ["蛋白质", "DHA"], allergyRisk: "medium", cal: 82, iron: 0.5, texture: ["肉末","小块"], note: "需去刺，蒸熟" },
    { name: "三文鱼", aliases: [], minMonth: 10, nutrients: ["蛋白质", "DHA"], allergyRisk: "medium", cal: 139, iron: 0.8, texture: ["肉末","小块"], note: "富含DHA，需彻底煮熟" },
    { name: "鲈鱼", aliases: [], minMonth: 10, nutrients: ["蛋白质", "DHA"], allergyRisk: "medium", cal: 105, iron: 2.0, texture: ["肉末","小块"], note: "刺少，适合宝宝" },
    { name: "虾", aliases: ["虾仁"], minMonth: 12, nutrients: ["蛋白质", "钙"], allergyRisk: "high", cal: 85, iron: 1.5, texture: ["肉末"], note: "高致敏，建议1岁后再试" },
    { name: "贝类", aliases: ["蛤蜊", "扇贝", "牡蛎"], minMonth: 12, nutrients: ["蛋白质", "锌"], allergyRisk: "high", cal: 70, iron: 5.0, texture: ["肉末"], note: "高致敏，建议1-2岁后再试", tags: ["ironRich"] }
  ],
  fruits: [
    { name: "苹果", aliases: ["红富士", "苹果泥"], minMonth: 6, nutrients: ["维生素C", "果胶", "膳食纤维"], allergyRisk: "low", cal: 53, iron: 0.1, texture: ["泥状","碎末","小块"], note: "低敏水果，蒸软更易消化" },
    { name: "香蕉", aliases: [], minMonth: 6, nutrients: ["钾", "碳水", "维生素B6"], allergyRisk: "low", cal: 89, iron: 0.3, texture: ["泥状","碎末","小块"], note: "通便，不宜空腹大量食用" },
    { name: "梨", aliases: ["雪梨", "鸭梨"], minMonth: 6, nutrients: ["水分", "膳食纤维", "钾"], allergyRisk: "low", cal: 50, iron: 0.2, texture: ["泥状","碎末"], note: "低敏水果，润肺，蒸软更温和" },
    { name: "蓝莓", aliases: [], minMonth: 7, nutrients: ["花青素", "维生素C"], allergyRisk: "low", cal: 57, iron: 0.3, texture: ["泥状","碎末"], note: "压碎后喂食，避免整颗" },
    { name: "草莓", aliases: [], minMonth: 8, nutrients: ["维生素C", "叶酸"], allergyRisk: "medium", cal: 32, iron: 0.4, texture: ["泥状","碎末"], note: "中等致敏，首次少量" },
    { name: "葡萄", aliases: [], minMonth: 8, nutrients: ["维生素C", "钾"], allergyRisk: "low", cal: 69, iron: 0.4, texture: ["泥状","碎末"], note: "需去皮去籽，压碎喂食" },
    { name: "猕猴桃", aliases: ["奇异果"], minMonth: 8, nutrients: ["维生素C"], allergyRisk: "medium", cal: 61, iron: 0.3, texture: ["泥状","碎末"], note: "维C高，部分宝宝口腔刺痛" },
    { name: "牛油果", aliases: ["鳄梨"], minMonth: 8, nutrients: ["好脂肪", "维生素E"], allergyRisk: "medium", cal: 160, iron: 0.6, texture: ["泥状","碎末"], note: "好脂肪来源，中等致敏" },
    { name: "火龙果", aliases: [], minMonth: 8, nutrients: ["膳食纤维", "维生素C"], allergyRisk: "low", cal: 55, iron: 0.3, texture: ["泥状","碎末"], note: "红肉火龙果可能使大便变红" },
    { name: "西瓜", aliases: [], minMonth: 9, nutrients: ["水分", "番茄红素"], allergyRisk: "low", cal: 30, iron: 0.2, texture: ["泥状","碎末"], note: "水分大，夏季少量" },
    { name: "哈密瓜", aliases: [], minMonth: 9, nutrients: ["水分", "维生素C"], allergyRisk: "low", cal: 34, iron: 0.2, texture: ["泥状","碎末"], note: "甜度高，少量" },
    { name: "橙子", aliases: ["甜橙"], minMonth: 10, nutrients: ["维生素C"], allergyRisk: "medium", cal: 47, iron: 0.1, texture: ["碎末"], note: "酸味可能刺激，少量" },
    { name: "橘子", aliases: [], minMonth: 10, nutrients: ["维生素C"], allergyRisk: "medium", cal: 44, iron: 0.1, texture: ["碎末"], note: "注意是否上火" },
    { name: "柚子", aliases: [], minMonth: 10, nutrients: ["维生素C"], allergyRisk: "low", cal: 42, iron: 0.1, texture: ["碎末"], note: "略有苦味" },
    { name: "芒果", aliases: [], minMonth: 12, nutrients: ["维生素A", "维生素C"], allergyRisk: "high", cal: 60, iron: 0.2, texture: ["碎末","小块"], note: "高致敏，建议1岁后再试" },
    { name: "菠萝", aliases: [], minMonth: 12, nutrients: ["维生素C"], allergyRisk: "high", cal: 50, iron: 0.3, texture: ["碎末"], note: "蛋白酶可能刺激口腔" },
    { name: "桃子", aliases: ["水蜜桃"], minMonth: 9, nutrients: ["维生素C", "钾"], allergyRisk: "medium", cal: 39, iron: 0.3, texture: ["泥状","碎末"], note: "去皮压碎，观察是否过敏" },
    { name: "李子", aliases: [], minMonth: 9, nutrients: ["维生素C"], allergyRisk: "low", cal: 38, iron: 0.2, texture: ["泥状","碎末"], note: "酸味较重" },
    { name: "樱桃", aliases: [], minMonth: 9, nutrients: ["维生素C", "铁"], allergyRisk: "low", cal: 50, iron: 0.4, texture: ["泥状","碎末"], note: "去核压碎", tags: ["ironRich"] },
    { name: "桑葚", aliases: [], minMonth: 8, nutrients: ["铁", "花青素"], allergyRisk: "low", cal: 43, iron: 0.4, texture: ["泥状","碎末"], note: "季节性水果", tags: ["ironRich"] },
    { name: "红枣", aliases: ["大枣"], minMonth: 10, nutrients: ["铁", "维生素C"], allergyRisk: "low", cal: 125, iron: 2.1, texture: ["泥状","碎末"], note: "较甜，少量调味", tags: ["ironRich"] }
  ],
  others: [
    { name: "黑芝麻", aliases: ["芝麻", "黑芝麻粉"], minMonth: 7, nutrients: ["铁", "钙", "维生素E"], allergyRisk: "medium", cal: 573, iron: 22.7, texture: ["粉状","酱状"], note: "1勺/次，2天/周，与蛋黄错天", source: "7/29实测：黑芝麻+蛋黄同吃触发过敏，单独吃安全", tags: ["ironRich"] },
    { name: "白芝麻", aliases: [], minMonth: 8, nutrients: ["铁", "钙"], allergyRisk: "medium", cal: 573, iron: 10.0, texture: ["粉状"], note: "与蛋黄错天" },
    { name: "核桃油", aliases: [], minMonth: 7, nutrients: ["不饱和脂肪酸"], allergyRisk: "low", cal: 884, iron: 0, texture: ["液体"], note: "每次1-2滴，凉拌或加入辅食" },
    { name: "亚麻籽油", aliases: [], minMonth: 7, nutrients: ["不饱和脂肪酸", "亚麻酸"], allergyRisk: "low", cal: 884, iron: 0, texture: ["液体"], note: "不耐高温，凉拌用" },
    { name: "牛油果油", aliases: [], minMonth: 8, nutrients: ["不饱和脂肪酸"], allergyRisk: "low", cal: 884, iron: 0, texture: ["液体"], note: "烟点高，可轻微加热" },
    { name: "橄榄油", aliases: [], minMonth: 8, nutrients: ["不饱和脂肪酸"], allergyRisk: "low", cal: 884, iron: 0, texture: ["液体"], note: "低温烹饪用" },
    { name: "海苔", aliases: [], minMonth: 10, nutrients: ["碘", "铁"], allergyRisk: "medium", cal: 35, iron: 54.9, texture: ["碎末"], note: "碘含量高，极少量", tags: ["ironRich"] }
  ]
};

// ===== 名称标准化映射 =====
// 用于将用户输入的各种叫法统一为数据库中的标准名
const FOOD_NAME_ALIASES = {
  "红萝卜": "胡萝卜",
  "红富士": "苹果",
  "苹果泥": "苹果",
  "米粉": "高铁米粉",
  "婴儿米粉": "高铁米粉",
  "强化铁米粉": "高铁米粉",
  "白粥": "大米粥",
  "粥": "大米粥",
  "黄米粥": "小米粥",
  "大米小米粥": "二米粥",
  "西兰花": "西蓝花",
  "绿花菜": "西蓝花",
  "上海青": "油菜",
  "小青菜": "油菜",
  "大白菜": "白菜",
  "小白菜": "白菜",
  "卷心菜": "大头菜",
  "包菜": "大头菜",
  "甘蓝": "大头菜",
  "角瓜": "西葫芦",
  "马铃薯": "土豆",
  "地瓜": "红薯",
  "番薯": "红薯",
  "倭瓜": "南瓜",
  "鸡蛋黄": "蛋黄",
  "猪里脊": "猪肉",
  "猪瘦肉": "猪肉",
  "鸡胸": "鸡肉",
  "鸡腿肉": "鸡肉",
  "牛里脊": "牛肉",
  "牛瘦肉": "牛肉",
  "鳕鱼": "银鳕鱼",
  "雪梨": "梨",
  "鸭梨": "梨",
  "奇异果": "猕猴桃",
  "鳄梨": "牛油果",
  "甜橙": "橙子",
  "大枣": "红枣",
  "水蜜桃": "桃子",
  "芝麻": "黑芝麻",
  "黑芝麻粉": "黑芝麻"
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
  // 冲突搭配：不能同天食用（核心规则，不对外展示细节）
  conflictPairs: [
    { food1: "蛋黄", food2: "黑芝麻", reason: "过敏原负荷叠加" }
  ],
  // 永久排除
  banned: [
    { name: "面粉", reason: "已确认过敏" },
    { name: "小麦", reason: "与面粉同源，交叉过敏" }
  ],
  // 暂缓
  delayed: [
    { name: "红薯", reason: "较甜，注意控制量" }
  ],
  // 高风险（1-2岁后再试）
  highRisk: [
    { name: "鸡蛋白", reason: "蛋白过敏风险高，建议1岁后试" },
    { name: "海鲜（鱼虾蟹）", reason: "高致敏，建议1-2岁后试" },
    { name: "花生", reason: "高致敏，建议1-2岁后试" },
    { name: "坚果", reason: "高致敏+窒息风险，建议1-2岁后试" }
  ],
  // 母乳传递过敏提示
  breastMilkAllergy: "哺乳期宝妈吃海鲜类高敏食物（如鱿鱼丝）后喂奶，过敏原可能通过母乳传递给宝宝。哺乳期宝妈需避海鲜类高敏食物。"
};

// ===== 肉量渐进表（6周，4g→30g） =====
const MEAT_PLAN = [
  { week: 1, date: "第1周", amount: "6-8g", progress: 20, note: "温和起步，+4g" },
  { week: 2, date: "第2周", amount: "10-12g", progress: 30, note: "+4g，观察消化" },
  { week: 3, date: "第3周", amount: "15g", progress: 40, note: "+3g，逐步适应" },
  { week: 4, date: "第4周", amount: "20g", progress: 55, note: "+5g" },
  { week: 5, date: "第5周", amount: "25g", progress: 70, note: "达到指南最低值", source: "中国营养学会7-9月龄肉禽鱼>=25g/天" },
  { week: 6, date: "第6周", amount: "30g", progress: 85, note: "达到目标，仍在推荐范围内" }
];

// ===== 蛋黄黑芝麻错天轮换方案 =====
const EGG_SESAME_SCHEDULE = {
  pattern: ["蛋黄", "黑芝麻", "蛋黄", "蛋黄", "蛋黄", "黑芝麻", "蛋黄"],
  rule: "蛋黄5天/周 + 黑芝麻2天/周，错天安排。"
};

// ===== 热量计算参数 =====
const CALORIE_CONFIG = {
  calPerKg: { min: 80, mid: 90, max: 100 },
  milkCalDensity: {
    formula: 0.67,
    breast: 0.70,
    mixed: 0.685
  },
  distribution: {
    carb: 0.50,
    protein: 0.15,
    vegFruit: 0.35
  },
  calPerGram: {
    carb: 4,
    protein: 4,
    vegFruit: 0.5
  },
  breastMilkEstimate: 150
};

// ===== 月龄参考标准 =====
const MONTH_AGE_STANDARDS = {
  6: { mealsPerDay: 1, foodTexture: "泥状", meatAmount: "暂不加肉（脾胃优先可延至7月）", eggYolk: "1/4个起（如无过敏史）", milkMin: 600, foodAmountNote: "初期1-2勺，以尝试为主", grainAmount: "10-20g", vegAmount: "5-10g" },
  7: { mealsPerDay: 1, foodTexture: "泥状/糊状", meatAmount: "4-8g起（渐进）", eggYolk: "1/4-1/2个", milkMin: 600, foodAmountNote: "辅食量逐渐增加", grainAmount: "20-30g", vegAmount: "10-15g" },
  8: { mealsPerDay: 2, foodTexture: "碎末状", meatAmount: "10-20g", eggYolk: "1/2个", milkMin: 600, foodAmountNote: "2顿辅食，量逐步增加", grainAmount: "30-40g", vegAmount: "10-15g" },
  9: { mealsPerDay: 2, foodTexture: "碎末/小颗粒", meatAmount: "15-25g", eggYolk: "1/2个", milkMin: 600, foodAmountNote: "2顿辅食稳定，肉量渐进", grainAmount: "40-50g", vegAmount: "10-15g" },
  10: { mealsPerDay: 2, foodTexture: "小颗粒/小块", meatAmount: "25-30g", eggYolk: "1/2-1个", milkMin: 500, foodAmountNote: "可逐步加第3顿", grainAmount: "50-60g", vegAmount: "15-20g" },
  11: { mealsPerDay: 3, foodTexture: "小块状", meatAmount: "25-40g", eggYolk: "1个", milkMin: 500, foodAmountNote: "3顿辅食过渡", grainAmount: "50-70g", vegAmount: "15-20g" },
  12: { mealsPerDay: 3, foodTexture: "小块/手指食物", meatAmount: "25-50g", eggYolk: "1个", milkMin: 500, foodAmountNote: "向成人饮食过渡", grainAmount: "60-80g", vegAmount: "20-30g" }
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

// ===== 食物数据库工具函数 =====

// 获取所有食物的扁平数组
function getAllFoods() {
  const all = [];
  Object.keys(SAFE_FOODS).forEach(category => {
    SAFE_FOODS[category].forEach(food => {
      all.push({ ...food, category });
    });
  });
  return all;
}

// 标准化食物名称
function normalizeFoodName(input) {
  const clean = input.trim().replace(/[\s\(\)（）]/g, '');
  if (FOOD_NAME_ALIASES[clean]) return FOOD_NAME_ALIASES[clean];
  
  // 反向查找：输入是否匹配某个食物的别名
  const allFoods = getAllFoods();
  for (const food of allFoods) {
    if (food.name === clean) return food.name;
    if (food.aliases && food.aliases.includes(clean)) return food.name;
  }
  
  return clean;
}

// 查找食物
function findFood(name) {
  const normalized = normalizeFoodName(name);
  const allFoods = getAllFoods();
  return allFoods.find(f => f.name === normalized) || null;
}

// 判断是否为数据库中的食物
function isKnownFood(name) {
  return !!findFood(name);
}

// 搜索食物（用于自动联想）
function searchFoods(keyword, limit = 8) {
  if (!keyword || keyword.trim().length === 0) return [];
  const kw = keyword.trim().toLowerCase();
  const allFoods = getAllFoods();
  const matched = [];
  
  allFoods.forEach(food => {
    let score = 0;
    const nameLower = food.name.toLowerCase();
    const aliases = (food.aliases || []).map(a => a.toLowerCase());
    
    if (nameLower === kw) score = 100;
    else if (nameLower.startsWith(kw)) score = 80;
    else if (aliases.includes(kw)) score = 70;
    else if (nameLower.includes(kw)) score = 50;
    else if (aliases.some(a => a.includes(kw))) score = 40;
    else if (kw.length >= 2 && nameLower.includes(kw)) score = 30;
    
    if (score > 0) {
      matched.push({ ...food, score });
    }
  });
  
  matched.sort((a, b) => b.score - a.score);
  return matched.slice(0, limit);
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    SAFE_FOODS, ROADMAP, ALLERGY_RULES, MEAT_PLAN,
    EGG_SESAME_SCHEDULE, CALORIE_CONFIG, MONTH_AGE_STANDARDS,
    THREE_DAY_RULE, SOURCES, DISCLAIMER, FEEDING_TIPS,
    FOOD_NAME_ALIASES, getAllFoods, normalizeFoodName, findFood, isKnownFood, searchFoods
  };
}

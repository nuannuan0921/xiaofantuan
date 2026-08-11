// ===== 小饭团辅食 - 核心逻辑 =====

// ===== 全局状态 =====
let appState = {
  activated: false,
  membership: 'free',
  freeGenerationsLeft: 3,
  babyProfile: null,
  hasReset: false,
  generationsUsed: 0
};

// ===== 升级会员页面状态 =====
let upgradeState = {
  selectedType: 'quarterly',
  basePrice: 29.9,
  finalPrice: 29.9,
  couponDiscount: 0,
  couponCode: ''
};

const PRICING = {
  trial: { name: '3次体验', price: 1.99, memo: '3次体验' },
  monthly: { name: '月会员', price: 12.9, memo: '月会员' },
  quarterly: { name: '季度会员', price: 29.9, memo: '季度会员' },
  halfyear: { name: '半年会员', price: 49.9, memo: '半年会员' }
};

const VALID_COUPONS = {
  'SHARE3': { discount: 3, minOrder: 12.9, desc: '分享拉新¥3优惠券' },
  'FRIEND3': { discount: 3, minOrder: 12.9, desc: '好友推荐¥3优惠券' },
  'XFT3': { discount: 3, minOrder: 12.9, desc: '新客¥3优惠券' }
};

// ===== 升级会员页逻辑 =====
function selectPricing(card) {
  document.querySelectorAll('.pricing-card').forEach(c => c.classList.remove('selected'));
  card.classList.add('selected');
  upgradeState.selectedType = card.dataset.type;
  upgradeState.basePrice = parseFloat(card.dataset.price);
  upgradeState.couponDiscount = 0;
  upgradeState.couponCode = '';
  document.getElementById('input-coupon').value = '';
  document.getElementById('coupon-msg').style.display = 'none';
  updatePricingDisplay();
}

function updatePricingDisplay() {
  const pricing = PRICING[upgradeState.selectedType];
  const originalPrice = upgradeState.basePrice;
  const finalPrice = Math.max(0.01, originalPrice - upgradeState.couponDiscount);
  
  upgradeState.finalPrice = finalPrice;
  
  document.getElementById('final-price').textContent = finalPrice.toFixed(2);
  document.getElementById('pay-amount').textContent = '¥' + finalPrice.toFixed(2);
  document.getElementById('pay-memo').textContent = pricing.memo + (upgradeState.couponCode ? '（优惠券' + upgradeState.couponCode + '）' : '');
  
  const originalLine = document.getElementById('original-price-line');
  if (upgradeState.couponDiscount > 0) {
    document.getElementById('original-price').textContent = originalPrice.toFixed(2);
    originalLine.style.display = 'block';
  } else {
    originalLine.style.display = 'none';
  }
}

function applyCoupon() {
  const input = document.getElementById('input-coupon');
  const code = input.value.trim().toUpperCase();
  const msgEl = document.getElementById('coupon-msg');
  
  if (!code) {
    msgEl.textContent = '请输入优惠券码';
    msgEl.className = 'coupon-error';
    msgEl.style.display = 'block';
    return;
  }
  
  const coupon = VALID_COUPONS[code];
  if (!coupon) {
    msgEl.textContent = '优惠券码无效，请检查后重试';
    msgEl.className = 'coupon-error';
    msgEl.style.display = 'block';
    upgradeState.couponDiscount = 0;
    upgradeState.couponCode = '';
    updatePricingDisplay();
    return;
  }
  
  if (upgradeState.basePrice < coupon.minOrder) {
    msgEl.textContent = '该优惠券满¥' + coupon.minOrder + '可用，当前会员价格不满足';
    msgEl.className = 'coupon-error';
    msgEl.style.display = 'block';
    upgradeState.couponDiscount = 0;
    upgradeState.couponCode = '';
    updatePricingDisplay();
    return;
  }
  
  upgradeState.couponDiscount = coupon.discount;
  upgradeState.couponCode = code;
  msgEl.textContent = '✅ ' + coupon.desc + '已生效，立减¥' + coupon.discount;
  msgEl.className = 'coupon-success';
  msgEl.style.display = 'block';
  updatePricingDisplay();
}

function showPage(pageId) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const page = document.getElementById(pageId);
  if (page) {
    page.classList.add('active');
    window.scrollTo(0, 0);
  }
}

// ===== 1. 月龄计算 =====
function calcAge(birthDate) {
  const now = new Date();
  const birth = new Date(birthDate);
  if (birth > now) return null;

  let months = (now.getFullYear() - birth.getFullYear()) * 12;
  months += now.getMonth() - birth.getMonth();
  if (now.getDate() < birth.getDate()) months--;

  const tempDate = new Date(birth);
  tempDate.setMonth(tempDate.getMonth() + months);
  const daysRemaining = Math.floor((now - tempDate) / (1000 * 60 * 60 * 24));
  const weeks = Math.floor(daysRemaining / 7);

  return { months: Math.max(0, months), weeks: Math.max(0, weeks), days: daysRemaining };
}

// ===== 2. 辅食量计算 =====
function calcDailyFood(weight, milkType, milkAmount) {
  const calPerKg = CALORIE_CONFIG.calPerKg.mid;
  const milkCalDensity = CALORIE_CONFIG.milkCalDensity[milkType] || CALORIE_CONFIG.milkCalDensity.formula;

  let actualMilkAmount = parseInt(milkAmount) || 0;
  let milkEstimated = false;
  let estimateNote = '';

  if (milkType === 'breast' && actualMilkAmount === 0) {
    actualMilkAmount = Math.round(weight * CALORIE_CONFIG.breastMilkEstimate);
    milkEstimated = true;
    estimateNote = '由于您选择母乳且奶量不确定，系统按体重估算每日母乳约' + actualMilkAmount + 'ml。实际奶量可能有出入，辅食量请根据宝宝实际食量酌情增减。宝宝吃饱了或表现不吃了，不要强喂。';
  }

  const totalCal = Math.round(weight * calPerKg);
  const milkCal = Math.round(actualMilkAmount * milkCalDensity);
  const foodCal = Math.max(50, totalCal - milkCal);

  const carbGrams = Math.round((foodCal * CALORIE_CONFIG.distribution.carb) / CALORIE_CONFIG.calPerGram.carb);
  const proteinGrams = Math.round((foodCal * CALORIE_CONFIG.distribution.protein) / CALORIE_CONFIG.calPerGram.protein);
  const vegFruitGrams = Math.round((foodCal * CALORIE_CONFIG.distribution.vegFruit) / CALORIE_CONFIG.calPerGram.vegFruit);

  return {
    totalCal, milkCal, foodCal,
    carbGrams: Math.max(10, carbGrams),
    proteinGrams: Math.max(2, proteinGrams),
    vegFruitGrams: Math.max(10, vegFruitGrams),
    milkEstimated, estimateNote, actualMilkAmount
  };
}

// ===== 3. 食物筛选与分类 =====
function getAvailableFoods(monthAge, testedFoods, allergyFoods, isAllergyProne, preferences) {
  const allFoods = [];
  const normalizedTested = testedFoods.map(f => normalizeFoodName(f)).filter(f => f);
  const normalizedAllergy = allergyFoods.map(a => normalizeFoodName(a.name || a)).filter(a => a);
  const normalizedDislikes = (preferences || []).map(f => normalizeFoodName(f)).filter(f => f);

  const allDbFoods = getAllFoods();

  // 数据库中的食物
  allDbFoods.forEach(food => {
    if (food.minMonth > monthAge) return;

    const stdName = food.name;
    const isAllergic = normalizedAllergy.includes(stdName);
    if (isAllergic) return;

    const isDisliked = normalizedDislikes.includes(stdName);
    const isTested = normalizedTested.includes(stdName);

    // 过敏体质排除高风险食物
    if (isAllergyProne && food.allergyRisk === 'high') return;

    allFoods.push({
      ...food,
      tested: isTested,
      disliked: isDisliked
    });
  });

  // 用户输入的未知食物（不在数据库中）—— 加入可用列表
  testedFoods.forEach(rawName => {
    const trimmed = rawName.trim();
    if (!trimmed) return;
    const normalized = normalizeFoodName(trimmed);

    // 跳过数据库已有的
    if (isKnownFood(trimmed)) return;
    // 跳过过敏的
    if (normalizedAllergy.includes(normalized)) return;
    // 跳过已添加的
    if (allFoods.find(f => f.name === normalized)) return;

    allFoods.push({
      name: normalized,
      aliases: [],
      category: 'unknown',
      minMonth: 6,
      nutrients: ['未知'],
      allergyRisk: 'low',
      cal: 0,
      iron: 0,
      texture: ['泥状', '碎末'],
      note: '用户自定义食物，已按安全食物排入计划',
      tested: true,
      disliked: false,
      isCustom: true
    });
  });

  return allFoods;
}

// ===== 4. 食物分类分析：能吃/需试敏/暂缓/避免 =====
function analyzeFoods(monthAge, testedFoods, allergyFoods, isAllergyProne) {
  const normalizedTested = testedFoods.map(f => normalizeFoodName(f)).filter(f => f);
  const normalizedAllergy = allergyFoods.map(a => normalizeFoodName(a.name || a)).filter(a => a);
  const allDbFoods = getAllFoods();

  const safe = [];
  const readyToTest = [];
  const delayed = [];
  const avoid = [];

  allDbFoods.forEach(food => {
    const stdName = food.name;

    // 避免：过敏食物、永久排除项
    if (normalizedAllergy.includes(stdName)) {
      avoid.push({ ...food, reason: '宝宝对此食物过敏' });
      return;
    }

    // 暂缓：月龄未到
    if (food.minMonth > monthAge) {
      delayed.push({ ...food, reason: stdName + '建议' + food.minMonth + '月龄后再尝试' });
      return;
    }

    // 过敏体质额外暂缓高风险
    if (isAllergyProne && food.allergyRisk === 'high') {
      delayed.push({ ...food, reason: '高风险食物，敏宝建议延后尝试' });
      return;
    }

    // 能吃：已试敏且数据库中有
    if (normalizedTested.includes(stdName)) {
      safe.push({ ...food, reason: '已试敏安全' });
      return;
    }

    // 需试敏：月龄到了，没吃过，不是高风险
    readyToTest.push({ ...food, reason: food.allergyRisk === 'medium' ? '首次食用请严格3天试敏' : '首次食用建议3天试敏' });
  });

  // 用户输入的未知食物单独处理
  const unknownTested = testedFoods.filter(f => !isKnownFood(f) && f.trim()).map(f => ({ name: normalizeFoodName(f), reason: '自定义食物，已排入计划', category: 'unknown' }));
  const unknownAllergy = allergyFoods.filter(a => !isKnownFood(a.name || a) && (a.name || a).trim()).map(a => ({ name: normalizeFoodName(a.name || a), reason: '已记录，生成时自动排除' }));

  // 未知已试敏食物加入"可安全食用"列表
  unknownTested.forEach(f => safe.push(f));

  return { safe, readyToTest, delayed, avoid, unknownTested, unknownAllergy };
}

// ===== 5. 同营养替代 =====
function findSubstitute(dislikedFood, availableFoods) {
  const normalized = normalizeFoodName(dislikedFood);
  const original = availableFoods.find(f => f.name === normalized) ||
    getAllFoods().find(f => f.name === normalized);
  if (!original) return null;

  const substitute = availableFoods.find(f =>
    f.name !== normalized &&
    !f.disliked &&
    f.tested &&
    f.category === original.category
  );

  return substitute;
}

// ===== 5.5 未知食物检测与反馈收集 =====
function detectUnknownFoods(testedFoods, allergyFoods) {
  const unknownTested = [];
  const unknownAllergy = [];

  testedFoods.forEach(f => {
    const trimmed = f.trim();
    if (trimmed && !isKnownFood(trimmed)) {
      unknownTested.push(trimmed);
    }
  });

  allergyFoods.forEach(a => {
    const name = (a.name || a).trim();
    if (name && !isKnownFood(name)) {
      unknownAllergy.push(name);
    }
  });

  return { unknownTested, unknownAllergy, hasUnknown: unknownTested.length > 0 || unknownAllergy.length > 0 };
}

// 收集未知食物到localStorage（用于作者后续查看）
function collectUnknownFoodFeedback(unknownInfo) {
  let collected = JSON.parse(localStorage.getItem('xft_unknown_foods') || '[]');
  const allUnknown = [...unknownInfo.unknownTested, ...unknownInfo.unknownAllergy];
  allUnknown.forEach(food => {
    if (!collected.find(c => c.name === food)) {
      collected.push({ name: food, time: new Date().toISOString(), type: unknownInfo.unknownTested.includes(food) ? 'tested' : 'allergy' });
    }
  });
  localStorage.setItem('xft_unknown_foods', JSON.stringify(collected));
}

// 显示未知食物提示
function showUnknownFoodPrompt(unknownInfo) {
  if (!unknownInfo.hasUnknown) return;

  const allNames = [...unknownInfo.unknownTested, ...unknownInfo.unknownAllergy];
  const testedNames = unknownInfo.unknownTested.join('、');
  const allergyNames = unknownInfo.unknownAllergy.join('、');

  let msg = '您输入的以下食物暂不在食物库中，已按通用规则排入计划：\n';
  if (testedNames) msg += '\n已试敏食物：' + testedNames;
  if (allergyNames) msg += '\n过敏食物：' + allergyNames;
  msg += '\n\n这些食物已正常加入辅食计划。如需帮助完善食物库，可点击"反馈建议"提交。';

  // 在结果页显示提示
  setTimeout(() => {
    const promptEl = document.getElementById('unknown-food-notice');
    if (promptEl) {
      promptEl.style.display = 'block';
      promptEl.innerHTML = '<div style="padding:12px;background:#FFF5E0;border:2px solid #FFE5B4;border-radius:10px;margin-bottom:12px">' +
        '<div style="font-size:13px;color:#b8860b;font-weight:600;margin-bottom:6px">📢 食物库更新提示</div>' +
        '<div style="font-size:12px;color:#9a8a7a;line-height:1.6">' + msg.replace(/\n/g, '<br>') + '</div>' +
        '<button class="btn btn-secondary" style="margin-top:8px;font-size:12px;padding:6px 16px" onclick="openFeedbackForm()">去反馈</button>' +
        '</div>';
    }
  }, 500);
}

// 打开反馈表单
function openFeedbackForm() {
  const modal = document.getElementById('feedback-modal');
  const formArea = document.getElementById('feedback-form-area');
  const linkArea = document.getElementById('feedback-link-area');

  if (formArea && linkArea) {
    formArea.style.display = 'block';
    linkArea.style.display = 'none';

    // 预填未知食物
    const collected = JSON.parse(localStorage.getItem('xft_unknown_foods') || '[]');
    if (collected.length > 0) {
      const foodList = collected.map(c => c.name).join('、');
      const foodInput = document.getElementById('feedback-food-name');
      if (foodInput) foodInput.value = foodList;
    }
  }

  modal.style.display = 'flex';
}

// ===== 6. 辅食计划生成引擎 =====
function generatePlan(profile) {
  const age = calcAge(profile.birthDate);
  if (!age) return { error: '出生日期无效' };

  const monthAge = age.months;
  if (monthAge < 6 || monthAge > 12) {
    return { error: '本工具当前支持6-12月龄宝宝，后续会扩展更多月龄，敬请期待！' };
  }

  const standards = MONTH_AGE_STANDARDS[monthAge] || MONTH_AGE_STANDARDS[12];
  const foodCalc = calcDailyFood(profile.weight, profile.milkType, profile.milkAmount);
  const available = getAvailableFoods(monthAge, profile.testedFoods, profile.allergyFoods, profile.isAllergyProne, profile.dislikes);

  // 分类食物
  const grains = available.filter(f => f.category === 'grains' && !f.disliked);
  const vegetables = available.filter(f => f.category === 'vegetables' && !f.disliked);
  const roots = available.filter(f => f.category === 'roots' && !f.disliked);
  const proteins = available.filter(f => f.category === 'proteins' && !f.disliked);
  const fruits = available.filter(f => f.category === 'fruits' && !f.disliked);
  const others = available.filter(f => f.category === 'others' && !f.disliked);

  const allVeg = [...vegetables, ...roots];
  
  // 用户自定义的未知食物加入蔬菜轮换池
  const unknownFoods = available.filter(f => f.category === 'unknown' && !f.disliked);
  const allVegWithCustom = [...allVeg, ...unknownFoods];

  // 处理不喜欢的食物替代
  const substitutions = [];
  if (profile.dislikes && profile.dislikes.length > 0) {
    profile.dislikes.forEach(disliked => {
      const sub = findSubstitute(disliked, available);
      if (sub) {
        substitutions.push({ from: disliked, to: sub.name, reason: '同类别同营养替代' });
      }
    });
  }

  // 生成7天计划
  const days = [];
  const weekDays = ['周五', '周六', '周日', '周一', '周二', '周三', '周四'];
  const eggSesamePattern = EGG_SESAME_SCHEDULE.pattern;

  // 肉量
  let meatAmount = standards.meatAmount;
  if (monthAge === 7) meatAmount = '6-8g';
  else if (monthAge === 8) meatAmount = '10-15g';
  else if (monthAge === 9) meatAmount = '15-25g';
  else if (monthAge === 10) meatAmount = '25-30g';
  else if (monthAge >= 11) meatAmount = '25-40g';

  // 如果用户没填试敏食物，使用月龄常见安全食物兜底
  const hasTestedFoods = profile.testedFoods && profile.testedFoods.length > 0;
  const noTestedFallback = !hasTestedFoods;

  for (let i = 0; i < 7; i++) {
    const dayPlan = {
      day: weekDays[i],
      grain: grains[i % Math.max(1, grains.length)]?.name || '大米粥',
      grainAmount: foodCalc.carbGrams + 'g',
      protein: proteins[0]?.name || '猪肉',
      proteinAmount: meatAmount,
      veg1: allVegWithCustom[(i * 2) % Math.max(1, allVegWithCustom.length)]?.name || '胡萝卜',
      veg1Amount: '10-15g',
      veg2: allVegWithCustom[(i * 2 + 1) % Math.max(1, allVegWithCustom.length)]?.name || '土豆',
      veg2Amount: '10-15g',
      fruit: fruits[i % Math.max(1, fruits.length)]?.name || '苹果',
      fruitAmount: '15-20g',
      eggOrSesame: '',
      healthNote: '',
      newFoodTag: ''
    };

    // 如果用户有已试敏食物，每天推荐一种新试敏食物
    if (hasTestedFoods) {
      const readyToTest = getAvailableFoods(monthAge, profile.testedFoods, profile.allergyFoods, profile.isAllergyProne, profile.dislikes)
        .filter(f => !f.tested && !f.disliked && f.category !== 'fruits' && f.category !== 'others');
      if (readyToTest.length > 0 && (i === 0 || i === 3)) {
        const newFood = readyToTest[i % readyToTest.length];
        dayPlan.newFoodTag = newFood.name + '（建议试敏）';
      }
    }

    // 蛋黄黑芝麻轮换
    const pattern = eggSesamePattern[i];
    const allergyNames = profile.allergyFoods.map(a => normalizeFoodName(a.name || a));
    if (pattern === '蛋黄' && !allergyNames.includes('蛋黄')) {
      dayPlan.eggOrSesame = '蛋黄1/2个';
    } else if (pattern === '黑芝麻' && !allergyNames.includes('黑芝麻')) {
      dayPlan.eggOrSesame = '黑芝麻1勺';
    } else {
      dayPlan.eggOrSesame = '—';
    }

    // 健康状态调整
    if (profile.healthStatus === 'sick') {
      dayPlan.healthNote = '生病期：清淡流食为主，暂停试敏，保证奶量';
      dayPlan.grain = '大米粥（稀）';
      dayPlan.protein = '减少肉量';
      dayPlan.newFoodTag = '';
    } else if (profile.healthStatus === 'recovering') {
      dayPlan.healthNote = '病愈恢复期：3-5天内不引入新食物，食量从少到多恢复';
      dayPlan.newFoodTag = '';
    }

    // 肠胃不好调整
    if (profile.digestion === 'poor') {
      dayPlan.healthNote += (dayPlan.healthNote ? '；' : '') + '肠胃较弱：食物更软烂，减量20%';
    }

    days.push(dayPlan);
  }

  // 生成备注
  const notes = [];
  if (foodCalc.milkEstimated) {
    notes.push(foodCalc.estimateNote);
  }
  if (substitutions.length > 0) {
    substitutions.forEach(s => {
      notes.push('已根据宝宝偏好，将' + s.from + '替换为' + s.to + '（' + s.reason + '）');
    });
  }
  notes.push('宝宝吃饱了或表现不吃了（扭头、闭嘴、推勺子），不要强喂。');
  if (noTestedFallback) {
    notes.push('您未填写已试敏食物，计划基于' + monthAge + '月龄常见安全食物生成。建议根据宝宝实际试敏情况更新，计划会更精准。');
  }
  if (profile.isAllergyProne) {
    notes.push('宝宝为过敏体质或不确定，已按敏宝标准配置：排除高风险食物，推荐更保守。');
  }
  if (profile.digestion === 'poor') {
    notes.push('宝宝肠胃较弱，食物建议更软烂，单次量酌减，少食多餐。');
  }

  // 食物分类分析
  const foodAnalysis = analyzeFoods(monthAge, profile.testedFoods, profile.allergyFoods, profile.isAllergyProne);

  return {
    age,
    monthAge,
    standards,
    foodCalc,
    days,
    notes,
    substitutions,
    availableFoods: available,
    testedCount: profile.testedFoods ? profile.testedFoods.length : 0,
    nextTestFoods: ROADMAP.filter(r => monthAge >= r.minMonth && r.status !== 'testing').slice(0, 3),
    foodAnalysis,
    noTestedFallback
  };
}

// ===== 7. 激活码验证（简化版，localStorage） =====
const VALID_CODES = {
  'XFT-TRIAL-001': { type: 'trial', name: '3次体验' },
  'XFT-TRIAL-002': { type: 'trial', name: '3次体验' },
  'XFT-TRIAL-003': { type: 'trial', name: '3次体验' },
  'XFT-MONTH-001': { type: 'monthly', name: '月会员' },
  'XFT-QUARTER-001': { type: 'quarterly', name: '季度会员' },
  'XFT-HALFYEAR-001': { type: 'halfyear', name: '半年会员' }
};

function verifyActivationCode(code) {
  code = code.trim().toUpperCase();
  const codeInfo = VALID_CODES[code];
  if (!codeInfo) {
    return { success: false, message: '激活码无效，请检查后重新输入' };
  }

  const usedCodes = JSON.parse(localStorage.getItem('xft_used_codes') || '[]');
  if (usedCodes.includes(code)) {
    return { success: false, message: '此激活码已被使用' };
  }

  usedCodes.push(code);
  localStorage.setItem('xft_used_codes', JSON.stringify(usedCodes));

  appState.activated = true;
  appState.membership = codeInfo.type;

  if (codeInfo.type === 'trial') {
    appState.freeGenerationsLeft = 3;
  } else {
    appState.freeGenerationsLeft = -1;
  }

  saveState();

  return { success: true, message: '激活成功！' + codeInfo.name + '已开启', type: codeInfo.type };
}

// ===== 8. 状态持久化 =====
function saveState() {
  localStorage.setItem('xft_state', JSON.stringify({
    activated: appState.activated,
    membership: appState.membership,
    freeGenerationsLeft: appState.freeGenerationsLeft,
    babyProfile: appState.babyProfile,
    hasReset: appState.hasReset,
    generationsUsed: appState.generationsUsed
  }));
}

function loadState() {
  const saved = localStorage.getItem('xft_state');
  if (saved) {
    const data = JSON.parse(saved);
    appState = { ...appState, ...data };
  }
}

// ===== 9. 自动联想组件 =====
function setupAutocomplete(input) {
  const wrap = document.createElement('div');
  wrap.className = 'food-input-wrap';
  input.parentNode.insertBefore(wrap, input);
  wrap.appendChild(input);

  const list = document.createElement('div');
  list.className = 'autocomplete-list';
  wrap.appendChild(list);

  let currentItems = [];
  let selectedIndex = -1;

  function showSuggestions(keyword) {
    const foods = searchFoods(keyword, 8);
    currentItems = foods;
    selectedIndex = -1;

    if (foods.length === 0) {
      list.style.display = 'none';
      return;
    }

    list.innerHTML = foods.map((food, idx) => {
      const monthText = food.minMonth + '月龄+';
      const riskText = food.allergyRisk === 'high' ? '高风险' : food.allergyRisk === 'medium' ? '中风险' : '低风险';
      return '<div class="autocomplete-item" data-idx="' + idx + '"><span class="food-main">' + food.name + '</span><span class="food-meta">' + monthText + ' · ' + riskText + '</span></div>';
    }).join('');

    list.style.display = 'block';

    list.querySelectorAll('.autocomplete-item').forEach(item => {
      item.addEventListener('click', function() {
        const idx = parseInt(this.dataset.idx);
        if (currentItems[idx]) {
          input.value = currentItems[idx].name;
          list.style.display = 'none';
        }
      });
    });
  }

  input.addEventListener('input', function() {
    const val = this.value.trim();
    if (val.length >= 1) {
      showSuggestions(val);
    } else {
      list.style.display = 'none';
    }
  });

  input.addEventListener('keydown', function(e) {
    if (currentItems.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      selectedIndex = Math.min(selectedIndex + 1, currentItems.length - 1);
      updateActiveItem();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      selectedIndex = Math.max(selectedIndex - 1, -1);
      updateActiveItem();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && currentItems[selectedIndex]) {
        input.value = currentItems[selectedIndex].name;
        list.style.display = 'none';
      }
    } else if (e.key === 'Escape') {
      list.style.display = 'none';
    }
  });

  function updateActiveItem() {
    list.querySelectorAll('.autocomplete-item').forEach((item, idx) => {
      if (idx === selectedIndex) item.classList.add('active');
      else item.classList.remove('active');
    });
  }

  document.addEventListener('click', function(e) {
    if (!wrap.contains(e.target)) {
      list.style.display = 'none';
    }
  });
}

function createFoodInput(type) {
  const div = document.createElement('div');
  if (type === 'tested') {
    div.className = 'dislike-item';
    div.innerHTML = '<input type="text" placeholder="食物名称，如：胡萝卜" class="tested-food-name form-input"><button type="button" class="btn-remove" onclick="this.parentElement.remove()">删除</button>';
  } else if (type === 'allergy') {
    div.className = 'allergy-item';
    div.innerHTML = '<input type="text" placeholder="食物名称，如：面粉" class="allergy-name form-input"><select class="allergy-reaction"><option value="">过敏反应</option><option value="红疹">红疹</option><option value="呕吐">呕吐</option><option value="腹泻">腹泻</option><option value="呼吸异常">呼吸异常</option><option value="其他">其他</option></select><button type="button" class="btn-remove" onclick="this.parentElement.remove()">删除</button>';
  } else if (type === 'dislike') {
    div.className = 'dislike-item';
    div.innerHTML = '<input type="text" placeholder="宝宝不爱吃的食物" class="dislike-name form-input"><button type="button" class="btn-remove" onclick="this.parentElement.remove()">删除</button>';
  }
  return div;
}

// ===== 10. 页面交互逻辑 =====
document.addEventListener('DOMContentLoaded', function() {
  loadState();

  // 导航点击
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      showPage(this.dataset.page);
    });
  });

  // Logo点击回首页
  document.getElementById('logo').addEventListener('click', function() {
    showPage('page-home');
  });

  // 激活码输入
  document.getElementById('btn-activate').addEventListener('click', function() {
    const code = document.getElementById('input-code').value;
    const result = verifyActivationCode(code);
    const msgEl = document.getElementById('activate-msg');

    if (result.success) {
      msgEl.className = 'msg msg-success';
      msgEl.textContent = result.message;
      msgEl.style.display = 'block';
      updateMembershipDisplay();
      setTimeout(() => {
        showPage('page-home');
        updateHomeDisplay();
      }, 1500);
    } else {
      msgEl.className = 'msg msg-error';
      msgEl.textContent = result.message;
      msgEl.style.display = 'block';
    }
  });

  // 激活码页的去升级按钮
  const btnGotoUpgrade = document.getElementById('btn-goto-upgrade');
  if (btnGotoUpgrade) {
    btnGotoUpgrade.addEventListener('click', function() {
      showPage('page-upgrade');
      updatePricingDisplay();
    });
  }

  // 升级会员页事件
  const btnApplyCoupon = document.getElementById('btn-apply-coupon');
  if (btnApplyCoupon) {
    btnApplyCoupon.addEventListener('click', applyCoupon);
  }

  const inputCoupon = document.getElementById('input-coupon');
  if (inputCoupon) {
    inputCoupon.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') applyCoupon();
    });
  }

  const btnGotoActivateFromUpgrade = document.getElementById('btn-goto-activate-from-upgrade');
  if (btnGotoActivateFromUpgrade) {
    btnGotoActivateFromUpgrade.addEventListener('click', function() {
      showPage('page-activate');
    });
  }

  // 开始使用
  document.getElementById('btn-start').addEventListener('click', function() {
    if (appState.activated) {
      showPage('page-input');
    } else {
      // 未激活用户先去免费体验（3次）
      showPage('page-input');
    }
  });

  // 已激活直接进入输入
  if (appState.activated) {
    updateHomeDisplay();
  }

  // 出生日期自动算月龄
  document.getElementById('input-birthdate').addEventListener('change', function() {
    const age = calcAge(this.value);
    const display = document.getElementById('age-display');
    if (age && age.months >= 6) {
      display.textContent = '宝宝月龄：' + age.months + '个月' + (age.weeks > 0 ? age.weeks + '周' : '');
      display.className = 'age-display show';
    } else if (age) {
      display.textContent = '宝宝月龄：' + age.months + '个月（本工具支持6-12月龄）';
      display.className = 'age-display show warn';
    }
  });

  // 喂养方式切换
  document.querySelectorAll('input[name="milkType"]').forEach(radio => {
    radio.addEventListener('change', function() {
      const milkAmountGroup = document.getElementById('milk-amount-group');
      if (this.value === 'breast') {
        milkAmountGroup.style.display = 'block';
      } else {
        milkAmountGroup.style.display = 'block';
      }
    });
  });

  // 奶量不确定提示
  document.getElementById('input-milkAmount').addEventListener('change', function() {
    const hint = document.getElementById('milk-uncertain-hint');
    if (this.value === '0' || this.value === '') {
      hint.style.display = 'block';
    } else {
      hint.style.display = 'none';
    }
  });

  // 每日餐次提示
  document.getElementById('input-meals').addEventListener('change', function() {
    const hint = document.getElementById('meals-hint');
    const hints = {
      '1': '6-7月龄建议1顿辅食',
      '2': '8-10月龄建议2顿辅食',
      '3': '11-12月龄建议3顿辅食'
    };
    hint.textContent = hints[this.value] || '';
    hint.style.display = this.value ? 'block' : 'none';
  });

  // 已试敏食物动态添加
  document.getElementById('btn-add-tested').addEventListener('click', function() {
    const container = document.getElementById('tested-list');
    const div = createFoodInput('tested');
    container.appendChild(div);
    setupAutocomplete(div.querySelector('input'));
  });

  // 过敏食物动态添加
  let allergyCount = 0;
  document.getElementById('btn-add-allergy').addEventListener('click', function() {
    allergyCount++;
    const container = document.getElementById('allergy-list');
    const div = createFoodInput('allergy');
    container.appendChild(div);
    setupAutocomplete(div.querySelector('input'));
  });

  // 食物偏好动态添加
  document.getElementById('btn-add-dislike').addEventListener('click', function() {
    const container = document.getElementById('dislike-list');
    const div = createFoodInput('dislike');
    container.appendChild(div);
    setupAutocomplete(div.querySelector('input'));
  });

  // 生成计划
  document.getElementById('btn-generate').addEventListener('click', function() {
    const profile = collectProfile();
    if (!profile) return;

    if (appState.freeGenerationsLeft === 0 && appState.membership === 'free') {
      alert('免费生成次数已用完，请升级会员继续使用');
      showPage('page-upgrade');
      updatePricingDisplay();
      return;
    }
    if (appState.freeGenerationsLeft === 0 && appState.membership === 'trial') {
      alert('3次体验已用完，升级月会员继续使用，只要12.9元！');
      showPage('page-upgrade');
      updatePricingDisplay();
      return;
    }

    if (appState.babyProfile && !appState.hasReset) {
      const birthDateChanged = appState.babyProfile.birthDate !== profile.birthDate;
      if (birthDateChanged) {
        if (!confirm('修改宝宝出生日期将重置宝宝档案。您只有一次重置机会，确认重置吗？')) {
          return;
        }
        appState.hasReset = true;
      }
    }

    appState.babyProfile = profile;

    const plan = generatePlan(profile);

    if (plan.error) {
      alert(plan.error);
      return;
    }

    // 检测未知食物并收集反馈
    const unknownInfo = detectUnknownFoods(profile.testedFoods, profile.allergyFoods);
    if (unknownInfo.hasUnknown) {
      collectUnknownFoodFeedback(unknownInfo);
      showUnknownFoodPrompt(unknownInfo);
    } else {
      const promptEl = document.getElementById('unknown-food-notice');
      if (promptEl) promptEl.style.display = 'none';
    }

    if (appState.freeGenerationsLeft > 0) {
      appState.freeGenerationsLeft--;
    }
    appState.generationsUsed++;
    saveState();
    updateMembershipDisplay();

    renderPlan(plan, profile);
    showPage('page-result');
  });

  // PDF打印
  document.getElementById('btn-print').addEventListener('click', function() {
    if (appState.membership === 'free') {
      alert('下载PDF为付费会员专属功能，升级会员后即可下载');
      showPage('page-upgrade');
      updatePricingDisplay();
      return;
    }
    window.print();
  });

  // 重新生成
  document.getElementById('btn-regenerate').addEventListener('click', function() {
    showPage('page-input');
  });

  // 重置宝宝信息
  document.getElementById('btn-reset-baby').addEventListener('click', function() {
    if (appState.hasReset) {
      alert('抱歉，宝宝信息只能重置一次，已使用过重置机会');
      return;
    }
    if (confirm('重置宝宝信息将清除当前宝宝的所有数据。您只有一次重置机会，确认重置吗？')) {
      appState.babyProfile = null;
      appState.hasReset = true;
      saveState();
      document.getElementById('form-profile').reset();
      showPage('page-input');
    }
  });

  // 反馈按钮 - 显示表单
  document.getElementById('btn-feedback').addEventListener('click', function() {
    const formArea = document.getElementById('feedback-form-area');
    const linkArea = document.getElementById('feedback-link-area');
    if (formArea) formArea.style.display = 'block';
    if (linkArea) linkArea.style.display = 'none';
    document.getElementById('feedback-modal').style.display = 'flex';
  });

  // 关于页的反馈按钮
  const btnFeedbackAbout = document.getElementById('btn-feedback-about');
  if (btnFeedbackAbout) {
    btnFeedbackAbout.addEventListener('click', function(e) {
      e.preventDefault();
      const formArea = document.getElementById('feedback-form-area');
      const linkArea = document.getElementById('feedback-link-area');
      if (formArea) formArea.style.display = 'block';
      if (linkArea) linkArea.style.display = 'none';
      document.getElementById('feedback-modal').style.display = 'flex';
    });
  }

  // 关闭反馈弹窗
  document.getElementById('btn-close-feedback').addEventListener('click', function() {
    document.getElementById('feedback-modal').style.display = 'none';
  });

  // 提交反馈
  document.getElementById('btn-submit-feedback').addEventListener('click', function() {
    const foodName = document.getElementById('feedback-food-name').value.trim();
    const category = document.getElementById('feedback-food-category').value;
    const babyAge = document.getElementById('feedback-baby-age').value.trim();
    const notes = document.getElementById('feedback-notes').value.trim();

    if (!foodName) {
      alert('请填写食物名称');
      return;
    }

    // 保存到localStorage
    let feedbackList = JSON.parse(localStorage.getItem('xft_feedback_list') || '[]');
    feedbackList.push({
      foodName, category, babyAge, notes,
      time: new Date().toISOString()
    });
    localStorage.setItem('xft_feedback_list', JSON.stringify(feedbackList));

    // 构建腾讯问卷链接（作者需替换为自己的问卷URL）
    // 腾讯问卷支持URL参数预填：https://wj.qq.com/s/问卷ID?food=xxx
    var surveyUrl = 'https://wj.qq.com/s/YOUR_SURVEY_ID?food=' + encodeURIComponent(foodName) + '&category=' + encodeURIComponent(category) + '&age=' + encodeURIComponent(babyAge) + '&notes=' + encodeURIComponent(notes);

    alert('反馈已记录！即将跳转到问卷页面完成提交。');
    window.open(surveyUrl, '_blank');
    document.getElementById('feedback-modal').style.display = 'none';
  });

  updateMembershipDisplay();
  updatePricingDisplay();
});

// ===== 收集表单数据 =====
function collectProfile() {
  const birthDate = document.getElementById('input-birthdate').value;
  if (!birthDate) {
    alert('请填写宝宝出生日期');
    return null;
  }

  const weight = parseFloat(document.getElementById('input-weight').value);
  if (!weight || weight < 3 || weight > 30) {
    alert('请填写宝宝体重（3-30kg）');
    return null;
  }

  const height = parseFloat(document.getElementById('input-height').value);
  if (!height || height < 40 || height > 120) {
    alert('请填写宝宝身高（40-120cm）');
    return null;
  }

  const milkType = document.querySelector('input[name="milkType"]:checked')?.value;
  if (!milkType) {
    alert('请选择喂养方式');
    return null;
  }

  const milkAmount = parseInt(document.getElementById('input-milkAmount').value) || 0;

  const texture = document.getElementById('input-texture').value;
  const meals = parseInt(document.getElementById('input-meals').value) || 1;

  // 收集已试敏食物
  const testedFoods = [];
  document.querySelectorAll('.tested-food-name').forEach(input => {
    const val = input.value.trim();
    if (val) testedFoods.push(val);
  });

  // 收集过敏食物
  const allergyFoods = [];
  document.querySelectorAll('.allergy-item').forEach(item => {
    const name = item.querySelector('.allergy-name').value.trim();
    const reaction = item.querySelector('.allergy-reaction').value;
    if (name) allergyFoods.push({ name, reaction });
  });

  // 过敏体质
  const isAllergyProne = document.querySelector('input[name="allergyProne"]:checked')?.value;
  if (!isAllergyProne) {
    alert('请选择宝宝是否过敏体质');
    return null;
  }

  // 肠胃情况
  const digestion = document.querySelector('input[name="digestion"]:checked')?.value;
  if (!digestion) {
    alert('请选择宝宝肠胃情况');
    return null;
  }

  // 健康状态
  const healthStatus = document.querySelector('input[name="healthStatus"]:checked')?.value;
  if (!healthStatus) {
    alert('请选择宝宝健康状态');
    return null;
  }

  // 食物偏好
  const dislikes = [];
  document.querySelectorAll('.dislike-name').forEach(input => {
    const val = input.value.trim();
    if (val) dislikes.push(val);
  });

  return {
    birthDate, weight, height, milkType, milkAmount,
    texture, meals, testedFoods, allergyFoods,
    isAllergyProne: isAllergyProne === 'yes' || isAllergyProne === 'unknown',
    digestion, healthStatus, dislikes
  };
}

// ===== 渲染计划结果 =====
function renderPlan(plan, profile) {
  // 宝宝信息摘要
  const ageText = plan.age.months + '个月' + (plan.age.weeks > 0 ? plan.age.weeks + '周' : '');
  document.getElementById('result-baby-info').innerHTML =
    '<span>月龄：' + ageText + '</span>' +
    '<span>体重：' + profile.weight + 'kg</span>' +
    '<span>身高：' + profile.height + 'cm</span>' +
    '<span>奶量：' + (plan.foodCalc.milkEstimated ? '约' + plan.foodCalc.actualMilkAmount + 'ml（估算）' : profile.milkAmount + 'ml') + '</span>';

  // 每日辅食量
  document.getElementById('result-daily-amount').innerHTML =
    '<div class="amount-card"><div class="amount-label">碳水主食</div><div class="amount-value">' + plan.foodCalc.carbGrams + 'g</div></div>' +
    '<div class="amount-card"><div class="amount-label">蛋白质</div><div class="amount-value">' + plan.foodCalc.proteinGrams + 'g</div></div>' +
    '<div class="amount-card"><div class="amount-label">蔬菜水果</div><div class="amount-value">' + plan.foodCalc.vegFruitGrams + 'g</div></div>' +
    '<div class="amount-card"><div class="amount-label">每日总热量</div><div class="amount-value">' + plan.foodCalc.totalCal + '千卡</div></div>';

  // 7天计划表格
  let tableHtml = '<table class="plan-table"><thead><tr>' +
    '<th>日期</th><th>碳水主食<br>' + plan.foodCalc.carbGrams + 'g</th>' +
    '<th>蛋白质<br>' + plan.standards.meatAmount + '</th><th>蛋/芝麻</th>' +
    '<th>蔬菜1<br>10-15g</th><th>蔬菜2<br>10-15g</th>' +
    '<th>下午水果<br>15-20g</th><th>备注</th>' +
    '</tr></thead><tbody>';

  plan.days.forEach((day, i) => {
    const newFoodHtml = day.newFoodTag ? '<br><span style="color:#b8860b;font-size:10px">' + day.newFoodTag + '</span>' : '';
    tableHtml += '<tr class="' + (i % 2 === 0 ? 'even' : 'odd') + '">' +
      '<td class="day-col">' + day.day + '</td>' +
      '<td>' + day.grain + '</td>' +
      '<td class="meat-cell">' + day.protein + '<br><span class="amount-note">' + day.proteinAmount + '</span></td>' +
      '<td class="egg-cell">' + day.eggOrSesame + '</td>' +
      '<td>' + day.veg1 + '</td>' +
      '<td>' + day.veg2 + '</td>' +
      '<td>' + day.fruit + newFoodHtml + '</td>' +
      '<td class="note-col">' + (day.healthNote || '—') + '</td>' +
      '</tr>';
  });

  tableHtml += '</tbody></table>';
  document.getElementById('result-plan-table').innerHTML = tableHtml;

  // 备注
  let notesHtml = '<ul class="notes-list">';
  plan.notes.forEach(note => {
    notesHtml += '<li>' + note + '</li>';
  });
  notesHtml += '</ul>';

  // 食物分析
  const analysis = plan.foodAnalysis;
  notesHtml += '<div class="tips-section"><h4>食物状态分析</h4>';
  notesHtml += '<div class="food-analysis">';

  notesHtml += '<div class="food-analysis-card safe"><h5>✅ 可安全食用（' + analysis.safe.length + '种）</h5>';
  if (analysis.safe.length === 0) notesHtml += '<span class="food-tag">暂无已试敏安全食物</span>';
  else analysis.safe.slice(0, 20).forEach(f => notesHtml += '<span class="food-tag">' + f.name + '</span>');
  if (analysis.safe.length > 20) notesHtml += '<span class="food-tag">...等' + analysis.safe.length + '种</span>';
  notesHtml += '</div>';

  notesHtml += '<div class="food-analysis-card test"><h5>🧪 建议试敏（' + analysis.readyToTest.length + '种）</h5>';
  if (analysis.readyToTest.length === 0) notesHtml += '<span class="food-tag">暂无可试敏食物</span>';
  else analysis.readyToTest.slice(0, 15).forEach(f => notesHtml += '<span class="food-tag" title="' + f.reason + '">' + f.name + '</span>');
  if (analysis.readyToTest.length > 15) notesHtml += '<span class="food-tag">...等' + analysis.readyToTest.length + '种</span>';
  notesHtml += '</div>';

  notesHtml += '<div class="food-analysis-card delay"><h5>⏳ 暂缓引入（' + analysis.delayed.length + '种）</h5>';
  if (analysis.delayed.length === 0) notesHtml += '<span class="food-tag">暂无</span>';
  else analysis.delayed.slice(0, 10).forEach(f => notesHtml += '<span class="food-tag" title="' + f.reason + '">' + f.name + '</span>');
  if (analysis.delayed.length > 10) notesHtml += '<span class="food-tag">...等' + analysis.delayed.length + '种</span>';
  notesHtml += '</div>';

  notesHtml += '<div class="food-analysis-card avoid"><h5>🚫 避免食用（' + analysis.avoid.length + '种）</h5>';
  if (analysis.avoid.length === 0) notesHtml += '<span class="food-tag">暂无</span>';
  else analysis.avoid.forEach(f => notesHtml += '<span class="food-tag" title="' + f.reason + '">' + f.name + '</span>');
  notesHtml += '</div>';

  notesHtml += '</div></div>';

  // 喂养提示
  notesHtml += '<div class="tips-section"><h4>喂养注意事项</h4><ul class="notes-list">';
  FEEDING_TIPS.forEach(tip => {
    notesHtml += '<li>' + tip + '</li>';
  });
  notesHtml += '</ul></div>';

  // 试敏路线图
  if (plan.nextTestFoods && plan.nextTestFoods.length > 0) {
    notesHtml += '<div class="tips-section"><h4>接下来的试敏建议</h4><ul class="notes-list">';
    plan.nextTestFoods.forEach(food => {
      notesHtml += '<li><b>' + food.name + '</b>（' + food.category + '）- ' + food.note + '</li>';
    });
    notesHtml += '</ul></div>';
  }

  // 三天法则说明
  notesHtml += '<div class="tips-section"><h4>试敏三天法则</h4>' +
    '<p class="rule-text">D1（1/4量）→ D2（1/2量）→ D3（全量），连续3天观察。两种新食物之间间隔至少2天。</p></div>';

  // 来源
  notesHtml += '<div class="tips-section"><h4>制定依据</h4><ul class="sources-list">';
  SOURCES.forEach(s => {
    notesHtml += '<li><b>' + s.name + '</b>：' + s.desc + '</li>';
  });
  notesHtml += '</ul></div>';

  // 免责声明
  notesHtml += '<div class="disclaimer">' + DISCLAIMER + '</div>';

  // 水印
  notesHtml += '<div class="watermark">小饭团辅食 | 个性化辅食搭配参考</div>';

  document.getElementById('result-notes').innerHTML = notesHtml;

  // PDF按钮状态
  const printBtn = document.getElementById('btn-print');
  if (appState.membership === 'free') {
    printBtn.textContent = '下载PDF（付费会员专属）';
    printBtn.classList.add('btn-locked');
  } else {
    printBtn.textContent = '下载PDF / 打印';
    printBtn.classList.remove('btn-locked');
  }
}

// ===== 更新会员状态显示 =====
function updateMembershipDisplay() {
  const el = document.getElementById('membership-status');
  if (!el) return;

  if (!appState.activated) {
    el.innerHTML = '<span class="membership-badge free">未激活</span>';
    return;
  }

  const labels = {
    trial: '体验版（剩余' + appState.freeGenerationsLeft + '次）',
    monthly: '月会员',
    quarterly: '季度会员',
    halfyear: '半年会员'
  };

  el.innerHTML = '<span class="membership-badge ' + appState.membership + '">' + (labels[appState.membership] || '会员') + '</span>';
}

function updateHomeDisplay() {
  const homeBtn = document.getElementById('btn-start');
  if (appState.activated) {
    homeBtn.textContent = appState.babyProfile ? '生成辅食计划' : '填写宝宝信息';
  }
}

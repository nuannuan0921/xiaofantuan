// ===== 小饭团辅食 - 核心逻辑 =====

// ===== 全局状态 =====
let appState = {
  activated: false,
  membership: 'free', // free, trial, monthly, quarterly, halfyear
  freeGenerationsLeft: 3,
  babyProfile: null,
  hasReset: false,
  generationsUsed: 0
};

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
  const foodCal = totalCal - milkCal;
  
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

// ===== 3. 食物筛选 =====
function getAvailableFoods(monthAge, testedFoods, allergyFoods, isAllergyProne, preferences) {
  const allFoods = [];
  
  Object.keys(SAFE_FOODS).forEach(category => {
    SAFE_FOODS[category].forEach(food => {
      if (food.minMonth > monthAge) return;
      
      // 检查是否在用户已试敏列表中
      const isTested = testedFoods.includes(food.name);
      if (!isTested && food.safe === false) return; // 正在试敏的食物不算安全
      
      // 检查是否过敏
      const isAllergic = allergyFoods.some(a => a.name === food.name);
      if (isAllergic) return;
      
      // 检查是否在偏好排除列表中
      const isDisliked = preferences && preferences.includes(food.name);
      
      allFoods.push({
        ...food,
        category,
        tested: isTested,
        disliked: isDisliked
      });
    });
  });
  
  // 过敏体质额外排除高风险食物
  if (isAllergyProne) {
    return allFoods.filter(f => f.allergyRisk !== 'high');
  }
  
  return allFoods;
}

// ===== 4. 同营养替代 =====
function findSubstitute(dislikedFood, availableFoods) {
  const original = availableFoods.find(f => f.name === dislikedFood) || 
    Object.values(SAFE_FOODS).flat().find(f => f.name === dislikedFood);
  if (!original) return null;
  
  // 找同类别+同营养的食物
  const substitute = availableFoods.find(f => 
    f.name !== dislikedFood &&
    f.nutrients.some(n => original.nutrients.includes(n))
  );
  
  return substitute;
}

// ===== 5. 辅食计划生成引擎 =====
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
  
  // 蔬菜和根茎合并为"蔬菜类"
  const allVeg = [...vegetables, ...roots];
  
  // 处理不喜欢的食物替代
  const substitutions = [];
  if (profile.dislikes && profile.dislikes.length > 0) {
    profile.dislikes.forEach(disliked => {
      const sub = findSubstitute(disliked, available);
      if (sub) {
        substitutions.push({ from: disliked, to: sub.name, reason: '同营养替代' });
      }
    });
  }
  
  // 生成7天计划
  const days = [];
  const weekDays = ['周五', '周六', '周日', '周一', '周二', '周三', '周四'];
  
  // 蛋黄黑芝麻轮换
  const eggSesamePattern = EGG_SESAME_SCHEDULE.pattern;
  
  // 肉量（根据月龄和渐进表）
  let meatAmount = standards.meatAmount;
  if (monthAge === 7) meatAmount = '6-8g';
  else if (monthAge === 8) meatAmount = '10-15g';
  else if (monthAge === 9) meatAmount = '15-25g';
  else if (monthAge === 10) meatAmount = '25-30g';
  else if (monthAge >= 11) meatAmount = '25-40g';
  
  for (let i = 0; i < 7; i++) {
    const dayPlan = {
      day: weekDays[i],
      grain: grains[i % Math.max(1, grains.length)]?.name || '大米粥',
      grainAmount: foodCalc.carbGrams + 'g',
      protein: proteins[0]?.name || '猪肉',
      proteinAmount: meatAmount,
      veg1: allVeg[(i * 2) % Math.max(1, allVeg.length)]?.name || '胡萝卜',
      veg1Amount: '10-15g',
      veg2: allVeg[(i * 2 + 1) % Math.max(1, allVeg.length)]?.name || '土豆',
      veg2Amount: '10-15g',
      fruit: fruits[i % Math.max(1, fruits.length)]?.name || '苹果',
      fruitAmount: '15-20g',
      eggOrSesame: '',
      healthNote: ''
    };
    
    // 蛋黄黑芝麻轮换
    const pattern = eggSesamePattern[i];
    if (pattern === '蛋黄' && !profile.allergyFoods.some(a => a.name === '蛋黄')) {
      dayPlan.eggOrSesame = '蛋黄1/2个';
    } else if (pattern === '黑芝麻' && !profile.allergyFoods.some(a => a.name === '黑芝麻')) {
      dayPlan.eggOrSesame = '黑芝麻1勺';
    } else {
      dayPlan.eggOrSesame = '—';
    }
    
    // 健康状态调整
    if (profile.healthStatus === 'sick') {
      dayPlan.healthNote = '生病期：清淡流食为主，暂停试敏，保证奶量';
      dayPlan.grain = '大米粥（稀）';
      dayPlan.protein = '减少肉量';
    } else if (profile.healthStatus === 'recovering') {
      dayPlan.healthNote = '病愈恢复期：3-5天内不引入新食物，食量从少到多恢复';
    }
    
    // 肠胃不好调整
    if (profile.digestion === 'poor') {
      dayPlan.healthNote += (dayPlan.healthNote ? '；' : '') + '肠胃较弱：食物更软烂，减量20%，选易消化食材';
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
      notes.push('已根据宝宝偏好，将' + s.from + '替换为' + s.to + '（同营养替代）');
    });
  }
  notes.push('宝宝吃饱了或表现不吃了（扭头、闭嘴、推勺子），不要强喂。');
  if (profile.isAllergyProne) {
    notes.push('宝宝为过敏体质，已按敏宝标准配置：排除高风险食物，试敏间隔延长。');
  }
  if (profile.digestion === 'poor') {
    notes.push('宝宝肠胃较弱，食物建议更软烂，单次量酌减，少食多餐。');
  }
  
  return {
    age,
    monthAge,
    standards,
    foodCalc,
    days,
    notes,
    substitutions,
    availableFoods: available,
    testedCount: profile.testedFoods.length,
    nextTestFoods: ROADMAP.filter(r => monthAge >= r.minMonth && r.status !== 'testing').slice(0, 3)
  };
}

// ===== 6. 激活码验证（简化版，localStorage） =====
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
  
  // 检查是否已被使用（localStorage）
  const usedCodes = JSON.parse(localStorage.getItem('xft_used_codes') || '[]');
  if (usedCodes.includes(code)) {
    return { success: false, message: '此激活码已被使用' };
  }
  
  // 激活成功
  usedCodes.push(code);
  localStorage.setItem('xft_used_codes', JSON.stringify(usedCodes));
  
  appState.activated = true;
  appState.membership = codeInfo.type;
  
  if (codeInfo.type === 'trial') {
    appState.freeGenerationsLeft = 3;
  } else {
    appState.freeGenerationsLeft = -1; // 无限
  }
  
  saveState();
  
  return { success: true, message: '激活成功！' + codeInfo.name + '已开启', type: codeInfo.type };
}

// ===== 7. 状态持久化 =====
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

// ===== 8. 页面交互逻辑 =====
document.addEventListener('DOMContentLoaded', function() {
  loadState();
  
  // 页面切换
  function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');
    window.scrollTo(0, 0);
  }
  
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
  
  // 开始使用
  document.getElementById('btn-start').addEventListener('click', function() {
    if (appState.activated) {
      showPage('page-input');
    } else {
      showPage('page-activate');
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
      const milkUncertainHint = document.getElementById('milk-uncertain-hint');
      if (this.value === 'breast') {
        milkAmountGroup.style.display = 'block';
        document.getElementById('milk-uncertain-option').style.display = 'inline';
      } else {
        milkAmountGroup.style.display = 'block';
        document.getElementById('milk-uncertain-option').style.display = 'none';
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
  
  // 已试敏食物勾选
  renderTestedFoods();
  
  // 过敏食物动态添加
  let allergyCount = 0;
  document.getElementById('btn-add-allergy').addEventListener('click', function() {
    allergyCount++;
    const container = document.getElementById('allergy-list');
    const div = document.createElement('div');
    div.className = 'allergy-item';
    div.innerHTML = `
      <input type="text" placeholder="食物名称" class="allergy-name" list="food-list">
      <select class="allergy-reaction">
        <option value="">过敏反应</option>
        <option value="红疹">红疹</option>
        <option value="呕吐">呕吐</option>
        <option value="腹泻">腹泻</option>
        <option value="呼吸异常">呼吸异常</option>
        <option value="其他">其他</option>
      </select>
      <button type="button" class="btn-remove" onclick="this.parentElement.remove()">删除</button>
    `;
    container.appendChild(div);
  });
  
  // 食物偏好动态添加
  document.getElementById('btn-add-dislike').addEventListener('click', function() {
    const container = document.getElementById('dislike-list');
    const div = document.createElement('div');
    div.className = 'dislike-item';
    div.innerHTML = `
      <input type="text" placeholder="宝宝不爱吃的食物" class="dislike-name" list="food-list">
      <button type="button" class="btn-remove" onclick="this.parentElement.remove()">删除</button>
    `;
    container.appendChild(div);
  });
  
  // 生成计划
  document.getElementById('btn-generate').addEventListener('click', function() {
    // 收集表单数据
    const profile = collectProfile();
    if (!profile) return;
    
    // 检查生成次数
    if (appState.freeGenerationsLeft === 0 && appState.membership === 'free') {
      alert('免费生成次数已用完，请升级会员继续使用');
      showPage('page-activate');
      return;
    }
    if (appState.freeGenerationsLeft === 0 && appState.membership === 'trial') {
      alert('3次体验已用完，升级月会员继续使用，只要12.9元！');
      showPage('page-activate');
      return;
    }
    
    // 检查是否已有宝宝信息且未重置
    if (appState.babyProfile && !appState.hasReset) {
      const birthDateChanged = appState.babyProfile.birthDate !== profile.birthDate;
      if (birthDateChanged) {
        if (!confirm('修改宝宝出生日期将重置宝宝档案。您只有一次重置机会，确认重置吗？')) {
          return;
        }
        appState.hasReset = true;
      }
    }
    
    // 保存宝宝信息
    appState.babyProfile = profile;
    
    // 生成计划
    const plan = generatePlan(profile);
    
    if (plan.error) {
      alert(plan.error);
      return;
    }
    
    // 扣减生成次数
    if (appState.freeGenerationsLeft > 0) {
      appState.freeGenerationsLeft--;
    }
    appState.generationsUsed++;
    saveState();
    updateMembershipDisplay();
    
    // 渲染结果
    renderPlan(plan, profile);
    showPage('page-result');
  });
  
  // PDF打印
  document.getElementById('btn-print').addEventListener('click', function() {
    if (appState.membership === 'free') {
      alert('下载PDF为付费会员专属功能，请先激活会员码');
      showPage('page-activate');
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
      // 清空表单
      document.getElementById('form-profile').reset();
      showPage('page-input');
    }
  });
  
  // 反馈按钮
  document.getElementById('btn-feedback').addEventListener('click', function() {
    document.getElementById('feedback-modal').style.display = 'flex';
  });
  
  document.getElementById('btn-close-feedback').addEventListener('click', function() {
    document.getElementById('feedback-modal').style.display = 'none';
  });
  
  updateMembershipDisplay();
});

// ===== 渲染已试敏食物勾选 =====
function renderTestedFoods() {
  const container = document.getElementById('tested-foods');
  if (!container) return;
  
  const categories = [
    { key: 'grains', label: '碳水主食', foods: SAFE_FOODS.grains },
    { key: 'vegetables', label: '蔬菜（叶菜）', foods: SAFE_FOODS.vegetables },
    { key: 'roots', label: '根茎类', foods: SAFE_FOODS.roots },
    { key: 'proteins', label: '蛋白质肉类', foods: SAFE_FOODS.proteins },
    { key: 'fruits', label: '水果', foods: SAFE_FOODS.fruits },
    { key: 'others', label: '其他', foods: SAFE_FOODS.others }
  ];
  
  let html = '';
  categories.forEach(cat => {
    html += '<div class="food-category"><div class="food-category-title">' + cat.label + '</div><div class="food-checkboxes">';
    cat.foods.forEach(food => {
      const safeLabel = food.safe === false ? ' <span class="testing-tag">试敏中</span>' : '';
      html += '<label class="food-checkbox"><input type="checkbox" value="' + food.name + '" class="tested-food-check">' + food.name + safeLabel + '</label>';
    });
    html += '</div></div>';
  });
  
  container.innerHTML = html;
}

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
  document.querySelectorAll('.tested-food-check:checked').forEach(cb => {
    testedFoods.push(cb.value);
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
    const rowClass = i % 2 === 0 ? 'even' : 'odd';
    tableHtml += '<tr class="' + rowClass + '">' +
      '<td class="day-col">' + day.day + '</td>' +
      '<td>' + day.grain + '</td>' +
      '<td class="meat-cell">' + day.protein + '<br><span class="amount-note">' + day.proteinAmount + '</span></td>' +
      '<td class="egg-cell">' + day.eggOrSesame + '</td>' +
      '<td>' + day.veg1 + '</td>' +
      '<td>' + day.veg2 + '</td>' +
      '<td>' + day.fruit + '</td>' +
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
      notesHtml += '<li><b>' + food.name + '</b>（' + food.category + '）- ' + food.note + '，风险等级：' + food.risk + '</li>';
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

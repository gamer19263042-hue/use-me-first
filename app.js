(() => {
  'use strict';

  const STORAGE_KEY = 'use_me_first_v2_state';
  const FOODS = window.UMF_FOODS || [];
  const FOOD_MAP = window.UMF_FOOD_MAP || {};
  const CATEGORIES = window.UMF_CATEGORIES || ['All'];
  const RECIPES = window.UMF_RECIPES || [];

  const EQUIPMENT_LIST = [
    { id: 'stovetop', name: 'Stovetop & Skillet', desc: 'Burner, pan, or saucepan' },
    { id: 'oven', name: 'Oven / Sheet Pan', desc: 'Roasting and baking' },
    { id: 'airfryer', name: 'Air Fryer', desc: 'Fast crispy convection heat' },
    { id: 'pressure', name: 'Pressure Cooker', desc: 'Instant Pot or multi-cooker' },
    { id: 'blender', name: 'Blender', desc: 'Smoothies and pureed soups' },
    { id: 'toaster', name: 'Toaster', desc: 'Bread, bagels, and sourdough' }
  ];

  const ALLERGY_LIST = ['Dairy', 'Eggs', 'Gluten', 'Tree Nuts', 'Soy'];
  const RECIPE_CATS = ['All', 'Breakfast', 'Lunch', 'Bowls', 'Dinner', 'Soup', 'Snack'];

  // Starter items drawn directly from the 114-food catalog (user can clear or replace with their own scan!)
  const STARTER_IDS = [
    ['spinach', 1], ['strawberries', 1], ['chicken', 2], ['avocado', 2],
    ['yogurt', 4], ['eggs', 7], ['oatmilk', 8], ['salsa', 10]
  ];

  function makeStarterItems() {
    return STARTER_IDS.map(([id, days]) => {
      const f = FOOD_MAP[id];
      return { ...f, daysLeft: days, frozen: false };
    });
  }

  function safeStorageGet(key) {
    try { return window.localStorage ? window.localStorage.getItem(key) : null; } catch { return null; }
  }
  function safeStorageSet(key, val) {
    try { if (window.localStorage) window.localStorage.setItem(key, val); } catch { /* ignore */ }
  }
  function safeStorageRemove(key) {
    try { if (window.localStorage) window.localStorage.removeItem(key); } catch { /* ignore */ }
  }

  const DEFAULT_DATA = () => ({
    onboarded: false,
    onboardingStep: 0,
    settings: {
      tempUnit: 'C',
      weightUnit: 'kg',
      currency: 'CAD',
      alertTime: '17:00',
      allergies: [],
      dietDefault: 'Any',
      visionApiUrl: ''
    },
    equipment: ['stovetop', 'oven', 'blender', 'toaster'],
    items: [],
    restock: [],
    history: { savedTotal: 0, itemsRescued: 0, streakDays: 0, kgPrevented: 0, weeklyBars: [], log: {} }
  });

  function loadPersisted() {
    try {
      const raw = safeStorageGet(STORAGE_KEY);
      if (!raw) return DEFAULT_DATA();
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_DATA(),
        ...parsed,
        settings: { ...DEFAULT_DATA().settings, ...(parsed.settings || {}) },
        history: { ...DEFAULT_DATA().history, ...(parsed.history || {}) }
      };
    } catch {
      return DEFAULT_DATA();
    }
  }

  let data = loadPersisted();

  const ui = {
    activeTab: 'fridge',
    fridgeView: 'list',
    filter: 'all',
    searchQuery: '',
    recipeCategory: 'All',
    recipeSearch: '',
    dietFilter: data.settings.dietDefault || 'Any',
    onlyMyKitchen: false,
    onlyHaveIngredients: false,
    onlyReadyRecipes: false,
    // Scanner state
    scanMode: 'photo', // photo | catalog
    scanStep: 'capture', // capture | review
    cameraActive: false,
    cameraStream: null,
    cameraError: '',
    capturedPhotoUrl: null,
    capturedDataBase64: null,
    visionStatus: '',
    visionBusy: false,
    pickerQuery: '',
    pickerCategory: 'All',
    pickedFoodIds: [],
    rouletteIdx: 0,
    undoSnapshot: null,
    snackTimer: null,
    deferredInstallPrompt: null,
    cook: { active: false, recipeId: null, stepIdx: 0, timerRemaining: 0, timerRunning: false, timerInterval: null }
  };

  function save() {
    try { safeStorageSet(STORAGE_KEY, JSON.stringify(data)); } catch { /* ignore quota */ }
  }

  const $ = (s) => document.querySelector(s);

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function money(n) {
    const prefix = data.settings.currency === 'CAD' ? 'CA$' : '$';
    return prefix + Number(n).toFixed(2);
  }

  function formatWeight(kg) {
    return data.settings.weightUnit === 'lb'
      ? `${(kg * 2.20462).toFixed(1)} lb`
      : `${kg.toFixed(1)} kg`;
  }

  function itemTemp(item) {
    return data.settings.tempUnit === 'F' ? item.tempF : item.tempC;
  }

  function formatFutureDate(daysFromNow) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + daysFromNow);
    return d.toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' });
  }

  function formatToday() {
    return new Date().toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' });
  }

  function catClass(cat) {
    if (cat === 'Fruits' || cat === 'Vegetables') return 'cat-produce';
    if (cat === 'Meat & Protein') return 'cat-meat';
    if (cat === 'Dairy & Eggs') return 'cat-dairy';
    if (cat === 'Snacks & Dips' || cat === 'Sauces & Condiments') return 'cat-snack';
    if (cat === 'Deli & Breads') return 'cat-deli';
    if (cat === 'Drinks') return 'cat-drink';
    return 'cat-leftover';
  }

  function foodInitials(name) {
    const parts = String(name).trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function renderThumb(item, sizeCls = 'item-thumb') {
    if (item.img) {
      return `<div class="${sizeCls}"><img src="${item.img}" alt="${esc(item.name)}" loading="lazy" /></div>`;
    }
    return `<div class="${sizeCls} ${catClass(item.category)}">${esc(foodInitials(item.name))}</div>`;
  }

  const dayKey = (ago = 0) => { const d = new Date(); d.setDate(d.getDate() - ago); return d.toLocaleDateString('en-CA'); };
  const isExpired = (i) => !i.frozen && i.daysLeft < 0 && i.labelType !== 'BEST BEFORE';

  // Age the fridge by calendar days and derive the chart and streak from real actions.
  function refresh() {
    const today = dayKey();
    const passed = data.asOf ? Math.max(0, Math.round((new Date(today) - new Date(data.asOf)) / 864e5)) : 0;
    if (passed) data.items.forEach((i) => { if (!i.frozen) i.daysLeft -= passed; });
    if (data.asOf !== today) { data.asOf = today; save(); }
    const log = data.history.log || (data.history.log = {});
    data.history.weeklyBars = [6, 5, 4, 3, 2, 1, 0].map((n) => ({ day: 'SMTWTFS'[new Date(dayKey(n) + 'T12:00').getDay()], val: log[dayKey(n)] || 0 }));
    let n = dayKey() in log ? 0 : 1, streak = 0;
    while (dayKey(n) in log) { streak++; n++; }
    data.history.streakDays = streak;
  }

  function record(value) {
    const log = data.history.log || (data.history.log = {});
    log[dayKey()] = (log[dayKey()] || 0) + value;
  }

  function urgencyMeta(item) {
    if (isExpired(item)) return { label: 'Past date, discard', cls: 'badge-danger', barColor: '#b91c1c', pct: 100 };
    if (!item.frozen && item.daysLeft < 0) return { label: 'Past best before', cls: 'badge-warn', barColor: '#b45309', pct: 90 };
    if (item.frozen) return { label: 'Frozen', cls: 'badge-freeze', barColor: '#0369a1', pct: 12 };
    if (item.daysLeft <= 1) return { label: item.daysLeft <= 0 ? 'Use today' : '1 day left', cls: 'badge-danger', barColor: '#b91c1c', pct: 94 };
    if (item.daysLeft <= 3) return { label: `${item.daysLeft} days left`, cls: 'badge-warn', barColor: '#b45309', pct: item.daysLeft === 2 ? 70 : 52 };
    return { label: `${item.daysLeft} days left`, cls: 'badge-fresh', barColor: '#1f4a3a', pct: Math.max(12, 42 - item.daysLeft * 1.5) };
  }

  function hasRequiredEquipment(recipe) {
    if (!recipe.equipment || recipe.equipment.length === 0) return true;
    if (recipe.equipment.every((eq) => data.equipment.includes(eq))) return true;
    if (recipe.altEquipment && recipe.altEquipment.some((eq) => data.equipment.includes(eq))) {
      return data.equipment.includes('stovetop') || recipe.equipment.length === 1;
    }
    return false;
  }

  function missingEquipmentNames(recipe) {
    if (hasRequiredEquipment(recipe)) return [];
    return (recipe.equipment || []).filter((eq) => !data.equipment.includes(eq)).map((id) => {
      const f = EQUIPMENT_LIST.find((e) => e.id === id);
      return f ? f.name.split(' / ')[0].split(' & ')[0] : id;
    });
  }

  function recipeAllergyHits(recipe) {
    if (!data.settings.allergies.length) return [];
    return (recipe.allergens || []).filter((a) => data.settings.allergies.includes(a));
  }

  function computeRecipeMatch(recipe) {
    const matched = [];
    const missingIds = [];
    for (const fid of recipe.fridgeIds) {
      const found = data.items.filter((x) => !isExpired(x)).find((i) => i.id === fid);
      if (found) matched.push(found);
      else missingIds.push(fid);
    }
    const urgentCount = matched.filter((i) => !i.frozen && i.daysLeft <= 2).length;
    const pct = recipe.fridgeIds.length ? Math.round((matched.length / recipe.fridgeIds.length) * 100) : 0;
    const savedValue = matched.reduce((s, i) => s + i.value, 0);
    return { matched, missingIds, urgentCount, pct, savedValue };
  }

  function showSnack(message, canUndo = false) {
    const root = $('#snack-root');
    if (ui.snackTimer) clearTimeout(ui.snackTimer);
    root.innerHTML = `
      <div class="snackbar">
        <span>${message}</span>
        ${canUndo ? `<button id="snack-undo-btn" type="button" class="snackbar-undo">Undo</button>` : ''}
      </div>
    `;
    if (canUndo) {
      const btn = $('#snack-undo-btn');
      if (btn) btn.onclick = () => {
        if (ui.undoSnapshot) {
          data.items = ui.undoSnapshot.items;
          data.history = ui.undoSnapshot.history;
          ui.undoSnapshot = null;
          save();
          root.innerHTML = '';
          render(true);
          showSnack('Undone');
        }
      };
    }
    ui.snackTimer = setTimeout(() => { root.innerHTML = ''; }, canUndo ? 4500 : 2600);
  }

  function addToRestock(name, note = 'Running low') {
    if (data.restock.some((r) => r.name.toLowerCase() === name.toLowerCase())) {
      showSnack(`${esc(name)} is already on Restock`);
      return;
    }
    data.restock.unshift({ id: 'r-' + Date.now() + Math.random(), name, note, checked: false });
    save();
    updateChrome();
    showSnack(`Added ${esc(name)} to Restock`);
  }

  // ---------- Live Phone Camera Management ----------
  function stopCamera() {
    if (ui.cameraStream) {
      ui.cameraStream.getTracks().forEach((t) => t.stop());
      ui.cameraStream = null;
    }
    ui.cameraActive = false;
  }

  async function startLiveCamera() {
    ui.cameraError = '';
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      ui.cameraError = 'Live camera unavailable here. Use "Take / Upload Photo" below.';
      render(true);
      return;
    }
    try {
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false
      });
      ui.cameraStream = stream;
      ui.cameraActive = true;
      ui.capturedPhotoUrl = null;
      ui.visionStatus = '';
      render(true);
      const vid = $('#live-camera-video');
      if (vid) {
        vid.srcObject = stream;
        await vid.play().catch(() => {});
      }
    } catch (err) {
      ui.cameraActive = false;
      ui.cameraError = err && err.name === 'NotAllowedError'
        ? 'Camera permission denied. Allow camera access or upload a photo.'
        : 'Could not open rear camera. Use "Take / Upload Photo" instead.';
      render(true);
    }
  }

  function captureLiveFrame() {
    const vid = $('#live-camera-video');
    const canvas = $('#capture-canvas');
    if (!vid || !canvas || !vid.videoWidth) return;
    const scale = Math.min(1, 960 / vid.videoWidth);
    canvas.width = Math.round(vid.videoWidth * scale);
    canvas.height = Math.round(vid.videoHeight * scale);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
    ui.capturedPhotoUrl = dataUrl;
    ui.capturedDataBase64 = dataUrl.split(',')[1];
    stopCamera();
    ui.scanStep = 'review';
    ui.visionStatus = data.settings.visionApiUrl
      ? 'Photo captured. Tap Auto-Detect or confirm items below.'
      : 'Select only the foods actually in your fridge below.';
    render(false);
  }

  async function runVisionBackend() {
    const url = (data.settings.visionApiUrl || '').trim();
    if (!url || !ui.capturedDataBase64) {
      showSnack('Configure a Vision API URL in Settings first.');
      return;
    }
    ui.visionBusy = true;
    ui.visionStatus = 'Analyzing your fridge photo...';
    render(true);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: ui.capturedDataBase64,
          mimeType: 'image/jpeg',
          catalogIds: FOODS.map((f) => ({ id: f.id, name: f.name, category: f.category }))
        })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const ids = Array.isArray(json.itemIds)
        ? json.itemIds.filter((id) => Boolean(FOOD_MAP[id]))
        : [];
      if (ids.length) {
        ui.pickedFoodIds = Array.from(new Set([...ui.pickedFoodIds, ...ids]));
        ui.visionStatus = `Detected ${ids.length} item${ids.length === 1 ? '' : 's'}. Review below before adding.`;
      } else {
        ui.visionStatus = 'No known items returned. Select items manually below.';
      }
    } catch (err) {
      ui.visionStatus = `Vision request failed (${esc(err.message)}). Pick items manually below.`;
    } finally {
      ui.visionBusy = false;
      render(true);
    }
  }

  function upsertFoodById(id) {
    const tpl = FOOD_MAP[id];
    if (!tpl) return 'skipped';
    const existingIdx = data.items.findIndex((i) => i.id === id);
    if (existingIdx !== -1) {
      data.items[existingIdx].daysLeft = tpl.daysLeft;
      data.items[existingIdx].frozen = false;
      data.items[existingIdx].openedStatus = 'Refreshed today';
      save();
      return 'merged';
    }
    data.items.unshift({ ...tpl, frozen: false, openedStatus: 'Added today' });
    save();
    return 'added';
  }

  function updateChrome() {
    const shell = $('#app-shell');
    shell.classList.remove('scan-mode');

    const urgentCount = data.items.filter((i) => !i.frozen && i.daysLeft <= 1).length;
    const dot = $('#nav-urgent-dot');
    if (dot) dot.style.display = urgentCount > 0 ? 'block' : 'none';

    const unchecked = data.restock.filter((r) => !r.checked).length;
    const badge = $('#nav-list-badge');
    if (badge) {
      if (unchecked > 0) { badge.textContent = unchecked; badge.classList.remove('hidden'); }
      else badge.classList.add('hidden');
    }

    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === ui.activeTab);
    });
  }

  // ---------- Onboarding ----------
  function renderOnboarding() {
    const ov = $('#onboarding-overlay');
    if (data.onboarded) { ov.classList.add('hidden'); return; }
    ov.classList.remove('hidden');

    const step = data.onboardingStep;
    let body = '';
    if (step === 0) {
      body = `
        <div><span class="badge badge-fresh">Step 1 of 3</span><h2 class="screen-title" style="margin-top:8px;">What equipment do you have?</h2><p class="screen-sub">All 50 recipes adapt to the appliances you actually own.</p></div>
        <div class="list-stack">
          ${EQUIPMENT_LIST.map((eq) => {
            const on = data.equipment.includes(eq.id);
            return `<button data-ob-equip="${eq.id}" type="button" class="option-row ${on ? 'active' : ''}"><div><div style="font-weight:600;">${esc(eq.name)}</div><div style="font-size:12px;color:#71717a;">${esc(eq.desc)}</div></div><span class="check-box ${on ? 'on' : ''}">✓</span></button>`;
          }).join('')}
        </div>`;
    } else if (step === 1) {
      body = `
        <div><span class="badge badge-fresh">Step 2 of 3</span><h2 class="screen-title" style="margin-top:8px;">Allergy alerts</h2><p class="screen-sub">Recipes containing these will display a clear warning banner.</p></div>
        <div class="list-stack">
          ${ALLERGY_LIST.map((a) => {
            const on = data.settings.allergies.includes(a);
            return `<button data-ob-allergy="${a}" type="button" class="option-row ${on ? 'active' : ''}"><span style="font-weight:600;">${esc(a)}</span><span class="check-box ${on ? 'on' : ''}">✓</span></button>`;
          }).join('')}
        </div>`;
    } else {
      body = `
        <div><span class="badge badge-fresh">Step 3 of 3</span><h2 class="screen-title" style="margin-top:8px;">Units &amp; reminders</h2><p class="screen-sub">Saved locally on your device. Editable anytime in Settings.</p></div>
        <div class="info-box"><label class="field-label">Daily dinner rescue time</label><input id="ob-alert-time" type="time" value="${esc(data.settings.alertTime)}" class="field-input" /></div>
        <div class="grid-3">
          <button data-ob-unit="tempUnit" data-val="C" type="button" class="option-row ${data.settings.tempUnit === 'C' ? 'active' : ''}" style="justify-content:center;font-weight:600;">°C</button>
          <button data-ob-unit="weightUnit" data-val="kg" type="button" class="option-row ${data.settings.weightUnit === 'kg' ? 'active' : ''}" style="justify-content:center;font-weight:600;">kg</button>
          <button data-ob-unit="currency" data-val="CAD" type="button" class="option-row ${data.settings.currency === 'CAD' ? 'active' : ''}" style="justify-content:center;font-weight:600;">CAD</button>
        </div>
        <div class="grid-3">
          <button data-ob-unit="tempUnit" data-val="F" type="button" class="option-row ${data.settings.tempUnit === 'F' ? 'active' : ''}" style="justify-content:center;font-weight:600;">°F</button>
          <button data-ob-unit="weightUnit" data-val="lb" type="button" class="option-row ${data.settings.weightUnit === 'lb' ? 'active' : ''}" style="justify-content:center;font-weight:600;">lb</button>
          <button data-ob-unit="currency" data-val="USD" type="button" class="option-row ${data.settings.currency === 'USD' ? 'active' : ''}" style="justify-content:center;font-weight:600;">USD</button>
        </div>
        <div class="info-box warn"><strong>Food-safety note:</strong> Shelf-life estimates follow general Health Canada / USDA guidance and never replace printed manufacturer dates or your own inspection.</div>`;
    }

    ov.innerHTML = `
      <div style="padding:max(18px,env(safe-area-inset-top)) 18px 10px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--border);background:var(--surface);">
        <div class="brand-mark"><img src="./icons/icon-192.png" alt="" class="brand-icon" /><span>Use Me First</span></div>
        <button id="ob-skip-btn" type="button" style="font-size:12px;font-weight:600;color:var(--muted);">Skip</button>
      </div>
      <div class="main-scroll" style="padding:16px 18px;display:flex;flex-direction:column;gap:14px;">${body}</div>
      <div style="padding:12px 18px max(22px,env(safe-area-inset-bottom));border-top:1px solid var(--border);display:flex;gap:8px;background:var(--surface);">
        ${step > 0 ? `<button id="ob-back-btn" type="button" class="btn-outline">Back</button>` : ''}
        <button id="ob-next-btn" type="button" class="btn-primary full-w">${step < 2 ? 'Continue' : 'Get Started'}</button>
      </div>
    `;

    ov.querySelectorAll('[data-ob-equip]').forEach((el) => {
      el.onclick = () => {
        const id = el.dataset.obEquip;
        data.equipment = data.equipment.includes(id) ? data.equipment.filter((x) => x !== id) : [...data.equipment, id];
        save(); renderOnboarding();
      };
    });
    ov.querySelectorAll('[data-ob-allergy]').forEach((el) => {
      el.onclick = () => {
        const a = el.dataset.obAllergy;
        data.settings.allergies = data.settings.allergies.includes(a) ? data.settings.allergies.filter((x) => x !== a) : [...data.settings.allergies, a];
        save(); renderOnboarding();
      };
    });
    ov.querySelectorAll('[data-ob-unit]').forEach((el) => {
      el.onclick = () => { data.settings[el.dataset.obUnit] = el.dataset.val; save(); renderOnboarding(); };
    });
    const t = $('#ob-alert-time');
    if (t) t.onchange = () => { data.settings.alertTime = t.value || '17:00'; save(); };
    $('#ob-skip-btn').onclick = () => { data.onboarded = true; save(); renderOnboarding(); render(false); };
    const b = $('#ob-back-btn');
    if (b) b.onclick = () => { data.onboardingStep -= 1; renderOnboarding(); };
    $('#ob-next-btn').onclick = () => {
      if (data.onboardingStep < 2) { data.onboardingStep += 1; renderOnboarding(); }
      else { data.onboarded = true; save(); renderOnboarding(); render(false); }
    };
  }

  // ---------- Fridge Screen ----------
  function buildFridgeListHtml() {
    const q = ui.searchQuery.trim().toLowerCase();
    const sorted = [...data.items].sort((a, b) => {
      if (Boolean(a.frozen) !== Boolean(b.frozen)) return a.frozen ? 1 : -1;
      return a.daysLeft - b.daysLeft;
    });
    const filtered = sorted.filter((item) => {
      if (q && !item.name.toLowerCase().includes(q) && !item.category.toLowerCase().includes(q) && !item.zone.toLowerCase().includes(q)) return false;
      if (ui.filter === 'today') return !item.frozen && item.daysLeft <= 1;
      if (ui.filter === 'soon') return !item.frozen && item.daysLeft <= 3;
      if (ui.filter === 'fresh') return !item.frozen && item.daysLeft > 3;
      if (ui.filter === 'frozen') return Boolean(item.frozen);
      return true;
    });

    if (ui.fridgeView === 'shelf') {
      const urgent = filtered.filter((i) => !i.frozen && i.daysLeft <= 2);
      const chill = filtered.filter((i) => !i.frozen && i.daysLeft > 2);
      const frozen = filtered.filter((i) => Boolean(i.frozen));

      const tile = (item) => `
        <div role="button" tabindex="0" data-open-item="${item.id}" class="shelf-tile">
          ${renderThumb(item, 'shelf-tile-img')}
          <div style="font-size:11px;font-weight:600;width:100%;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(item.name)}</div>
          <div style="font-size:10px;color:${item.frozen ? '#0369a1' : item.daysLeft <= 1 ? '#b91c1c' : '#71717a'};font-weight:600;">${item.frozen ? 'Frozen' : `${item.daysLeft}d left`}</div>
        </div>
      `;

      return `
        <div class="list-stack">
          <div class="shelf-box urgent">
            <div class="shelf-head"><span>Use First</span><span>${urgent.length} items</span></div>
            ${urgent.length ? `<div class="shelf-grid">${urgent.map(tile).join('')}</div>` : `<div style="font-size:12px;color:#71717a;padding:6px 0;">Nothing urgent right now.</div>`}
          </div>
          <div class="shelf-box chill">
            <div class="shelf-head"><span>Main Shelf</span><span>${data.settings.tempUnit === 'F' ? '34–40°F' : '1–4°C'}</span></div>
            ${chill.length ? `<div class="shelf-grid">${chill.map(tile).join('')}</div>` : `<div style="font-size:12px;color:#71717a;padding:6px 0;">No items on this shelf.</div>`}
          </div>
          <div class="shelf-box freeze">
            <div class="shelf-head"><span>Freezer</span><span>${data.settings.tempUnit === 'F' ? '0°F' : '-18°C'}</span></div>
            ${frozen.length ? `<div class="shelf-grid">${frozen.map(tile).join('')}</div>` : `<div style="font-size:12px;color:#71717a;padding:6px 0;">Freeze items to pause their expiry clock.</div>`}
          </div>
        </div>
      `;
    }

    if (!filtered.length) {
      return `<div class="empty-box"><div style="font-weight:600;">No items in this view</div><div style="font-size:12px;color:#71717a;">Use Scan to photograph your fridge or tap + Add to pick from ${FOODS.length} foods.</div></div>`;
    }

    return filtered.map((item) => {
      const m = urgencyMeta(item);
      return `
        <article class="item-card">
          <div role="button" tabindex="0" data-open-item="${item.id}" class="item-main">
            ${renderThumb(item)}
            <div class="item-info">
              <div class="item-top">
                <span class="item-name">${esc(item.name)}</span>
                <span class="badge ${m.cls}">${m.label}</span>
              </div>
              <div class="item-meta">
                <span>${item.labelType}</span>
                <span>·</span>
                <span>${esc(item.qty)}</span>
                <span>·</span>
                <span>${money(item.value)}</span>
              </div>
              <div class="progress-track"><div class="progress-fill" style="width:${m.pct}%;background:${m.barColor};"></div></div>
            </div>
          </div>
          <div class="item-actions">
            <button data-use-item="${item.id}" type="button" class="act-btn primary">Mark used</button>
            <button data-freeze-item="${item.id}" type="button" class="act-btn freeze">${item.frozen ? 'Thaw' : 'Freeze'}</button>
            <button data-toss-item="${item.id}" type="button" class="act-btn toss">Remove</button>
          </div>
        </article>
      `;
    }).join('');
  }

  // The next seven days, with each food placed on the day it should be used.
  function weekStripHtml() {
    const live = data.items.filter((i) => !i.frozen && i.daysLeft >= 0 && i.daysLeft < 7);
    if (!live.length) return '';
    const days = [0, 1, 2, 3, 4, 5, 6].map((n) => {
      const d = new Date(); d.setDate(d.getDate() + n);
      const foods = live.filter((i) => i.daysLeft === n);
      return `<div class="week-day"><span>${n ? d.toLocaleDateString('en-CA', { weekday: 'short' }) : 'Today'}</span>${foods.slice(0, 3).map((i) => `<button type="button" data-open-item="${esc(i.id)}" title="${esc(i.name)}">${esc(i.name)}</button>`).join('')}${foods.length > 3 ? `<span>+${foods.length - 3} more</span>` : ''}</div>`;
    }).join('');
    return `<div class="week" aria-label="Use-by dates for the next seven days">${days}</div>`;
  }

  function renderFridge() {
    const urgent = data.items.filter((i) => !i.frozen && i.daysLeft <= 2);
    const tomorrow = data.items.filter((i) => !i.frozen && i.daysLeft <= 1);
    const atRisk = urgent.reduce((s, i) => s + i.value, 0);
    const c = {
      all: data.items.length,
      today: data.items.filter((i) => !i.frozen && i.daysLeft <= 1).length,
      soon: data.items.filter((i) => !i.frozen && i.daysLeft <= 3).length,
      fresh: data.items.filter((i) => !i.frozen && i.daysLeft > 3).length,
      frozen: data.items.filter((i) => Boolean(i.frozen)).length
    };
    const pills = [
      ['all', `All (${c.all})`], ['today', `Today (${c.today})`],
      ['soon', `1–3d (${c.soon})`], ['fresh', `Fresh (${c.fresh})`], ['frozen', `Frozen (${c.frozen})`]
    ].map(([k, l]) => `<button data-filter="${k}" type="button" class="filter-pill ${ui.filter === k ? 'active' : ''}">${l}</button>`).join('');

    const freshCount = data.items.filter((i) => i.frozen || i.daysLeft >= 3).length;
    const healthScore = data.items.length ? Math.round((freshCount / data.items.length) * 100) : 100;

    return `
      <div class="screen">
        <div class="screen-header">
          <div>
            <h1 class="screen-title">Fridge</h1>
            <p class="screen-sub">${formatToday()} · ${data.items.length} tracked</p>
          </div>
          <div class="header-pills">
            ${data.items.length ? `<button id="clear-fridge-btn" type="button" class="btn-compact" style="color:var(--danger);">Clear</button>` : ''}
            <button id="log-leftovers-btn" type="button" class="btn-compact">Leftovers</button>
            <button id="open-add-btn" type="button" class="btn-primary" style="padding:6px 12px;font-size:12px;">+ Add</button>
          </div>
        </div>

        <section class="summary-card">
          <div class="summary-row" style="align-items:flex-start;">
            <div>
              <div class="summary-label">${tomorrow.length ? `${tomorrow.length} expiring within 24h` : 'Nothing expiring today'} · Freshness ${healthScore}%</div>
              <div class="summary-metric">${money(atRisk)} <span>at risk in 48h</span></div>
            </div>
            <button id="hero-rescue-btn" type="button" class="btn-white">Find meal</button>
          </div>
          <div class="summary-row summary-divider">
            <span style="font-size:12px;color:rgba(255,255,255,0.88);">Saved <strong>${money(data.history.savedTotal)}</strong> · ${data.history.streakDays}-day streak</span>
            <button id="fridge-open-scan-btn" type="button" style="font-size:12px;font-weight:600;color:#fff;text-decoration:underline;">Scan fridge</button>
          </div>
        </section>
        ${weekStripHtml()}

        <div class="search-row">
          <div class="search-wrap">
            <svg class="search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input id="fridge-search" type="search" value="${esc(ui.searchQuery)}" placeholder="Search your fridge..." class="search-input" />
          </div>
          <div class="seg-toggle">
            <button data-fridge-view="list" type="button" class="seg-btn ${ui.fridgeView === 'list' ? 'active' : ''}">List</button>
            <button data-fridge-view="shelf" type="button" class="seg-btn ${ui.fridgeView === 'shelf' ? 'active' : ''}">Shelf</button>
          </div>
        </div>

        <div class="pill-strip">${pills}</div>
        <div id="fridge-list-container" class="list-stack">${buildFridgeListHtml()}</div>
      </div>
    `;
  }

  // ---------- Scanner Screen (Real Phone Camera + 114-Food Catalog Picker) ----------
  function filteredPickerFoods() {
    const q = ui.pickerQuery.trim().toLowerCase();
    return FOODS.filter((f) => {
      if (ui.pickerCategory !== 'All' && f.category !== ui.pickerCategory) return false;
      if (!q) return true;
      return f.name.toLowerCase().includes(q)
        || f.category.toLowerCase().includes(q)
        || (f.aliases || []).some((a) => a.toLowerCase().includes(q));
    });
  }

  function renderPickerListHtml() {
    const list = filteredPickerFoods();
    if (!list.length) {
      return `<div style="padding:18px;text-align:center;font-size:12px;color:#71717a;">No foods match "${esc(ui.pickerQuery)}". Use Manual Add for custom items.</div>`;
    }
    return list.map((f) => {
      const sel = ui.pickedFoodIds.includes(f.id);
      const exists = data.items.some((i) => i.id === f.id);
      return `
        <button data-toggle-pick="${f.id}" type="button" class="pick-row ${sel ? 'selected' : ''}">
          <div style="display:flex;align-items:center;gap:10px;min-width:0;">
            ${renderThumb(f, 'item-thumb')}
            <div style="min-width:0;">
              <div style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(f.name)}</div>
              <div style="font-size:11px;color:#71717a;">${esc(f.category)} · ${f.daysLeft}d · ${money(f.value)} ${exists ? '· In fridge (updates date)' : ''}</div>
            </div>
          </div>
          <span class="check-box ${sel ? 'on' : ''}">✓</span>
        </button>
      `;
    }).join('');
  }

  function renderSelectedStripHtml() {
    if (!ui.pickedFoodIds.length) return '';
    return `
      <div class="selected-strip" id="selected-strip">
        ${ui.pickedFoodIds.map((id) => {
          const f = FOOD_MAP[id];
          if (!f) return '';
          return `<button type="button" data-unpick-chip="${id}" class="selected-chip">${esc(f.name)} <span aria-hidden="true">×</span></button>`;
        }).join('')}
      </div>
    `;
  }

  function renderScan() {
    const selCount = ui.pickedFoodIds.length;
    const catPills = CATEGORIES.map((cat) =>
      `<button data-picker-cat="${esc(cat)}" type="button" class="filter-pill ${ui.pickerCategory === cat ? 'active' : ''}">${esc(cat)}</button>`
    ).join('');

    const inIframe = (() => { try { return window.self !== window.top; } catch { return true; } })();

    // STEP 1: Dedicated full-screen Photo Capture / Upload screen
    if (ui.scanStep !== 'review') {
      return `
        <div class="scan-wrap">
          <div id="camera-dropzone" class="camera-stage" style="flex:1;aspect-ratio:auto;min-height:240px;">
            ${ui.cameraActive
              ? `<video id="live-camera-video" playsinline autoplay muted></video>`
              : `<div class="camera-placeholder">
                  <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
                  <div style="font-size:15px;font-weight:700;color:#fff;">Add your real fridge photo</div>
                  <div style="font-size:12px;color:#a1a1aa;max-width:280px;line-height:1.45;">
                    ${ui.cameraError ? esc(ui.cameraError) : inIframe ? 'Preview panes often block camera/file pickers. Open the live GitHub Pages link in Chrome/Edge for full camera & upload access.' : 'Take a photo, upload from gallery, drag & drop an image here, or press Ctrl+V to paste.'}
                  </div>
                </div>`}
          </div>

          <div class="${ui.cameraActive ? 'camera-actions' : 'camera-actions-3'}" style="padding-bottom:10px;">
            ${ui.cameraActive
              ? `<button id="capture-frame-btn" type="button" class="cam-btn primary">Capture Photo</button>
                 <button id="stop-camera-btn" type="button" class="cam-btn">Cancel</button>`
              : `<label for="take-photo-input" class="cam-btn primary">Take Photo</label>
                 <label for="upload-photo-input" class="cam-btn">Upload Photo</label>
                 <button id="start-camera-btn" type="button" class="cam-btn">Live Cam</button>`}
          </div>

          <div style="padding:0 16px 16px;">
            <button id="skip-to-picker-btn" type="button" class="cam-btn full-w" style="background:rgba(255,255,255,0.06);">
              Skip photo &amp; pick foods from ${FOODS.length}-item list
            </button>
          </div>
        </div>
      `;
    }

    // STEP 2: Full-screen scrollable Review & Confirm Foods screen
    return `
      <div class="scan-wrap">
        <div class="scan-review-bar">
          ${ui.capturedPhotoUrl
            ? `<img src="${ui.capturedPhotoUrl}" alt="Your fridge photo" class="scan-review-thumb" />`
            : `<div class="scan-review-thumb" style="display:flex;align-items:center;justify-content:center;font-size:11px;color:#a1a1aa;">No photo</div>`}
          <div style="flex:1;min-width:0;">
            <div style="font-size:13px;font-weight:700;color:#fff;">Confirm foods in your fridge</div>
            <div style="font-size:11px;color:#a1a1aa;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
              ${ui.visionStatus ? esc(ui.visionStatus) : 'Nothing is added until you select it.'}
            </div>
          </div>
          <button id="retake-photo-btn" type="button" class="cam-btn" style="flex:0;padding:7px 10px;">Retake</button>
        </div>

        ${ui.capturedDataBase64 && data.settings.visionApiUrl ? `
          <div style="padding:8px 14px;background:var(--dark-bg);border-bottom:1px solid rgba(255,255,255,0.1);">
            <button id="run-vision-btn" type="button" class="btn-primary full-w" ${ui.visionBusy ? 'disabled' : ''}>${ui.visionBusy ? 'Analyzing photo...' : 'Auto-Detect Items with AI Endpoint'}</button>
          </div>
        ` : ''}

        <div class="scan-picker">
          <div class="scan-picker-head">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <strong id="scan-selected-count" style="font-size:13px;">${selCount} selected · Tap foods you actually have</strong>
              <button id="scan-manual-add-btn" type="button" style="font-size:12px;font-weight:600;color:var(--brand);">+ Custom</button>
            </div>
            <div id="selected-strip-wrap">${renderSelectedStripHtml()}</div>
            <div class="quick-match-row">
              <input id="quick-paste-input" type="text" placeholder="Type list: eggs, chicken, spinach, cheddar" class="search-input" style="padding-left:10px;font-size:12px;" />
              <button id="quick-match-btn" type="button" class="btn-dark" style="padding:8px 10px;font-size:11.5px;white-space:nowrap;">Match</button>
            </div>
            <div class="search-wrap">
              <svg class="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input id="picker-search" type="search" value="${esc(ui.pickerQuery)}" placeholder="Search ${FOODS.length} real foods..." class="search-input" />
            </div>
            <div class="pill-strip">${catPills}</div>
          </div>
          <div id="scan-picker-list" class="scan-picker-list">${renderPickerListHtml()}</div>
          <div class="scan-picker-foot">
            <button id="add-picked-btn" type="button" class="btn-primary full-w" ${selCount === 0 ? 'disabled' : ''}>
              Save ${selCount} Food${selCount === 1 ? '' : 's'} &amp; See My Recipes
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // ---------- Recipes Screen (50 Real Recipes — 100% Exact Fridge Matching!) ----------
  function getRankedRecipes() {
    const q = ui.recipeSearch.trim().toLowerCase();
    return RECIPES.map((recipe) => ({
      recipe,
      match: computeRecipeMatch(recipe),
      fitsGear: hasRequiredEquipment(recipe),
      missingGear: missingEquipmentNames(recipe),
      allergyHits: recipeAllergyHits(recipe)
    })).filter(({ recipe, match, fitsGear }) => {
      if (ui.recipeCategory !== 'All' && recipe.category !== ui.recipeCategory) return false;
      if (ui.dietFilter !== 'Any' && !recipe.diet.includes(ui.dietFilter)) return false;
      if (ui.onlyMyKitchen && !fitsGear) return false;
      if (ui.onlyHaveIngredients && match.matched.length === 0) return false;
      if (ui.onlyReadyRecipes && match.missingIds.length > 0) return false;
      if (q) {
        const hay = `${recipe.title} ${recipe.category} ${recipe.ingredients.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) =>
      b.match.pct - a.match.pct ||
      b.match.urgentCount - a.match.urgentCount ||
      a.match.missingIds.length - b.match.missingIds.length
    );
  }

  function renderMeals() {
    const list = getRankedRecipes();
    const pick = list.length ? list[ui.rouletteIdx % list.length] : null;
    const catPills = RECIPE_CATS.map((c) =>
      `<button data-rec-cat="${c}" type="button" class="filter-pill ${ui.recipeCategory === c ? 'active' : ''}">${c}</button>`
    ).join('');
    const dietPills = ['Any', 'Vegetarian', 'High-Protein'].map((d) =>
      `<button data-diet="${d}" type="button" class="filter-pill ${ui.dietFilter === d ? 'brand' : ''}">${d}</button>`
    ).join('');

    const cards = !list.length
      ? `<div class="empty-box"><div style="font-weight:600;">No recipes match these filters</div><div style="font-size:12px;color:#71717a;">Try turning off "100% ready" or add more foods from your fridge.</div><button id="show-all-recipes-btn" type="button" class="btn-primary" style="margin-top:6px;">Reset filters</button></div>`
      : list.map(({ recipe, match, fitsGear, missingGear, allergyHits }, idx) => {
          const isHero = idx === 0 && match.matched.length > 0;
          const totalMin = recipe.prepMin + recipe.cookMin;
          const haveNames = match.matched.map((m) => m.name);
          const missNames = match.missingIds.map((id) => FOOD_MAP[id] ? FOOD_MAP[id].name : id);
          return `
            <article role="button" tabindex="0" data-open-recipe="${recipe.id}" class="recipe-card ${isHero ? 'hero' : ''}">
              ${recipe.img ? `<div class="recipe-photo"><img src="${recipe.img}" alt="${esc(recipe.title)}" loading="lazy" /></div>` : ''}
              <div class="recipe-body">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                  <h3 class="recipe-title">${esc(recipe.title)}</h3>
                  <span class="badge ${match.pct === 100 ? 'badge-fresh' : match.pct >= 50 ? 'badge-warn' : 'badge-neutral'}">${match.pct === 100 ? '100% Ready' : `${match.pct}% match`}</span>
                </div>
                <div class="recipe-meta-line">${recipe.category} · ${totalMin} min · ${recipe.difficulty} · Serves ${recipe.servings}</div>
                ${allergyHits.length ? `<div class="allergy-banner">Contains flagged allergen: ${esc(allergyHits.join(', '))}</div>` : ''}
                ${haveNames.length ? `<div class="recipe-diff-line"><strong>In fridge:</strong> ${esc(haveNames.join(', '))}</div>` : ''}
                ${missNames.length ? `<div class="recipe-diff-line" style="color:#71717a;"><strong>Missing:</strong> ${esc(missNames.join(', '))}</div>` : `<div class="recipe-diff-line" style="color:var(--brand);font-weight:600;">You have every tracked ingredient!</div>`}
                <div class="chip-wrap">
                  ${match.urgentCount > 0 ? `<span class="badge badge-danger">Saves ${match.urgentCount} expiring</span>` : ''}
                  ${match.matched.length ? `<span class="badge badge-fresh">${match.matched.length}/${recipe.fridgeIds.length} · ${money(match.savedValue)}</span>` : ''}
                  ${!fitsGear ? `<span class="badge badge-warn">Needs ${missingGear.join(', ')}</span>` : ''}
                </div>
              </div>
            </article>
          `;
        }).join('');

    return `
      <div class="screen">
        <div class="screen-header">
          <div>
            <h1 class="screen-title">Recipes</h1>
            <p class="screen-sub">${list.length} of ${RECIPES.length} real recipes matched to your fridge</p>
          </div>
          <button id="meals-kitchen-btn" type="button" class="btn-brand-outline">Gear (${data.equipment.length})</button>
        </div>

        ${pick ? `
          <div class="pick-bar">
            <div style="min-width:0;">
              <div style="font-size:10.5px;font-weight:600;color:rgba(255,255,255,0.68);text-transform:uppercase;letter-spacing:0.04em;">Best match</div>
              <div style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(pick.recipe.title)} (${pick.match.pct}%)</div>
            </div>
            <div style="display:flex;gap:6px;flex-shrink:0;">
              <button id="roulette-spin-btn" type="button" style="padding:6px 10px;border-radius:8px;background:rgba(255,255,255,0.14);color:#fff;font-size:12px;font-weight:600;">Next</button>
              <button data-open-recipe="${pick.recipe.id}" type="button" style="padding:6px 10px;border-radius:8px;background:#fff;color:#18181b;font-size:12px;font-weight:700;">Open</button>
            </div>
          </div>
        ` : ''}

        <div class="search-wrap">
          <svg class="search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input id="recipe-search" type="search" value="${esc(ui.recipeSearch)}" placeholder="Search 50 recipes or ingredients..." class="search-input" />
        </div>

        <div class="pill-strip">${catPills}</div>
        <div class="pill-strip">
          ${dietPills}
          <button id="toggle-ready-only" type="button" class="filter-pill ${ui.onlyReadyRecipes ? 'brand' : ''}">100% ready</button>
          <button id="toggle-have-only" type="button" class="filter-pill ${ui.onlyHaveIngredients ? 'brand' : ''}">Matches fridge</button>
          <button id="toggle-gear-only" type="button" class="filter-pill ${ui.onlyMyKitchen ? 'brand' : ''}">My gear only</button>
        </div>

        <div class="list-stack" style="gap:12px;">${cards}</div>
      </div>
    `;
  }

  // ---------- Restock & Savings Screens ----------
  function renderRestock() {
    const left = data.restock.filter((r) => !r.checked).length;
    const rows = !data.restock.length
      ? `<div class="empty-box"><div style="font-weight:600;">List is empty</div><div style="font-size:12px;color:#71717a;">Add missing recipe ingredients or everyday staples.</div></div>`
      : data.restock.map((r) => `
          <div class="item-card" style="flex-direction:row;align-items:center;padding:11px 12px;">
            <button data-toggle-restock="${r.id}" type="button" class="check-box ${r.checked ? 'on' : ''}">✓</button>
            <div style="flex:1;min-width:0;">
              <div style="font-weight:600;${r.checked ? 'text-decoration:line-through;color:#a1a1aa;' : ''}">${esc(r.name)}</div>
              <div style="font-size:11.5px;color:#71717a;">${esc(r.note || 'Grocery item')}</div>
            </div>
            <button data-remove-restock="${r.id}" type="button" style="font-size:18px;color:#71717a;padding:0 4px;">×</button>
          </div>
        `).join('');

    return `
      <div class="screen">
        <div class="screen-header">
          <div><h1 class="screen-title">Restock</h1><p class="screen-sub">${left} item${left === 1 ? '' : 's'} remaining</p></div>
          ${data.restock.some((r) => r.checked) ? `<button id="clear-checked-btn" type="button" style="font-size:12px;font-weight:600;color:var(--danger);">Clear done</button>` : ''}
        </div>
        <form id="restock-add-form" style="display:flex;gap:8px;">
          <input id="restock-input" type="text" placeholder="Add sourdough, lemons, eggs..." class="field-input" />
          <button type="submit" class="btn-dark">Add</button>
        </form>
        <div class="list-stack">${rows}</div>
      </div>
    `;
  }

  function renderImpact() {
    const maxVal = Math.max(...data.history.weeklyBars.map((b) => b.val), 10);
    const bars = data.history.weeklyBars.map((b) => {
      const h = b.val === 0 ? 6 : Math.max(14, Math.round((b.val / maxVal) * 86));
      return `<div class="bar-col"><div class="bar-fill ${b.val === 0 ? 'zero' : ''}" style="height:${h}px;" title="${money(b.val)}"></div><span style="font-size:11px;font-weight:600;color:#71717a;">${b.day}</span></div>`;
    }).join('');

    return `
      <div class="screen">
        <div><h1 class="screen-title">Savings</h1><p class="screen-sub">Tracked locally on your device</p></div>
        <section class="summary-card">
          <div class="summary-label">Saved so far</div>
          <div class="summary-metric" style="font-size:34px;">${money(data.history.savedTotal)}</div>
          <div class="grid-3 summary-divider">
            <div><div style="font-size:17px;font-weight:700;">${data.history.itemsRescued}</div><div style="font-size:11px;color:rgba(255,255,255,0.75);">Items used</div></div>
            <div><div style="font-size:17px;font-weight:700;">${formatWeight(data.history.kgPrevented)}</div><div style="font-size:11px;color:rgba(255,255,255,0.75);">Less waste</div></div>
            <div><div style="font-size:17px;font-weight:700;">${data.history.streakDays}d</div><div style="font-size:11px;color:rgba(255,255,255,0.75);">Streak</div></div>
          </div>
        </section>
        <div class="item-card">
          <div style="display:flex;justify-content:space-between;align-items:center;"><strong style="font-size:13.5px;">Weekly rescued value</strong><span style="font-size:11.5px;color:#71717a;">Goal: ${money(100)}/mo</span></div>
          <div class="bar-row">${bars}</div>
        </div>
        <div class="info-box" style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
          <div><strong>Database coverage</strong><div style="font-size:12px;color:#71717a;">${FOODS.length} fridge foods · ${RECIPES.length} real recipes</div></div>
          <button id="impact-open-settings" type="button" class="btn-outline">Settings</button>
        </div>
      </div>
    `;
  }

  // ---------- Sheets ----------
  function openSheet(html, noPad = false, preserveScroll = false) {
    const panel = $('#sheet-panel');
    const prevTop = preserveScroll ? panel.scrollTop : 0;
    panel.className = noPad ? 'sheet no-pad' : 'sheet';
    panel.innerHTML = html;
    $('#sheet-overlay').classList.remove('hidden');
    panel.scrollTop = preserveScroll ? prevTop : 0;
  }

  function closeSheet() { $('#sheet-overlay').classList.add('hidden'); }

  function openItemSheet(id, preserveScroll = false) {
    const item = data.items.find((i) => i.id === id);
    if (!item) return;
    const m = urgencyMeta(item);
    const isSafety = item.labelType === 'USE BY' || item.labelType === 'LEFTOVER';

    openSheet(`
      <div class="sheet-handle"></div>
      <div style="display:flex;align-items:flex-start;gap:12px;">
        ${renderThumb(item, 'item-thumb')}
        <div style="flex:1;min-width:0;">
          <div class="chip-wrap"><span class="badge ${m.cls}">${m.label}</span><span class="badge ${isSafety ? 'badge-danger' : 'badge-neutral'}">${item.labelType}</span></div>
          <h3 style="margin:5px 0 2px;font-size:18px;font-weight:700;">${esc(item.name)}</h3>
          <div style="font-size:12px;color:#71717a;">${esc(item.category)} · ${esc(item.qty)} · ${money(item.value)}</div>
        </div>
        <button data-close-sheet type="button" class="close-btn">×</button>
      </div>
      <div class="info-box ${isSafety ? 'danger' : 'warn'}">
        <div style="display:flex;justify-content:space-between;font-weight:700;margin-bottom:4px;">
          <span>${isSafety ? 'Safety date (cook or freeze by)' : 'Estimated best-by date'}</span>
          <span>${item.frozen ? 'Frozen' : formatFutureDate(item.daysLeft)}</span>
        </div>
        <div>${esc(item.riskNote)}</div>
      </div>
      <div class="info-box"><strong style="display:block;margin-bottom:3px;">Before tossing</strong><div style="color:#52525b;">${esc(item.freshnessCheck)}</div></div>
      <div class="info-box brand">
        <div style="display:flex;justify-content:space-between;font-weight:700;margin-bottom:3px;"><span>${esc(item.zone)}</span><span>${itemTemp(item)}</span></div>
        <div>${esc(item.storageTip)}</div>
        <div style="margin-top:6px;font-size:11.5px;"><strong>Freezing:</strong> ${esc(item.freezeTip)}</div>
      </div>
      ${!item.frozen ? `
        <div class="info-box" style="display:flex;justify-content:space-between;align-items:center;">
          <strong>Adjust days left</strong>
          <div style="display:flex;align-items:center;gap:8px;">
            <button data-adj-days="${item.id}" data-delta="-1" type="button" class="btn-compact">−</button>
            <strong style="min-width:28px;text-align:center;">${item.daysLeft}d</strong>
            <button data-adj-days="${item.id}" data-delta="1" type="button" class="btn-compact">+</button>
          </div>
        </div>` : ''}
      <div style="display:flex;gap:8px;">
        <button data-use-item="${item.id}" data-close-after="1" type="button" class="btn-primary full-w">Mark used (+${money(item.value)})</button>
        <button data-freeze-item="${item.id}" data-close-after="1" type="button" class="btn-outline">${item.frozen ? 'Thaw' : 'Freeze'}</button>
      </div>
    `, false, preserveScroll);
  }

  function subsHtml(recipe) {
    const rows = recipe.fridgeIds.filter((f) => window.UMF_SUBS[f] && FOOD_MAP[f])
      .map((f) => `<div>${esc(FOOD_MAP[f].name)}: ${esc(window.UMF_SUBS[f])}</div>`);
    return rows.length ? `<div class="info-box"><strong>Substitutions</strong> (check allergens)${rows.join('')}</div>` : '';
  }

  function openRecipeSheet(id) {
    const recipe = RECIPES.find((r) => r.id === id);
    if (!recipe) return;
    const match = computeRecipeMatch(recipe);
    const missingEquip = missingEquipmentNames(recipe);
    const allergyHits = recipeAllergyHits(recipe);

    openSheet(`
      ${recipe.img ? `<div class="recipe-photo" style="height:200px;position:relative;"><img src="${recipe.img}" alt="${esc(recipe.title)}" /><button data-close-sheet type="button" class="close-btn" style="position:absolute;top:12px;right:12px;background:rgba(0,0,0,0.65);color:#fff;">×</button></div>` : `<div style="padding:14px 18px 0;display:flex;justify-content:flex-end;"><button data-close-sheet type="button" class="close-btn">×</button></div>`}
      <div style="padding:${recipe.img ? '14px' : '4px'} 18px 0;display:flex;flex-direction:column;gap:12px;">
        <div>
          <div style="font-size:11.5px;font-weight:600;color:var(--brand);">${recipe.category} · Prep ${recipe.prepMin}m · Cook ${recipe.cookMin}m · Serves ${recipe.servings}</div>
          <h3 style="margin:3px 0 0;font-size:20px;font-weight:700;line-height:1.2;">${esc(recipe.title)}</h3>
        </div>
        ${allergyHits.length ? `<div class="allergy-banner">Contains flagged allergen: ${esc(allergyHits.join(', '))}</div>` : ''}
        <div class="chip-wrap">
          ${recipe.equipment.length === 0 ? `<span class="badge badge-fresh">No appliances required</span>` : recipe.equipment.map((eq) => {
            const has = data.equipment.includes(eq) || (eq === 'oven' && recipe.altEquipment?.some((a) => data.equipment.includes(a)));
            const nm = EQUIPMENT_LIST.find((e) => e.id === eq)?.name || eq;
            return `<span class="badge ${has ? 'badge-neutral' : 'badge-warn'}">${has ? 'Have' : 'Needs'}: ${esc(nm)}</span>`;
          }).join('')}
        </div>
        ${missingEquip.length ? `<div class="info-box warn">Check Chef's Note for alternatives if you don't have ${missingEquip.join(', ')}.</div>` : ''}
        <div class="info-box">
          <div style="display:flex;justify-content:space-between;margin-bottom:6px;"><strong>Ingredients</strong><span style="font-size:12px;color:var(--brand);font-weight:600;">${match.matched.length}/${recipe.fridgeIds.length} in fridge</span></div>
          ${recipe.ingredients.map((line) => `<div style="padding:5px 0;border-bottom:1px solid #f0ece4;font-size:12.5px;">${esc(line)}</div>`).join('')}
          ${match.missingIds.length ? `
            <div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px;">
              ${match.missingIds.slice(0, 6).map((fid) => {
                const f = FOOD_MAP[fid];
                return f ? `<button data-add-restock="${esc(f.name)}" type="button" class="btn-compact" style="font-size:11px;">+ Restock ${esc(f.name)}</button>` : '';
              }).join('')}
            </div>` : ''}
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <strong style="font-size:14px;">Step-by-step instructions</strong>
          ${recipe.steps.map((s, idx) => `
            <div style="display:flex;gap:10px;font-size:13px;line-height:1.48;">
              <span style="width:22px;height:22px;border-radius:6px;background:var(--ink);color:#fff;font-size:11px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">${idx + 1}</span>
              <div><strong>${esc(s.title)}</strong>${s.timerSec ? ` <span style="color:var(--brand);font-size:11.5px;font-weight:600;">(${s.timerSec >= 60 ? `${Math.round(s.timerSec / 60)} min` : `${s.timerSec}s`})</span>` : ''}<div style="color:#3f3f46;margin-top:2px;">${esc(s.text)}</div></div>
            </div>
          `).join('')}
        </div>
        <p style="font-size:11.5px;color:#71717a">The match counts fridge foods only, so check the full ingredient list. Allergen labels are automatic, so check packaging too. <a href="./photos.html" target="_blank" rel="noopener">Food photo sources</a></p>
        ${subsHtml(recipe)}
        <div class="info-box brand"><strong>Chef's note:</strong> ${esc(recipe.chefNote)}</div>
        <button data-start-cook="${recipe.id}" type="button" class="btn-primary full-w">Start guided cook mode</button>
        ${match.matched.length ? `<button data-cook-now="${recipe.id}" type="button" class="btn-dark full-w">Mark ${match.matched.length} fridge item${match.matched.length === 1 ? '' : 's'} used (+${money(match.savedValue)})</button>` : ''}
      </div>
    `, true, false);
  }

  function openKitchenSheet(preserveScroll = false) {
    openSheet(`
      <div class="sheet-handle"></div>
      <div class="sheet-head"><div><h3 style="margin:0;font-size:18px;font-weight:700;">Kitchen equipment</h3><p class="screen-sub">Filter all ${RECIPES.length} recipes by what you own.</p></div><button data-close-sheet type="button" class="close-btn">×</button></div>
      <div class="list-stack">
        ${EQUIPMENT_LIST.map((eq) => {
          const on = data.equipment.includes(eq.id);
          return `<button data-toggle-equip="${eq.id}" type="button" class="option-row ${on ? 'active' : ''}"><div><div style="font-weight:600;">${esc(eq.name)}</div><div style="font-size:12px;color:#71717a;">${esc(eq.desc)}</div></div><span class="check-box ${on ? 'on' : ''}">✓</span></button>`;
        }).join('')}
      </div>
      <button data-close-sheet type="button" class="btn-dark full-w">Done</button>
    `, false, preserveScroll);
  }

  function openSettingsSheet(preserveScroll = false) {
    const perm = ('Notification' in window) ? Notification.permission : 'unsupported';
    openSheet(`
      <div class="sheet-handle"></div>
      <div class="sheet-head"><div><h3 style="margin:0;font-size:18px;font-weight:700;">Settings</h3><p class="screen-sub">Units, vision API, allergies &amp; local data</p></div><button data-close-sheet type="button" class="close-btn">×</button></div>
      <div class="info-box" style="display:flex;flex-direction:column;gap:8px;">
        <strong>Units &amp; currency</strong>
        <div class="grid-3">
          <button data-set-unit="tempUnit" data-val="C" type="button" class="btn-outline" style="${data.settings.tempUnit === 'C' ? 'background:var(--brand);color:#fff;border-color:var(--brand);' : ''}">°C</button>
          <button data-set-unit="weightUnit" data-val="kg" type="button" class="btn-outline" style="${data.settings.weightUnit === 'kg' ? 'background:var(--brand);color:#fff;border-color:var(--brand);' : ''}">kg</button>
          <button data-set-unit="currency" data-val="CAD" type="button" class="btn-outline" style="${data.settings.currency === 'CAD' ? 'background:var(--brand);color:#fff;border-color:var(--brand);' : ''}">CAD</button>
        </div>
        <div class="grid-3">
          <button data-set-unit="tempUnit" data-val="F" type="button" class="btn-outline" style="${data.settings.tempUnit === 'F' ? 'background:var(--brand);color:#fff;border-color:var(--brand);' : ''}">°F</button>
          <button data-set-unit="weightUnit" data-val="lb" type="button" class="btn-outline" style="${data.settings.weightUnit === 'lb' ? 'background:var(--brand);color:#fff;border-color:var(--brand);' : ''}">lb</button>
          <button data-set-unit="currency" data-val="USD" type="button" class="btn-outline" style="${data.settings.currency === 'USD' ? 'background:var(--brand);color:#fff;border-color:var(--brand);' : ''}">USD</button>
        </div>
      </div>
      <div class="info-box" style="display:flex;flex-direction:column;gap:6px;">
        <strong>Optional AI Vision Endpoint</strong>
        <div style="font-size:11.5px;color:#71717a;">POSTs captured JPEG base64 + catalog IDs to your own HTTPS proxy. Never put API keys in client code.</div>
        <input id="settings-vision-url" type="url" value="${esc(data.settings.visionApiUrl || '')}" placeholder="https://your-server.com/api/scan-fridge" class="field-input" />
      </div>
      <div class="info-box" style="display:flex;flex-direction:column;gap:8px;">
        <strong>Notifications (${perm})</strong>
        <input id="settings-alert-time" type="time" value="${esc(data.settings.alertTime)}" class="field-input" />
        <button id="test-notif-btn" type="button" class="btn-outline full-w">Send test notification</button>
      </div>
      <div class="info-box" style="display:flex;flex-direction:column;gap:8px;">
        <strong>Allergy warnings</strong>
        <div class="chip-wrap">${ALLERGY_LIST.map((a) => `<button data-set-allergy="${a}" type="button" class="filter-pill ${data.settings.allergies.includes(a) ? 'brand' : ''}">${a}</button>`).join('')}</div>
      </div>
      <button id="settings-kitchen-btn" type="button" class="btn-outline full-w">Kitchen equipment (${data.equipment.length})</button>
      <button id="settings-onboarding-btn" type="button" class="btn-outline full-w">Replay onboarding</button>
      <div class="info-box warn"><strong>Food-safety notice:</strong> Expiry estimates are informational only. Always follow Health Canada / USDA guidance and inspect food before consuming.</div>
      <div class="grid-2">
        <button id="export-data-btn" type="button" class="btn-outline">Export JSON</button>
        <button id="wipe-data-btn" type="button" class="btn-outline" style="color:var(--danger);border-color:var(--danger-border);">Reset app data</button>
      </div>
    `, false, preserveScroll);

    $('#settings-vision-url').onchange = (e) => { data.settings.visionApiUrl = e.target.value.trim(); save(); showSnack('Endpoint saved'); };
    $('#settings-alert-time').onchange = (e) => { data.settings.alertTime = e.target.value || '17:00'; save(); showSnack('Alert time saved'); };
    $('#settings-kitchen-btn').onclick = () => openKitchenSheet(false);
    $('#settings-onboarding-btn').onclick = () => { closeSheet(); data.onboarded = false; data.onboardingStep = 0; save(); renderOnboarding(); };
    $('#export-data-btn').onclick = () => {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = 'use-me-first-backup.json'; a.click();
      URL.revokeObjectURL(url); showSnack('Backup exported');
    };
    $('#wipe-data-btn').onclick = () => {
      if (confirm('Reset all local fridge data to starter items?')) {
        safeStorageRemove(STORAGE_KEY);
        data = DEFAULT_DATA(); data.onboarded = true; save(); closeSheet(); render(false); showSnack('Data reset');
      }
    };
    $('#test-notif-btn').onclick = async () => {
      const u = data.items.filter((i) => !i.frozen && i.daysLeft >= 0 && i.daysLeft <= 2).sort((a, b) => a.daysLeft - b.daysLeft)[0];
      const msg = u ? `${u.name} expires ${formatFutureDate(u.daysLeft)} (${u.labelType}).` : 'No urgent items expiring today.';
      if ('Notification' in window) {
        if (Notification.permission === 'default') await Notification.requestPermission();
        if (Notification.permission === 'granted') {
          new Notification('Use Me First', { body: msg, icon: './icons/icon-192.png' });
          showSnack('Notification sent'); openSettingsSheet(true); return;
        }
      }
      showSnack(esc(msg));
    };
  }

  function openAddSheet() {
    openSheet(`
      <div class="sheet-handle"></div>
      <form id="add-item-form" style="display:flex;flex-direction:column;gap:12px;">
        <div class="sheet-head"><h3 style="margin:0;font-size:18px;font-weight:700;">Add custom food</h3><button data-close-sheet type="button" class="close-btn">×</button></div>
        <div><label class="field-label">Item name</label><input id="new-item-name" required class="field-input" placeholder="e.g. Fresh basil, Leftover lasagna" /></div>
        <div class="grid-2">
          <div><label class="field-label">Category</label><select id="new-item-cat" class="field-input">${CATEGORIES.filter((c) => c !== 'All').map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}</select></div>
          <div><label class="field-label">Days left</label><input id="new-item-days" type="number" min="1" max="180" value="4" class="field-input" /></div>
        </div>
        <div class="grid-2">
          <div><label class="field-label">Value (${data.settings.currency})</label><input id="new-item-value" type="number" min="0.5" step="0.25" value="4.50" class="field-input" /></div>
          <div><label class="field-label">Label type</label><select id="new-item-label" class="field-input"><option value="BEST BEFORE">BEST BEFORE</option><option value="USE BY">USE BY</option><option value="LEFTOVER">LEFTOVER</option></select></div>
        </div>
        <button type="submit" class="btn-primary full-w">Add to fridge</button>
      </form>
    `);
    $('#add-item-form').onsubmit = (e) => {
      e.preventDefault();
      const name = $('#new-item-name').value.trim();
      if (!name) return;
      const category = $('#new-item-cat').value;
      const daysLeft = Math.max(1, parseInt($('#new-item-days').value, 10) || 4);
      const value = Math.max(0.5, parseFloat($('#new-item-value').value) || 4.5);
      const labelType = $('#new-item-label').value;
      data.items.unshift({
        id: 'custom-' + Date.now(), name, category, img: null, qty: '1 item', daysLeft, value,
        zone: category === 'Meat & Protein' ? 'Bottom Shelf' : 'Middle Shelf', tempC: '1–4°C', tempF: '34–40°F',
        labelType, openedStatus: 'Added manually today',
        riskNote: 'Added manually. Aim to consume or freeze before the target date.',
        freshnessCheck: 'Inspect odor, texture, and color before eating.',
        storageTip: 'Store cold and visible near the front of the shelf.',
        freezeTip: 'Portion and freeze before the final day if plans change.'
      });
      save(); closeSheet(); render(true); showSnack(`Added ${esc(name)}`);
    };
  }

  function openLeftoversSheet() {
    openSheet(`
      <div class="sheet-handle"></div>
      <form id="leftovers-form" style="display:flex;flex-direction:column;gap:12px;">
        <div class="sheet-head"><div><h3 style="margin:0;font-size:18px;font-weight:700;">Log leftovers</h3><p class="screen-sub">Tracks a 4-day refrigerated safety window.</p></div><button data-close-sheet type="button" class="close-btn">×</button></div>
        <div><label class="field-label">Dish name</label><input id="leftover-name" required class="field-input" placeholder="e.g. Chicken stir-fry, Chili" /></div>
        <div class="grid-2">
          <div><label class="field-label">Value (${data.settings.currency})</label><input id="leftover-val" type="number" step="0.5" min="1" value="8.00" class="field-input" /></div>
          <div><label class="field-label">Cooked when?</label><select id="leftover-ago" class="field-input"><option value="4">Today (4d left)</option><option value="3">Yesterday (3d left)</option><option value="2">2 days ago (2d left)</option><option value="1">3 days ago (1d left)</option></select></div>
        </div>
        <button type="submit" class="btn-primary full-w">Start clock</button>
      </form>
    `);
    $('#leftovers-form').onsubmit = (e) => {
      e.preventDefault();
      const name = $('#leftover-name').value.trim();
      if (!name) return;
      const val = Math.max(1, parseFloat($('#leftover-val').value) || 8.0);
      const daysLeft = parseInt($('#leftover-ago').value, 10) || 4;
      data.items.unshift({
        id: 'leftover-' + Date.now(), name, img: null, category: 'Leftovers', qty: '1 container', daysLeft, value: val,
        zone: 'Top Front Shelf', tempC: '2–4°C', tempF: '35–39°F', labelType: 'LEFTOVER', openedStatus: 'Cooked meal',
        riskNote: 'Cooked leftovers stay safest 3–4 days chilled. Reheat to 74°C (165°F) before eating.',
        freshnessCheck: 'Always trust smell, texture, or mold over the calendar.',
        storageTip: 'Store in a shallow clear container at eye level.',
        freezeTip: 'Label and freeze flat for up to 3 months.'
      });
      save(); closeSheet(); render(true); showSnack(`Logged ${esc(name)}`);
    };
  }

  // ---------- Guided Cook Mode ----------
  function stopCookTimer() {
    if (ui.cook.timerInterval) { clearInterval(ui.cook.timerInterval); ui.cook.timerInterval = null; }
    ui.cook.timerRunning = false;
  }
  function formatTimer(sec) { return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; }

  function startCookMode(recipeId) {
    const recipe = RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return;
    closeSheet(); stopCookTimer();
    ui.cook = { active: true, recipeId, stepIdx: 0, timerRemaining: recipe.steps[0].timerSec || 0, timerRunning: false, timerInterval: null };
    renderCookMode();
  }

  function exitCookMode() { stopCookTimer(); ui.cook.active = false; $('#cook-overlay').classList.add('hidden'); }

  function renderCookMode() {
    const ov = $('#cook-overlay');
    const recipe = RECIPES.find((r) => r.id === ui.cook.recipeId);
    if (!recipe) { exitCookMode(); return; }
    ov.classList.remove('hidden');
    const step = recipe.steps[ui.cook.stepIdx];
    const total = recipe.steps.length;
    const pct = Math.round(((ui.cook.stepIdx + 1) / total) * 100);
    const isLast = ui.cook.stepIdx === total - 1;
    const match = computeRecipeMatch(recipe);

    ov.innerHTML = `
      <div style="padding:max(18px,env(safe-area-inset-top)) 18px 12px;display:flex;justify-content:space-between;align-items:center;gap:10px;">
        <div style="min-width:0;"><div style="font-size:11px;font-weight:600;color:#86efac;text-transform:uppercase;">Step ${ui.cook.stepIdx + 1} of ${total}</div><div style="font-size:14px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(recipe.title)}</div></div>
        <button id="cook-exit-btn" type="button" class="close-btn" style="background:rgba(255,255,255,0.12);color:#fff;">×</button>
      </div>
      <div style="padding:0 18px;"><div class="progress-track" style="background:rgba(255,255,255,0.15);margin:0;"><div class="progress-fill" style="width:${pct}%;background:#86efac;"></div></div></div>
      <div class="main-scroll" style="padding:22px 18px;display:flex;flex-direction:column;gap:18px;justify-content:space-between;">
        <div style="display:flex;flex-direction:column;gap:12px;">
          ${recipe.img ? `<img src="${recipe.img}" alt="${esc(recipe.title)}" style="width:100%;height:170px;object-fit:cover;border-radius:14px;" />` : ''}
          <h2 style="margin:0;font-size:22px;font-weight:700;">${esc(step.title)}</h2>
          <p style="margin:0;font-size:16px;line-height:1.5;color:#e4ece8;">${esc(step.text)}</p>
        </div>
        ${step.timerSec > 0 ? `
          <div style="background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.14);border-radius:14px;padding:14px;display:flex;justify-content:space-between;align-items:center;">
            <div><div style="font-size:11px;color:#86efac;font-weight:600;text-transform:uppercase;">Timer</div><div id="cook-timer-display" style="font-size:30px;font-weight:700;font-variant-numeric:tabular-nums;">${formatTimer(ui.cook.timerRemaining)}</div></div>
            <div style="display:flex;gap:8px;">
              <button id="cook-timer-toggle" type="button" class="btn-white" style="color:#141917;">${ui.cook.timerRunning ? 'Pause' : ui.cook.timerRemaining === 0 ? 'Done' : 'Start'}</button>
              <button id="cook-timer-reset" type="button" class="cam-btn" style="flex:0;padding:8px 12px;">Reset</button>
            </div>
          </div>` : ''}
      </div>
      <div style="padding:12px 18px max(22px,env(safe-area-inset-bottom));border-top:1px solid rgba(255,255,255,0.12);display:flex;gap:8px;">
        <button id="cook-prev-btn" type="button" class="cam-btn" style="flex:0;padding:10px 14px;${ui.cook.stepIdx === 0 ? 'opacity:0.35;pointer-events:none;' : ''}">Back</button>
        ${isLast
          ? `<button id="cook-finish-btn" type="button" class="btn-white full-w" style="color:#141917;">Finish${match.matched.length ? ` & mark ${match.matched.length} used` : ''}</button>`
          : `<button id="cook-next-btn" type="button" class="btn-white full-w" style="color:#141917;">Next step</button>`}
      </div>
    `;

    $('#cook-exit-btn').onclick = exitCookMode;
    $('#cook-prev-btn').onclick = () => { stopCookTimer(); ui.cook.stepIdx -= 1; ui.cook.timerRemaining = recipe.steps[ui.cook.stepIdx].timerSec || 0; renderCookMode(); };
    const n = $('#cook-next-btn'); if (n) n.onclick = () => { stopCookTimer(); ui.cook.stepIdx += 1; ui.cook.timerRemaining = recipe.steps[ui.cook.stepIdx].timerSec || 0; renderCookMode(); };
    const f = $('#cook-finish-btn'); if (f) f.onclick = () => { exitCookMode(); completeRecipe(recipe.id); };
    const tg = $('#cook-timer-toggle'); if (tg) tg.onclick = () => {
      if (ui.cook.timerRunning) { stopCookTimer(); renderCookMode(); }
      else {
        if (ui.cook.timerRemaining <= 0) ui.cook.timerRemaining = step.timerSec;
        ui.cook.timerRunning = true;
        ui.cook.timerInterval = setInterval(() => {
          ui.cook.timerRemaining = Math.max(0, ui.cook.timerRemaining - 1);
          const d = $('#cook-timer-display'); if (d) d.textContent = formatTimer(ui.cook.timerRemaining);
          if (ui.cook.timerRemaining === 0) { stopCookTimer(); const b = $('#cook-timer-toggle'); if (b) b.textContent = 'Done'; }
        }, 1000);
        renderCookMode();
      }
    };
    const r = $('#cook-timer-reset'); if (r) r.onclick = () => { stopCookTimer(); ui.cook.timerRemaining = step.timerSec; renderCookMode(); };
  }

  // ---------- Mutations ----------
  function snapshot() {
    ui.undoSnapshot = { items: JSON.parse(JSON.stringify(data.items)), history: JSON.parse(JSON.stringify(data.history)) };
  }

  function markUsed(id) {
    const idx = data.items.findIndex((i) => i.id === id);
    if (idx === -1) return;
    snapshot();
    const [item] = data.items.splice(idx, 1);
    data.history.savedTotal += item.value;
    data.history.itemsRescued += 1;
    data.history.kgPrevented += 0.25;
    record(item.value);
    save(); render(true); showSnack(`Used ${esc(item.name)} (+${money(item.value)})`, true);
  }

  function toggleFreeze(id) {
    const item = data.items.find((i) => i.id === id);
    if (!item) return;
    if (isExpired(item)) { showSnack('Past its date. Discard it rather than freezing.'); return; }
    snapshot();
    if (item.frozen) { item.frozen = false; item.daysLeft = 2; showSnack(`Moved ${esc(item.name)} to fridge`, true); }
    else { item.frozen = true; item.daysLeft = 90; showSnack(`Froze ${esc(item.name)}`, true); }
    save(); render(true);
  }

  function tossItem(id) {
    const idx = data.items.findIndex((i) => i.id === id);
    if (idx === -1) return;
    snapshot();
    const [item] = data.items.splice(idx, 1);
    save(); render(true); showSnack(`Removed ${esc(item.name)}`, true);
  }

  function completeRecipe(recipeId) {
    const recipe = RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return;
    const match = computeRecipeMatch(recipe);
    if (!match.matched.length) { showSnack('Marked cooked.'); return; }
    snapshot();
    let saved = 0;
    match.matched.forEach((m) => {
      const idx = data.items.findIndex((i) => i.id === m.id);
      if (idx !== -1) { saved += data.items[idx].value; data.items.splice(idx, 1); }
    });
    data.history.savedTotal += saved;
    data.history.itemsRescued += match.matched.length;
    data.history.kgPrevented += match.matched.length * 0.25;
    record(saved);
    save(); render(true); showSnack(`Used ${match.matched.length} items (+${money(saved)})`, true);
  }

  // ---------- Main Render ----------
  let lastTab = null;
  function render(preserveScroll = false) {
    refresh();
    data.items.forEach((i) => { if (FOOD_MAP[i.id]) i.img = FOOD_MAP[i.id].img; });
    updateChrome();
    const content = $('#app-content');
    const prevTop = (preserveScroll && lastTab === ui.activeTab) ? content.scrollTop : 0;

    if (ui.activeTab !== 'scan' && ui.cameraActive) stopCamera();

    if (ui.activeTab === 'fridge') content.innerHTML = renderFridge();
    else if (ui.activeTab === 'scan') content.innerHTML = renderScan();
    else if (ui.activeTab === 'meals') content.innerHTML = renderMeals();
    else if (ui.activeTab === 'list') content.innerHTML = renderRestock();
    else content.innerHTML = renderImpact();

    content.scrollTop = (lastTab === ui.activeTab && preserveScroll) ? prevTop : 0;
    lastTab = ui.activeTab;
    bindEvents();

    if (ui.activeTab === 'scan' && ui.cameraActive && ui.cameraStream) {
      const vid = $('#live-camera-video');
      if (vid && vid.srcObject !== ui.cameraStream) {
        vid.srcObject = ui.cameraStream;
        vid.play().catch(() => {});
      }
    }
  }

  function bindFridgeItems() {
    document.querySelectorAll('[data-open-item]').forEach((el) => {
      el.onclick = () => openItemSheet(el.dataset.openItem);
      el.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openItemSheet(el.dataset.openItem); } };
    });
    document.querySelectorAll('[data-use-item]').forEach((el) => { el.onclick = (e) => { e.stopPropagation(); markUsed(el.dataset.useItem); }; });
    document.querySelectorAll('[data-freeze-item]').forEach((el) => { el.onclick = (e) => { e.stopPropagation(); toggleFreeze(el.dataset.freezeItem); }; });
    document.querySelectorAll('[data-toss-item]').forEach((el) => { el.onclick = (e) => { e.stopPropagation(); tossItem(el.dataset.tossItem); }; });
  }

  function syncPickerHeader() {
    const selCount = ui.pickedFoodIds.length;
    const countEl = $('#scan-selected-count');
    if (countEl) countEl.textContent = `${selCount} selected · Tap foods you actually have`;
    const stripWrap = $('#selected-strip-wrap');
    if (stripWrap) {
      stripWrap.innerHTML = renderSelectedStripHtml();
      stripWrap.querySelectorAll('[data-unpick-chip]').forEach((chip) => {
        chip.onclick = () => {
          const id = chip.dataset.unpickChip;
          ui.pickedFoodIds = ui.pickedFoodIds.filter((x) => x !== id);
          const list = $('#scan-picker-list');
          if (list) { list.innerHTML = renderPickerListHtml(); bindPickerRows(); }
          syncPickerHeader();
        };
      });
    }
    const addBtn = $('#add-picked-btn');
    if (addBtn) {
      addBtn.disabled = selCount === 0;
      addBtn.textContent = `Save ${selCount} Food${selCount === 1 ? '' : 's'} & See My Recipes`;
    }
  }

  function bindPickerRows() {
    document.querySelectorAll('[data-toggle-pick]').forEach((el) => {
      el.onclick = () => {
        const id = el.dataset.togglePick;
        ui.pickedFoodIds = ui.pickedFoodIds.includes(id)
          ? ui.pickedFoodIds.filter((x) => x !== id)
          : [...ui.pickedFoodIds, id];
        el.classList.toggle('selected', ui.pickedFoodIds.includes(id));
        const box = el.querySelector('.check-box');
        if (box) box.classList.toggle('on', ui.pickedFoodIds.includes(id));
        syncPickerHeader();
      };
    });
  }

  function autoMatchFoodsFromText(raw) {
    const tokens = String(raw || '')
      .split(/[,;\n]+/)
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length >= 2);
    if (!tokens.length) {
      showSnack('Type items separated by commas (e.g. eggs, spinach)');
      return;
    }
    const matched = [];
    for (const tok of tokens) {
      const hit = FOODS.find((f) => {
        const nameL = f.name.toLowerCase();
        if (nameL === tok || nameL.includes(tok) || tok.includes(nameL)) return true;
        return (f.aliases || []).some((a) => {
          const al = a.toLowerCase();
          return al === tok || al.includes(tok) || tok.includes(al);
        });
      });
      if (hit && !matched.includes(hit.id)) matched.push(hit.id);
    }
    if (!matched.length) {
      showSnack('No catalog match found — try a simpler word or + Custom');
      return;
    }
    ui.pickedFoodIds = Array.from(new Set([...ui.pickedFoodIds, ...matched]));
    render(true);
    showSnack(`Matched ${matched.length} food${matched.length === 1 ? '' : 's'}!`);
  }

  function bindEvents() {
    const search = $('#fridge-search');
    if (search) search.oninput = (e) => {
      ui.searchQuery = e.target.value;
      const box = $('#fridge-list-container');
      if (box) { box.innerHTML = buildFridgeListHtml(); bindFridgeItems(); }
    };
    document.querySelectorAll('[data-fridge-view]').forEach((el) => { el.onclick = () => { ui.fridgeView = el.dataset.fridgeView; render(true); }; });
    document.querySelectorAll('.filter-pill[data-filter]').forEach((el) => { el.onclick = () => { ui.filter = el.dataset.filter; render(true); }; });
    bindFridgeItems();

    const clearFridge = $('#clear-fridge-btn');
    if (clearFridge) clearFridge.onclick = () => {
      if (!confirm('Remove all items from your fridge so you can start fresh with your real food?')) return;
      snapshot();
      data.items = [];
      save();
      render(false);
      showSnack('Fridge cleared — ready for your real foods!', true);
    };

    const add = $('#open-add-btn'); if (add) add.onclick = openAddSheet;
    const left = $('#log-leftovers-btn'); if (left) left.onclick = openLeftoversSheet;
    const hero = $('#hero-rescue-btn'); if (hero) hero.onclick = () => { ui.activeTab = 'meals'; render(false); };
    const fs = $('#fridge-open-scan-btn'); if (fs) fs.onclick = () => { ui.activeTab = 'scan'; ui.scanStep = 'capture'; render(false); };

    // Scanner bindings
    const startCam = $('#start-camera-btn'); if (startCam) startCam.onclick = startLiveCamera;
    const stopCam = $('#stop-camera-btn'); if (stopCam) stopCam.onclick = () => { stopCamera(); render(true); };
    const capBtn = $('#capture-frame-btn'); if (capBtn) capBtn.onclick = captureLiveFrame;
    const skipBtn = $('#skip-to-picker-btn'); if (skipBtn) skipBtn.onclick = () => { stopCamera(); ui.scanStep = 'review'; render(false); };
    const retakeBtn = $('#retake-photo-btn'); if (retakeBtn) retakeBtn.onclick = () => { ui.scanStep = 'capture'; ui.visionStatus = ''; render(false); };
    const runVis = $('#run-vision-btn'); if (runVis) runVis.onclick = runVisionBackend;
    const scanMan = $('#scan-manual-add-btn'); if (scanMan) scanMan.onclick = openAddSheet;

    const dz = $('#camera-dropzone');
    if (dz) {
      dz.addEventListener('dragover', (e) => { e.preventDefault(); dz.classList.add('dragover'); });
      dz.addEventListener('dragleave', () => dz.classList.remove('dragover'));
      dz.addEventListener('drop', (e) => {
        e.preventDefault();
        dz.classList.remove('dragover');
        const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (file && file.type && file.type.startsWith('image/')) {
          handleSelectedImageFile(file);
        } else {
          showSnack('Please drop an image file (JPG, PNG, WebP).');
        }
      });
    }

    const qmBtn = $('#quick-match-btn');
    const qmInput = $('#quick-paste-input');
    if (qmBtn && qmInput) {
      qmBtn.onclick = () => autoMatchFoodsFromText(qmInput.value);
      qmInput.onkeydown = (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          autoMatchFoodsFromText(qmInput.value);
        }
      };
    }

    const pSearch = $('#picker-search');
    if (pSearch) pSearch.oninput = (e) => {
      ui.pickerQuery = e.target.value;
      const box = $('#scan-picker-list');
      if (box) { box.innerHTML = renderPickerListHtml(); bindPickerRows(); }
    };
    document.querySelectorAll('[data-picker-cat]').forEach((el) => {
      el.onclick = () => {
        ui.pickerCategory = el.dataset.pickerCat;
        document.querySelectorAll('[data-picker-cat]').forEach((p) => p.classList.toggle('active', p.dataset.pickerCat === ui.pickerCategory));
        const box = $('#scan-picker-list');
        if (box) { box.innerHTML = renderPickerListHtml(); bindPickerRows(); }
      };
    });
    bindPickerRows();
    syncPickerHeader();

    const addPicked = $('#add-picked-btn');
    if (addPicked) addPicked.onclick = () => {
      let added = 0, merged = 0;
      ui.pickedFoodIds.forEach((id) => {
        const res = upsertFoodById(id);
        if (res === 'merged') merged++;
        else if (res === 'added') added++;
      });
      ui.pickedFoodIds = [];
      ui.scanStep = 'capture';
      ui.activeTab = 'meals';
      ui.recipeCategory = 'All';
      ui.onlyHaveIngredients = true;
      ui.onlyReadyRecipes = false;
      ui.rouletteIdx = 0;
      render(false);
      showSnack(`Saved (${added} new, ${merged} updated) — showing your matched recipes!`);
    };

    // Recipes bindings
    const recSearch = $('#recipe-search');
    if (recSearch) recSearch.oninput = (e) => { ui.recipeSearch = e.target.value; render(true); const el = $('#recipe-search'); if (el) { el.focus(); const l = el.value.length; el.setSelectionRange(l, l); } };
    document.querySelectorAll('[data-rec-cat]').forEach((el) => { el.onclick = () => { ui.recipeCategory = el.dataset.recCat; ui.rouletteIdx = 0; render(true); }; });
    document.querySelectorAll('[data-diet]').forEach((el) => { el.onclick = () => { ui.dietFilter = el.dataset.diet; ui.rouletteIdx = 0; render(true); }; });
    const tr = $('#toggle-ready-only'); if (tr) tr.onclick = () => { ui.onlyReadyRecipes = !ui.onlyReadyRecipes; ui.rouletteIdx = 0; render(true); };
    const tg = $('#toggle-gear-only'); if (tg) tg.onclick = () => { ui.onlyMyKitchen = !ui.onlyMyKitchen; ui.rouletteIdx = 0; render(true); };
    const th = $('#toggle-have-only'); if (th) th.onclick = () => { ui.onlyHaveIngredients = !ui.onlyHaveIngredients; ui.rouletteIdx = 0; render(true); };
    const mk = $('#meals-kitchen-btn'); if (mk) mk.onclick = () => openKitchenSheet(false);
    const spin = $('#roulette-spin-btn'); if (spin) spin.onclick = () => { ui.rouletteIdx += 1; render(true); };
    const showAll = $('#show-all-recipes-btn'); if (showAll) showAll.onclick = () => { ui.recipeCategory = 'All'; ui.dietFilter = 'Any'; ui.onlyMyKitchen = false; ui.onlyHaveIngredients = false; ui.onlyReadyRecipes = false; ui.recipeSearch = ''; render(false); };
    document.querySelectorAll('[data-open-recipe]').forEach((el) => {
      el.onclick = () => openRecipeSheet(el.dataset.openRecipe);
      el.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openRecipeSheet(el.dataset.openRecipe); } };
    });

    // Restock bindings
    const rf = $('#restock-add-form');
    if (rf) rf.onsubmit = (e) => { e.preventDefault(); const v = $('#restock-input').value.trim(); if (v) { addToRestock(v, 'Added manually'); render(true); } };
    document.querySelectorAll('[data-toggle-restock]').forEach((el) => {
      el.onclick = () => { const r = data.restock.find((x) => x.id === el.dataset.toggleRestock); if (r) { r.checked = !r.checked; save(); render(true); } };
    });
    document.querySelectorAll('[data-remove-restock]').forEach((el) => {
      el.onclick = () => { data.restock = data.restock.filter((x) => x.id !== el.dataset.removeRestock); save(); render(true); };
    });
    const clr = $('#clear-checked-btn'); if (clr) clr.onclick = () => { data.restock = data.restock.filter((x) => !x.checked); save(); render(true); };
    const is = $('#impact-open-settings'); if (is) is.onclick = () => openSettingsSheet(false);
  }

  function handleSelectedImageFile(file) {
    if (!file) return;
    stopCamera();
    const reader = new FileReader();
    reader.onerror = () => showSnack('Could not read image file.');
    reader.onload = () => {
      const rawUrl = String(reader.result || '');
      const img = new Image();
      img.onerror = () => {
        ui.capturedPhotoUrl = rawUrl;
        ui.capturedDataBase64 = rawUrl.split(',')[1] || null;
        ui.activeTab = 'scan';
        ui.scanStep = 'review';
        ui.visionStatus = data.settings.visionApiUrl
          ? 'Photo loaded! Analyzing with AI endpoint...'
          : 'Select only the foods actually in your photo below.';
        render(false);
        if (data.settings.visionApiUrl && ui.capturedDataBase64) runVisionBackend();
      };
      img.onload = () => {
        try {
          const canvas = $('#capture-canvas');
          const maxDim = 960;
          const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressed = canvas.toDataURL('image/jpeg', 0.82);
          ui.capturedPhotoUrl = compressed;
          ui.capturedDataBase64 = compressed.split(',')[1] || null;
        } catch {
          ui.capturedPhotoUrl = rawUrl;
          ui.capturedDataBase64 = rawUrl.split(',')[1] || null;
        }
        ui.activeTab = 'scan';
        ui.scanStep = 'review';
        ui.visionStatus = data.settings.visionApiUrl
          ? 'Photo loaded! Analyzing with AI endpoint...'
          : 'Select only the foods actually in your photo below.';
        render(false);
        if (data.settings.visionApiUrl && ui.capturedDataBase64) runVisionBackend();
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  }

  ['take-photo-input', 'upload-photo-input'].forEach((inputId) => {
    const inp = document.getElementById(inputId);
    if (!inp) return;
    inp.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) handleSelectedImageFile(file);
      e.target.value = '';
    });
  });

  // Global navigation & sheet delegation
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.tab !== 'scan') stopCamera();
      ui.activeTab = btn.dataset.tab;
      closeSheet();
      render(false);
    });
  });
  $('#open-settings-btn').addEventListener('click', () => openSettingsSheet(false));

  $('#sheet-overlay').addEventListener('click', (e) => {
    if (e.target.id === 'sheet-overlay' || e.target.closest('[data-close-sheet]')) { closeSheet(); return; }
    const adj = e.target.closest('[data-adj-days]');
    if (adj) {
      const item = data.items.find((i) => i.id === adj.dataset.adjDays);
      if (item) { item.daysLeft = Math.max(0, Math.min(180, item.daysLeft + parseInt(adj.dataset.delta, 10))); save(); openItemSheet(item.id, true); render(true); }
      return;
    }
    const u = e.target.closest('[data-use-item]'); if (u && u.dataset.closeAfter) { closeSheet(); markUsed(u.dataset.useItem); return; }
    const f = e.target.closest('[data-freeze-item]'); if (f && f.dataset.closeAfter) { closeSheet(); toggleFreeze(f.dataset.freezeItem); return; }
    const eq = e.target.closest('[data-toggle-equip]');
    if (eq) {
      const id = eq.dataset.toggleEquip;
      data.equipment = data.equipment.includes(id) ? data.equipment.filter((x) => x !== id) : [...data.equipment, id];
      save(); openKitchenSheet(true); render(true); return;
    }
    const un = e.target.closest('[data-set-unit]');
    if (un) { data.settings[un.dataset.setUnit] = un.dataset.val; save(); openSettingsSheet(true); render(true); return; }
    const al = e.target.closest('[data-set-allergy]');
    if (al) {
      const a = al.dataset.setAllergy;
      data.settings.allergies = data.settings.allergies.includes(a) ? data.settings.allergies.filter((x) => x !== a) : [...data.settings.allergies, a];
      save(); openSettingsSheet(true); render(true); return;
    }
    const rl = e.target.closest('[data-add-restock]'); if (rl) { addToRestock(rl.dataset.addRestock, 'From recipe'); return; }
    const sc = e.target.closest('[data-start-cook]'); if (sc) { startCookMode(sc.dataset.startCook); return; }
    const cn = e.target.closest('[data-cook-now]'); if (cn) { closeSheet(); completeRecipe(cn.dataset.cookNow); }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (ui.cook.active) exitCookMode();
      else closeSheet();
    }
  });

  if (window.UMF_PHOTOS_READY) window.UMF_PHOTOS_READY.then(() => { if (!document.activeElement || !document.activeElement.matches('input,textarea,select')) render(true); });

  // Laptop shortcuts: keys 1-5 switch screens.
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,textarea,select') || document.querySelector('.overlay:not(.hidden)')) return;
    const tab = document.querySelectorAll('.nav-btn')[Number(e.key) - 1];
    if (tab) tab.click();
  });

  document.addEventListener('paste', (e) => {
    const items = e.clipboardData && e.clipboardData.items;
    if (!items) return;
    for (const item of items) {
      if (item.type && item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          handleSelectedImageFile(file);
          showSnack('Pasted image loaded!');
          break;
        }
      }
    }
  });

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); ui.deferredInstallPrompt = e;
    const b = $('#install-pwa-btn'); if (b) b.classList.remove('hidden');
  });
  $('#install-pwa-btn').addEventListener('click', async () => {
    if (!ui.deferredInstallPrompt) return;
    ui.deferredInstallPrompt.prompt();
    await ui.deferredInstallPrompt.userChoice;
    ui.deferredInstallPrompt = null;
    $('#install-pwa-btn').classList.add('hidden');
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => {}); });
  }

  try {
    const hash = (window.location && window.location.hash ? window.location.hash : '').replace('#', '');
    if (['fridge', 'scan', 'meals', 'list', 'impact'].includes(hash)) ui.activeTab = hash;
  } catch { /* ignore in restricted iframe */ }

  try {
    renderOnboarding();
    render(false);
  } catch (err) {
    const box = document.querySelector('#app-content');
    if (box) {
      box.innerHTML = '<div style="padding:20px;font-family:sans-serif;"><h3>Load error</h3><pre style="white-space:pre-wrap;font-size:12px;">' + esc(err && err.stack ? err.stack : String(err)) + '</pre></div>';
    }
  }
})();

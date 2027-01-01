(() => {
  'use strict';

  // TEMPEL URL Web App Google Apps Script (/exec) Anda di bawah ini
  // agar SEMUA pengunjung (browser baru / Incognito) langsung membaca data dari Google Sheets.
  // Catatan: JANGAN menaruh ADMIN_KEY di sini — ADMIN_KEY hanya dimasukkan saat login Admin.
  const DEFAULT_GAS_URL = 'https://script.google.com/macros/s/AKfycbzeYX17uFWj30O9_oVM37syVsZPYh-wVSro-JJVaFvbk6YcPpb9kChKBRKLf0Hj_N6x/exec';

  const STORAGE_KEYS = {
    apps: 'dukunexcel_hub_apps_v2',
    feedback: 'dukunexcel_hub_feedback_v1',
    analytics: 'dukunexcel_hub_analytics_v1',
    theme: 'dukunexcel_hub_theme_v1',
    gas: 'dukunexcel_hub_gas_v1',
    skills: 'dukunexcel_hub_skills_v1',
    education: 'dukunexcel_hub_education_v1',
    updates: 'dukunexcel_hub_updates_v1',
    dismissedUpdateId: 'dukunexcel_hub_dismissed_update_id',
    seenUpdateId: 'dukunexcel_hub_seen_update_id'
  };

  const DEFAULT_SKILL_GROUPS = [
    {
      title: 'Data & Spreadsheet',
      icon: 'table-2',
      items: [
        { name: 'Microsoft Excel', score: 10 },
        { name: 'Excel VBA', score: 9 },
        { name: 'Google Apps Script', score: 9 },
        { name: 'AppSheet', score: 8 },
        { name: 'Google Sheets', score: 7 }
      ]
    },
    {
      title: 'Administrasi & Audit',
      icon: 'shield-check',
      items: [
        { name: 'Audit Keuangan', score: 9 },
        { name: 'Administrasi Lembaga', score: 9 }
      ]
    },
    {
      title: 'Web & Aplikasi',
      icon: 'code-2',
      items: [
        { name: 'PWA (Progressive Web App)', score: 8 },
        { name: 'Tailwind CSS & Alpine.js', score: 8 },
        { name: 'Firebase', score: 8 },
        { name: 'Supabase (PostgreSQL)', score: 8 },
        { name: 'CSS', score: 7 },
        { name: 'Next.js', score: 7 },
        { name: 'Kotlin', score: 7 }
      ]
    },
    {
      title: 'Desain & Visual',
      icon: 'palette',
      items: [
        { name: 'Adobe Photoshop', score: 8 },
        { name: 'CorelDRAW', score: 7 }
      ]
    }
  ];

  // Daftar aplikasi sekarang dimuat sepenuhnya dari Google Sheets (tidak di-hardcode).
  const DEFAULT_APPS = [];

  // State
  const state = {
    apps: [],
    skills: [],
    education: [],
    updates: [],
    feedback: [],
    analytics: [],
    category: 'Semua',
    search: '',
    fbFilter: 'ALL',
    insightSearch: '',
    rating: 5,
    gas: { url: '', key: '' },
    isAdmin: false,
    isLiveGas: false,
    charts: { clicks: null, rating: null, trend: null },
    pendingConfirm: null,
    activeDetailId: null,
    lightboxItems: [],
    lightboxIndex: 0
  };

  function lsGet(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }
  function lsSet(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {}
  }

  function nowWib() {
    try {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Jakarta',
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit',
        hour12: false
      }).formatToParts(new Date());
      const map = {};
      parts.forEach((p) => { map[p.type] = p.value; });
      return `${map.year}-${map.month}-${map.day} ${map.hour}:${map.minute}:${map.second}`;
    } catch (_) {
      return new Date().toISOString().slice(0, 19).replace('T', ' ');
    }
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(url) {
    const trimmed = String(url || '').trim();
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return 'https://' + trimmed;
  }

  function slugify(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || ('app-' + Date.now());
  }

  function detectDevice() {
    const ua = navigator.userAgent || '';
    if (/android/i.test(ua)) return 'Android';
    if (/iphone|ipad|ipod/i.test(ua)) return 'iOS';
    return 'Desktop';
  }

  function showToast(msg) {
    const wrap = document.getElementById('toastWrap');
    if (!wrap) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 2600);
  }

  function copyText(text, okMsg = 'Berhasil disalin!') {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(okMsg)).catch(() => fallbackCopy(text, okMsg));
    } else {
      fallbackCopy(text, okMsg);
    }
  }
  function fallbackCopy(text, okMsg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(okMsg);
    } catch (_) {
      showToast('Gagal menyalin teks.');
    }
    ta.remove();
  }

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  // History-aware Overlay Stack (handles Android hardware Back button)
  const overlayStack = [];
  let isPoppingFromHistory = false;

  function pushOverlay(key) {
    if (overlayStack[overlayStack.length - 1] === key) return;
    overlayStack.push(key);
    try {
      history.pushState({ dukunOverlay: key }, '');
    } catch (_) {}
  }

  function popOverlay(key) {
    const idx = overlayStack.lastIndexOf(key);
    if (idx === -1) return;
    const isTop = idx === overlayStack.length - 1;
    overlayStack.splice(idx, 1);
    if (isTop && !isPoppingFromHistory) {
      try {
        if (history.state && history.state.dukunOverlay === key) {
          history.back();
        }
      } catch (_) {}
    }
  }

  window.addEventListener('popstate', () => {
    if (overlayStack.length === 0) return;
    const topKey = overlayStack.pop();
    isPoppingFromHistory = true;
    try {
      if (topKey === 'lightboxModal') {
        const el = document.getElementById('lightboxModal');
        if (el) el.classList.remove('open');
      } else if (topKey === 'mobileNavDrawer') {
        const el = document.getElementById('mobileNavDrawer');
        if (el) el.classList.remove('open');
      } else {
        const el = document.getElementById(topKey);
        if (el) el.classList.remove('open');
      }
    } finally {
      isPoppingFromHistory = false;
    }
  });

  // Modals
  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    const alreadyOpen = el.classList.contains('open');
    el.classList.add('open');
    if (!alreadyOpen) pushOverlay(id);
  }
  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    const wasOpen = el.classList.contains('open');
    el.classList.remove('open');
    if (wasOpen) popOverlay(id);
  }

  // Admin Mode
  function setAdminMode(active) {
    state.isAdmin = Boolean(active);
    document.body.classList.toggle('admin-mode', state.isAdmin);
    const btn = document.getElementById('adminToggleBtn');
    const lbl = document.getElementById('adminBtnLabel');
    if (btn && lbl) {
      lbl.textContent = state.isAdmin ? 'Admin Aktif' : 'Admin';
      const iconName = state.isAdmin ? 'unlock' : 'lock';
      const oldIcon = btn.querySelector('svg, i');
      if (oldIcon) oldIcon.outerHTML = `<i data-lucide="${iconName}" style="width:14px;height:14px"></i>`;
      refreshIcons();
    }
    try {
      if (state.isAdmin) sessionStorage.setItem('dukunexcel_admin', '1');
      else sessionStorage.removeItem('dukunexcel_admin');
    } catch (_) {}
    updateGasBadge();
    if (state.apps && state.apps.length > 0 && document.getElementById('appsGrid')) {
      renderApps();
    }
    renderInsight();
  }

  // Theme
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const btn = document.getElementById('themeToggleBtn');
    if (btn) {
      btn.innerHTML = `<i data-lucide="${theme === 'dark' ? 'sun' : 'moon'}" style="width:16px;height:16px"></i>`;
      refreshIcons();
    }
    lsSet(STORAGE_KEYS.theme, theme);
    renderCharts();
  }

  // Tabs
  function switchTab(tabName) {
    document.querySelectorAll('.tab-panel').forEach((p) => {
      p.classList.toggle('active', p.id === 'tab-' + tabName);
    });
    document.querySelectorAll('[data-tab]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-tab') === tabName);
    });
    if (tabName === 'insight') renderInsight();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // GAS API helpers
  async function gasGet(params) {
    if (!state.gas.url) return null;
    const qs = new URLSearchParams(params).toString();
    const res = await fetch(`${state.gas.url}?${qs}`, { method: 'GET' });
    return await res.json();
  }

  async function gasPost(payload) {
    if (!state.gas.url) return null;
    const res = await fetch(state.gas.url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
    return await res.json();
  }

  function updateGasBadge() {
    const sourceBadge = document.getElementById('insightSourceBadge');
    const hint = document.getElementById('fbStorageHint');
    if (!sourceBadge || !hint) return;

    if (state.isLiveGas && state.gas.url) {
      sourceBadge.textContent = state.isAdmin ? 'Admin · Sheets Live' : 'Ringkasan Publik · Live';
      hint.textContent = 'Tanggapan akan disimpan langsung ke Google Sheets.';
    } else {
      sourceBadge.textContent = state.isAdmin ? 'Admin · Data Lokal' : 'Ringkasan Publik';
      hint.textContent = 'Tersimpan di browser lokal. Hubungkan Apps Script di Mode Admin untuk menyimpan ke Google Sheets.';
    }
  }

  async function syncFromGas(silent = false) {
    if (!state.gas.url) {
      if (!silent) showToast('Masukkan URL Google Apps Script terlebih dahulu.');
      return;
    }
    try {
      const init = await gasGet({ action: 'init', _t: Date.now() });
      if (init && init.ok) {
        state.isLiveGas = true;
        if (Array.isArray(init.apps) && init.apps.length > 0) {
          state.apps = init.apps.map((a) => ({
            ...a,
            screenshots: Array.isArray(a.screenshots) ? a.screenshots : []
          })).sort((a, b) => Number(a.order || 99) - Number(b.order || 99));
          lsSet(STORAGE_KEYS.apps, state.apps);
        }
        if (Array.isArray(init.skills) && init.skills.length > 0) {
          state.skills = init.skills;
          lsSet(STORAGE_KEYS.skills, state.skills);
        }
        if (Array.isArray(init.education) && init.education.length > 0) {
          state.education = init.education.sort((a, b) => Number(a.order || 99) - Number(b.order || 99));
          lsSet(STORAGE_KEYS.education, state.education);
        }
        if (Array.isArray(init.updates)) {
          state.updates = init.updates;
          lsSet(STORAGE_KEYS.updates, state.updates);
        }
        if (Array.isArray(init.feedback)) {
          state.feedback = init.feedback;
          lsSet(STORAGE_KEYS.feedback, state.feedback);
        }
        if (state.gas.key) {
          try {
            const ins = await gasGet({ action: 'insight', key: state.gas.key });
            if (ins && ins.ok) {
              if (Array.isArray(ins.apps) && ins.apps.length > 0) {
                state.apps = ins.apps.map((a) => ({
                  ...a,
                  screenshots: Array.isArray(a.screenshots) ? a.screenshots : []
                })).sort((a, b) => Number(a.order || 99) - Number(b.order || 99));
                lsSet(STORAGE_KEYS.apps, state.apps);
              }
              if (Array.isArray(ins.feedback)) {
                state.feedback = ins.feedback;
                lsSet(STORAGE_KEYS.feedback, state.feedback);
              }
              if (Array.isArray(ins.analytics)) {
                state.analytics = ins.analytics;
                lsSet(STORAGE_KEYS.analytics, state.analytics);
              }
            }
          } catch (_) {}
        }
        renderAll();
        if (!silent) showToast('Data berhasil disinkronkan dari Google Sheets.');
      } else {
        throw new Error((init && init.error) || 'Respons tidak valid');
      }
    } catch (err) {
      state.isLiveGas = false;
      updateGasBadge();
      if (!silent) showToast('Gagal terhubung ke GAS: ' + err.message);
    }
  }

  // Tracking
  function trackEvent(eventType, appId = 'hub', appName = 'Etalase PWA') {
    const entry = {
      timestamp_wib: nowWib(),
      event_type: eventType,
      app_id: appId,
      app_name: appName,
      device: detectDevice(),
      referrer: document.referrer || 'direct'
    };
    state.analytics.unshift(entry);
    if (state.analytics.length > 1000) state.analytics.length = 1000;
    lsSet(STORAGE_KEYS.analytics, state.analytics);

    if (state.gas.url) {
      gasPost({
        action: eventType === 'visit' ? 'track_visit' : 'track_click',
        app_id: appId,
        app_name: appName,
        device: entry.device,
        referrer: entry.referrer
      }).catch(() => {});
    }
  }

  function getClickCounts() {
    const map = {};
    state.analytics.forEach((a) => {
      if (a.event_type === 'click' && a.app_id) {
        map[a.app_id] = (map[a.app_id] || 0) + 1;
      }
    });
    return map;
  }

  function buildVideoEmbedHtml(rawUrl) {
    const u = String(rawUrl || '').trim();
    if (!u) return '';
    // YouTube watch / shorts / youtu.be
    const isShort = /youtube\.com\/shorts\//i.test(u);
    const ytMatch = u.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    if (ytMatch) {
      const embed = `https://www.youtube.com/embed/${ytMatch[1]}`;
      return `<div class="video-embed-box${isShort ? ' portrait' : ''}">
        <iframe src="${escapeHtml(embed)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>
      </div>`;
    }
    // Google Drive file link
    const gdMatch = u.match(/drive\.google\.com\/file\/d\/([^\/]+)/);
    if (gdMatch) {
      const embed = `https://drive.google.com/file/d/${gdMatch[1]}/preview`;
      return `<div class="video-embed-box">
        <iframe src="${escapeHtml(embed)}" allow="autoplay" loading="lazy"></iframe>
      </div>`;
    }
    // Direct mp4/webm/ogg video
    return `<div class="video-embed-box direct">
      <video src="${escapeHtml(u)}" controls playsinline preload="metadata"></video>
    </div>`;
  }

  // Render Skills (Portfolio)
  function getDefaultSkillsFlat() {
    const list = [];
    let order = 1;
    DEFAULT_SKILL_GROUPS.forEach((g) => {
      g.items.forEach((item) => {
        list.push({
          id: 'sk-' + order,
          group: g.title,
          icon: g.icon,
          name: item.name,
          score: item.score,
          order: order++
        });
      });
    });
    return list;
  }

  function groupSkills(flatList) {
    const groups = [];
    const map = {};
    (flatList || []).forEach((s) => {
      const gName = String(s.group || 'Lainnya').trim();
      if (!map[gName]) {
        map[gName] = { title: gName, icon: s.icon || 'code-2', items: [] };
        groups.push(map[gName]);
      }
      map[gName].items.push({ name: s.name, score: Number(s.score || 5) });
    });
    return groups;
  }

  function renderSkills() {
    const container = document.getElementById('skillsContainer');
    if (!container) return;
    const source = (Array.isArray(state.skills) && state.skills.length > 0)
      ? groupSkills(state.skills)
      : DEFAULT_SKILL_GROUPS;
    container.innerHTML = source.map((group) => `
      <details class="skill-col">
        <summary class="skill-summary">
          <span class="skill-summary-title"><i data-lucide="${escapeHtml(group.icon)}" style="width:17px;height:17px;color:var(--brand)"></i> ${escapeHtml(group.title)}</span>
          <span style="display:inline-flex; align-items:center; gap:8px;">
            <span class="skill-count">${group.items.length}</span>
            <i data-lucide="chevron-down" class="skill-chevron" style="width:16px;height:16px"></i>
          </span>
        </summary>
        <div class="skill-body">
          ${group.items.map((item) => `
            <div class="skill-item">
              <div class="skill-row">
                <span>${escapeHtml(item.name)}</span>
                <span>${item.score}/10</span>
              </div>
              <div class="skill-track">
                <div class="skill-fill" style="width:${item.score * 10}%"></div>
              </div>
            </div>
          `).join('')}
        </div>
      </details>
    `).join('');
    refreshIcons();
  }

  // Icon rendering
  function renderIconHtml(app) {
    if (app.iconType === 'image' && app.iconValue) {
      return `<img src="${escapeHtml(app.iconValue)}" alt="${escapeHtml(app.name)}" loading="lazy" />`;
    }
    return `<span>${escapeHtml(app.iconValue || '🚀')}</span>`;
  }

  // Render Etalase
  function renderCategoryChips() {
    const wrap = document.getElementById('categoryChips');
    const cats = ['Semua', ...new Set(state.apps.map((a) => a.category || 'Umum'))];
    if (!cats.includes(state.category)) state.category = 'Semua';
    wrap.innerHTML = cats
      .map((c) => `<button type="button" class="${c === state.category ? 'btn' : 'btn alt'} btn-sm" aria-pressed="${c === state.category}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`)
      .join('');
    wrap.querySelectorAll('button[data-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.category = btn.getAttribute('data-cat');
        renderCategoryChips();
        renderApps();
      });
    });
  }

  function getAppRatingStats(appId) {
    const items = state.feedback.filter(
      (f) => f.app_id === appId && String(f.status_moderasi || 'VISIBLE').toUpperCase() !== 'HIDDEN'
    );
    if (!items.length) return { avg: null, count: 0 };
    const sum = items.reduce((s, f) => s + Number(f.rating || 0), 0);
    return { avg: (sum / items.length).toFixed(1).replace('.', ','), count: items.length };
  }

  function getSortedAppsList(list = state.apps) {
    return (Array.isArray(list) ? list.slice() : []).sort((a, b) => {
      const oa = Number(a.order);
      const ob = Number(b.order);
      const va = Number.isFinite(oa) && oa > 0 ? oa : 9999;
      const vb = Number.isFinite(ob) && ob > 0 ? ob : 9999;
      if (va !== vb) return va - vb;
      return String(a.name || '').localeCompare(String(b.name || ''));
    });
  }

  function normalizeAppsOrder(list = state.apps) {
    const sorted = getSortedAppsList(list);
    sorted.forEach((app, idx) => {
      app.order = idx + 1;
    });
    return sorted;
  }

  async function saveAppsOrderToGas(sortedApps) {
    if (!state.gas.url || !state.gas.key) return false;
    try {
      const orders = sortedApps.map((a) => ({ id: a.id, order: Number(a.order || 1) }));
      const res = await gasPost({ action: 'save_apps_order', key: state.gas.key, orders });
      return !!(res && res.ok);
    } catch (_) {
      return false;
    }
  }

  async function moveAppOrder(appId, direction) {
    const sorted = normalizeAppsOrder(state.apps);
    const idx = sorted.findIndex((a) => a.id === appId);
    if (idx < 0) return;
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= sorted.length) return;
    const tmp = sorted[idx];
    sorted[idx] = sorted[targetIdx];
    sorted[targetIdx] = tmp;
    sorted.forEach((a, i) => { a.order = i + 1; });
    state.apps = sorted;
    lsSet(STORAGE_KEYS.apps, state.apps);
    renderApps();
    const ok = await saveAppsOrderToGas(sorted);
    if (ok) showToast(`Urutan disimpan (#${targetIdx + 1}).`);
    else if (state.gas.url && state.gas.key) showToast('Urutan diubah lokal (gagal simpan ke Sheets).');
    else showToast(`Urutan diubah (#${targetIdx + 1}).`);
  }

  function renderApps() {
    const grid = document.getElementById('appsGrid');
    const empty = document.getElementById('appsEmpty');
    const q = state.search.trim().toLowerCase();
    const clicks = getClickCounts();

    const sortedAll = getSortedAppsList();
    const filtered = sortedAll
      .filter((a) => state.category === 'Semua' || (a.category || 'Umum') === state.category)
      .filter((a) => {
        if (!q) return true;
        return (
          String(a.name || '').toLowerCase().includes(q) ||
          String(a.desc || '').toLowerCase().includes(q) ||
          String(a.category || '').toLowerCase().includes(q) ||
          String(a.badge || '').toLowerCase().includes(q)
        );
      });

    const totalClicks = Object.values(clicks).reduce((s, n) => s + n, 0);
    document.getElementById('appsCountLabel').textContent = `Menampilkan ${filtered.length} dari ${state.apps.length} aplikasi`;
    document.getElementById('clicksTotalLabel').textContent = `${totalClicks} klik shortcut tercatat`;

    if (filtered.length === 0) {
      grid.innerHTML = '';
      empty.style.display = 'block';
      return;
    }
    empty.style.display = 'none';

    grid.innerHTML = filtered
      .map((app) => {
        const appClicks = clicks[app.id] || 0;
        const shotCount = Array.isArray(app.screenshots) ? app.screenshots.filter((s) => s.url).length : 0;
        const isPrivate = String(app.visibility || 'public').toLowerCase() === 'private';
        const canOpenLink = !isPrivate || state.isAdmin;
        const hasVideo = Boolean(app.videoUrl && String(app.videoUrl).trim());
        const accent = escapeHtml(app.accent || '#0d5c52');
        const rStats = getAppRatingStats(app.id);
        return `
          <article class="ps-list-card" data-id="${escapeHtml(app.id)}">
            <div class="ps-list-main" data-action="detail" data-id="${escapeHtml(app.id)}">
              <div class="ps-list-icon" style="background:${accent};">
                ${renderIconHtml(app)}
              </div>
              <div class="ps-list-info">
                <h3 class="ps-list-title">${escapeHtml(app.name)}</h3>
                <div class="ps-list-sub">${escapeHtml(app.desc || (app.category || 'Umum'))}</div>
                <div class="ps-list-meta">
                  ${rStats.avg ? `<span class="ps-meta-pill">${rStats.avg} ★</span>` : `<span class="ps-meta-pill">${escapeHtml(app.badge || 'PWA')}</span>`}
                  ${getValidExtraLinks(app).length > 0 ? `<span class="ps-meta-pill">+${escapeHtml(getValidExtraLinks(app).map((l) => l.type).slice(0, 2).join('/'))}</span>` : ''}
                  <span class="ps-meta-dot">${escapeHtml(app.category || 'Umum')}</span>
                  ${isPrivate ? `<span class="ps-meta-pill gold">Privat</span>` : ''}
                  ${hasVideo ? `<span class="ps-meta-pill">Video</span>` : ''}
                  ${shotCount > 0 ? `<span class="ps-meta-pill">${shotCount} foto</span>` : ''}
                  <span class="ps-meta-pill order-pill admin-only">#${sortedAll.findIndex((x) => x.id === app.id) + 1}</span>
                  <span class="ps-meta-pill admin-only">${appClicks} klik</span>
                </div>
              </div>
            </div>
            <div class="ps-list-actions">
              <button class="icon-btn admin-only ps-move-btn" style="width:30px;height:30px" type="button" data-action="move-up" data-id="${escapeHtml(app.id)}" title="Geser naik" ${sortedAll.findIndex((x) => x.id === app.id) === 0 ? 'disabled' : ''}><i data-lucide="arrow-up" style="width:14px;height:14px"></i></button>
              <button class="icon-btn admin-only ps-move-btn" style="width:30px;height:30px" type="button" data-action="move-down" data-id="${escapeHtml(app.id)}" title="Geser turun" ${sortedAll.findIndex((x) => x.id === app.id) === sortedAll.length - 1 ? 'disabled' : ''}><i data-lucide="arrow-down" style="width:14px;height:14px"></i></button>
              <button class="icon-btn admin-only" style="width:30px;height:30px" type="button" data-action="edit" data-id="${escapeHtml(app.id)}" title="Edit shortcut"><i data-lucide="pencil" style="width:14px;height:14px"></i></button>
              <button class="icon-btn admin-only" style="width:30px;height:30px;color:var(--danger)" type="button" data-action="delete" data-id="${escapeHtml(app.id)}" title="Hapus shortcut"><i data-lucide="trash-2" style="width:14px;height:14px"></i></button>
              <button class="btn btn-sm admin-only ps-broadcast-btn" type="button" data-action="broadcast" data-id="${escapeHtml(app.id)}" title="Buat pengumuman / siaran aplikasi ini"><i data-lucide="megaphone" style="width:14px;height:14px"></i> Siaran</button>
              ${canOpenLink && app.url
                ? `<a class="btn btn-sm ps-visitor-cta" href="${escapeHtml(safeUrl(app.url))}" target="_blank" rel="noopener noreferrer" data-action="open" data-id="${escapeHtml(app.id)}">${getCtaLabelForBadge(app.badge, true)}</a>`
                : `<button class="btn alt btn-sm ps-visitor-cta" type="button" data-action="detail" data-id="${escapeHtml(app.id)}">Detail</button>`}
            </div>
          </article>`;
      })
      .join('');

    grid.querySelectorAll('[data-action]').forEach((el) => {
      el.addEventListener('click', () => {
        const id = el.getAttribute('data-id');
        const action = el.getAttribute('data-action');
        const app = state.apps.find((a) => a.id === id);
        if (!app) return;

        if (action === 'detail') {
          openDetailModal(app);
        } else if (action === 'open') {
          trackEvent('click', app.id, app.name);
          setTimeout(() => {
            renderApps();
            renderInsight();
          }, 120);
        } else if (action === 'copy') {
          copyText(safeUrl(app.url), 'Link aplikasi disalin!');
        } else if (action === 'move-up') {
          moveAppOrder(app.id, 'up');
        } else if (action === 'move-down') {
          moveAppOrder(app.id, 'down');
        } else if (action === 'broadcast') {
          openBroadcastForApp(app);
        } else if (action === 'edit') {
          openAppModal(app);
        } else if (action === 'delete') {
          askConfirm(
            `Shortcut "${app.name}" akan dihapus dari etalase.`,
            async () => {
              state.apps = normalizeAppsOrder(state.apps.filter((a) => a.id !== app.id));
              lsSet(STORAGE_KEYS.apps, state.apps);
              let delMsg = 'Shortcut dihapus.';
              if (state.gas.url && state.gas.key) {
                try {
                  const res = await gasPost({ action: 'delete_app', key: state.gas.key, id: app.id });
                  if (res && res.ok) {
                    await saveAppsOrderToGas(state.apps);
                    delMsg = 'Shortcut dihapus & urutan dirapikan.';
                  }
                  else delMsg = 'Hapus lokal saja (gagal Sheets: ' + ((res && res.error) || 'error') + ')';
                } catch (_) {
                  delMsg = 'Hapus lokal saja (gagal koneksi Sheets).';
                }
              }
              renderAll();
              showToast(delMsg);
            }
          );
        }
      });
    });

    refreshIcons();
  }

  // Detail & Album Screenshot Modal (Photo Left + Caption Right + Zoom)
  function getCtaLabelForBadge(badge, shortMode = false) {
    const b = String(badge || '');
    if (b === 'APK') return shortMode ? 'Unduh' : 'Unduh APK';
    if (b === 'EXE') return shortMode ? 'Unduh' : 'Unduh (.exe)';
    if (b === 'iOS') return shortMode ? 'iOS' : 'Buka di iOS';
    if (['Excel', 'Template'].includes(b)) return shortMode ? 'Unduh' : 'Unduh File';
    return shortMode ? 'Buka' : 'Buka Aplikasi';
  }

  function getPlatformIcon(type) {
    const t = String(type || '').toLowerCase();
    if (t === 'apk' || t === 'android') return 'smartphone';
    if (t === 'exe' || t === 'windows') return 'monitor';
    if (t === 'ios') return 'smartphone';
    if (t === 'excel' || t === 'template') return 'file-spreadsheet';
    if (t === 'pwa' || t === 'web') return 'globe';
    return 'external-link';
  }

  function getValidExtraLinks(app) {
    return (Array.isArray(app && app.extraLinks) ? app.extraLinks : [])
      .map((l) => ({
        type: String((l && l.type) || 'Web').trim() || 'Web',
        label: String((l && l.label) || '').trim(),
        url: safeUrl((l && l.url) || '')
      }))
      .filter((l) => Boolean(l.url));
  }

  function openDetailModal(app) {
    state.activeDetailId = app.id;
    const iconBox = document.getElementById('detailIconBox');
    iconBox.style.background = app.accent || '#0d5c52';
    iconBox.innerHTML = renderIconHtml(app);
    document.getElementById('detailAppName').textContent = app.name;
    document.getElementById('detailCategory').textContent = app.category || 'Umum';
    document.getElementById('detailDesc').textContent = app.desc || 'Belum ada deskripsi.';

    const rStats = getAppRatingStats(app.id);
    document.getElementById('detailStatRating').textContent = rStats.avg ? `${rStats.avg} ★` : 'Baru';
    document.getElementById('detailStatReviews').textContent = `${rStats.count} ulasan`;
    document.getElementById('detailBadge').textContent = app.badge || 'PWA';

    const isPrivate = String(app.visibility || 'public').toLowerCase() === 'private';
    document.getElementById('detailStatAccess').textContent = isPrivate ? 'Privat' : 'Publik';

    const copyBtn = document.getElementById('detailCopyBtn');
    const canOpen = (!isPrivate || state.isAdmin) && Boolean(app.url);
    copyBtn.style.display = canOpen ? 'inline-flex' : 'none';
    copyBtn.onclick = () => copyText(safeUrl(app.url), 'Link aplikasi disalin!');

    const openBtn = document.getElementById('detailOpenBtn');
    if (canOpen) {
      openBtn.href = safeUrl(app.url);
      openBtn.setAttribute('target', '_blank');
      openBtn.className = 'ps-cta';
      openBtn.textContent = getCtaLabelForBadge(app.badge, false);
      openBtn.onclick = () => {
        trackEvent('click', app.id, app.name);
        setTimeout(renderApps, 120);
      };
    } else {
      openBtn.href = `mailto:dukunexcel@gmail.com?subject=${encodeURIComponent('Minta Demo - ' + app.name)}`;
      openBtn.removeAttribute('target');
      openBtn.className = 'ps-cta locked';
      openBtn.innerHTML = '<i data-lucide="mail" style="width:16px;height:16px"></i> Minta Demo (Link Privat)';
      openBtn.onclick = () => {
        showToast('Membuka email untuk permintaan demo aplikasi ini.');
      };
    }

    // Multi-platform / Extra Links below CTA
    const altWrap = document.getElementById('detailAltLinks');
    if (altWrap) {
      const extras = canOpen ? getValidExtraLinks(app) : [];
      if (extras.length > 0) {
        altWrap.innerHTML = extras.map((l) => {
          const btnLabel = l.label || (l.type === 'EXE' ? 'Unduh Windows (.exe)' : (l.type === 'APK' ? 'Unduh APK' : (l.type === 'iOS' ? 'Versi iOS' : (l.type === 'Excel' ? 'Versi Excel' : l.type))));
          const icon = getPlatformIcon(l.type);
          return `<a class="ps-alt-btn" href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer"><i data-lucide="${icon}" style="width:14px;height:14px;flex-shrink:0;"></i><span>${escapeHtml(btnLabel)}</span></a>`;
        }).join('');
        altWrap.style.display = 'flex';
      } else {
        altWrap.innerHTML = '';
        altWrap.style.display = 'none';
      }
    }

    // Collapsible install & setup guide below CTA
    const guideEl = document.getElementById('detailInstallGuide');
    const guideBody = document.getElementById('detailInstallNote');
    if (guideEl && guideBody) {
      guideEl.open = false;
      const customNote = String(app.installNote || '').trim();
      const bStr = String(app.badge || '');
      const hasExtraApk = canOpen && getValidExtraLinks(app).some((l) => l.type.toUpperCase() === 'APK');
      const hasExtraExe = canOpen && getValidExtraLinks(app).some((l) => l.type.toUpperCase() === 'EXE');
      const defaultApkNote = 'File APK ini diunduh di luar Play Store sehingga Android mungkin menampilkan peringatan keamanan.\n\n1. Saat mengunduh atau membuka file, pilih Tetap unduh / Tetap instal.\n2. Jika diminta, izinkan Sumber tidak dikenal untuk browser atau pengelola file Anda.\n3. Setelah terpasang, buka aplikasi dan ikuti panduan pengaturan awal di dalam aplikasi.';
      const defaultExeNote = 'Software Windows (.exe) ini diunduh di luar Microsoft Store sehingga Windows SmartScreen mungkin menampilkan peringatan "Windows protected your PC".\n\n1. Saat peringatan muncul, klik tulisan More info.\n2. Klik tombol Run anyway untuk melanjutkan pemasangan.\n3. Jika browser menahan unduhan, pilih Keep / Tetap simpan.';
      let noteText = customNote;
      if (!noteText) {
        if (bStr === 'EXE') noteText = defaultExeNote;
        else if (bStr === 'APK') noteText = defaultApkNote;
        else if (hasExtraExe && hasExtraApk) noteText = defaultExeNote + '\n\n---\n\n' + defaultApkNote;
        else if (hasExtraExe) noteText = defaultExeNote;
        else if (hasExtraApk) noteText = defaultApkNote;
      }
      if (noteText) {
        guideBody.textContent = noteText;
        guideEl.style.display = 'block';
      } else {
        guideBody.textContent = '';
        guideEl.style.display = 'none';
      }
    }

    // Chips under "Tentang aplikasi ini"
    const chipsWrap = document.getElementById('detailChips');
    const chipList = [app.category || 'Umum', app.badge || 'PWA', isPrivate ? 'Privat' : 'Publik'];
    if (app.videoUrl) chipList.push('Video Promo');
    chipsWrap.innerHTML = chipList.map((c) => `<span class="ps-chip">${escapeHtml(c)}</span>`).join('');

    // Video promo banner
    const videoWrap = document.getElementById('detailVideoWrap');
    if (app.videoUrl && String(app.videoUrl).trim()) {
      videoWrap.innerHTML = buildVideoEmbedHtml(app.videoUrl);
      videoWrap.style.display = 'block';
    } else {
      videoWrap.innerHTML = '';
      videoWrap.style.display = 'none';
    }

    // Horizontal Play Store-style screenshot carousel
    const albumList = document.getElementById('detailAlbumList');
    const carouselWrap = albumList ? albumList.closest('.ps-carousel-wrap') : null;
    const rawShots = Array.isArray(app.screenshots) ? app.screenshots : [];
    const shots = state.isAdmin
      ? rawShots.filter((s) => (s.url && String(s.url).trim()) || (s.caption && String(s.caption).trim()))
      : rawShots.filter((s) => s.url && String(s.url).trim());
    const zoomable = shots.filter((s) => s.url && String(s.url).trim());

    if (shots.length === 0 && !state.isAdmin) {
      albumList.innerHTML = '';
      if (carouselWrap) carouselWrap.style.display = 'none';
    } else if (shots.length === 0) {
      if (carouselWrap) carouselWrap.style.display = '';
      albumList.innerHTML = `<div class="ps-slide-empty"><i data-lucide="image" style="width:28px;height:28px;opacity:0.5"></i><span>Belum ada screenshot untuk aplikasi ini.</span></div>`;
    } else {
      if (carouselWrap) carouselWrap.style.display = '';
      albumList.innerHTML = shots.map((shot, idx) => {
        const hasUrl = shot.url && String(shot.url).trim();
        const zoomIdx = hasUrl ? zoomable.findIndex((z) => z === shot) : -1;
        return `
          <div class="ps-slide" ${zoomIdx >= 0 ? `data-zoom-idx="${zoomIdx}"` : ''}>
            ${hasUrl
              ? `<div class="ps-slide-img-wrap">
                   <img src="${escapeHtml(shot.url)}" alt="${escapeHtml(shot.caption || app.name)}" loading="lazy" />
                   <span class="ps-slide-zoom"><i data-lucide="maximize-2" style="width:12px;height:12px"></i></span>
                 </div>`
              : `<div class="ps-slide-placeholder"><i data-lucide="image" style="width:24px;height:24px;opacity:0.45"></i><span>Screenshot ${idx + 1}</span></div>`}
            ${shot.caption ? `<div class="ps-slide-cap">${escapeHtml(shot.caption)}</div>` : ''}
          </div>`;
      }).join('');
    }

    albumList.querySelectorAll('[data-zoom-idx]').forEach((card) => {
      card.addEventListener('click', () => {
        const zIdx = Number(card.getAttribute('data-zoom-idx'));
        if (zIdx >= 0 && zoomable.length > 0) openLightbox(zoomable, zIdx);
      });
    });

    // Interactive Play Store star shortcuts → jump to Tanggapan form pre-filled!
    const jumpToReview = (ratingVal) => {
      closeModal('detailModal');
      const fbApp = document.getElementById('fbApp');
      if (fbApp) fbApp.value = app.id;
      if (ratingVal) setStarRating(ratingVal);
      document.getElementById('tanggapan')?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => document.getElementById('fbMessage')?.focus(), 450);
    };
    document.querySelectorAll('#detailRateStars button[data-rate]').forEach((btn) => {
      btn.onclick = () => jumpToReview(Number(btn.getAttribute('data-rate')));
    });
    document.getElementById('detailWriteReviewBtn').onclick = () => jumpToReview(5);

    openModal('detailModal');
    refreshIcons();
  }

  // Lightbox Zoom
  function openLightbox(items, index) {
    state.lightboxItems = items;
    state.lightboxIndex = index;
    renderLightbox();
    const el = document.getElementById('lightboxModal');
    const alreadyOpen = el.classList.contains('open');
    el.classList.add('open');
    if (!alreadyOpen) pushOverlay('lightboxModal');
  }
  function closeLightbox() {
    const el = document.getElementById('lightboxModal');
    const wasOpen = el.classList.contains('open');
    el.classList.remove('open');
    if (wasOpen) popOverlay('lightboxModal');
  }
  function renderLightbox() {
    const items = state.lightboxItems;
    if (!items.length) return;
    const item = items[state.lightboxIndex];
    document.getElementById('lightboxImg').src = item.url;
    document.getElementById('lightboxCaption').textContent = item.caption || '';
    document.getElementById('lightboxCounter').textContent = `${state.lightboxIndex + 1} / ${items.length}`;
    const showNav = items.length > 1;
    document.getElementById('lightboxPrevBtn').style.visibility = showNav ? 'visible' : 'hidden';
    document.getElementById('lightboxNextBtn').style.visibility = showNav ? 'visible' : 'hidden';
  }

  function compressImageToBase64(file, maxWidth = 1280, quality = 0.82) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Format gambar tidak didukung.'));
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          if (w > maxWidth) {
            h = Math.round((h * maxWidth) / w);
            w = maxWidth;
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          const mimeType = 'image/jpeg';
          const dataUrl = canvas.toDataURL(mimeType, quality);
          const base64 = dataUrl.split(',')[1];
          resolve({
            dataUrl,
            base64,
            mimeType,
            filename: (file.name || 'screenshot.jpg').replace(/\.[^.]+$/, '') + '.jpg'
          });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // Screenshot Rows Editor inside App Modal
  function addScreenshotRow(url = '', caption = '') {
    const wrap = document.getElementById('screenshotRowsEditor');
    const row = document.createElement('div');
    row.style.cssText = 'display:flex; flex-direction:column; gap:8px; padding:10px; border-radius:8px; background:var(--surface-alt); border:1px solid var(--line);';
    const hasThumb = url && String(url).trim();
    row.innerHTML = `
      <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
        <div class="ss-thumb" style="width:56px; height:40px; border-radius:6px; overflow:hidden; border:1px solid var(--line); background:var(--surface); display:grid; place-items:center; flex-shrink:0;">
          ${hasThumb ? `<img src="${escapeHtml(url)}" alt="preview" style="width:100%;height:100%;object-fit:cover;" />` : `<i data-lucide="image" style="width:16px;height:16px;color:var(--muted)"></i>`}
        </div>
        <input type="text" class="input ss-url" style="flex:1 1 180px;" placeholder="Upload foto atau tempel URL gambar..." value="${escapeHtml(url)}" />
        <input type="file" class="ss-file" accept="image/*" hidden />
        <button type="button" class="btn alt btn-sm ss-upload-btn" title="Upload screenshot dari perangkat ke Google Drive">
          <i data-lucide="upload" style="width:14px;height:14px"></i> Upload
        </button>
        <button type="button" class="icon-btn ss-remove" style="color:var(--danger)" title="Hapus baris screenshot">
          <i data-lucide="trash-2" style="width:15px;height:15px"></i>
        </button>
      </div>
      <input type="text" class="input ss-caption" placeholder="Caption penjelasan fitur di sebelah foto..." value="${escapeHtml(caption)}" />`;

    const urlInput = row.querySelector('.ss-url');
    const thumbBox = row.querySelector('.ss-thumb');
    const fileInput = row.querySelector('.ss-file');
    const uploadBtn = row.querySelector('.ss-upload-btn');

    function syncThumb(val) {
      if (val && val.trim()) {
        thumbBox.innerHTML = `<img src="${escapeHtml(val.trim())}" alt="preview" style="width:100%;height:100%;object-fit:cover;" />`;
      } else {
        thumbBox.innerHTML = `<i data-lucide="image" style="width:16px;height:16px;color:var(--muted)"></i>`;
        refreshIcons();
      }
    }

    urlInput.addEventListener('input', () => syncThumb(urlInput.value));
    uploadBtn.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      uploadBtn.disabled = true;
      const oldHtml = uploadBtn.innerHTML;
      uploadBtn.textContent = 'Mengolah...';
      try {
        const comp = await compressImageToBase64(file, 1280, 0.82);
        if (state.gas.url && state.gas.key) {
          uploadBtn.textContent = 'Upload...';
          const appId = document.getElementById('appEditId').value || slugify(document.getElementById('appName').value || 'app');
          const res = await gasPost({
            action: 'upload_screenshot',
            key: state.gas.key,
            appId,
            filename: comp.filename,
            mimeType: comp.mimeType,
            dataBase64: comp.base64
          });
          if (res && res.ok && res.url) {
            urlInput.value = res.url;
            syncThumb(res.url);
            showToast('Foto berhasil diupload ke Google Drive!');
          } else {
            showToast('Gagal upload ke Drive: ' + ((res && res.error) || 'pastikan Code.gs sudah di-deploy ulang'));
          }
        } else {
          // Fallback lokal jika GAS belum terhubung
          urlInput.value = comp.dataUrl;
          syncThumb(comp.dataUrl);
          showToast('Mode lokal: gambar dimuat untuk pratinjau. Login Admin + GAS untuk upload permanen ke Drive.');
        }
      } catch (err) {
        showToast('Gagal memproses foto: ' + err.message);
      } finally {
        uploadBtn.disabled = false;
        uploadBtn.innerHTML = oldHtml;
        fileInput.value = '';
        refreshIcons();
      }
    });

    row.querySelector('.ss-remove').addEventListener('click', () => {
      if (wrap.children.length > 1) row.remove();
      else {
        urlInput.value = '';
        row.querySelector('.ss-caption').value = '';
        syncThumb('');
      }
    });
    wrap.appendChild(row);
    refreshIcons();
  }

  // Skills Editor Modal (Admin Only)
  function addSkillRow(skill = {}) {
    const wrap = document.getElementById('skillsRowsEditor');
    const row = document.createElement('div');
    row.style.cssText = 'display:grid; grid-template-columns:1.2fr 1.4fr 74px auto; gap:8px; align-items:center; padding:8px; border-radius:8px; background:var(--surface-alt); border:1px solid var(--line);';
    row.innerHTML = `
      <input type="text" class="input sk-group" list="skillGroupList" placeholder="Grup / Kategori" value="${escapeHtml(skill.group || 'Data & Spreadsheet')}" />
      <input type="text" class="input sk-name" placeholder="Nama skill..." value="${escapeHtml(skill.name || '')}" />
      <input type="number" class="input sk-score" min="1" max="10" value="${Number(skill.score || 8)}" title="Skor 1 sampai 10" />
      <button type="button" class="icon-btn sk-remove" style="color:var(--danger)" title="Hapus skill">
        <i data-lucide="trash-2" style="width:15px;height:15px"></i>
      </button>`;
    row.querySelector('.sk-remove').addEventListener('click', () => row.remove());
    wrap.appendChild(row);
    refreshIcons();
  }

  function openSkillsModal() {
    const wrap = document.getElementById('skillsRowsEditor');
    wrap.innerHTML = '';
    const list = (Array.isArray(state.skills) && state.skills.length > 0)
      ? state.skills
      : getDefaultSkillsFlat();
    list.forEach((s) => addSkillRow(s));
    openModal('skillsModal');
  }

  // App Modal
  function updateIconPreview() {
    const type = document.getElementById('appIconType').value;
    const val = document.getElementById('appIconValue').value.trim();
    const accent = document.getElementById('appAccent').value || '#1b3027';
    const preview = document.getElementById('iconPreview');
    preview.style.background = accent;
    if (type === 'image' && val) {
      preview.innerHTML = `<img src="${escapeHtml(val)}" alt="preview" />`;
    } else {
      preview.textContent = val || '🚀';
    }
  }

  function addExtraLinkRow(item = { type: 'EXE', label: '', url: '' }) {
    const wrap = document.getElementById('extraLinksEditor');
    if (!wrap) return;
    const row = document.createElement('div');
    row.className = 'extra-link-row';
    const tVal = String(item.type || 'EXE');
    const opts = ['EXE', 'iOS', 'APK', 'PWA', 'Excel', 'Template', 'Web']
      .map((o) => `<option value="${o}" ${o === tVal ? 'selected' : ''}>${o}</option>`).join('');
    row.innerHTML = `
      <select class="select el-type" style="padding:7px 8px; font-size:12px;">${opts}</select>
      <input class="input el-label" type="text" placeholder="Label (mis. Versi Windows)" value="${escapeHtml(item.label || '')}" style="padding:7px 10px; font-size:12px;" />
      <input class="input el-url" type="text" placeholder="https://..." value="${escapeHtml(item.url || '')}" style="padding:7px 10px; font-size:12px;" />
      <button class="icon-btn" type="button" title="Hapus link" style="width:30px;height:30px;color:var(--danger);"><i data-lucide="x" style="width:14px;height:14px"></i></button>
    `;
    row.querySelector('button').addEventListener('click', () => row.remove());
    wrap.appendChild(row);
    refreshIcons();
  }

  function openAppModal(app = null) {
    document.getElementById('appModalTitle').textContent = app ? 'Edit Shortcut & Album' : 'Tambah Shortcut PWA';
    document.getElementById('appEditId').value = app ? app.id : '';
    document.getElementById('appName').value = app ? app.name : '';
    document.getElementById('appBadge').value = app ? (app.badge || 'PWA') : 'PWA';
    document.getElementById('appUrl').value = app ? (app.url || '') : '';
    document.getElementById('appVisibility').value = app ? (app.visibility || 'public') : 'public';
    document.getElementById('appVideoUrl').value = app ? (app.videoUrl || '') : '';
    document.getElementById('appCategory').value = app ? (app.category || 'Umum') : 'Utilitas Harian';
    document.getElementById('appOrder').value = app ? (app.order || 10) : (state.apps.length + 1);
    document.getElementById('appDesc').value = app ? (app.desc || '') : '';
    document.getElementById('appInstallNote').value = app ? (app.installNote || '') : '';
    document.getElementById('appIconType').value = app ? (app.iconType || 'emoji') : 'emoji';
    document.getElementById('appIconValue').value = app ? (app.iconValue || '🚀') : '🚀';
    document.getElementById('appAccent').value = app ? (app.accent || '#1b3027') : '#1b3027';
    updateIconPreview();

    const extraWrap = document.getElementById('extraLinksEditor');
    if (extraWrap) {
      extraWrap.innerHTML = '';
      const extras = app && Array.isArray(app.extraLinks) ? app.extraLinks : [];
      extras.forEach((item) => addExtraLinkRow(item));
    }

    const wrap = document.getElementById('screenshotRowsEditor');
    wrap.innerHTML = '';
    const shots = app && Array.isArray(app.screenshots) && app.screenshots.length > 0
      ? app.screenshots
      : [{ url: '', caption: '' }];
    shots.forEach((s) => addScreenshotRow(s.url || '', s.caption || ''));

    openModal('appModal');
  }

  function askConfirm(message, onOk) {
    document.getElementById('confirmMessage').textContent = message;
    state.pendingConfirm = onOk;
    openModal('confirmModal');
  }

  // Feedback Selects & Rendering
  function renderAppSelects() {
    const fbApp = document.getElementById('fbApp');
    const fbFilter = document.getElementById('fbFilterApp');
    const opts = [
      `<option value="umum">Umum / Etalase PWA</option>`,
      ...state.apps.map((a) => `<option value="${escapeHtml(a.id)}">${escapeHtml(a.name)}</option>`)
    ].join('');
    fbApp.innerHTML = opts;

    const filterOpts = [
      `<option value="ALL">Semua Aplikasi</option>`,
      `<option value="umum">Umum / Etalase PWA</option>`,
      ...state.apps.map((a) => `<option value="${escapeHtml(a.id)}">${escapeHtml(a.name)}</option>`)
    ].join('');
    fbFilter.innerHTML = filterOpts;
    fbFilter.value = state.fbFilter;
  }

  function setStarRating(val) {
    state.rating = Number(val);
    document.querySelectorAll('#starPicker .star-btn').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.getAttribute('data-value')) <= state.rating);
    });
    document.getElementById('ratingText').textContent = `${state.rating} / 5`;
  }

  function renderFeedback() {
    const visible = state.feedback.filter((f) => String(f.status_moderasi || 'VISIBLE').toUpperCase() !== 'HIDDEN');
    const filtered = state.fbFilter === 'ALL' ? visible : visible.filter((f) => f.app_id === state.fbFilter);

    const avg = visible.length
      ? (visible.reduce((s, f) => s + Number(f.rating || 0), 0) / visible.length).toFixed(1)
      : '–';
    document.getElementById('avgRatingPublic').textContent = avg;
    document.getElementById('totalFeedbackPublic').textContent = `${visible.length} tanggapan masuk`;

    const list = document.getElementById('feedbackList');
    const empty = document.getElementById('feedbackEmpty');
    if (filtered.length === 0) {
      list.innerHTML = '';
      empty.style.display = 'block';
      return;
    }
    empty.style.display = 'none';

    list.innerHTML = filtered
      .map((f) => {
        const stars = '★'.repeat(Number(f.rating || 5)) + '☆'.repeat(Math.max(0, 5 - Number(f.rating || 5)));
        const init = String(f.nama || 'P').trim().charAt(0).toUpperCase();
        return `
          <div class="fb-card">
            <div class="fb-head">
              <div>
                <div style="font-weight:700; font-size:14px;">${escapeHtml(f.nama || 'Pengunjung')}</div>
                <div class="fb-meta">${escapeHtml(f.timestamp_wib || '')} · ${escapeHtml(f.app_name || 'Umum')}</div>
              </div>
              <div style="color:var(--gold); font-size:14px; white-space:nowrap;">${stars}</div>
            </div>
            <p class="fb-body">${escapeHtml(f.pesan || '')}</p>
          </div>`;
      })
      .join('');
  }

  // Insight & Charts
  function renderInsight() {
    updateGasBadge();
    const totalVisits = state.analytics.filter((a) => a.event_type === 'visit').length;
    const totalClicks = state.analytics.filter((a) => a.event_type === 'click').length;
    const publicFeedback = state.feedback.filter((f) => String(f.status_moderasi || 'VISIBLE').toUpperCase() !== 'HIDDEN');
    const sourceList = state.isAdmin ? state.feedback : publicFeedback;
    const totalFeedback = sourceList.length;
    const avgRating = totalFeedback
      ? (sourceList.reduce((s, f) => s + Number(f.rating || 0), 0) / totalFeedback).toFixed(1)
      : '0.0';

    document.getElementById('kpiVisits').textContent = totalVisits;
    document.getElementById('kpiClicks').textContent = totalClicks;
    document.getElementById('kpiFeedback').textContent = totalFeedback;
    document.getElementById('kpiRating').textContent = avgRating;

    if (state.isAdmin) renderInsightTable();
    renderCharts();
  }

  function renderInsightTable() {
    const body = document.getElementById('insightTableBody');
    const q = state.insightSearch.trim().toLowerCase();
    const rows = state.feedback.filter((f) => {
      if (!q) return true;
      return (
        String(f.nama || '').toLowerCase().includes(q) ||
        String(f.app_name || '').toLowerCase().includes(q) ||
        String(f.pesan || '').toLowerCase().includes(q)
      );
    });

    if (rows.length === 0) {
      body.innerHTML = `<tr><td colspan="7" class="text-center py-6" style="color:var(--text-muted)">Belum ada data tanggapan untuk ditampilkan.</td></tr>`;
      return;
    }

    body.innerHTML = rows
      .map((f) => {
        const isHidden = String(f.status_moderasi || 'VISIBLE').toUpperCase() === 'HIDDEN';
        return `
          <tr>
            <td class="whitespace-nowrap text-xs" style="color:var(--text-muted)">${escapeHtml(f.timestamp_wib || '')}</td>
            <td class="font-semibold">${escapeHtml(f.nama || 'Pengunjung')}</td>
            <td><span class="badge-tag">${escapeHtml(f.app_name || 'Umum')}</span></td>
            <td class="whitespace-nowrap" style="color:#f59e0b">${'★'.repeat(Number(f.rating || 0))}</td>
            <td class="max-w-xs">${escapeHtml(f.pesan || '')}</td>
            <td><span class="tag ${isHidden ? '' : 'brand'}">${isHidden ? 'HIDDEN' : 'VISIBLE'}</span></td>
            <td>
              <button class="btn btn-secondary btn-sm" type="button" data-mod-id="${escapeHtml(f.id)}" data-next="${isHidden ? 'VISIBLE' : 'HIDDEN'}">
                ${isHidden ? 'Tampilkan' : 'Sembunyikan'}
              </button>
            </td>
          </tr>`;
      })
      .join('');

    body.querySelectorAll('[data-mod-id]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-mod-id');
        const nextStatus = btn.getAttribute('data-next');
        const item = state.feedback.find((x) => x.id === id);
        if (!item) return;
        item.status_moderasi = nextStatus;
        lsSet(STORAGE_KEYS.feedback, state.feedback);
        if (state.gas.url && state.gas.key) {
          try {
            await gasPost({ action: 'moderate_feedback', key: state.gas.key, id, status_moderasi: nextStatus });
          } catch (_) {}
        }
        renderFeedback();
        renderInsightTable();
        showToast(`Status tanggapan diubah ke ${nextStatus}.`);
      });
    });
  }

  function renderCharts() {
    if (typeof window.Chart === 'undefined') return;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const textColor = isDark ? '#9dbab5' : '#52706b';
    const gridColor = isDark ? 'rgba(157,186,181,0.15)' : 'rgba(16,49,45,0.08)';

    Object.keys(state.charts).forEach((k) => {
      if (state.charts[k]) {
        state.charts[k].destroy();
        state.charts[k] = null;
      }
    });

    const clickMap = getClickCounts();
    const sortedApps = state.apps
      .map((a) => ({ name: a.name, clicks: clickMap[a.id] || 0 }))
      .sort((a, b) => b.clicks - a.clicks)
      .slice(0, 7);

    state.charts.clicks = new Chart(document.getElementById('chartClicks'), {
      type: 'bar',
      data: {
        labels: sortedApps.map((a) => a.name.length > 22 ? a.name.slice(0, 22) + '…' : a.name),
        datasets: [{
          label: 'Klik',
          data: sortedApps.map((a) => a.clicks),
          backgroundColor: isDark ? '#5cc7b5' : '#0d5c52',
          borderRadius: 6
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { beginAtZero: true, ticks: { precision: 0, color: textColor }, grid: { color: gridColor } },
          y: { ticks: { color: textColor }, grid: { display: false } }
        }
      }
    });

    const ratingCounts = [0, 0, 0, 0, 0];
    state.feedback.forEach((f) => {
      if (String(f.status_moderasi || 'VISIBLE').toUpperCase() === 'HIDDEN' && !state.isAdmin) return;
      const r = Math.min(5, Math.max(1, Number(f.rating || 5)));
      ratingCounts[r - 1]++;
    });
    state.charts.rating = new Chart(document.getElementById('chartRating'), {
      type: 'doughnut',
      data: {
        labels: ['1★', '2★', '3★', '4★', '5★'],
        datasets: [{
          data: ratingCounts.some((x) => x > 0) ? ratingCounts : [0, 0, 0, 0, 1],
          backgroundColor: ['#b43628', '#d97706', '#e0a526', '#4c8c80', '#0d5c52'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { color: textColor, boxWidth: 12 } }
        }
      }
    });

    if (state.isAdmin) {
      const days = [];
      const visitsByDay = {};
      const clicksByDay = {};
      for (let i = 6; i >= 0; i--) {
        const d = new Date(Date.now() - i * 86400000);
        const key = d.toISOString().slice(0, 10);
        days.push(key);
        visitsByDay[key] = 0;
        clicksByDay[key] = 0;
      }
      state.analytics.forEach((a) => {
        const key = String(a.timestamp_wib || '').slice(0, 10);
        if (key in visitsByDay) {
          if (a.event_type === 'visit') visitsByDay[key]++;
          if (a.event_type === 'click') clicksByDay[key]++;
        }
      });
      state.charts.trend = new Chart(document.getElementById('chartTrend'), {
        type: 'line',
        data: {
          labels: days.map((d) => d.slice(5)),
          datasets: [
            {
              label: 'Kunjungan',
              data: days.map((d) => visitsByDay[d]),
              borderColor: isDark ? '#cbd9b5' : '#1b3027',
              backgroundColor: 'rgba(27,48,39,0.12)',
              tension: 0.35,
              fill: true
            },
            {
              label: 'Klik Shortcut',
              data: days.map((d) => clicksByDay[d]),
              borderColor: isDark ? '#f0bc4a' : '#e0a526',
              backgroundColor: 'rgba(224,165,38,0.16)',
              tension: 0.35,
              fill: true
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { labels: { color: textColor } } },
          scales: {
            x: { ticks: { color: textColor }, grid: { display: false } },
            y: { beginAtZero: true, ticks: { precision: 0, color: textColor }, grid: { color: gridColor } }
          }
        }
      });
    }
  }

  function exportAppsJson() {
    const blob = new Blob([JSON.stringify(state.apps, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'apps.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('File apps.json berhasil diunduh.');
  }

  function exportInsightCsv() {
    const headers = ['id', 'timestamp_wib', 'nama', 'app_id', 'app_name', 'rating', 'pesan', 'status_moderasi'];
    const lines = [headers.join(',')];
    state.feedback.forEach((f) => {
      const row = headers.map((h) => `"${String(f[h] ?? '').replace(/"/g, '""')}"`);
      lines.push(row.join(','));
    });
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tanggapan-etalase-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('CSV tanggapan berhasil diunduh.');
  }


  const DEFAULT_EDUCATION = [
    {
      id: 'edu-1',
      order: 1,
      title: 'S2, Hukum Ekonomi',
      time: '',
      desc: 'Memperkuat perspektif regulasi, tata kelola, dan kepatuhan administrasi lembaga.'
    },
    {
      id: 'edu-2',
      order: 2,
      title: 'S1, Ekonomi',
      time: '',
      desc: 'Dasar analisis data, keuangan, akuntansi, dan efisiensi proses kerja.'
    },
    {
      id: 'edu-3',
      order: 3,
      title: 'Santri, Pesantren & Madrasah',
      time: '',
      desc: 'Fondasi pengembangan aplikasi Al-Qur’an, tahfidh, dan pembelajaran Diniyah.'
    },
    {
      id: 'edu-4',
      order: 4,
      title: 'Pengalaman Proyek & Publikasi',
      time: '',
      desc: 'Merancang aplikasi Tata Usaha (TU) perkantoran, CBT ujian (SMP & SMA), serta sistem penilaian SMP, SMA, TPQ, dan Diniyah. Dipublikasikan untuk umum: BUQIS & Korcab Qiroati Demak; sebagian besar utilitas lain dibuat untuk kebutuhan internal & pribadi.'
    }
  ];

  function renderEducation() {
    const list = document.getElementById('eduTimeline');
    if (!list) return;
    const source = (Array.isArray(state.education) && state.education.length > 0)
      ? state.education.slice().sort((a, b) => Number(a.order || 99) - Number(b.order || 99))
      : DEFAULT_EDUCATION;

    list.innerHTML = source.map((item) => `
      <li>
        <div class="edu-item-head">
          <b>${escapeHtml(item.title)}</b>
          ${item.time && String(item.time).trim() ? `<span class="edu-time">${escapeHtml(item.time)}</span>` : ''}
        </div>
        <div>${escapeHtml(item.desc)}</div>
      </li>
    `).join('');
  }

  function addEduRow(item = {}) {
    const wrap = document.getElementById('eduRowsEditor');
    if (!wrap) return;
    const nextOrder = wrap.querySelectorAll('.edu-editor-row').length + 1;
    const row = document.createElement('div');
    row.className = 'edu-editor-row';
    row.dataset.id = item.id || ('edu-' + Date.now() + '-' + Math.floor(Math.random() * 999));
    row.innerHTML = `
      <div class="edu-editor-grid">
        <input type="number" min="1" class="input edu-in-order" placeholder="Urutan" title="Urutan alur" value="${escapeHtml(item.order ?? nextOrder)}" />
        <input type="text" class="input edu-in-title" placeholder="Judul (misal: S2, Hukum Ekonomi)" value="${escapeHtml(item.title || '')}" />
        <input type="text" class="input edu-in-time" placeholder="Waktu (misal: 2020 - 2022)" value="${escapeHtml(item.time || '')}" />
        <button type="button" class="icon-btn edu-remove" style="color:var(--danger)" title="Hapus baris">
          <i data-lucide="trash-2" style="width:15px;height:15px"></i>
        </button>
      </div>
      <textarea class="textarea edu-in-desc" style="min-height:60px;" placeholder="Deskripsi singkat pendidikan atau pengalaman...">${escapeHtml(item.desc || '')}</textarea>`;
    row.querySelector('.edu-remove').addEventListener('click', () => row.remove());
    wrap.appendChild(row);
    refreshIcons();
  }

  function openEduModal() {
    const wrap = document.getElementById('eduRowsEditor');
    if (!wrap) return;
    wrap.innerHTML = '';
    const source = (Array.isArray(state.education) && state.education.length > 0)
      ? state.education.slice().sort((a, b) => Number(a.order || 99) - Number(b.order || 99))
      : DEFAULT_EDUCATION;
    source.forEach((item) => addEduRow(item));
    openModal('eduModal');
  }

  // Pengumuman / Update Produk Baru (tab UPDATES)
  function getActiveUpdates() {
    if (!Array.isArray(state.updates) || state.updates.length === 0) return [];
    return state.updates.filter((u) => {
      if (!u) return false;
      const isActive = u.active !== false && String(u.active).toLowerCase() !== 'false';
      return isActive && (String(u.title || '').trim() || String(u.message || '').trim());
    });
  }

  function getTopActiveUpdate() {
    const active = getActiveUpdates();
    return active.length > 0 ? active[0] : null;
  }

  function updateAppBadge(unreadCount) {
    try {
      if (unreadCount > 0 && 'setAppBadge' in navigator) {
        navigator.setAppBadge(unreadCount).catch(() => {});
      } else if ('clearAppBadge' in navigator) {
        navigator.clearAppBadge().catch(() => {});
      }
    } catch (_) {}
  }

  function renderHeaderNotif() {
    const dot = document.getElementById('headerNotifDot');
    const active = getActiveUpdates();
    const top = active.length > 0 ? active[0] : null;
    if (!top) {
      if (dot) dot.hidden = true;
      updateAppBadge(0);
      return;
    }
    const seenId = String(lsGet(STORAGE_KEYS.seenUpdateId, '') || '');
    const isSeen = Boolean(seenId && seenId === String(top.id));
    if (dot) dot.hidden = isSeen;

    let unreadCount = 0;
    if (!isSeen) {
      if (!seenId) {
        unreadCount = 1;
      } else {
        const seenIdx = active.findIndex((u) => String(u.id) === seenId);
        unreadCount = seenIdx > 0 ? seenIdx : 1;
      }
    }
    updateAppBadge(unreadCount);
  }

  function openNotifInboxModal() {
    const listEl = document.getElementById('notifInboxList');
    if (!listEl) return;
    const active = getActiveUpdates();
    if (active.length === 0) {
      listEl.innerHTML = `<div class="notif-inbox-empty">Belum ada pesan atau pengumuman baru.</div>`;
    } else {
      listEl.innerHTML = active.map((u, idx) => {
        const title = escapeHtml(u.title || 'Pengumuman');
        const msg = escapeHtml(u.message || '');
        const rawUrl = String(u.url || '').trim();
        const matchedApp = findAppForUpdateUrl(rawUrl);
        const safeHref = matchedApp ? `#app=${encodeURIComponent(matchedApp.id)}` : safeUrl(rawUrl);
        const dateStr = escapeHtml(String(u.createdAt || '').slice(0, 10));
        return `
          <div class="notif-inbox-item ${idx === 0 ? 'is-latest' : ''}">
            <div class="notif-inbox-head">
              <p class="notif-inbox-title">${title}</p>
              ${dateStr ? `<span class="notif-inbox-date">${dateStr}</span>` : ''}
            </div>
            ${msg ? `<p class="notif-inbox-desc">${msg}</p>` : ''}
            ${safeHref ? `<div style="display:flex; justify-content:flex-end; padding-top:4px;"><a class="btn btn-sm" data-update-url="${escapeHtml(rawUrl)}" href="${escapeHtml(safeHref)}" ${matchedApp ? '' : 'target="_blank" rel="noopener noreferrer"'}>Lihat Detail</a></div>` : ''}
          </div>
        `;
      }).join('');
      listEl.querySelectorAll('a[data-update-url]').forEach((a) => {
        a.addEventListener('click', (e) => {
          handleUpdateLinkClick(e, a.getAttribute('data-update-url') || '', true);
        });
      });
      const top = active[0];
      if (top && top.id) {
        lsSet(STORAGE_KEYS.seenUpdateId, String(top.id));
      }
    }
    renderHeaderNotif();
    openModal('notifInboxModal');
    refreshIcons();
  }

  function findAppForUpdateUrl(rawUrl) {
    const val = String(rawUrl || '').trim();
    if (!val || !Array.isArray(state.apps) || state.apps.length === 0) return null;
    if (val.startsWith('#app=')) {
      const targetId = decodeURIComponent(val.slice(5)).trim();
      return state.apps.find((a) => String(a.id) === targetId) || null;
    }
    try {
      const u = new URL(val, window.location.href);
      const qId = u.searchParams.get('app');
      if (qId) {
        const byParam = state.apps.find((a) => String(a.id) === qId.trim());
        if (byParam) return byParam;
      }
      if (u.hash && u.hash.startsWith('#app=')) {
        const byHash = state.apps.find((a) => String(a.id) === decodeURIComponent(u.hash.slice(5)).trim());
        if (byHash) return byHash;
      }
    } catch (_) {}
    // Fallback untuk pengumuman lama yang menyimpan URL unduhan langsung (mis. .apk / .exe)
    const norm = (s) => String(s || '').trim().replace(/\/+$/, '');
    const nVal = norm(val);
    return state.apps.find((a) => a.url && norm(a.url) === nVal) || null;
  }

  function handleUpdateLinkClick(e, rawUrl, fromInbox = false) {
    const matched = findAppForUpdateUrl(rawUrl);
    if (matched) {
      e.preventDefault();
      if (fromInbox) closeModal('notifInboxModal');
      openDetailModal(matched);
      return true;
    }
    return false;
  }

  function renderUpdateBanner() {
    const banner = document.getElementById('homeUpdateBanner');
    if (!banner) return;
    const top = getTopActiveUpdate();
    if (!top) {
      banner.hidden = true;
      renderHeaderNotif();
      return;
    }
    const dismissedId = lsGet(STORAGE_KEYS.dismissedUpdateId, '');
    if (dismissedId && String(dismissedId) === String(top.id)) {
      banner.hidden = true;
      renderHeaderNotif();
      return;
    }
    const titleEl = document.getElementById('homeUpdateTitle');
    const descEl = document.getElementById('homeUpdateDesc');
    const actionsEl = document.getElementById('homeUpdateActions');
    const linkEl = document.getElementById('homeUpdateLink');

    if (titleEl) titleEl.textContent = String(top.title || 'Pengumuman Terbaru').trim();
    if (descEl) descEl.textContent = String(top.message || '').trim();
    const url = String(top.url || '').trim();
    if (actionsEl && linkEl) {
      if (url) {
        const matched = findAppForUpdateUrl(url);
        linkEl.href = matched ? `#app=${encodeURIComponent(matched.id)}` : url;
        linkEl.removeAttribute('target');
        if (!matched) linkEl.setAttribute('target', '_blank');
        linkEl.onclick = (e) => handleUpdateLinkClick(e, url, false);
        actionsEl.style.display = 'flex';
      } else {
        linkEl.href = '#';
        linkEl.onclick = null;
        actionsEl.style.display = 'none';
      }
    }
    banner.dataset.updateId = String(top.id || '');
    banner.hidden = false;
    renderHeaderNotif();
  }

  function addUpdateRow(item = {}, prepend = false) {
    const wrap = document.getElementById('updatesEditor');
    if (!wrap) return;
    const row = document.createElement('div');
    row.className = 'update-row-card';
    const uid = String(item.id || ('upd-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6)));
    const isActive = item.active !== false && String(item.active).toLowerCase() !== 'false';
    row.dataset.updateId = uid;
    row.dataset.createdAt = String(item.createdAt || '');
    row.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
        <label style="display:inline-flex; align-items:center; gap:6px; font-size:12px; font-weight:600; color:var(--text); cursor:pointer;">
          <input type="checkbox" class="upd-in-active" ${isActive ? 'checked' : ''} />
          Aktif
        </label>
        <button type="button" class="btn alt btn-sm upd-remove" title="Hapus pengumuman">Hapus</button>
      </div>
      <div class="field" style="margin:0;">
        <label>Judul</label>
        <input class="input upd-in-title" type="text" placeholder="Contoh: Rilis AnyFilm v4.11" value="${escapeHtml(item.title || '')}" />
      </div>
      <div class="field" style="margin:0;">
        <label>Pesan Singkat</label>
        <textarea class="input upd-in-message" rows="2" placeholder="Apa yang baru di pembaruan ini...">${escapeHtml(item.message || '')}</textarea>
      </div>
      <div class="field" style="margin:0;">
        <label>Link Tombol (opsional)</label>
        <input class="input upd-in-url" type="text" placeholder="#app=id-aplikasi (halaman detail) atau https://..." value="${escapeHtml(item.url || '')}" />
      </div>
    `;
    row.querySelector('.upd-remove').addEventListener('click', () => row.remove());
    if (prepend && wrap.firstChild) wrap.insertBefore(row, wrap.firstChild);
    else wrap.appendChild(row);
    refreshIcons();
  }

  function openUpdatesModal() {
    const wrap = document.getElementById('updatesEditor');
    if (!wrap) return;
    wrap.innerHTML = '';
    const source = Array.isArray(state.updates) ? state.updates : [];
    if (source.length === 0) {
      addUpdateRow({ active: true });
    } else {
      source.forEach((item) => addUpdateRow(item, false));
    }
    openModal('updatesModal');
  }

  function openBroadcastForApp(app) {
    if (!app) return;
    if (!state.isAdmin) return showToast('Masuk Mode Admin terlebih dahulu.');
    const wrap = document.getElementById('updatesEditor');
    if (!wrap) return;
    wrap.innerHTML = '';
    const source = Array.isArray(state.updates) ? state.updates : [];
    source.forEach((item) => addUpdateRow(item, false));

    const isPrivate = String(app.visibility || 'public').toLowerCase() === 'private';
    const badge = String(app.badge || 'PWA').trim();
    const cleanDesc = String(app.desc || '').replace(/\s+/g, ' ').trim();
    const shortDesc = cleanDesc.length > 150 ? cleanDesc.slice(0, 147) + '...' : cleanDesc;
    const message = shortDesc
      ? `${shortDesc} Cek sekarang di etalase Dukun Apps!`
      : `Produk ${badge} terbaru kini tersedia di etalase Dukun Apps. Yuk coba sekarang!`;

    addUpdateRow({
      active: true,
      title: `Update Baru: ${app.name}`,
      message,
      url: `#app=${encodeURIComponent(app.id)}`
    }, true);

    openModal('updatesModal');
    wrap.scrollTop = 0;
  }

  function renderAll() {
    renderCategoryChips();
    renderApps();
    renderSkills();
    renderEducation();
    renderUpdateBanner();
    renderHeaderNotif();
    renderAppSelects();
    renderFeedback();
    updateGasBadge();
    renderInsight();
    refreshIcons();
  }

  function bindEvents() {
    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
    });
    document.getElementById('btnCopyEmail').addEventListener('click', () => copyText('dukunexcel@gmail.com', 'Email disalin!'));

    document.getElementById('themeToggleBtn').addEventListener('click', () => {
      applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });

    // Mobile menu toggle
    const menuBtn = document.getElementById('mobileMenuBtn');
    const navDrawer = document.getElementById('mobileNavDrawer');
    if (menuBtn && navDrawer) {
      menuBtn.addEventListener('click', () => {
        const opening = !navDrawer.classList.contains('open');
        navDrawer.classList.toggle('open', opening);
        if (opening) pushOverlay('mobileNavDrawer');
        else popOverlay('mobileNavDrawer');
      });
      navDrawer.querySelectorAll('a, button').forEach((el) => {
        el.addEventListener('click', () => {
          if (navDrawer.classList.contains('open')) {
            navDrawer.classList.remove('open');
            popOverlay('mobileNavDrawer');
          }
        });
      });
    }

    // Admin toggle button
    const footerAdminBtn = document.getElementById('footerAdminBtn');
    if (footerAdminBtn) {
      footerAdminBtn.addEventListener('click', () => document.getElementById('adminToggleBtn').click());
    }

    document.getElementById('adminToggleBtn').addEventListener('click', () => {
      if (state.isAdmin) {
        setAdminMode(false);
        showToast('Keluar dari Mode Admin (kembali ke tampilan pengunjung).');
      } else {
        document.getElementById('adminGasUrl').value = '';
        document.getElementById('adminKeyInput').value = state.gas.key || '';
        const gasDet = document.getElementById('adminGasDetails');
        if (gasDet) gasDet.open = false;
        openModal('adminLoginModal');
      }
    });

    document.getElementById('btnLocalAdmin').addEventListener('click', () => {
      closeModal('adminLoginModal');
      setAdminMode(true);
      showToast('Mode Admin Lokal aktif.');
    });

    document.getElementById('adminLoginForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const typedUrl = document.getElementById('adminGasUrl').value.trim();
      const url = typedUrl || state.gas.url || DEFAULT_GAS_URL || '';
      const key = document.getElementById('adminKeyInput').value.trim();
      if (!url) {
        closeModal('adminLoginModal');
        setAdminMode(true);
        showToast('Mode Admin Lokal aktif (belum terhubung Sheets).');
        return;
      }
      if (!key) return showToast('Masukkan Kata Sandi untuk verifikasi ke Apps Script.');
      try {
        const res = await fetch(`${url}?action=insight&key=${encodeURIComponent(key)}`);
        const json = await res.json();
        if (json && json.ok) {
          state.gas = { url, key };
          lsSet(STORAGE_KEYS.gas, state.gas);
          state.isLiveGas = true;
          setAdminMode(true);
          closeModal('adminLoginModal');
          await syncFromGas(true);
          showToast('Berhasil masuk Mode Admin (Sheets terverifikasi).');
        } else {
          showToast((json && json.error) || 'ADMIN_KEY tidak valid.');
        }
      } catch (_) {
        showToast('Gagal memverifikasi ke URL Apps Script.');
      }
    });

    document.getElementById('searchInput').addEventListener('input', (e) => {
      state.search = e.target.value;
      renderApps();
    });
    document.getElementById('btnEditSkills').addEventListener('click', openSkillsModal);
    const btnEditEdu = document.getElementById('btnEditEdu');
    if (btnEditEdu) btnEditEdu.addEventListener('click', openEduModal);
    const btnAddEduRow = document.getElementById('btnAddEduRow');
    if (btnAddEduRow) btnAddEduRow.addEventListener('click', () => addEduRow({}));
    const btnResetEdu = document.getElementById('btnResetEdu');
    if (btnResetEdu) btnResetEdu.addEventListener('click', () => {
      const wrap = document.getElementById('eduRowsEditor');
      wrap.innerHTML = '';
      DEFAULT_EDUCATION.forEach((e) => addEduRow(e));
      showToast('Daftar riwayat dikembalikan ke bawaan (klik Simpan untuk menerapkan).');
    });
    const eduForm = document.getElementById('eduForm');
    if (eduForm) eduForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const rows = Array.from(document.querySelectorAll('#eduRowsEditor .edu-editor-row'));
      const newEdu = rows.map((r, idx) => ({
        id: r.dataset.id || ('edu-' + (idx + 1)),
        order: Number(r.querySelector('.edu-in-order').value || (idx + 1)),
        title: r.querySelector('.edu-in-title').value.trim(),
        time: r.querySelector('.edu-in-time').value.trim(),
        desc: r.querySelector('.edu-in-desc').value.trim()
      }))
      .filter((item) => item.title)
      .sort((a, b) => a.order - b.order);

      state.education = newEdu;
      lsSet(STORAGE_KEYS.education, state.education);
      let msg = 'Riwayat pendidikan & pengalaman disimpan secara lokal.';
      if (state.gas.url && state.gas.key) {
        try {
          const res = await gasPost({ action: 'save_education', key: state.gas.key, education: newEdu });
          if (res && res.ok) msg = 'Riwayat disimpan ke Google Sheets (tab EDUCATION).';
          else msg = 'Simpan lokal saja (gagal Sheets: ' + ((res && res.error) || 'error') + ')';
        } catch (_) {
          msg = 'Simpan lokal saja (gagal koneksi Sheets).';
        }
      }
      closeModal('eduModal');
      renderEducation();
      showToast(msg);
    });

    const btnHeaderNotif = document.getElementById('btnHeaderNotif');
    if (btnHeaderNotif) {
      btnHeaderNotif.addEventListener('click', () => openNotifInboxModal());
    }

    const btnCloseUpdateBanner = document.getElementById('btnCloseUpdateBanner');
    if (btnCloseUpdateBanner) {
      btnCloseUpdateBanner.addEventListener('click', () => {
        const banner = document.getElementById('homeUpdateBanner');
        const uid = banner && banner.dataset.updateId ? banner.dataset.updateId : '';
        if (uid) lsSet(STORAGE_KEYS.dismissedUpdateId, uid);
        if (banner) banner.hidden = true;
      });
    }

    const btnEditUpdates = document.getElementById('btnEditUpdates');
    if (btnEditUpdates) {
      btnEditUpdates.addEventListener('click', () => {
        if (!state.isAdmin) return showToast('Masuk Mode Admin terlebih dahulu.');
        openUpdatesModal();
      });
    }

    const btnAddUpdateRow = document.getElementById('btnAddUpdateRow');
    if (btnAddUpdateRow) {
      btnAddUpdateRow.addEventListener('click', () => {
        addUpdateRow({ active: true }, true);
        const wrap = document.getElementById('updatesEditor');
        if (wrap) wrap.scrollTop = 0;
      });
    }

    const updatesForm = document.getElementById('updatesForm');
    if (updatesForm) {
      updatesForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const submitBtn = updatesForm.querySelector('button[type="submit"]');
        const origLabel = submitBtn ? submitBtn.textContent : 'Simpan Pengumuman';
        const rows = Array.from(document.querySelectorAll('#updatesEditor .update-row-card'))
          .map((card) => ({
            id: card.dataset.updateId || ('upd-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6)),
            title: card.querySelector('.upd-in-title').value.trim(),
            message: card.querySelector('.upd-in-message').value.trim(),
            url: card.querySelector('.upd-in-url').value.trim(),
            active: !!card.querySelector('.upd-in-active').checked,
            createdAt: card.dataset.createdAt || new Date().toISOString()
          }))
          .filter((item) => item.title || item.message);

        if (!state.gas.url) {
          showToast('URL Google Apps Script belum terhubung.');
          return;
        }
        if (!state.gas.key) {
          showToast('ADMIN_KEY belum tersimpan. Keluar lalu masuk Mode Admin lagi.');
          return;
        }

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Menyimpan...';
        }
        try {
          const res = await gasPost({ action: 'save_updates', key: state.gas.key, updates: rows });
          if (!res || !res.ok) {
            showToast('Gagal kirim ke Sheets: ' + ((res && res.error) || 'respons tidak valid'));
            return;
          }
          state.updates = rows;
          lsSet(STORAGE_KEYS.updates, state.updates);
          closeModal('updatesModal');
          renderUpdateBanner();
          renderHeaderNotif();
          refreshIcons();
          showToast('Pengumuman berhasil disiarkan ke semua perangkat!');
        } catch (err) {
          showToast('Gagal koneksi ke Sheets. Periksa internet lalu coba lagi.');
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = origLabel;
          }
        }
      });
    }

    document.getElementById('btnAddSkillRow').addEventListener('click', () => addSkillRow({ group: 'Web & Aplikasi', score: 8 }));
    document.getElementById('btnResetSkills').addEventListener('click', () => {
      const wrap = document.getElementById('skillsRowsEditor');
      wrap.innerHTML = '';
      getDefaultSkillsFlat().forEach((s) => addSkillRow(s));
      showToast('Daftar dikembalikan ke bawaan (klik Simpan untuk menerapkan).');
    });
    document.getElementById('skillsForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const iconMap = {
        'Data & Spreadsheet': 'table-2',
        'Administrasi & Audit': 'shield-check',
        'Web & Aplikasi': 'code-2',
        'Desain & Visual': 'palette'
      };
      const rows = Array.from(document.querySelectorAll('#skillsRowsEditor > div'))
        .map((row, idx) => {
          const group = row.querySelector('.sk-group').value.trim() || 'Lainnya';
          const name = row.querySelector('.sk-name').value.trim();
          const score = Math.min(10, Math.max(1, Number(row.querySelector('.sk-score').value || 5)));
          return {
            id: 'sk-' + (idx + 1),
            group,
            icon: iconMap[group] || 'sparkles',
            name,
            score,
            order: idx + 1
          };
        })
        .filter((s) => s.name);

      state.skills = rows;
      lsSet(STORAGE_KEYS.skills, state.skills);

      let msg = 'Keahlian diperbarui';
      if (state.gas.url && state.gas.key) {
        try {
          const res = await gasPost({ action: 'save_skills', key: state.gas.key, skills: rows });
          if (res && res.ok) msg += ' & tersimpan ke Sheets!';
          else msg += ' (GAGAL ke Sheets: ' + ((res && res.error) || 'cek Code.gs') + ')';
        } catch (err) {
          msg += ' (GAGAL konek Sheets: ' + err.message + ')';
        }
      }
      closeModal('skillsModal');
      renderSkills();
      showToast(msg);
    });
    document.getElementById('btnAddApp').addEventListener('click', () => openAppModal(null));
    document.getElementById('btnAddScreenshotRow').addEventListener('click', () => addScreenshotRow('', ''));
    document.getElementById('detailEditBtn').addEventListener('click', () => {
      const app = state.apps.find((a) => a.id === state.activeDetailId);
      if (app) {
        closeModal('detailModal');
        openAppModal(app);
      }
    });

    document.getElementById('btnExportJson').addEventListener('click', exportAppsJson);
    document.getElementById('btnImportJson').addEventListener('click', () => {
      document.getElementById('importFileInput').click();
    });
    document.getElementById('importFileInput').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!Array.isArray(parsed)) throw new Error('Format harus berupa array JSON.');
          state.apps = parsed;
          lsSet(STORAGE_KEYS.apps, state.apps);
          renderAll();
          showToast(`${parsed.length} shortcut berhasil diimpor.`);
        } catch (err) {
          showToast('File JSON tidak valid: ' + err.message);
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    // Modal close buttons
    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close')));
    });
    document.querySelectorAll('.modal-backdrop').forEach((bd) => {
      bd.addEventListener('click', (e) => {
        if (e.target === bd) bd.classList.remove('open');
      });
    });

    // Lightbox controls
    document.getElementById('lightboxCloseBtn').addEventListener('click', closeLightbox);
    document.getElementById('lightboxModal').addEventListener('click', (e) => {
      if (e.target.id === 'lightboxModal') closeLightbox();
    });
    document.getElementById('lightboxPrevBtn').addEventListener('click', () => {
      if (!state.lightboxItems.length) return;
      state.lightboxIndex = (state.lightboxIndex - 1 + state.lightboxItems.length) % state.lightboxItems.length;
      renderLightbox();
    });
    document.getElementById('lightboxNextBtn').addEventListener('click', () => {
      if (!state.lightboxItems.length) return;
      state.lightboxIndex = (state.lightboxIndex + 1) % state.lightboxItems.length;
      renderLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeLightbox();
      if (document.getElementById('lightboxModal').classList.contains('open')) {
        if (e.key === 'ArrowLeft') document.getElementById('lightboxPrevBtn').click();
        if (e.key === 'ArrowRight') document.getElementById('lightboxNextBtn').click();
      }
    });

    document.getElementById('confirmOkBtn').addEventListener('click', () => {
      closeModal('confirmModal');
      if (typeof state.pendingConfirm === 'function') {
        state.pendingConfirm();
        state.pendingConfirm = null;
      }
    });

    document.getElementById('addExtraLinkBtn')?.addEventListener('click', () => addExtraLinkRow());

    ['appIconType', 'appIconValue', 'appAccent'].forEach((id) => {
      document.getElementById(id).addEventListener('input', updateIconPreview);
      document.getElementById(id).addEventListener('change', updateIconPreview);
    });

    document.getElementById('appForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const editId = document.getElementById('appEditId').value;
      const name = document.getElementById('appName').value.trim();
      const url = safeUrl(document.getElementById('appUrl').value);
      const id = editId || slugify(name);

      const screenshots = Array.from(document.querySelectorAll('#screenshotRowsEditor > div'))
        .map((row) => ({
          url: row.querySelector('.ss-url').value.trim(),
          caption: row.querySelector('.ss-caption').value.trim()
        }))
        .filter((s) => s.url || s.caption);

      const extraLinks = Array.from(document.querySelectorAll('#extraLinksEditor .extra-link-row'))
        .map((row) => ({
          type: row.querySelector('.el-type').value,
          label: row.querySelector('.el-label').value.trim(),
          url: safeUrl(row.querySelector('.el-url').value)
        }))
        .filter((l) => Boolean(l.url));

      const appObj = {
        id, name,
        badge: document.getElementById('appBadge').value,
        url,
        visibility: document.getElementById('appVisibility').value || 'public',
        videoUrl: document.getElementById('appVideoUrl').value.trim(),
        category: document.getElementById('appCategory').value.trim() || 'Umum',
        order: Number(document.getElementById('appOrder').value || 99),
        desc: document.getElementById('appDesc').value.trim(),
        installNote: document.getElementById('appInstallNote').value.trim(),
        extraLinks,
        iconType: document.getElementById('appIconType').value,
        iconValue: document.getElementById('appIconValue').value.trim() || '🚀',
        accent: document.getElementById('appAccent').value || '#1b3027',
        screenshots: screenshots.length ? screenshots : [{ url: '', caption: '' }]
      };

      const idx = state.apps.findIndex((a) => a.id === id);
      if (idx >= 0) state.apps[idx] = appObj;
      else state.apps.push(appObj);
      state.apps = normalizeAppsOrder(state.apps);
      const savedObj = state.apps.find((a) => a.id === id);
      if (savedObj) appObj.order = savedObj.order;
      lsSet(STORAGE_KEYS.apps, state.apps);

      let savedRemoteMsg = '';
      if (state.gas.url && state.gas.key) {
        try {
          const res = await gasPost({ action: 'save_app', key: state.gas.key, app: appObj });
          if (res && res.ok) {
            savedRemoteMsg = ' & tersimpan ke Sheets';
          } else {
            savedRemoteMsg = ' (GAGAL ke Sheets: ' + ((res && res.error) || 'cek Code.gs / ADMIN_KEY') + ')';
          }
        } catch (err) {
          savedRemoteMsg = ' (GAGAL konek Sheets: ' + err.message + ')';
        }
      }

      closeModal('appModal');
      renderAll();
      showToast((editId ? 'Shortcut diperbarui' : 'Shortcut ditambahkan') + savedRemoteMsg);
    });

    document.querySelectorAll('#starPicker .star-btn').forEach((btn) => {
      btn.addEventListener('click', () => setStarRating(btn.getAttribute('data-value')));
    });

    document.getElementById('feedbackForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const nama = document.getElementById('fbName').value.trim() || 'Pengunjung';
      const appId = document.getElementById('fbApp').value;
      const appObj = state.apps.find((a) => a.id === appId);
      const appName = appObj ? appObj.name : 'Umum / Etalase PWA';
      const pesan = document.getElementById('fbMessage').value.trim();
      if (!pesan) return;

      const entry = {
        id: 'FB-' + Date.now(),
        timestamp_wib: nowWib(),
        nama, app_id: appId, app_name: appName,
        rating: state.rating, pesan, status_moderasi: 'VISIBLE'
      };

      const btn = document.getElementById('fbSubmitBtn');
      btn.disabled = true;
      state.feedback.unshift(entry);
      lsSet(STORAGE_KEYS.feedback, state.feedback);

      if (state.gas.url) {
        try {
          const res = await gasPost({ action: 'submit_feedback', ...entry });
          if (res && res.ok && res.entry) {
            state.feedback[0] = res.entry;
            lsSet(STORAGE_KEYS.feedback, state.feedback);
          }
          showToast('Tanggapan terkirim ke Google Sheets!');
        } catch (_) {
          showToast('Tersimpan lokal (gagal kirim ke Sheets).');
        }
      } else {
        showToast('Terima kasih! Tanggapan Anda tersimpan.');
      }

      btn.disabled = false;
      document.getElementById('fbMessage').value = '';
      setStarRating(5);
      renderFeedback();
      renderInsight();
    });

    document.getElementById('fbFilterApp').addEventListener('change', (e) => {
      state.fbFilter = e.target.value;
      renderFeedback();
    });

    document.getElementById('btnOpenGasModal').addEventListener('click', () => {
      document.getElementById('gasUrlInput').value = state.gas.url || '';
      document.getElementById('gasKeyInput').value = state.gas.key || '';
      openModal('gasModal');
    });
    document.getElementById('btnSyncNow').addEventListener('click', () => syncFromGas(false));
    document.getElementById('btnExportCsv').addEventListener('click', exportInsightCsv);
    document.getElementById('insightSearch').addEventListener('input', (e) => {
      state.insightSearch = e.target.value;
      renderInsightTable();
    });

    document.getElementById('btnPingGas').addEventListener('click', async () => {
      const url = document.getElementById('gasUrlInput').value.trim();
      if (!url) return showToast('Isi URL /exec terlebih dahulu.');
      try {
        const res = await fetch(`${url}?action=ping`);
        const json = await res.json();
        if (json && json.ok) showToast(`Koneksi sukses! (${json.time} WIB)`);
        else showToast('Endpoint merespons tapi format tidak sesuai.');
      } catch (_) {
        showToast('Tidak dapat menghubungi URL tersebut.');
      }
    });

    document.getElementById('btnDisconnectGas').addEventListener('click', () => {
      state.gas = { url: '', key: '' };
      state.isLiveGas = false;
      lsSet(STORAGE_KEYS.gas, state.gas);
      updateGasBadge();
      closeModal('gasModal');
      showToast('Koneksi Sheets diputuskan.');
    });

    document.getElementById('gasForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      state.gas = {
        url: document.getElementById('gasUrlInput').value.trim(),
        key: document.getElementById('gasKeyInput').value.trim()
      };
      lsSet(STORAGE_KEYS.gas, state.gas);
      closeModal('gasModal');
      await syncFromGas(false);
    });
  }


  // Mobile-only PWA Install Banner (Android prompt + iOS Safari manual hint)
  function setupInstallBanner() {
    const banner = document.getElementById('homeInstallBanner');
    const titleEl = document.getElementById('homeInstallTitle');
    const descEl = document.getElementById('homeInstallDesc');
    const actionsEl = document.getElementById('homeInstallActions');
    const actionBtn = document.getElementById('btnHomeInstallAction');
    const closeBtn = document.getElementById('btnHomeInstallClose');
    if (!banner || !closeBtn) return;

    const DISMISS_KEY = 'dukunexcel_install_dismissed_v1';
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    if (isStandalone) {
      banner.hidden = true;
      return;
    }

    let isDismissed = false;
    try { isDismissed = localStorage.getItem(DISMISS_KEY) === '1'; } catch (_) {}
    if (isDismissed) {
      banner.hidden = true;
      return;
    }

    let deferredPrompt = null;
    const ua = navigator.userAgent || '';
    const isIos = /iphone|ipad|ipod/i.test(ua) && !window.MSStream;
    const isSafari = isIos && /safari/i.test(ua) && !/crios|fxios|edgios/i.test(ua);

    closeBtn.addEventListener('click', () => {
      banner.hidden = true;
      try { localStorage.setItem(DISMISS_KEY, '1'); } catch (_) {}
    });

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      if (titleEl) titleEl.textContent = 'Pasang Dukun Apps';
      if (descEl) descEl.textContent = 'Akses lebih cepat & nyaman langsung dari layar utama HP Anda.';
      if (actionsEl) actionsEl.style.display = 'flex';
      banner.hidden = false;
    });

    if (actionBtn) {
      actionBtn.addEventListener('click', async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        try {
          const choice = await deferredPrompt.userChoice;
          if (choice && choice.outcome === 'accepted') {
            banner.hidden = true;
          }
        } catch (_) {}
        deferredPrompt = null;
      });
    }

    window.addEventListener('appinstalled', () => {
      banner.hidden = true;
      deferredPrompt = null;
    });

    // iOS Safari manual hint
    if (isSafari) {
      if (titleEl) titleEl.textContent = 'Pasang di Layar Utama (iPhone/iPad)';
      if (descEl) descEl.textContent = 'Ketuk tombol Bagikan di Safari lalu pilih "Tambah ke Layar Utama".';
      if (actionsEl) actionsEl.style.display = 'none';
      banner.hidden = false;
    }
  }

  async function init() {
    applyTheme(lsGet(STORAGE_KEYS.theme, 'dark'));
    const savedGas = lsGet(STORAGE_KEYS.gas, { url: '', key: '' });
    const oldGasUrl = 'https://script.google.com/macros/s/AKfycbyDvIa6JgE7iZTZY7uqGxdwzUMlLWlBG-wHVZCm7a7txl3YCNr6pLE_8mof8RKQTFoA/exec';
    const resolvedGasUrl = (!savedGas || !savedGas.url || savedGas.url === oldGasUrl)
      ? DEFAULT_GAS_URL
      : savedGas.url;
    state.gas = {
      url: resolvedGasUrl,
      key: (savedGas && savedGas.key) ? savedGas.key : ''
    };
    if (savedGas && savedGas.url !== resolvedGasUrl) {
      lsSet(STORAGE_KEYS.gas, state.gas);
    }

    try {
      if (sessionStorage.getItem('dukunexcel_admin') === '1') {
        state.isAdmin = true;
      }
    } catch (_) {}
    setAdminMode(state.isAdmin);

    const savedApps = lsGet(STORAGE_KEYS.apps, null);
    if (Array.isArray(savedApps) && savedApps.length > 0) {
      state.apps = savedApps;
    } else {
      state.apps = DEFAULT_APPS.slice();
    }

    // Selalu muat data/apps.json terbaru (tanpa cache) agar edit di GitHub langsung tampil
    if (!state.gas.url) {
      try {
        const res = await fetch('./data/apps.json', { cache: 'no-store' });
        if (res.ok) {
          const fresh = await res.json();
          if (Array.isArray(fresh) && fresh.length > 0) {
            state.apps = fresh;
            lsSet(STORAGE_KEYS.apps, state.apps);
          }
        }
      } catch (_) {}
    }

    const savedSkills = lsGet(STORAGE_KEYS.skills, null);
    state.skills = (Array.isArray(savedSkills) && savedSkills.length > 0) ? savedSkills : getDefaultSkillsFlat();
    const savedEdu = lsGet(STORAGE_KEYS.education, null);
    state.education = (Array.isArray(savedEdu) && savedEdu.length > 0) ? savedEdu : DEFAULT_EDUCATION.slice();
    const savedUpdates = lsGet(STORAGE_KEYS.updates, []);
    state.updates = Array.isArray(savedUpdates) ? savedUpdates : [];

    state.feedback = lsGet(STORAGE_KEYS.feedback, []);
    state.analytics = lsGet(STORAGE_KEYS.analytics, []);

    bindEvents();
    setupInstallBanner();
    renderAll();

    try {
      if (!sessionStorage.getItem('dukunexcel_hub_visited')) {
        sessionStorage.setItem('dukunexcel_hub_visited', '1');
        trackEvent('visit', 'hub', 'Etalase PWA');
      }
    } catch (_) {}

    if (state.gas.url) syncFromGas(true);

    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();

(() => {
  'use strict';

  const STORAGE_KEYS = {
    apps: 'dukunexcel_hub_apps_v2',
    feedback: 'dukunexcel_hub_feedback_v1',
    analytics: 'dukunexcel_hub_analytics_v1',
    theme: 'dukunexcel_hub_theme_v1',
    gas: 'dukunexcel_hub_gas_v1'
  };

  const SKILL_GROUPS = [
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

  const DEFAULT_APPS = [
    {
      id: 'rindu-quran',
      name: 'Fun Tahfidh / Play Tahfidh',
      desc: "PWA hafalan Al-Qur'an mobile-first dengan 4 mode latihan (Susun Ayat, Tasmi' Suara, Susun Arti, Sambung Halaman) serta Bonus 4-in-1.",
      url: 'https://dukunexcel.github.io/rinduQuran/',
      category: "Pendidikan & Qur'an",
      badge: 'PWA',
      visibility: 'public',
      videoUrl: '',
      iconType: 'emoji',
      iconValue: '📖',
      accent: '#6E3E22',
      order: 1,
      screenshots: [
        {
          url: '',
          caption: 'Tambahkan screenshot halaman utama atau mode latihan Fun Tahfidh beserta penjelasan fiturnya melalui Mode Admin.'
        }
      ]
    },
    {
      id: 'fun-fann',
      name: 'Fun Fann',
      desc: 'Aplikasi kuis interaktif materi madin (Imla Pegon & Nahwu 1) dengan timer tantangan, mode jeda, dan riwayat kirim ke WhatsApp.',
      url: 'https://madinbuq.github.io/funfan/',
      category: "Pendidikan & Qur'an",
      badge: 'PWA',
      visibility: 'public',
      videoUrl: '',
      iconType: 'emoji',
      iconValue: '🌱',
      accent: '#0f5c4d',
      order: 2,
      screenshots: [
        {
          url: '',
          caption: 'Tambahkan screenshot arena kuis Fun Fann dan caption penjelasannya melalui Mode Admin.'
        }
      ]
    },
    {
      id: 'ayat-mutasyabihat',
      name: 'Ayat Mutasyabihat',
      desc: 'Ensiklopedia digital ayat-ayat mutasyabihat (Ibnul Fadani) untuk memudahkan pencarian dan murajaah santri.',
      url: 'https://dukunexcel.github.io/loveQuran/',
      category: "Pendidikan & Qur'an",
      badge: 'Web Tool',
      visibility: 'public',
      videoUrl: '',
      iconType: 'emoji',
      iconValue: '✨',
      accent: '#244034',
      order: 3,
      screenshots: [
        {
          url: '',
          caption: 'Tambahkan screenshot tampilan pencarian ayat mutasyabihat melalui Mode Admin.'
        }
      ]
    },
    {
      id: 'bri-reader',
      name: 'BRI E-Statement Reader',
      desc: 'Pembaca dan pengolah file e-statement rekening bank langsung dari browser untuk mempercepat rekap dan pemeriksaan transaksi.',
      url: 'https://dukunexcel.github.io/brireader/',
      category: 'Keuangan & Audit',
      badge: 'PWA',
      visibility: 'public',
      videoUrl: '',
      iconType: 'emoji',
      iconValue: '🏦',
      accent: '#00acc1',
      order: 4,
      screenshots: [
        {
          url: '',
          caption: 'Tambahkan screenshot hasil parsing mutasi rekening melalui Mode Admin.'
        }
      ]
    },
    {
      id: 'audit-dashboard',
      name: 'Dashboard Audit Keuangan',
      desc: 'Panel monitoring dan audit keuangan berbasis web untuk membantu peninjauan laporan secara ringkas dan cepat.',
      url: 'https://dukunexcel.github.io/audit/',
      category: 'Keuangan & Audit',
      badge: 'Dashboard',
      visibility: 'public',
      videoUrl: '',
      iconType: 'emoji',
      iconValue: '📊',
      accent: '#1b3027',
      order: 5,
      screenshots: [
        {
          url: '',
          caption: 'Tambahkan screenshot ringkasan grafik audit keuangan melalui Mode Admin.'
        }
      ]
    },
    {
      id: 'buqis-portal',
      name: 'BUQIS Portal & APK',
      desc: 'Portal ekosistem manajemen sekolah multi-lembaga (SD, SMP, TK) lengkap dengan pusat unduhan aplikasi Android.',
      url: 'https://buqis.id/apk/',
      category: 'Lembaga & Admin',
      badge: 'Portal',
      visibility: 'public',
      videoUrl: '',
      iconType: 'emoji',
      iconValue: '🏫',
      accent: '#2c5282',
      order: 6,
      screenshots: [
        {
          url: '',
          caption: 'Tambahkan screenshot portal BUQIS atau tampilan aplikasi Android melalui Mode Admin.'
        }
      ]
    },
    {
      id: 'ebtaq-ijazah',
      name: 'Utilitas E-EBTAQ (F4)',
      desc: 'Alat cetak identitas ijazah halaman 1 ukuran F4 presisi dan utilitas administrasi evaluasi lembaga Korcab Qiroati Demak.',
      url: 'https://korcabqiroatidemak.github.io/',
      category: 'Lembaga & Admin',
      badge: 'Web Tool',
      visibility: 'public',
      videoUrl: '',
      iconType: 'emoji',
      iconValue: '🖨️',
      accent: '#4b6382',
      order: 7,
      screenshots: [
        {
          url: '',
          caption: 'Tambahkan screenshot pratinjau cetak F4 E-EBTAQ melalui Mode Admin.'
        }
      ]
    }
  ];

  // State
  const state = {
    apps: [],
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

  // Modals
  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('open');
  }
  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('open');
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
      if (oldIcon) oldIcon.outerHTML = `<i data-lucide="${iconName}" class="w-3.5 h-3.5"></i>`;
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
    if (document.getElementById('tab-insight')?.classList.contains('active')) {
      renderInsight();
    }
  }

  // Theme
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const btn = document.getElementById('themeToggleBtn');
    if (btn) {
      btn.innerHTML = `<i data-lucide="${theme === 'dark' ? 'sun' : 'moon'}" class="w-4 h-4"></i>`;
      refreshIcons();
    }
    lsSet(STORAGE_KEYS.theme, theme);
    if (document.getElementById('tab-insight')?.classList.contains('active')) {
      renderCharts();
    }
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
      const init = await gasGet({ action: 'init' });
      if (init && init.ok) {
        state.isLiveGas = true;
        if (Array.isArray(init.apps) && init.apps.length > 0) {
          state.apps = init.apps.map((a) => ({
            ...a,
            screenshots: Array.isArray(a.screenshots) ? a.screenshots : []
          })).sort((a, b) => Number(a.order || 99) - Number(b.order || 99));
          lsSet(STORAGE_KEYS.apps, state.apps);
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
    const ytMatch = u.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    if (ytMatch) {
      const embed = `https://www.youtube.com/embed/${ytMatch[1]}`;
      return `<div class="rounded-xl overflow-hidden border" style="border-color:var(--border); background:#000; aspect-ratio:16/9;">
        <iframe src="${escapeHtml(embed)}" class="w-full h-full" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
      </div>`;
    }
    // Google Drive file link
    const gdMatch = u.match(/drive\.google\.com\/file\/d\/([^\/]+)/);
    if (gdMatch) {
      const embed = `https://drive.google.com/file/d/${gdMatch[1]}/preview`;
      return `<div class="rounded-xl overflow-hidden border" style="border-color:var(--border); background:#000; aspect-ratio:16/9;">
        <iframe src="${escapeHtml(embed)}" class="w-full h-full" frameborder="0" allow="autoplay"></iframe>
      </div>`;
    }
    // Direct mp4/webm/ogg video
    return `<div class="rounded-xl overflow-hidden border" style="border-color:var(--border); background:#000;">
      <video src="${escapeHtml(u)}" controls playsinline class="w-full max-h-80"></video>
    </div>`;
  }

  // Render Skills (Portfolio)
  function renderSkills() {
    const container = document.getElementById('skillsContainer');
    if (!container) return;
    container.innerHTML = SKILL_GROUPS.map((group) => `
      <div class="card p-5">
        <div class="flex items-center gap-2.5 mb-3.5">
          <div class="w-8 h-8 rounded-lg flex items-center justify-center" style="background:var(--surface-alt); color:var(--primary)">
            <i data-lucide="${escapeHtml(group.icon)}" class="w-4 h-4"></i>
          </div>
          <h4 class="text-sm font-extrabold">${escapeHtml(group.title)}</h4>
        </div>
        <div class="space-y-3">
          ${group.items.map((item) => `
            <div>
              <div class="flex items-center justify-between text-xs font-semibold mb-1">
                <span>${escapeHtml(item.name)}</span>
                <span style="color:var(--cyan)">${item.score}/10</span>
              </div>
              <div class="skill-bar-track">
                <div class="skill-bar-fill" style="width:${item.score * 10}%"></div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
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
      .map((c) => `<button type="button" class="chip ${c === state.category ? 'active' : ''}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`)
      .join('');
    wrap.querySelectorAll('.chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.category = btn.getAttribute('data-cat');
        renderCategoryChips();
        renderApps();
      });
    });
  }

  function renderApps() {
    const grid = document.getElementById('appsGrid');
    const empty = document.getElementById('appsEmpty');
    const q = state.search.trim().toLowerCase();
    const clicks = getClickCounts();

    const filtered = state.apps
      .filter((a) => state.category === 'Semua' || (a.category || 'Umum') === state.category)
      .filter((a) => {
        if (!q) return true;
        return (
          String(a.name || '').toLowerCase().includes(q) ||
          String(a.desc || '').toLowerCase().includes(q) ||
          String(a.category || '').toLowerCase().includes(q) ||
          String(a.badge || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => Number(a.order || 99) - Number(b.order || 99));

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
        const badgeCls = app.badge === 'PWA' ? 'badge-tag badge-pwa' : 'badge-tag';
        const appClicks = clicks[app.id] || 0;
        const shotCount = Array.isArray(app.screenshots) ? app.screenshots.filter((s) => s.url).length : 0;
        const isPrivate = String(app.visibility || 'public').toLowerCase() === 'private';
        const canOpenLink = !isPrivate || state.isAdmin;
        const hasVideo = Boolean(app.videoUrl && String(app.videoUrl).trim());
        const accent = escapeHtml(app.accent || '#1b3027');
        return `
          <article class="card app-card" data-id="${escapeHtml(app.id)}">
            <div class="flex items-start gap-3.5 cursor-pointer" data-action="detail" data-id="${escapeHtml(app.id)}">
              <div class="app-icon-box" style="background:${accent}; color:#fff;">
                ${renderIconHtml(app)}
              </div>
              <div class="min-w-0 flex-1">
                <div class="flex items-start justify-between gap-2">
                  <h3 class="font-extrabold text-[15px] leading-snug hover:underline">${escapeHtml(app.name)}</h3>
                  <span class="${badgeCls}">${escapeHtml(app.badge || 'PWA')}</span>
                </div>
                <div class="text-[11px] font-semibold mt-0.5 flex items-center gap-2 flex-wrap" style="color:var(--text-muted)">
                  <span>${escapeHtml(app.category || 'Umum')}</span>
                  ${isPrivate ? `<span class="inline-flex items-center gap-0.5" style="color:var(--gold)"><i data-lucide="lock" class="w-3 h-3"></i> Privat</span>` : ''}
                  ${hasVideo ? `<span class="inline-flex items-center gap-0.5" style="color:var(--cyan)"><i data-lucide="video" class="w-3 h-3"></i> Video</span>` : ''}
                  ${shotCount > 0 ? `<span class="inline-flex items-center gap-0.5" style="color:var(--cyan)"><i data-lucide="images" class="w-3 h-3"></i> ${shotCount}</span>` : ''}
                </div>
              </div>
            </div>

            <p class="text-[13px] mt-3 leading-relaxed line-clamp-2 cursor-pointer" style="color:var(--text-muted)" data-action="detail" data-id="${escapeHtml(app.id)}">
              ${escapeHtml(app.desc || 'Belum ada deskripsi.')}
            </p>

            <div class="mt-auto pt-4 flex items-center justify-between gap-2">
              <button class="btn btn-secondary btn-sm" type="button" data-action="detail" data-id="${escapeHtml(app.id)}" title="Lihat album screenshot & detail">
                <i data-lucide="images" class="w-3.5 h-3.5"></i> Album
              </button>
              <div class="flex items-center gap-1">
                <span class="text-[11px] font-semibold mr-1 hidden sm:inline-flex items-center gap-0.5" style="color:var(--text-muted)">
                  <i data-lucide="mouse-pointer-click" class="w-3 h-3"></i> ${appClicks}
                </span>
                ${canOpenLink && app.url ? `<button class="icon-btn" style="width:30px;height:30px" type="button" data-action="copy" data-id="${escapeHtml(app.id)}" title="Salin link">
                  <i data-lucide="link-2" class="w-3.5 h-3.5"></i>
                </button>` : ''}
                <button class="icon-btn admin-only" style="width:30px;height:30px" type="button" data-action="edit" data-id="${escapeHtml(app.id)}" title="Edit shortcut & screenshot">
                  <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
                </button>
                <button class="icon-btn admin-only" style="width:30px;height:30px;color:var(--danger)" type="button" data-action="delete" data-id="${escapeHtml(app.id)}" title="Hapus shortcut">
                  <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                </button>
                ${canOpenLink && app.url
                  ? `<a class="btn btn-primary btn-sm ml-0.5" href="${escapeHtml(safeUrl(app.url))}" target="_blank" rel="noopener noreferrer" data-action="open" data-id="${escapeHtml(app.id)}">Buka <i data-lucide="external-link" class="w-3.5 h-3.5"></i></a>`
                  : `<button class="btn btn-secondary btn-sm ml-0.5" type="button" data-action="detail" data-id="${escapeHtml(app.id)}" title="Link dikunci untuk pengunjung, klik untuk lihat album & video"><i data-lucide="lock" class="w-3.5 h-3.5"></i> Privat</button>`}
              </div>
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
            if (document.getElementById('tab-insight')?.classList.contains('active')) renderInsight();
          }, 120);
        } else if (action === 'copy') {
          copyText(safeUrl(app.url), 'Link aplikasi disalin!');
        } else if (action === 'edit') {
          openAppModal(app);
        } else if (action === 'delete') {
          askConfirm(
            `Shortcut "${app.name}" akan dihapus dari etalase.`,
            async () => {
              state.apps = state.apps.filter((a) => a.id !== app.id);
              lsSet(STORAGE_KEYS.apps, state.apps);
              if (state.gas.url && state.gas.key) {
                try {
                  await gasPost({ action: 'delete_app', key: state.gas.key, id: app.id });
                } catch (_) {}
              }
              renderAll();
              showToast('Shortcut dihapus.');
            }
          );
        }
      });
    });

    refreshIcons();
  }

  // Detail & Album Screenshot Modal (Photo Left + Caption Right + Zoom)
  function openDetailModal(app) {
    state.activeDetailId = app.id;
    const iconBox = document.getElementById('detailIconBox');
    iconBox.style.background = app.accent || '#1b3027';
    iconBox.innerHTML = renderIconHtml(app);
    document.getElementById('detailAppName').textContent = app.name;
    const badgeEl = document.getElementById('detailBadge');
    badgeEl.textContent = app.badge || 'PWA';
    badgeEl.className = app.badge === 'PWA' ? 'badge-tag badge-pwa' : 'badge-tag';
    document.getElementById('detailCategory').textContent = app.category || 'Umum';
    document.getElementById('detailDesc').textContent = app.desc || 'Belum ada deskripsi.';
    const openBtn = document.getElementById('detailOpenBtn');
    const isPrivate = String(app.visibility || 'public').toLowerCase() === 'private';
    const canOpen = (!isPrivate || state.isAdmin) && Boolean(app.url);
    if (canOpen) {
      openBtn.href = safeUrl(app.url);
      openBtn.removeAttribute('aria-disabled');
      openBtn.style.opacity = '1';
      openBtn.style.pointerEvents = 'auto';
      openBtn.innerHTML = 'Buka Aplikasi <i data-lucide="external-link" class="w-3.5 h-3.5"></i>';
      openBtn.onclick = () => {
        trackEvent('click', app.id, app.name);
        setTimeout(renderApps, 120);
      };
    } else {
      openBtn.href = '#';
      openBtn.setAttribute('aria-disabled', 'true');
      openBtn.style.opacity = '0.7';
      openBtn.innerHTML = '<i data-lucide="lock" class="w-3.5 h-3.5"></i> Link Privat';
      openBtn.onclick = (ev) => {
        ev.preventDefault();
        showToast('Link aplikasi ini bersifat privat (khusus Admin). Foto & video tetap bisa dilihat.');
      };
    }

    const videoWrap = document.getElementById('detailVideoWrap');
    if (app.videoUrl && String(app.videoUrl).trim()) {
      videoWrap.innerHTML = `<div class="text-xs font-bold mb-1.5 flex items-center gap-1.5" style="color:var(--cyan)"><i data-lucide="play-circle" class="w-3.5 h-3.5"></i> Video Promo / Demo Aplikasi</div>` + buildVideoEmbedHtml(app.videoUrl);
      videoWrap.style.display = 'block';
    } else {
      videoWrap.innerHTML = '';
      videoWrap.style.display = 'none';
    }

    const albumList = document.getElementById('detailAlbumList');
    const shots = Array.isArray(app.screenshots) && app.screenshots.length > 0
      ? app.screenshots
      : [{ url: '', caption: 'Belum ada screenshot untuk aplikasi ini. Masuk ke Mode Admin untuk menambahkan foto dan penjelasan fitur.' }];

    const zoomable = shots.filter((s) => s.url && String(s.url).trim());

    albumList.innerHTML = shots.map((shot, idx) => {
      const hasUrl = shot.url && String(shot.url).trim();
      const zoomIdx = hasUrl ? zoomable.findIndex((z) => z === shot) : -1;
      const mediaHtml = hasUrl
        ? `<button type="button" class="album-photo-btn" data-zoom-idx="${zoomIdx}" aria-label="Perbesar screenshot">
             <img src="${escapeHtml(shot.url)}" alt="${escapeHtml(shot.caption || app.name)}" loading="lazy" />
             <span class="album-zoom-hint"><i data-lucide="zoom-in" class="w-3 h-3"></i> Zoom</span>
           </button>`
        : `<div class="album-placeholder">
             <i data-lucide="image" class="w-8 h-8 opacity-50"></i>
             <div class="text-xs font-bold">Slot Screenshot #${idx + 1}</div>
             <div class="text-[11px] opacity-80">Upload gambar ke <code>assets/screenshots/</code> atau isi URL di Mode Admin</div>
           </div>`;

      return `
        <div class="album-row">
          ${mediaHtml}
          <div class="flex flex-col justify-center">
            <div class="text-[11px] font-bold uppercase tracking-wider mb-1" style="color:var(--cyan)">
              Screenshot ${idx + 1}
            </div>
            <p class="text-sm leading-relaxed" style="color:var(--text)">
              ${escapeHtml(shot.caption || 'Tambahkan keterangan atau penjelasan fitur untuk tangkapan layar ini.')}
            </p>
          </div>
        </div>`;
    }).join('');

    albumList.querySelectorAll('[data-zoom-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const zIdx = Number(btn.getAttribute('data-zoom-idx'));
        if (zIdx >= 0 && zoomable.length > 0) {
          openLightbox(zoomable, zIdx);
        }
      });
    });

    openModal('detailModal');
    refreshIcons();
  }

  // Lightbox Zoom
  function openLightbox(items, index) {
    state.lightboxItems = items;
    state.lightboxIndex = index;
    renderLightbox();
    document.getElementById('lightboxModal').classList.add('open');
  }
  function closeLightbox() {
    document.getElementById('lightboxModal').classList.remove('open');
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

  // Screenshot Rows Editor inside App Modal
  function addScreenshotRow(url = '', caption = '') {
    const wrap = document.getElementById('screenshotRowsEditor');
    const row = document.createElement('div');
    row.className = 'p-3 rounded-xl border grid grid-cols-1 sm:grid-cols-12 gap-2 items-start';
    row.style.background = 'var(--surface-alt)';
    row.style.borderColor = 'var(--border)';
    row.innerHTML = `
      <div class="sm:col-span-5">
        <input type="text" class="input ss-url" placeholder="./assets/screenshots/... atau https://..." value="${escapeHtml(url)}" />
      </div>
      <div class="sm:col-span-6">
        <input type="text" class="input ss-caption" placeholder="Caption penjelasan fitur di sebelah foto..." value="${escapeHtml(caption)}" />
      </div>
      <div class="sm:col-span-1 flex justify-end">
        <button type="button" class="icon-btn ss-remove" style="color:var(--danger)" title="Hapus baris screenshot">
          <i data-lucide="trash-2" class="w-4 h-4"></i>
        </button>
      </div>`;
    row.querySelector('.ss-remove').addEventListener('click', () => {
      if (wrap.children.length > 1) row.remove();
      else {
        row.querySelector('.ss-url').value = '';
        row.querySelector('.ss-caption').value = '';
      }
    });
    wrap.appendChild(row);
    refreshIcons();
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
    document.getElementById('appIconType').value = app ? (app.iconType || 'emoji') : 'emoji';
    document.getElementById('appIconValue').value = app ? (app.iconValue || '🚀') : '🚀';
    document.getElementById('appAccent').value = app ? (app.accent || '#1b3027') : '#1b3027';
    updateIconPreview();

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
          <div class="card p-4">
            <div class="flex items-start justify-between gap-2">
              <div class="flex items-center gap-2.5">
                <div class="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm" style="background:var(--surface-alt); color:var(--primary)">
                  ${escapeHtml(init)}
                </div>
                <div>
                  <div class="text-sm font-bold leading-tight">${escapeHtml(f.nama || 'Pengunjung')}</div>
                  <div class="text-[11px]" style="color:var(--text-muted)">${escapeHtml(f.timestamp_wib || '')}</div>
                </div>
              </div>
              <div class="text-right">
                <div class="text-sm tracking-tight" style="color:#f59e0b">${stars}</div>
                <span class="badge-tag text-[10px] inline-block mt-1">${escapeHtml(f.app_name || 'Umum')}</span>
              </div>
            </div>
            <p class="text-[13.5px] mt-3 leading-relaxed">${escapeHtml(f.pesan || '')}</p>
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
            <td><span class="badge-tag ${isHidden ? '' : 'badge-pwa'}">${isHidden ? 'HIDDEN' : 'VISIBLE'}</span></td>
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
    const textColor = isDark ? '#cbd9b5' : '#4b5e54';
    const gridColor = isDark ? 'rgba(203,217,181,0.12)' : 'rgba(27,48,39,0.08)';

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
          backgroundColor: '#00acc1',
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
          backgroundColor: ['#c0392b', '#e67e22', '#f59e0b', '#6f9452', '#1b3027'],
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
              borderColor: '#00acc1',
              backgroundColor: 'rgba(0,172,193,0.14)',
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

  function renderAll() {
    renderCategoryChips();
    renderApps();
    renderSkills();
    renderAppSelects();
    renderFeedback();
    updateGasBadge();
    if (document.getElementById('tab-insight')?.classList.contains('active')) renderInsight();
    refreshIcons();
  }

  function bindEvents() {
    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
    });
    document.getElementById('btnGoFeedback').addEventListener('click', () => switchTab('tanggapan'));
    document.getElementById('btnGoProfile').addEventListener('click', () => switchTab('profil'));
    document.getElementById('btnCopyEmail').addEventListener('click', () => copyText('dukunexcel@gmail.com', 'Email disalin!'));

    document.getElementById('themeToggleBtn').addEventListener('click', () => {
      applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });

    // Admin toggle button
    document.getElementById('adminToggleBtn').addEventListener('click', () => {
      if (state.isAdmin) {
        setAdminMode(false);
        showToast('Keluar dari Mode Admin (kembali ke tampilan pengunjung).');
      } else {
        document.getElementById('adminGasUrl').value = state.gas.url || '';
        document.getElementById('adminKeyInput').value = state.gas.key || '';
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
      const url = document.getElementById('adminGasUrl').value.trim();
      const key = document.getElementById('adminKeyInput').value.trim();
      if (!url) {
        closeModal('adminLoginModal');
        setAdminMode(true);
        showToast('Mode Admin Lokal aktif (belum terhubung Sheets).');
        return;
      }
      if (!key) return showToast('Masukkan ADMIN_KEY untuk verifikasi ke Apps Script.');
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

      const appObj = {
        id, name,
        badge: document.getElementById('appBadge').value,
        url,
        visibility: document.getElementById('appVisibility').value || 'public',
        videoUrl: document.getElementById('appVideoUrl').value.trim(),
        category: document.getElementById('appCategory').value.trim() || 'Umum',
        order: Number(document.getElementById('appOrder').value || 99),
        desc: document.getElementById('appDesc').value.trim(),
        iconType: document.getElementById('appIconType').value,
        iconValue: document.getElementById('appIconValue').value.trim() || '🚀',
        accent: document.getElementById('appAccent').value || '#1b3027',
        screenshots: screenshots.length ? screenshots : [{ url: '', caption: '' }]
      };

      const idx = state.apps.findIndex((a) => a.id === id);
      if (idx >= 0) state.apps[idx] = appObj;
      else state.apps.push(appObj);
      lsSet(STORAGE_KEYS.apps, state.apps);

      if (state.gas.url && state.gas.key) {
        try {
          await gasPost({ action: 'save_app', key: state.gas.key, app: appObj });
        } catch (_) {}
      }

      closeModal('appModal');
      renderAll();
      showToast(editId ? 'Shortcut & album diperbarui.' : 'Shortcut baru ditambahkan.');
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
      if (document.getElementById('tab-insight')?.classList.contains('active')) renderInsight();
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

  async function init() {
    applyTheme(lsGet(STORAGE_KEYS.theme, 'light'));
    state.gas = lsGet(STORAGE_KEYS.gas, { url: '', key: '' });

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
      try {
        const res = await fetch('./data/apps.json');
        state.apps = res.ok ? await res.json() : DEFAULT_APPS.slice();
      } catch (_) {
        state.apps = DEFAULT_APPS.slice();
      }
      lsSet(STORAGE_KEYS.apps, state.apps);
    }

    state.feedback = lsGet(STORAGE_KEYS.feedback, []);
    state.analytics = lsGet(STORAGE_KEYS.analytics, []);

    bindEvents();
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

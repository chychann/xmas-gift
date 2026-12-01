/**
 * 聖誕好禮物＆怪禮物秘密抽籤 (4人專屬版)
 * 規則：
 * 1. 共 4 人參加，每個人準備 1 個「好禮物」（隨機抽 1 位送禮對象，絕不抽到自己）
 *    與 1 個「怪禮物」（從 300 個詞彙中隨機抽出 2 個關鍵字當作禮物主題，不抽對象）。
 * 2. 每條專屬連結僅封裝「該名參加者自己」的抽籤結果並進行混淆編碼。
 */

(() => {
  'use strict';

  const WEIRD_WORDS = [
    '微風', '苦澀', '燦爛', '吝嗇', '清澈', '慈祥', '狂暴', '採收', '城堡', '冰冷',
    '模糊', '烘焙', '綻放', '燃燒', '香料', '花朵', '宮殿', '雷鳴', '開墾', '玻璃',
    '躲藏', '衝刺', '複雜', '挑戰', '航行', '態度', '森林', '整理', '倒映', '溫暖',
    '鹹濕', '古老', '撐傘', '騎士', '海豚', '山岳', '希望', '夜空', '破解', '嚴肅',
    '果實', '後悔', '專注', '解答', '遇見', '海洋', '畫面', '陪伴', '悲傷', '木頭',
    '河水', '迫切', '偵探', '神秘', '樸實', '雲朵', '渺小', '溫柔', '快樂', '計算',
    '凌亂', '祈禱', '書架', '老鼠', '狐狸', '月亮', '驕傲', '朋友', '飄落', '凝視',
    '獨特', '表達', '故事', '房間', '愚蠢', '改變', '緊張', '咖啡', '鋒利', '沉穩',
    '陽光', '荒涼', '村莊', '勤勞', '孤獨', '沖泡', '瓷器', '石頭', '判決', '翱翔',
    '眼神', '海浪', '孔雀', '歡呼', '編織', '煙火', '凝結', '喧囂', '狡猾', '吹拂',
    '豐富', '普通', '柔和', '幸運', '街道', '清晰', '誠實', '膽小', '脆弱', '璀璨',
    '溪流', '沙漠', '跳躍', '酸甜', '虛幻', '交談', '奔跑', '閱讀', '驚訝', '霜雪',
    '泡影', '滋養', '漂浮', '磨練', '岩石', '深邃', '簡潔', '乾淨', '獵豹', '掙脫',
    '閃耀', '累積', '銘記', '疑惑', '新鮮', '散漫', '推理', '珍貴', '濕潤', '活潑',
    '土地', '寂寞', '時光', '馳騁', '成熟', '粗糙', '照亮', '鍛造', '仰望', '敏捷',
    '穿梭', '追尋', '拘束', '保存', '寧靜', '靈魂', '地震', '彩虹', '思考', '機智',
    '勾勒', '寶劍', '搖曳', '蜂蜜', '耕種', '泥土', '熱鬧', '探索', '火焰', '遙遠',
    '屹立', '工匠', '甜美', '羽毛', '怒吼', '奉獻', '天真', '過濾', '覺醒', '憤怒',
    '伸展', '採集', '線條', '星辰', '青澀', '擁抱', '寬廣', '飛鳥', '旋律', '跋涉',
    '眼淚', '搖晃', '輕盈', '演奏', '法官', '學者', '守護', '謙虛', '長輩', '叮嚀',
    '華麗', '奇幻', '堅定', '改善', '混濁', '調味', '誓言', '品嚐', '歌唱', '漫步',
    '宇宙', '商人', '燭光', '真實', '英雄', '創造', '盛開', '夢想', '文物', '懷念',
    '知識', '呼吸', '強烈', '展示', '信任', '旅人', '熾熱', '繽紛', '飛翔', '消逝',
    '青春', '比賽', '榨汁', '流浪', '自由', '孩童', '微弱', '雕刻', '滄桑', '平靜',
    '午後', '貧瘠', '升空', '湖泊', '檸檬', '雨天', '永恆', '聆聽', '枷鎖', '信念',
    '麵包', '燈塔', '描繪', '鯨魚', '悠閒', '問題', '蜜蜂', '符號', '丟棄', '音符',
    '逃跑', '短暫', '市集', '決定', '腐朽', '草原', '無畏', '遺忘', '整齊', '破碎',
    '嬉戲', '海風', '倒楣', '滑落', '記憶', '拍打', '精緻', '收拾', '悠揚', '龐大',
    '慵懶', '潛水', '柔軟', '慷慨', '貓咪', '建造', '揮舞', '歡笑', '情感', '勇敢',
    '撿拾', '清掃', '繁華', '迷宮', '慶典', '寶石', '都市', '彼岸', '芳香', '辛辣',
  ];

  // ---------- 1. 亂數與演算法 ----------

  /** 使用 Web Crypto 產生 [0, max) 的均勻整數 */
  function secureRandomInt(max) {
    if (max <= 1) return 0;
    const array = new Uint32Array(1);
    const limit = Math.floor(0x100000000 / max) * max;
    let val;
    do {
      crypto.getRandomValues(array);
      val = array[0];
    } while (val >= limit);
    return val % max;
  }

  /** 產生 4 碼大寫抽籤場次驗證碼 (排除易混淆字元) */
  function generateBatchId() {
    const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    let id = '';
    for (let i = 0; i < 4; i++) {
      id += chars[secureRandomInt(chars.length)];
    }
    return id;
  }

  /** 取得陣列所有排列 */
  function getPermutations(arr) {
    if (arr.length <= 1) return [arr.slice()];
    const result = [];
    for (let i = 0; i < arr.length; i++) {
      const current = arr[i];
      const rest = arr.slice(0, i).concat(arr.slice(i + 1));
      for (const perm of getPermutations(rest)) {
        result.push([current, ...perm]);
      }
    }
    return result;
  }

  /**
   * 枚舉 N=4 所有完全錯排 (derangements) 並均勻隨機抽出 1 組好禮物對象分配
   */
  function drawGoodAssignments(count = 4) {
    const indices = Array.from({ length: count }, (_, i) => i);
    const derangements = getPermutations(indices).filter((perm) =>
      perm.every((target, idx) => target !== idx)
    );
    return derangements[secureRandomInt(derangements.length)];
  }

  /**
   * 從 300 個詞彙中均勻抽出不重複的詞彙（每人 2 個）作為怪禮物主題
   */
  function drawWeirdWordPairs(count = 4, wordsPerPerson = 2) {
    const pool = WEIRD_WORDS.slice();
    const totalNeeded = count * wordsPerPerson;
    for (let i = 0; i < totalNeeded; i++) {
      const swapIdx = i + secureRandomInt(pool.length - i);
      [pool[i], pool[swapIdx]] = [pool[swapIdx], pool[i]];
    }
    const pairs = [];
    for (let p = 0; p < count; p++) {
      pairs.push(pool.slice(p * wordsPerPerson, (p + 1) * wordsPerPerson));
    }
    return pairs;
  }

  // ---------- 2. 專屬連結混淆編碼 (Base64URL + 隨機 Salt XOR) ----------

  function xorshift32(seed) {
    let x = seed || 0x9e3779b9;
    return () => {
      x ^= x << 13;
      x ^= x >>> 17;
      x ^= x << 5;
      return x >>> 0;
    };
  }

  function bytesToBase64Url(bytes) {
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function base64UrlToBytes(str) {
    let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4 !== 0) {
      base64 += '=';
    }
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  /**
   * 將單一參加者的抽籤結果編碼為短網址 Token
   * 結構：4 bytes salt + XOR(UTF-8 JSON bytes)
   */
  function encodeTicket(payload) {
    const json = JSON.stringify(payload);
    const plainBytes = new TextEncoder().encode(json);

    const salt = new Uint8Array(4);
    crypto.getRandomValues(salt);
    const seed =
      ((salt[0] << 24) | (salt[1] << 16) | (salt[2] << 8) | salt[3]) >>> 0 || 0x13579bdf;
    const nextRand = xorshift32(seed);

    const out = new Uint8Array(4 + plainBytes.length);
    out.set(salt, 0);

    for (let i = 0; i < plainBytes.length; i++) {
      const mask = nextRand() & 0xff;
      out[4 + i] = plainBytes[i] ^ mask;
    }

    return bytesToBase64Url(out);
  }

  function decodeTicket(token) {
    const bytes = base64UrlToBytes(token.trim());
    if (bytes.length < 6) {
      throw new Error('無效的抽籤連結');
    }
    const seed =
      ((bytes[0] << 24) | (bytes[1] << 16) | (bytes[2] << 8) | bytes[3]) >>> 0 || 0x13579bdf;
    const nextRand = xorshift32(seed);

    const plainBytes = new Uint8Array(bytes.length - 4);
    for (let i = 0; i < plainBytes.length; i++) {
      const mask = nextRand() & 0xff;
      plainBytes[i] = bytes[4 + i] ^ mask;
    }

    const json = new TextDecoder().decode(plainBytes);
    const data = JSON.parse(json);
    if (
      !data ||
      typeof data.p !== 'string' ||
      typeof data.g !== 'string' ||
      !Array.isArray(data.w) ||
      data.w.length !== 2
    ) {
      throw new Error('抽籤資料格式不正確');
    }
    return data;
  }

  // ---------- 3. 背景雪花與慶祝特效 ----------

  function initSnowCanvas() {
    const canvas = document.getElementById('snow-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const flakeCount = Math.min(75, Math.floor(width / 18));
    const flakes = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 2.6 + 0.8,
      speedY: Math.random() * 0.7 + 0.3,
      speedX: (Math.random() - 0.5) * 0.4,
      opacity: Math.random() * 0.55 + 0.2,
      wobble: Math.random() * Math.PI * 2,
    }));

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    function render() {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        f.wobble += 0.015;
        f.y += f.speedY;
        f.x += f.speedX + Math.sin(f.wobble) * 0.25;

        if (f.y > height + 6) {
          f.y = -6;
          f.x = Math.random() * width;
        }
        if (f.x > width + 6) f.x = -6;
        if (f.x < -6) f.x = width + 6;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 250, 240, ${f.opacity})`;
        ctx.fill();
      }
      requestAnimationFrame(render);
    }
    render();
  }

  /** 翻牌時的迷你粒子噴發特效 */
  function burstParticles(element, colors) {
    const rect = element.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    for (let i = 0; i < 24; i++) {
      const dot = document.createElement('span');
      dot.className = 'burst-particle';
      const angle = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.3;
      const distance = 60 + Math.random() * 95;
      const dx = Math.cos(angle) * distance;
      const dy = Math.sin(angle) * distance;
      dot.style.left = `${centerX}px`;
      dot.style.top = `${centerY}px`;
      dot.style.backgroundColor = colors[i % colors.length];
      dot.style.setProperty('--dx', `${dx}px`);
      dot.style.setProperty('--dy', `${dy}px`);
      document.body.appendChild(dot);
      setTimeout(() => dot.remove(), 850);
    }
  }

  // ---------- 4. Toast 通知與剪貼簿 ----------

  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('visible');
    }, 2600);
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    document.execCommand('copy');
    textarea.remove();
  }

  // ---------- 5. 主揪建立抽籤流程 ----------

  const state = {
    tickets: [], // { name, token, copied }
    batchId: '',
    eventTitle: '',
    eventNote: '',
    customBaseUrl: '',
  };

  function getDefaultBaseUrl() {
    const url = new URL(window.location.href);
    url.search = '';
    url.hash = '';
    return url.toString();
  }

  function isLocalAddress(urlStr) {
    try {
      const u = new URL(urlStr);
      return (
        u.protocol === 'file:' ||
        u.hostname === 'localhost' ||
        u.hostname === '127.0.0.1' ||
        u.hostname.endsWith('.local')
      );
    } catch {
      return false;
    }
  }

  function buildShareUrl(token) {
    const rawBase = (state.customBaseUrl || getDefaultBaseUrl()).trim();
    try {
      const url = new URL(rawBase);
      url.search = '';
      url.hash = '';
      url.searchParams.set('t', token);
      return url.toString();
    } catch {
      const clean = rawBase.split('?')[0].split('#')[0];
      return `${clean}?t=${encodeURIComponent(token)}`;
    }
  }

  function buildInviteMessage(item) {
    const link = buildShareUrl(item.token);
    const title = state.eventTitle || '2026 Holiday Gift Exchange';
    return (
      `🎄 Hi ${item.name}!\n` +
      `Your secret draw for "${title}" is ready (Draw #${state.batchId}) ✨\n\n` +
      `Open your private invitation to see your Good Gift recipient & Weird Gift keywords:\n` +
      `${link}\n\n` +
      `🤫 Keep it secret and screenshot your card once revealed!`
    );
  }

  function renderGeneratedLinks() {
    const resultSection = document.getElementById('organizer-result');
    const listEl = document.getElementById('links-list');
    const batchBadge = document.getElementById('batch-id-badge');
    const localWarning = document.getElementById('local-url-helper');

    batchBadge.textContent = `場次編號 #${state.batchId}`;
    resultSection.hidden = false;

    const effectiveBase = (state.customBaseUrl || getDefaultBaseUrl()).trim();
    localWarning.hidden = !isLocalAddress(effectiveBase);

    listEl.innerHTML = '';
    const avatars = ['🦌', '⛄', '🎅', '🧝'];

    state.tickets.forEach((item, idx) => {
      const card = document.createElement('div');
      card.className = `share-item ${item.copied ? 'is-copied' : ''}`;

      const info = document.createElement('div');
      info.className = 'share-person';
      info.innerHTML = `
        <span class="person-avatar" aria-hidden="true">${avatars[idx % avatars.length]}</span>
        <div class="person-meta">
          <div class="person-name-row">
            <strong class="person-name"></strong>
            <span class="copied-pill" ${item.copied ? '' : 'hidden'}>已複製 ✓</span>
          </div>
          <span class="person-sub">專屬加密信封（不含他人結果）</span>
        </div>
      `;
      info.querySelector('.person-name').textContent = item.name;

      const actions = document.createElement('div');
      actions.className = 'share-actions';

      const copyMsgBtn = document.createElement('button');
      copyMsgBtn.type = 'button';
      copyMsgBtn.className = 'btn btn-gold btn-sm';
      copyMsgBtn.textContent = '📋 複製邀請訊息＋連結';
      copyMsgBtn.addEventListener('click', async () => {
        await copyText(buildInviteMessage(item));
        item.copied = true;
        renderGeneratedLinks();
        showToast(`已複製給「${item.name}」的專屬邀請訊息！`);
      });

      const copyLinkBtn = document.createElement('button');
      copyLinkBtn.type = 'button';
      copyLinkBtn.className = 'btn btn-ghost btn-sm';
      copyLinkBtn.textContent = '🔗 僅複製連結';
      copyLinkBtn.addEventListener('click', async () => {
        await copyText(buildShareUrl(item.token));
        item.copied = true;
        renderGeneratedLinks();
        showToast(`已複製「${item.name}」的專屬連結！`);
      });

      const openBtn = document.createElement('button');
      openBtn.type = 'button';
      openBtn.className = 'btn btn-outline btn-sm';
      openBtn.textContent = '👀 本人開啟';
      openBtn.addEventListener('click', () => {
        openPreviewModal(item);
      });

      actions.append(copyMsgBtn, copyLinkBtn, openBtn);
      card.append(info, actions);
      listEl.appendChild(card);
    });
  }

  function openPreviewModal(item) {
    const modal = document.getElementById('confirm-modal');
    const nameSpan = document.getElementById('modal-target-name');
    const confirmBtn = document.getElementById('modal-confirm-btn');

    nameSpan.textContent = item.name;
    modal.hidden = false;

    confirmBtn.onclick = () => {
      modal.hidden = true;
      window.open(buildShareUrl(item.token), '_blank', 'noopener');
    };
  }

  function initOrganizerView() {
    const view = document.getElementById('organizer-view');
    view.hidden = false;

    const form = document.getElementById('draw-form');
    const errorEl = document.getElementById('form-error');
    const baseUrlInput = document.getElementById('custom-base-url');
    const redrawBtn = document.getElementById('redraw-btn');
    const modal = document.getElementById('confirm-modal');
    const modalCancel = document.getElementById('modal-cancel-btn');

    if (baseUrlInput) {
      baseUrlInput.placeholder = '例如：https://你的帳號.github.io/xmas-gift/';
      baseUrlInput.addEventListener('input', () => {
        state.customBaseUrl = baseUrlInput.value.trim();
        if (state.tickets.length > 0) {
          renderGeneratedLinks();
        }
      });
    }

    modalCancel.addEventListener('click', () => {
      modal.hidden = true;
    });
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.hidden = true;
    });

    function executeDraw() {
      errorEl.hidden = true;
      const inputs = Array.from(document.querySelectorAll('.participant-input'));
      const names = inputs.map((el) => el.value.trim());

      if (names.some((n) => !n)) {
        errorEl.textContent = '⚠️ 請填滿 4 位參加者的名字喔！';
        errorEl.hidden = false;
        return;
      }

      const uniqueNames = new Set(names);
      if (uniqueNames.size !== 4) {
        errorEl.textContent = '⚠️ 4 位參加者的名字不能重複，請加上暱稱區分！';
        errorEl.hidden = false;
        return;
      }

      const eventTitle =
        document.getElementById('event-title').value.trim() || '2026 Holiday Gift Exchange';
      const eventNote = document.getElementById('event-note').value.trim();

      const good = drawGoodAssignments(4);
      const weirdPairs = drawWeirdWordPairs(4, 2);
      const batchId = generateBatchId();

      state.batchId = batchId;
      state.eventTitle = eventTitle;
      state.eventNote = eventNote;
      state.tickets = names.map((personName, i) => {
        const payload = {
          v: 2,
          id: batchId,
          e: eventTitle,
          n: eventNote,
          p: personName,
          g: names[good[i]],
          w: weirdPairs[i],
        };
        return {
          name: personName,
          token: encodeTicket(payload),
          copied: false,
        };
      });

      renderGeneratedLinks();
      document
        .getElementById('organizer-result')
        .scrollIntoView({ behavior: 'smooth', block: 'start' });
      showToast('🎉 秘密配對完成！請分別複製連結傳給 4 位朋友');
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      executeDraw();
    });

    redrawBtn.addEventListener('click', () => {
      executeDraw();
    });
  }

  // ---------- 6. 參加者拆信封與翻牌揭曉流程 ----------

  function initParticipantView(token, demoPayload = null) {
    let data;
    if (demoPayload) {
      data = demoPayload;
      const demoBanner = document.getElementById('demo-banner');
      if (demoBanner) demoBanner.hidden = false;
    } else {
      try {
        data = decodeTicket(token);
      } catch {
        const errView = document.getElementById('invalid-ticket-view');
        errView.hidden = false;
        return;
      }
    }

    const view = document.getElementById('participant-view');
    view.hidden = false;

    const titleText = data.e || '2026 Holiday Gift Exchange';
    document.getElementById('ticket-event-title').textContent = titleText;
    document.getElementById('ticket-batch-id').textContent = data.id
      ? `DRAW #${data.id}`
      : 'SECRET INVITATION';

    const noteBox = document.getElementById('ticket-event-note');
    if (data.n) {
      noteBox.textContent = `${data.n}`;
      noteBox.hidden = false;
    }

    // 身分確認大門（避免誤點破梗或通訊軟體預覽）
    document.getElementById('gate-holder-name').textContent = data.p;
    document.getElementById('gate-open-btn-name').textContent = data.p;

    // 填入揭曉後的資料
    document.getElementById('reveal-holder-name').textContent = data.p;
    document.getElementById('good-target-name').textContent = data.g;
    document.getElementById('weird-word-1').textContent = data.w[0];
    document.getElementById('weird-word-2').textContent = data.w[1];
    document.getElementById('summary-holder').textContent = data.p;
    document.getElementById('summary-good-target').textContent = data.g;
    document.getElementById('summary-weird-words').textContent = `${data.w[0]}  ×  ${data.w[1]}`;

    const gateCard = document.getElementById('envelope-gate');
    const revealArea = document.getElementById('reveal-stage');
    const openEnvelopeBtn = document.getElementById('open-envelope-btn');

    const goodCard = document.getElementById('card-good');
    const badCard = document.getElementById('card-bad');
    const revealAllBtn = document.getElementById('reveal-all-btn');
    const summaryBox = document.getElementById('mission-summary');

    let goodRevealed = false;
    let badRevealed = false;

    function checkBothRevealed() {
      if (goodRevealed && badRevealed) {
        revealAllBtn.hidden = true;
        summaryBox.hidden = false;
        summaryBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }

    function flipGood() {
      if (goodRevealed) return;
      goodRevealed = true;
      goodCard.classList.add('is-flipped');
      goodCard.setAttribute('aria-pressed', 'true');
      burstParticles(goodCard, ['#ffd166', '#ffe8a3', '#34d399', '#ffffff']);
      checkBothRevealed();
    }

    function flipBad() {
      if (badRevealed) return;
      badRevealed = true;
      badCard.classList.add('is-flipped');
      badCard.setAttribute('aria-pressed', 'true');
      burstParticles(badCard, ['#fb7185', '#c084fc', '#f43f5e', '#fde047']);
      checkBothRevealed();
    }

    openEnvelopeBtn.addEventListener('click', () => {
      gateCard.hidden = true;
      revealArea.hidden = false;
      burstParticles(revealArea, ['#ffd166', '#f43f5e', '#34d399', '#ffffff']);
    });

    goodCard.addEventListener('click', flipGood);
    goodCard.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        flipGood();
      }
    });

    badCard.addEventListener('click', flipBad);
    badCard.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        flipBad();
      }
    });

    revealAllBtn.addEventListener('click', () => {
      flipGood();
      setTimeout(flipBad, 280);
    });
  }

  // ---------- 7. 啟動入口 ----------

  document.addEventListener('DOMContentLoaded', () => {
    initSnowCanvas();

    const params = new URLSearchParams(window.location.search);
    const ticketToken = params.get('t');
    const isDemo = params.get('demo') === '1';

    if (isDemo) {
      initParticipantView(null, {
        v: 2,
        id: 'DEMO',
        e: '2026 Holiday Gift Exchange',
        n: 'Good gift under $1000 · Weird gift under $500 · Dec 24',
        p: 'Alex (Preview)',
        g: 'Mia',
        w: ['迷宮', '檸檬'],
      });
    } else if (ticketToken) {
      initParticipantView(ticketToken);
    } else {
      initOrganizerView();
    }
  });
})();

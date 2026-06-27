(async function ThreadsTakipTemizleyici() {
  const BATCH_SIZE = 10;      // Her seferde 10 kişi
  const BATCH_DELAY = 5000;   // 10 kişi sonrası 5 saniye bekle

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const getCookie = n => {
    const m = document.cookie.match(new RegExp('(?:^|; )' + n + '=([^;]*)'));
    return m ? decodeURIComponent(m[1]) : null;
  };

  const userId = getCookie('ds_user_id');
  const csrftoken = getCookie('csrftoken');
  const baseUrl = location.origin;

  if (!userId || !csrftoken) {
    alert('❌ Giriş yapmanız gerekiyor! threads.com\'da oturum açık olmalı.');
    return;
  }

  const getAppId = () => {
    const html = document.documentElement.innerHTML;
    const m = html.match(/"APP_ID":"(\d+)"/) || html.match(/"appId":"(\d+)"/);
    return m ? m[1] : '238260118697367';
  };

  const headers = () => ({
    'x-ig-app-id': getAppId(),
    'x-csrftoken': csrftoken,
    'x-requested-with': 'XMLHttpRequest',
    'x-asbd-id': '359341',
  });

  async function fetchList(type) {
    let all = [], maxId = null;
    do {
      const p = new URLSearchParams({
        count: '50',
        include_user_count: 'true',
        search_surface: 'barcelona_following_graph_page',
      });
      if (maxId) p.set('max_id', maxId);

      const res = await fetch(
        `${baseUrl}/api/v1/friendships/${userId}/${type}/?${p}`,
        { credentials: 'include', headers: headers() }
      );
      const data = await res.json();
      if (data.status !== 'ok') throw new Error(`${type} listesi alınamadı: ${JSON.stringify(data)}`);
      all = all.concat(data.users || []);
      maxId = data.next_max_id || null;
      console.log(`📥 ${type}: ${all.length} kişi...`);
      await sleep(400);
    } while (maxId);
    return all;
  }

  async function unfollowUser(id) {
    const urls = [
      `${baseUrl}/api/v1/friendships/destroy/${id}/`,
      `https://i.instagram.com/api/v1/friendships/destroy/${id}/`,
    ];
    for (const url of urls) {
      try {
        const res = await fetch(url, {
          method: 'POST',
          credentials: 'include',
          headers: { ...headers(), 'content-type': 'application/x-www-form-urlencoded' },
          body: `container_module=profile&user_id=${id}`,
        });
        const data = await res.json();
        if (data.status === 'ok') return true;
      } catch (_) {}
    }
    return false;
  }

  const old = document.getElementById('threads-unfollow-panel');
  if (old) old.remove();

  const panel = document.createElement('div');
  panel.id = 'threads-unfollow-panel';
  panel.innerHTML = `
    <style>
      #threads-unfollow-panel {
        position: fixed; top: 20px; right: 20px; width: 420px; max-height: 85vh;
        background: #101010; color: #fff; border: 1px solid #333; border-radius: 16px;
        z-index: 999999; font-family: -apple-system, BlinkMacSystemFont, sans-serif;
        box-shadow: 0 8px 32px rgba(0,0,0,.6); display: flex; flex-direction: column;
      }
      #threads-unfollow-panel .hdr {
        padding: 16px 20px; border-bottom: 1px solid #333; font-weight: 700; font-size: 15px;
      }
      #threads-unfollow-panel .stats {
        padding: 10px 20px; font-size: 13px; color: #aaa; border-bottom: 1px solid #222;
      }
      #threads-unfollow-panel .btns {
        padding: 12px 20px; display: flex; gap: 8px; border-bottom: 1px solid #222;
      }
      #threads-unfollow-panel .btns button {
        flex: 1; padding: 10px; border: none; border-radius: 8px; cursor: pointer;
        font-weight: 600; font-size: 13px;
      }
      #threads-unfollow-panel .btn-auto { background: #ff3040; color: #fff; }
      #threads-unfollow-panel .btn-auto:disabled { background: #555; cursor: not-allowed; }
      #threads-unfollow-panel .btn-close { background: #333; color: #fff; flex: 0 0 auto; padding: 10px 14px; }
      #threads-unfollow-panel .list { overflow-y: auto; flex: 1; padding: 8px 0; }
      #threads-unfollow-panel .item {
        display: flex; align-items: center; justify-content: space-between;
        padding: 10px 20px; border-bottom: 1px solid #1a1a1a;
      }
      #threads-unfollow-panel .item:hover { background: #1a1a1a; }
      #threads-unfollow-panel .user { display: flex; align-items: center; gap: 10px; }
      #threads-unfollow-panel .user img { width: 36px; height: 36px; border-radius: 50%; }
      #threads-unfollow-panel .uname { font-weight: 600; font-size: 14px; }
      #threads-unfollow-panel .fname { font-size: 12px; color: #888; }
      #threads-unfollow-panel .btn-unf {
        background: #333; color: #fff; border: none; padding: 6px 12px;
        border-radius: 6px; cursor: pointer; font-size: 12px; white-space: nowrap;
      }
      #threads-unfollow-panel .btn-unf:hover { background: #ff3040; }
      #threads-unfollow-panel .btn-unf.done { background: #1a472a; color: #4ade80; cursor: default; }
      #threads-unfollow-panel .progress {
        padding: 8px 20px; font-size: 12px; color: #4ade80; border-top: 1px solid #222;
      }
    </style>
    <div class="hdr">🧵 Takip Etmeyenleri Temizle</div>
    <div class="stats" id="tuf-stats">⏳ Takipçi ve takip listeleri yükleniyor...</div>
    <div class="btns">
      <button class="btn-auto" id="tuf-auto" disabled>🚀 Otomatik Çıkar (10'lu)</button>
      <button class="btn-close" id="tuf-close">✕</button>
    </div>
    <div class="list" id="tuf-list"></div>
    <div class="progress" id="tuf-progress"></div>
  `;
  document.body.appendChild(panel);

  const statsEl = document.getElementById('tuf-stats');
  const listEl = document.getElementById('tuf-list');
  const progressEl = document.getElementById('tuf-progress');
  const autoBtn = document.getElementById('tuf-auto');
  document.getElementById('tuf-close').onclick = () => panel.remove();

  let nonFollowers = [];
  let autoRunning = false;

  function renderList() {
    listEl.innerHTML = nonFollowers.map(u => `
      <div class="item" data-id="${u.pk}">
        <div class="user">
          <img src="${u.profile_pic_url}" alt="">
          <div>
            <div class="uname">@${u.username}</div>
            <div class="fname">${u.full_name || ''}</div>
          </div>
        </div>
        <button class="btn-unf" data-id="${u.pk}">Takipten Çık</button>
      </div>
    `).join('');

    listEl.querySelectorAll('.btn-unf').forEach(btn => {
      btn.onclick = async () => {
        const id = btn.dataset.id;
        btn.textContent = '...';
        btn.disabled = true;
        const ok = await unfollowUser(id);
        if (ok) {
          btn.textContent = '✓ Çıkarıldı';
          btn.classList.add('done');
          nonFollowers = nonFollowers.filter(u => u.pk !== id);
          statsEl.textContent = `📊 ${nonFollowers.length} kişi kaldı (takip etmeyen)`;
        } else {
          btn.textContent = 'Hata!';
          btn.disabled = false;
        }
      };
    });
  }

  autoBtn.onclick = async () => {
    if (autoRunning || nonFollowers.length === 0) return;
    autoRunning = true;
    autoBtn.disabled = true;
    autoBtn.textContent = '⏳ Çalışıyor...';

    let total = nonFollowers.length;
    let done = 0;

    while (nonFollowers.length > 0) {
      const batch = nonFollowers.slice(0, BATCH_SIZE);
      progressEl.textContent = `🔄 ${done}/${total} tamamlandı — ${batch.length} kişi çıkarılıyor...`;

      for (const u of batch) {
        const ok = await unfollowUser(u.pk);
        if (ok) {
          done++;
          nonFollowers = nonFollowers.filter(x => x.pk !== u.pk);
          const row = listEl.querySelector(`.item[data-id="${u.pk}"]`);
          if (row) {
            const btn = row.querySelector('.btn-unf');
            btn.textContent = '✓ Çıkarıldı';
            btn.classList.add('done');
            btn.disabled = true;
          }
        }
        await sleep(800);
      }

      statsEl.textContent = `📊 ${nonFollowers.length} kişi kaldı`;
      progressEl.textContent = `✅ ${done}/${total} — ${BATCH_DELAY / 1000}s bekleniyor...`;

      if (nonFollowers.length > 0) await sleep(BATCH_DELAY);
    }

    progressEl.textContent = `🎉 Tamamlandı! ${done} kişi takipten çıkarıldı.`;
    autoBtn.textContent = '✓ Bitti';
    autoRunning = false;

    alert(`🎉 İşlem tamamlandı!\n${done} kişi takipten çıkarıldı.`);

    if (Notification.permission === 'granted') {
      new Notification('Threads Temizlik', { body: `${done} kişi takipten çıkarıldı.` });
    } else if (Notification.permission !== 'denied') {
      Notification.requestPermission();
    }
  };

  try {
    console.log('📥 Takipçiler yükleniyor...');
    const followers = await fetchList('followers');
    console.log('📥 Takip edilenler yükleniyor...');
    const following = await fetchList('following');

    const followerIds = new Set(followers.map(u => u.pk));
    nonFollowers = following.filter(u => !followerIds.has(u.pk));

    statsEl.textContent = `📊 Takipçi: ${followers.length} | Takip: ${following.length} | Takip etmeyen: ${nonFollowers.length}`;
    autoBtn.disabled = nonFollowers.length === 0;
    autoBtn.textContent = nonFollowers.length
      ? `🚀 Otomatik Çıkar (${nonFollowers.length} kişi, 10'lu)`
      : '✓ Temizlenecek kimse yok';

    renderList();
    console.log(`✅ ${nonFollowers.length} takip etmeyen bulundu:`, nonFollowers.map(u => u.username));
  } catch (err) {
    statsEl.textContent = '❌ Hata: ' + err.message;
    console.error(err);
  }
})();

(async function ThreadsAnalyticsPro() {
  'use strict';

  const CONFIG = {
    BATCH_SIZE: 10,
    BATCH_DELAY: 5000,
    ITEM_DELAY: 800,
    FETCH_PAGE_DELAY: 20000,
    FETCH_FAIL_DELAY: 300000,
    FETCH_COUNT: 50,
    PAGE_SIZE: 25,
    MAX_FETCH_PAGES: 500,
    RATE_LIMIT_RETRY: 3,
  };

  const FOLLOW_NAV_CHAIN = 'BarcelonaNavigationLogger$logNavigationCompleted$1:ig_text_feed_profile:1:button::,BarcelonaNavigationLogger$logNavigationCompleted$1:ig_text_feed_follow_list:2:button::';
  const GQL_QUERIES = {
    following: 'BarcelonaFriendshipsFollowingTabRefetchableQuery',
    followers: 'BarcelonaFriendshipsFollowersTabRefetchableQuery',
  };
  const docIdCache = {};

  const I18N = {
    tr: {
      appSubtitle: 'Takip ilişkileri analiz paneli',
      export: 'Dışa Aktar', exportReports: 'Raporlar', exportCsv: 'CSV Dosyaları',
      exportReport: 'Tam Rapor (.txt)', exportJson: 'JSON Verisi (.json)',
      exportAll: 'Tüm Veriler', exportNot: 'Takip Etmeyenler', exportMutual: 'Karşılıklı Takip',
      exportFans: 'Fanlar', exportFollowers: 'Tüm Takipçiler', exportFollowing: 'Takip Edilenler',
      autoClean: 'Otomatik Temizle', close: 'Kapat',
      navMenu: 'Menü', navOverview: 'Genel Bakış', navNotFollowing: 'Takip Etmeyen',
      navMutual: 'Karşılıklı', navFans: 'Fanlar', navFollowers: 'Takipçiler', navFollowing: 'Takip Edilen',
      summary: 'Özet', healthScore: 'Sağlık skoru', followBack: 'Geri dönüş', ratioTT: 'T/Tç oranı',
      diffTT: 'Fark (T−Tç)', date: 'Tarih',
      loadingTitle: 'Veriler analiz ediliyor', loadingDefault: 'Takipçi ve takip listeleri çekiliyor',
      loadingFollowers: 'Takipçiler yükleniyor...', loadingFollowing: 'Takip edilenler yükleniyor...',
      loadingFollowingBootstrap: 'Takip listesi açılıyor...',
      loadingFollowingCapture: 'Takip listesi taranıyor... ({current}/{expected})',
      loadingAnalyze: 'Analiz yapılıyor...', loadingCalc: 'İlişkiler hesaplanıyor',
      loadPageFollowers: '{count} takipçi — sayfa {page}', loadPageFollowing: '{count} takip — sayfa {page}',
      loadFollowersDone: '{count} takipçi tamamlandı',
      searchPlaceholder: 'Kullanıcı adı veya isim ara...',
      sortUsernameAZ: 'Kullanıcı adı (A-Z)', sortUsernameZA: 'Kullanıcı adı (Z-A)',
      sortName: 'İsim (A-Z)', sortVerified: 'Doğrulanmış önce',
      filterAll: 'Tümü', filterVerified: 'Doğrulanmış', filterPrivate: 'Gizli hesaplar',
      selectAll: 'Tümünü seç', bulkUnfollow: 'Seçilenleri Çıkar', bulkUnfollowN: 'Seçilenleri Çıkar ({n})',
      colUser: 'Kullanıcı', colRel: 'İlişki', colAccount: 'Hesap', colFollowsYou: 'Seni Takip',
      colYouFollow: 'Sen Takip', colId: 'ID', colProfile: 'Profil', colAction: 'İşlem',
      yes: 'Evet', no: 'Hayır', remove: 'Çıkar', done: 'OK', error: 'Hata', wait: '...',
      footerPrivacy: 'Veriler yalnızca tarayıcınızda işlenir — dışarı gönderilmez.',
      relMutual: 'Karşılıklı', relNotFollowing: 'Takip Etmiyor', relFan: 'Fan',
      accVerified: 'Doğrulanmış', accPrivate: 'Gizli', accPublic: 'Açık',
      tabList: 'Liste',
      tabNotFollowingTitle: 'Takip Etmeyenler', tabNotFollowingDesc: 'Siz takip ediyorsunuz, onlar sizi takip etmiyor.',
      tabMutualTitle: 'Karşılıklı Takip', tabMutualDesc: 'İkiniz de birbirinizi takip ediyorsunuz.',
      tabFansTitle: 'Fanlar', tabFansDesc: 'Sizi takip ediyorlar, siz takip etmiyorsunuz.',
      tabFollowersTitle: 'Tüm Takipçiler', tabFollowersDesc: 'Sizi takip eden tüm hesaplar.',
      tabFollowingTitle: 'Takip Edilenler', tabFollowingDesc: 'Sizin takip ettiğiniz tüm hesaplar.',
      score: 'Skor', profileAnalysis: 'Threads takip analizi',
      pillFollowers: '{n} takipçi', pillFollowing: '{n} takip', pillFollowBack: '%{n} geri dönüş',
      pillRatio: 'Oran {n}', pillDiff: '{n} fark',
      gotoNotFollowing: 'Takip Etmeyenler', cleanN: 'Temizle ({n})',
      sectionStats: 'Temel İstatistikler', sectionBreakdown: 'Hesap Dağılımı',
      sectionCharts: 'Grafikler', sectionInsights: 'Öneriler & Analiz', sectionPreview: 'Hızlı Önizleme',
      cardFollowers: 'Takipçi', cardFollowing: 'Takip Edilen', cardMutual: 'Karşılıklı',
      cardNotFollowing: 'Takip Etmeyen', cardFans: 'Fanlar', cardRatio: 'Takip Oranı',
      cardFollowersSub: 'Seni takip eden · %{n} karşılıklı', cardFollowingSub: 'Senin takip ettiğin hesap',
      cardMutualSub: '%{n} geri dönüş oranı', cardNotFollowingSub: '{v} doğrulanmış · {p} gizli',
      cardFansSub: '%{n} takipçi oranı', cardRatioSub: 'Takip ÷ Takipçi · Fark {d}',
      bdNotFollowing: 'Takip Etmeyenler', bdFollowers: 'Takipçiler', bdFollowing: 'Takip Edilenler',
      bdMutualFan: 'Karşılıklı & Fan', bdVerified: 'Doğrulanmış', bdPrivate: 'Gizli hesap',
      bdPublic: 'Açık hesap', bdMutualVerified: 'Karşılıklı (verified)', bdFanVerified: 'Fan (verified)',
      chartFollowBack: 'Takip Geri Dönüş Oranı', chartDistribution: 'İlişki Dağılımı',
      chartMutual: 'Karşılıklı', chartNotFollowing: 'Takip Etmeyen', chartFans: 'Fanlar',
      chartFollowers: 'Takipçi', chartTotalFollowing: 'Toplam takip', chartNotFollowingLegend: 'Takip etmeyen',
      previewNotFollowing: 'Takip Etmeyenler', previewFans: 'Fanlar', previewPeople: '{n} kişi',
      previewNoNotFollowing: 'Takip etmeyen yok', previewNoFans: 'Fan yok', previewPrivate: 'Gizli',
      insightNotFollowingTitle: 'Takip etmeyen hesaplar',
      insightNotFollowingText: '{count} kişi sizi takip etmiyor. Liste temizliği önerilir.',
      insightLowBackTitle: 'Düşük geri dönüş',
      insightLowBackText: 'Takip geri dönüş oranınız %{rate}. Sağlıklı oran genelde %50 üzeridir.',
      insightGoodBackTitle: 'İyi geri dönüş',
      insightGoodBackText: '%{rate} geri dönüş oranıyla takip listeniz dengeli görünüyor.',
      insightFanOppTitle: 'Takip fırsatı',
      insightFanOppText: '{count} kişi sizi takip ediyor ama siz takip etmiyorsunuz.',
      insightHighRatioTitle: 'Yüksek takip oranı',
      insightHighRatioText: 'Takip/takipçi oranınız {ratio}. Çok fazla kişi takip ediyorsunuz.',
      insightCleanTitle: 'Temiz liste',
      insightCleanText: 'Takip ettiğiniz herkes sizi de takip ediyor.',
      insightIncompleteFollowingTitle: 'Eksik takip listesi',
      insightIncompleteFollowingText: 'Profilde {expected} takip görünüyor, {fetched} hesap çekildi. Önce profilinizde "Takip" listesini bir kez açın, sayfayı yenileyip scripti tekrar çalıştırın.',
      listTotal: 'Toplam {n}', listShowing: 'Gösterilen {n}', listVerified: '{n} doğrulanmış',
      listPrivate: '{n} gizli', listSearch: 'Arama: "{q}"',
      emptyResults: 'Bu kategoride sonuç bulunamadı.',
      pagePrev: '← Önceki', pageNext: 'Sonraki →', pageInfo: 'Sayfa {page} / {total} ({records} kayıt)',
      unfollowDone: 'Takipten çıkarıldı — {date}',
      analysisDone: 'Analiz tamamlandı — {followers} takipçi, {following} takip, {not} takip etmeyen',
      exportDone: '{name} indirildi — {date}',
      bulkProgress: '{done}/{total} tamamlandı — {batch} kişi işleniyor...',
      bulkWait: '{sec}s bekleniyor... ({done}/{total})',
      bulkComplete: 'Tamamlandı! {n} kişi takipten çıkarıldı — {date}',
      bulkAlert: 'İşlem tamamlandı!\n{n} kişi takipten çıkarıldı.',
      bulkConfirm: '{n} kişiyi takipten çıkarmak istediğinize emin misiniz?',
      autoConfirm: '{n} takip etmeyen kişiyi otomatik çıkarmak istiyor musunuz?\n(10\'lu gruplar, {sec}s ara)',
      notifyTitle: 'Threads Analytics Pro', notifyBody: '{n} kişi takipten çıkarıldı.',
      errLogin: 'Giriş yapmanız gerekiyor! threads.com\'da oturum açık olmalı.',
      errFetch: '{type} listesi alınamadı: {detail}',
      errTitle: 'Bir hata oluştu',
      fetchProgress: '{current} / {expected} {type}',
      fetchProgressUnknown: '{current} {type} yüklendi (sayfa {page})',
      fetchComplete: 'Tüm liste çekildi: {n} {type}',
      fetchIncomplete: 'Uyarı: {fetched}/{expected} {type} — liste tam gelmemiş olabilir, tekrar deneyin',
      typeFollowers: 'takipçi', typeFollowing: 'takip edilen',
      reportTitle: 'THREADS TAKİP ANALİZ RAPORU', reportEnd: 'Rapor sonu',
      reportAccount: 'Hesap', reportDate: 'Analiz Tarihi', reportSource: 'Kaynak',
      reportSourceVal: 'threads.com (tarayıcı oturumu)', reportSummary: 'ÖZET İSTATİSTİKLER',
      reportFollowers: 'Takipçi', reportFollowing: 'Takip Edilen', reportMutual: 'Karşılıklı Takip',
      reportNotFollowing: 'Takip Etmeyen', reportFans: 'Seni Takip Eden (fan)',
      reportFollowBack: 'Takip Geri Dönüş Oranı', reportFanRate: 'Fan Oranı',
      reportRatio: 'Takip/Takipçi Oranı', reportDiff: 'Takip Farkı (T−Tç)',
      reportHealth: 'Sağlık Skoru', reportMutualFollowers: 'Takipçilerde Karşılıklı',
      reportTypeDist: 'HESAP TİPİ DAĞILIMI',
      reportSectionNot: 'TAKİP ETMEYENLER', reportSectionFans: 'SENİ TAKİP EDEN (SEN TAKİP ETMİYORSUN)',
      reportSectionMutual: 'KARŞILIKLI TAKİP', noName: '(isim yok)',
    },
    en: {
      appSubtitle: 'Follow relationship analytics dashboard',
      export: 'Export', exportReports: 'Reports', exportCsv: 'CSV Files',
      exportReport: 'Full Report (.txt)', exportJson: 'JSON Data (.json)',
      exportAll: 'All Data', exportNot: 'Not Following Back', exportMutual: 'Mutual Follows',
      exportFans: 'Fans', exportFollowers: 'All Followers', exportFollowing: 'Following',
      autoClean: 'Auto Clean', close: 'Close',
      navMenu: 'Menu', navOverview: 'Overview', navNotFollowing: 'Not Following',
      navMutual: 'Mutual', navFans: 'Fans', navFollowers: 'Followers', navFollowing: 'Following',
      summary: 'Summary', healthScore: 'Health score', followBack: 'Follow-back', ratioTT: 'F/Fo ratio',
      diffTT: 'Diff (F−Fo)', date: 'Date',
      loadingTitle: 'Analyzing data', loadingDefault: 'Fetching followers and following lists',
      loadingFollowers: 'Loading followers...', loadingFollowing: 'Loading following...',
      loadingFollowingBootstrap: 'Opening following list...',
      loadingFollowingCapture: 'Scanning following list... ({current}/{expected})',
      loadingAnalyze: 'Running analysis...', loadingCalc: 'Calculating relationships',
      loadPageFollowers: '{count} followers — page {page}', loadPageFollowing: '{count} following — page {page}',
      loadFollowersDone: '{count} followers loaded',
      searchPlaceholder: 'Search username or name...',
      sortUsernameAZ: 'Username (A-Z)', sortUsernameZA: 'Username (Z-A)',
      sortName: 'Name (A-Z)', sortVerified: 'Verified first',
      filterAll: 'All', filterVerified: 'Verified', filterPrivate: 'Private accounts',
      selectAll: 'Select all', bulkUnfollow: 'Unfollow selected', bulkUnfollowN: 'Unfollow selected ({n})',
      colUser: 'User', colRel: 'Relationship', colAccount: 'Account', colFollowsYou: 'Follows You',
      colYouFollow: 'You Follow', colId: 'ID', colProfile: 'Profile', colAction: 'Action',
      yes: 'Yes', no: 'No', remove: 'Remove', done: 'OK', error: 'Error', wait: '...',
      footerPrivacy: 'Data is processed only in your browser — never sent externally.',
      relMutual: 'Mutual', relNotFollowing: 'Not Following', relFan: 'Fan',
      accVerified: 'Verified', accPrivate: 'Private', accPublic: 'Public',
      tabList: 'List',
      tabNotFollowingTitle: 'Not Following Back', tabNotFollowingDesc: 'You follow them, they don\'t follow you.',
      tabMutualTitle: 'Mutual Follows', tabMutualDesc: 'You both follow each other.',
      tabFansTitle: 'Fans', tabFansDesc: 'They follow you, you don\'t follow them.',
      tabFollowersTitle: 'All Followers', tabFollowersDesc: 'Everyone who follows you.',
      tabFollowingTitle: 'Following', tabFollowingDesc: 'Everyone you follow.',
      score: 'Score', profileAnalysis: 'Threads follow analysis',
      pillFollowers: '{n} followers', pillFollowing: '{n} following', pillFollowBack: '{n}% follow-back',
      pillRatio: 'Ratio {n}', pillDiff: '{n} diff',
      gotoNotFollowing: 'Not Following', cleanN: 'Clean ({n})',
      sectionStats: 'Key Statistics', sectionBreakdown: 'Account Breakdown',
      sectionCharts: 'Charts', sectionInsights: 'Insights & Recommendations', sectionPreview: 'Quick Preview',
      cardFollowers: 'Followers', cardFollowing: 'Following', cardMutual: 'Mutual',
      cardNotFollowing: 'Not Following', cardFans: 'Fans', cardRatio: 'Follow Ratio',
      cardFollowersSub: 'Follow you · {n}% mutual', cardFollowingSub: 'Accounts you follow',
      cardMutualSub: '{n}% follow-back rate', cardNotFollowingSub: '{v} verified · {p} private',
      cardFansSub: '{n}% fan rate', cardRatioSub: 'Following ÷ Followers · Diff {d}',
      bdNotFollowing: 'Not Following', bdFollowers: 'Followers', bdFollowing: 'Following',
      bdMutualFan: 'Mutual & Fans', bdVerified: 'Verified', bdPrivate: 'Private',
      bdPublic: 'Public', bdMutualVerified: 'Mutual (verified)', bdFanVerified: 'Fan (verified)',
      chartFollowBack: 'Follow-Back Rate', chartDistribution: 'Relationship Distribution',
      chartMutual: 'Mutual', chartNotFollowing: 'Not Following', chartFans: 'Fans',
      chartFollowers: 'Followers', chartTotalFollowing: 'Total following', chartNotFollowingLegend: 'Not following',
      previewNotFollowing: 'Not Following Back', previewFans: 'Fans', previewPeople: '{n} people',
      previewNoNotFollowing: 'No non-followers', previewNoFans: 'No fans', previewPrivate: 'Private',
      insightNotFollowingTitle: 'Non-follower accounts',
      insightNotFollowingText: '{count} people don\'t follow you back. List cleanup recommended.',
      insightLowBackTitle: 'Low follow-back',
      insightLowBackText: 'Your follow-back rate is {rate}%. Healthy accounts are usually above 50%.',
      insightGoodBackTitle: 'Good follow-back',
      insightGoodBackText: 'At {rate}% follow-back, your following list looks balanced.',
      insightFanOppTitle: 'Follow opportunity',
      insightFanOppText: '{count} people follow you but you don\'t follow them.',
      insightHighRatioTitle: 'High follow ratio',
      insightHighRatioText: 'Your following/followers ratio is {ratio}. You follow many accounts.',
      insightCleanTitle: 'Clean list',
      insightCleanText: 'Everyone you follow follows you back.',
      insightIncompleteFollowingTitle: 'Incomplete following list',
      insightIncompleteFollowingText: 'Profile shows {expected} following, but only {fetched} were fetched. Open your profile Following list once, refresh, and run the script again.',
      listTotal: 'Total {n}', listShowing: 'Showing {n}', listVerified: '{n} verified',
      listPrivate: '{n} private', listSearch: 'Search: "{q}"',
      emptyResults: 'No results in this category.',
      pagePrev: '← Previous', pageNext: 'Next →', pageInfo: 'Page {page} / {total} ({records} records)',
      unfollowDone: 'Unfollowed — {date}',
      analysisDone: 'Analysis complete — {followers} followers, {following} following, {not} not following back',
      exportDone: '{name} downloaded — {date}',
      bulkProgress: '{done}/{total} done — processing {batch} people...',
      bulkWait: 'Waiting {sec}s... ({done}/{total})',
      bulkComplete: 'Done! {n} people unfollowed — {date}',
      bulkAlert: 'Complete!\n{n} people unfollowed.',
      bulkConfirm: 'Unfollow {n} selected people?',
      autoConfirm: 'Auto-unfollow {n} non-followers?\n(Batches of 10, {sec}s delay)',
      notifyTitle: 'Threads Analytics Pro', notifyBody: '{n} people unfollowed.',
      errLogin: 'Please log in! You must be signed in to threads.com.',
      errFetch: 'Could not fetch {type} list: {detail}',
      errTitle: 'An error occurred',
      fetchProgress: '{current} / {expected} {type}',
      fetchProgressUnknown: '{current} {type} loaded (page {page})',
      fetchComplete: 'Full list fetched: {n} {type}',
      fetchIncomplete: 'Warning: {fetched}/{expected} {type} — list may be incomplete, retry',
      typeFollowers: 'followers', typeFollowing: 'following',
      reportTitle: 'THREADS FOLLOW ANALYSIS REPORT', reportEnd: 'End of report',
      reportAccount: 'Account', reportDate: 'Analysis Date', reportSource: 'Source',
      reportSourceVal: 'threads.com (browser session)', reportSummary: 'SUMMARY STATISTICS',
      reportFollowers: 'Followers', reportFollowing: 'Following', reportMutual: 'Mutual Follows',
      reportNotFollowing: 'Not Following Back', reportFans: 'Fans (follow you)',
      reportFollowBack: 'Follow-Back Rate', reportFanRate: 'Fan Rate',
      reportRatio: 'Following/Followers Ratio', reportDiff: 'Follow Diff (F−Fo)',
      reportHealth: 'Health Score', reportMutualFollowers: 'Mutual of Followers',
      reportTypeDist: 'ACCOUNT TYPE DISTRIBUTION',
      reportSectionNot: 'NOT FOLLOWING BACK', reportSectionFans: 'FANS (YOU DON\'T FOLLOW)',
      reportSectionMutual: 'MUTUAL FOLLOWS', noName: '(no name)',
    },
  };

  let lang = localStorage.getItem('tap_lang') || (navigator.language.startsWith('tr') ? 'tr' : 'en');
  if (!I18N[lang]) lang = 'tr';

  function t(key, vars = {}) {
    let str = I18N[lang]?.[key] ?? I18N.en[key] ?? key;
    Object.entries(vars).forEach(([k, v]) => { str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), v); });
    return str;
  }

  function locale() { return lang === 'tr' ? 'tr-TR' : 'en-US'; }

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const getCookie = n => {
    const m = document.cookie.match(new RegExp('(?:^|; )' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '=([^;]*)'));
    return m ? decodeURIComponent(m[1]) : null;
  };
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const fmtNum = n => Number(n).toLocaleString(locale());
  const fmtDate = d => new Date(d).toLocaleString(locale());

  const userId = getCookie('ds_user_id');
  const csrftoken = getCookie('csrftoken');
  const baseUrl = location.origin;

  if (!userId || !csrftoken) {
    alert(t('errLogin'));
    return;
  }

  function pageDelay() {
    return CONFIG.FETCH_PAGE_DELAY;
  }

  async function waitAfterApiFail(reason) {
    const mins = CONFIG.FETCH_FAIL_DELAY / 60000;
    console.warn(`[Threads Analytics Pro] ${reason} — ${mins} dk bekleniyor (hesap koruması)`);
    await sleep(CONFIG.FETCH_FAIL_DELAY);
  }

  function installDocIdSniffer() { /* merged into installNetworkHooks */ }

  const networkCapture = {
    following: { users: [], seen: new Set(), docId: null, varSample: null },
    followers: { users: [], seen: new Set(), docId: null, varSample: null },
  };

  function captureMerge(type, batch) {
    const cap = networkCapture[type];
    if (!cap || !batch?.length) return;
    for (const u of batch) {
      const id = String(u.pk || u.id);
      if (!id || cap.seen.has(id)) continue;
      cap.seen.add(id);
      cap.users.push(u);
    }
  }

  function resolveDocId(type) {
    const queryName = GQL_QUERIES[type];
    return docIdCache[queryName]
      || networkCapture[type]?.docId
      || findGraphDocId(queryName);
  }

  function extractDocIdFromHtml(html, queryName) {
    if (!html || !queryName) return null;
    const escaped = queryName.replace(/\$/g, '\\$');
    const patterns = [
      new RegExp(`${escaped}[\\s\\S]{0,1400}?doc_id["\\s:]*(\\d{10,20})`, 'i'),
      new RegExp(`doc_id["\\s:]*(\\d{10,20})[\\s\\S]{0,1400}?${escaped}`, 'i'),
      new RegExp(`"doc_id":"(\\d{10,20})"[\\s\\S]{0,500}?"friendly_name":"${escaped}"`, 'i'),
      new RegExp(`FollowingTab[\\s\\S]{0,900}?doc_id["\\s:]*(\\d{10,20})`, 'i'),
    ];
    for (const pattern of patterns) {
      const m = html.match(pattern);
      if (m) return m[1];
    }
    return null;
  }

  async function prefetchFollowingDocId(uname) {
    const queryName = GQL_QUERIES.following;
    if (docIdCache[queryName]) return docIdCache[queryName];

    const u = (uname || '').replace(/^@/, '').trim();
    const paths = [`/@${u}/following`, `/@${u}/`];

    for (const path of paths) {
      try {
        const html = await fetch(`${baseUrl}${path}`, { credentials: 'include' }).then(r => r.text());
        const id = extractDocIdFromHtml(html, queryName);
        if (id) {
          docIdCache[queryName] = id;
          networkCapture.following.docId = id;
          return id;
        }
      } catch (_) {}
    }

    for (const script of [...document.querySelectorAll('script[src]')].slice(0, 20)) {
      try {
        const src = new URL(script.src, location.href);
        if (!/threads\.(com|net)/.test(src.hostname)) continue;
        const text = await fetch(script.src, { credentials: 'include' }).then(r => r.text());
        const id = extractDocIdFromHtml(text, queryName);
        if (id) {
          docIdCache[queryName] = id;
          networkCapture.following.docId = id;
          return id;
        }
      } catch (_) {}
    }
    return null;
  }

  function parseGraphqlRequest(raw) {
    if (!raw) return { docId: null, vars: '', queryName: null };
    const text = typeof raw === 'string' ? raw : String(raw);
    let docId = (text.match(/(?:^|&|")doc_id(?:=|":")(\d{10,20})/) || [])[1] || null;
    let vars = '';
    const varsMatch = text.match(/(?:^|&)variables=([^&]+)/);
    if (varsMatch) vars = decodeURIComponent(varsMatch[1]);
    else {
      try {
        const json = JSON.parse(text);
        docId = docId || json.doc_id || json.docId || null;
        if (json.variables) vars = typeof json.variables === 'string' ? json.variables : JSON.stringify(json.variables);
      } catch (_) {}
    }
    let queryName = null;
    for (const qName of Object.values(GQL_QUERIES)) {
      if (text.includes(qName) || vars.includes(qName)) queryName = qName;
    }
    return { docId, vars, queryName };
  }

  function classifyRequest(url, rawBody) {
    let reqType = null;
    if (url.includes('/friendships/')) {
      reqType = url.includes('/following/') ? 'following' : url.includes('/followers/') ? 'followers' : null;
    } else if (url.includes('/api/graphql') && rawBody) {
      const { docId, vars, queryName } = parseGraphqlRequest(rawBody);
      for (const [type, qName] of Object.entries(GQL_QUERIES)) {
        if (queryName === qName || rawBody.includes(qName) || vars.includes(qName)) reqType = type;
      }
      if (!reqType) {
        const lower = vars.toLowerCase();
        if (lower.includes('following')) reqType = 'following';
        else if (lower.includes('follower')) reqType = 'followers';
      }
      if (reqType && docId) {
        networkCapture[reqType].docId = docId;
        docIdCache[GQL_QUERIES[reqType]] = docId;
        try { networkCapture[reqType].varSample = JSON.parse(vars); } catch (_) {}
      }
    }
    return reqType;
  }

  function handleCapturedResponse(reqType, url, data) {
    if (!reqType || !data) return;
    if (url.includes('/friendships/') && data?.users) {
      captureMerge(reqType, data.users);
    } else {
      captureMerge(reqType, parseGraphQLFollowResponse(data).users);
    }
  }

  async function withPageVisible(fn) {
    const overlay = document.getElementById('threads-analytics-pro');
    const prevDisplay = overlay?.style.display;
    if (overlay) overlay.style.display = 'none';
    try {
      return await fn();
    } finally {
      if (overlay) overlay.style.display = prevDisplay || '';
    }
  }

  function installNetworkHooks() {
    if (window.__tapNetworkHooks) return;
    window.__tapNetworkHooks = true;
    const nativeFetch = window.fetch.bind(window);

    window.fetch = async (input, init = {}) => {
      const url = typeof input === 'string' ? input : input?.url || '';
      const rawBody = init.body instanceof URLSearchParams
        ? init.body.toString()
        : init.body instanceof FormData
          ? null
          : init.body
            ? String(init.body)
            : '';
      const reqType = classifyRequest(url, rawBody);

      const res = await nativeFetch(input, init);

      try {
        if (reqType && (url.includes('/api/graphql') || url.includes('/friendships/'))) {
          res.clone().json().then(data => handleCapturedResponse(reqType, url, data)).catch(() => {});
        }
      } catch (_) {}

      return res;
    };

    const origOpen = XMLHttpRequest.prototype.open;
    const origSend = XMLHttpRequest.prototype.send;

    XMLHttpRequest.prototype.open = function(method, url, ...rest) {
      this.__tapUrl = typeof url === 'string' ? url : String(url);
      return origOpen.call(this, method, url, ...rest);
    };

    XMLHttpRequest.prototype.send = function(body) {
      const url = this.__tapUrl || '';
      const rawBody = body instanceof URLSearchParams ? body.toString() : body ? String(body) : '';
      const reqType = classifyRequest(url, rawBody);
      if (reqType) this.__tapType = reqType;

      this.addEventListener('load', function() {
        try {
          if (!this.__tapType) return;
          const data = JSON.parse(this.responseText);
          handleCapturedResponse(this.__tapType, url, data);
        } catch (_) {}
      });

      return origSend.call(this, body);
    };
  }
  installNetworkHooks();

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

  const listHeaders = () => ({
    ...headers(),
    'x-ig-nav-chain': FOLLOW_NAV_CHAIN,
  });

  function generateRankToken(uid) {
    const uuid = typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
          const r = Math.random() * 16 | 0;
          return (c === 'x' ? r : (r & 3 | 8)).toString(16);
        });
    return `${uid}_${uuid}`;
  }

  function getLsdToken() {
    const html = document.documentElement.innerHTML;
    return html.match(/"LSD",\[\],\{"token":"([^"]+)"/)?.[1]
      || html.match(/name="lsd"\s+value="([^"]+)"/)?.[1]
      || getCookie('lsd')
      || '';
  }

  function findGraphDocId(queryName) {
    if (docIdCache[queryName]) return docIdCache[queryName];

    const sources = [document.documentElement.innerHTML];
    document.querySelectorAll('script:not([src])').forEach(s => {
      const text = s.textContent || '';
      if (text.includes(queryName) || text.includes('FollowingTab')) sources.push(text);
    });

    for (const src of sources) {
      const id = extractDocIdFromHtml(src, queryName);
      if (id) {
        docIdCache[queryName] = id;
        return id;
      }
    }
    return null;
  }

  async function fetchJsonSafe(url, opts = {}, retry = 0) {
    const isRestFriendships = url.includes('/friendships/');
    const failMsg = lang === 'tr'
      ? `API yanıt vermedi (${url.split('?')[0].slice(-40)})`
      : `API returned no valid response (${url.split('?')[0].slice(-40)})`;

    try {
      const res = await fetch(url, opts);
      if (!res.ok && retry < CONFIG.RATE_LIMIT_RETRY) {
        await waitAfterApiFail(`${failMsg} [HTTP ${res.status}]`);
        return fetchJsonSafe(url, opts, retry + 1);
      }
      const data = await res.json().catch(() => null);
      if (data === null && retry < CONFIG.RATE_LIMIT_RETRY) {
        await waitAfterApiFail(failMsg);
        return fetchJsonSafe(url, opts, retry + 1);
      }
      if (isRestFriendships && data?.status !== 'ok' && retry < CONFIG.RATE_LIMIT_RETRY) {
        await waitAfterApiFail(failMsg);
        return fetchJsonSafe(url, opts, retry + 1);
      }
      return data;
    } catch (err) {
      if (retry < CONFIG.RATE_LIMIT_RETRY) {
        await waitAfterApiFail(failMsg);
        return fetchJsonSafe(url, opts, retry + 1);
      }
      return null;
    }
  }

  function isUserNode(u) {
    return u && typeof u === 'object' && u.username && (u.pk || u.id);
  }

  function parseGraphQLFollowResponse(data) {
    const users = [];
    let nextCursor = null;
    let hasNext = false;

    const walk = (node, depth = 0) => {
      if (!node || depth > 22 || typeof node !== 'object') return;

      if (Array.isArray(node.users) && node.users.some(isUserNode)) {
        users.push(...node.users.filter(isUserNode));
      }

      if (Array.isArray(node.edges)) {
        for (const edge of node.edges) {
          if (isUserNode(edge?.node)) users.push(edge.node);
          else if (isUserNode(edge)) users.push(edge);
        }
      }
      if (Array.isArray(node.friendships)) {
        users.push(...node.friendships.filter(isUserNode));
      }

      if (Array.isArray(node)) {
        for (const item of node) {
          if (isUserNode(item)) users.push(item);
          else if (isUserNode(item?.node)) users.push(item.node);
        }
      }

      const pi = node.page_info || node.pageInfo;
      if (pi) {
        if (pi.end_cursor) nextCursor = pi.end_cursor;
        if (pi.has_next_page !== undefined) hasNext = !!pi.has_next_page;
        if (pi.hasNextPage !== undefined) hasNext = !!pi.hasNextPage;
      }
      if (node.next_max_id) nextCursor = String(node.next_max_id);
      if (node.has_more !== undefined) hasNext = !!node.has_more;

      if (Array.isArray(node)) node.forEach(v => walk(v, depth + 1));
      else Object.values(node).forEach(v => walk(v, depth + 1));
    };

    walk(data);
    return { users, nextCursor, hasNext };
  }

  function mergeUsers(seen, all, batch) {
    let added = 0;
    for (const u of batch) {
      const id = String(u.pk || u.id);
      if (!id || seen.has(id)) continue;
      seen.add(id);
      all.push(u);
      added++;
    }
    return added;
  }

  async function fetchListRest(type, targetUserId, onProgress, expectedTotal, rankToken) {
    const seen = new Set();
    const all = [];
    let maxId = null;
    let page = 0;
    const searchSurface = type === 'followers'
      ? 'barcelona_followers_graph_page'
      : 'barcelona_following_graph_page';
    const typeLabel = type === 'followers' ? t('typeFollowers') : t('typeFollowing');

    while (page < CONFIG.MAX_FETCH_PAGES) {
      page++;
      const p = new URLSearchParams({
        count: String(CONFIG.FETCH_COUNT),
        rank_token: rankToken,
        include_user_count: 'true',
        search_surface: searchSurface,
      });
      if (maxId) p.set('max_id', String(maxId));

      const data = await fetchJsonSafe(
        `${baseUrl}/api/v1/friendships/${targetUserId}/${type}/?${p}`,
        { credentials: 'include', headers: listHeaders() }
      );

      if (!data || data.status !== 'ok') {
        if (all.length > 0) break;
        throw new Error(t('errFetch', { type, detail: JSON.stringify(data) }));
      }

      const batch = data.users || [];
      const added = mergeUsers(seen, all, batch);
      const expected = data.user_count ?? data.total_count ?? expectedTotal ?? null;
      onProgress?.({ type, typeLabel, count: all.length, page, added, expected, batchSize: batch.length, method: 'REST' });

      if (expectedTotal && all.length >= expectedTotal) break;

      const nextId = data.next_max_id;
      if (!nextId) break;
      if (String(nextId) === String(maxId)) break;

      maxId = nextId;
      await sleep(pageDelay());
    }

    return { users: all, pages: page, method: 'REST' };
  }

  async function openFollowingDialog(uname) {
    const u = (uname || '').replace(/^@/, '');
    const targetPath = `/@${u}/following`;

    if (!location.pathname.includes('/following')) {
      history.pushState({}, '', targetPath);
      window.dispatchEvent(new PopStateEvent('popstate'));
      await sleep(2200);
    }

    const selectors = [
      `a[href="${targetPath}"]`,
      `a[href="${targetPath}/"]`,
      `a[href="/@${u}/following"]`,
      `a[href="/@${u}/following/"]`,
    ];
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el) { el.click(); await sleep(1800); return true; }
    }

    const labels = ['following', 'takip edilen', 'takip'];
    for (const el of document.querySelectorAll('a, button, [role="link"], [role="button"], span')) {
      const text = (el.textContent || '').trim().toLowerCase();
      if (!labels.some(l => text === l || text.startsWith(l + ' '))) continue;
      el.click();
      await sleep(1800);
      return true;
    }

    for (const el of document.querySelectorAll('a[href*="following"], [role="link"][href*="following"]')) {
      el.click();
      await sleep(1800);
      return true;
    }
    return false;
  }

  function scrapeFollowingModalDom() {
    const users = [];
    const seen = new Set();
    const scopes = document.querySelectorAll('[role="dialog"], [role="presentation"]');
    const roots = scopes.length ? [...scopes] : [document.body];

    for (const root of roots) {
      root.querySelectorAll('a[href*="/@"], a[href*="threads.com/@"]').forEach(a => {
        const href = a.getAttribute('href') || '';
        const m = href.match(/@([a-zA-Z0-9._]+)/);
        if (!m) return;
        const username = m[1];
        if (seen.has(username)) return;
        seen.add(username);
        users.push({
          pk: a.dataset.userId || a.getAttribute('data-user-id') || username,
          username,
          full_name: (a.textContent || '').trim(),
        });
      });
    }
    return users;
  }

  function findFollowingScrollEl() {
    const dialogs = document.querySelectorAll('[role="dialog"], [role="presentation"]');
    for (const d of dialogs) {
      const nodes = [d, ...d.querySelectorAll('*')];
      for (const el of nodes) {
        if (el.scrollHeight > el.clientHeight + 40) return el;
      }
    }
    return document.scrollingElement || document.documentElement;
  }

  async function scrollCaptureFollowing(expectedTotal, onProgress, maxMs = 120000) {
    return withPageVisible(async () => {
      const cap = networkCapture.following;
      const start = Date.now();
      let lastCount = cap.users.length;
      let stale = 0;

      while (Date.now() - start < maxMs) {
        captureMerge('following', scrapeFollowingModalDom());
        const count = cap.users.length;
        onProgress?.({
          type: 'following',
          typeLabel: t('typeFollowing'),
          count,
          page: Math.ceil(count / CONFIG.FETCH_COUNT),
          expected: expectedTotal,
          method: 'capture',
        });

        if (expectedTotal && count >= expectedTotal * 0.95) break;

        const el = findFollowingScrollEl();
        if (el) {
          el.scrollTop = el.scrollHeight;
          el.dispatchEvent(new Event('scroll', { bubbles: true }));
        }
        await sleep(CONFIG.FETCH_PAGE_DELAY);

        if (cap.users.length === lastCount) {
          stale++;
          if (stale >= 10) break;
        } else {
          stale = 0;
          lastCount = cap.users.length;
        }
      }
      return [...cap.users];
    });
  }

  async function fetchListGraphQL(type, targetUserId, onProgress, expectedTotal, seedUsers = []) {
    const queryName = GQL_QUERIES[type];
    const docId = resolveDocId(type);
    if (!docId) return { users: seedUsers, pages: 0, method: 'GraphQL-missing-doc' };

    const lsd = getLsdToken();
    const seen = new Set(seedUsers.map(u => String(u.pk || u.id)));
    const all = [...seedUsers];
    let cursor = null;
    let page = 0;
    const typeLabel = type === 'followers' ? t('typeFollowers') : t('typeFollowing');
    let varFormatIdx = 0;
    const sample = networkCapture[type]?.varSample;

    const buildVars = c => {
      const base = [
        { userID: String(targetUserId), first: CONFIG.FETCH_COUNT, ...(c ? { after: c } : {}) },
        { userID: String(targetUserId), count: CONFIG.FETCH_COUNT, ...(c ? { max_id: c } : {}) },
        { user_id: String(targetUserId), count: CONFIG.FETCH_COUNT, ...(c ? { max_id: c } : {}) },
        { userID: String(targetUserId), data: { count: CONFIG.FETCH_COUNT, ...(c ? { max_id: c } : {}) } },
      ];
      if (sample && typeof sample === 'object') {
        const cloned = JSON.parse(JSON.stringify(sample));
        if ('after' in cloned || 'first' in cloned) {
          cloned.after = c || null;
          cloned.first = CONFIG.FETCH_COUNT;
        } else if ('max_id' in cloned || 'count' in cloned) {
          cloned.count = CONFIG.FETCH_COUNT;
          if (c) cloned.max_id = c; else delete cloned.max_id;
        }
        base.unshift(cloned);
      }
      return base;
    };

    while (page < CONFIG.MAX_FETCH_PAGES) {
      page++;
      let parsed = { users: [], nextCursor: null, hasNext: false };
      let ok = false;
      const formats = buildVars(cursor);

      for (let i = 0; i < formats.length; i++) {
        const variables = formats[(varFormatIdx + i) % formats.length];
        const body = new URLSearchParams({
          doc_id: docId,
          variables: JSON.stringify(variables),
          fb_api_req_friendly_name: queryName,
        });
        if (lsd) body.set('lsd', lsd);

        const data = await fetchJsonSafe(`${baseUrl}/api/graphql`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            ...listHeaders(),
            'content-type': 'application/x-www-form-urlencoded',
            'x-fb-friendly-name': queryName,
            ...(lsd ? { 'x-fb-lsd': lsd } : {}),
          },
          body,
        });

        if (data) {
          parsed = parseGraphQLFollowResponse(data);
          if (parsed.users.length > 0 || parsed.nextCursor) {
            varFormatIdx = (varFormatIdx + i) % formats.length;
            ok = true;
            break;
          }
        }
        if (i < formats.length - 1) await sleep(CONFIG.FETCH_PAGE_DELAY);
      }

      if (!ok) break;

      mergeUsers(seen, all, parsed.users);
      onProgress?.({
        type, typeLabel, count: all.length, page, added: parsed.users.length,
        expected: expectedTotal, batchSize: parsed.users.length, method: 'GraphQL',
      });

      if (expectedTotal && all.length >= expectedTotal) break;
      if (!parsed.nextCursor || (parsed.users.length === 0 && !parsed.hasNext)) break;
      if (String(parsed.nextCursor) === String(cursor)) break;

      cursor = parsed.nextCursor;
      await sleep(pageDelay());
    }

    return { users: all, pages: page, method: 'GraphQL' };
  }

  function pickBestResult(a, b) {
    return (b?.users?.length || 0) > (a?.users?.length || 0) ? b : a;
  }

  async function fetchList(type, targetUserId, onProgress, expectedTotal = null, profileUsername = null) {
    const need = expectedTotal ? expectedTotal * 0.95 : null;
    const rankToken = generateRankToken(targetUserId);
    let best = { users: [], pages: 0, method: 'none' };

    if (type === 'following' && profileUsername) {
      networkCapture.following.users = [];
      networkCapture.following.seen.clear();
      onProgress?.({ typeLabel: t('typeFollowing'), count: 0, page: 0, expected: expectedTotal });

      await prefetchFollowingDocId(profileUsername);

      await withPageVisible(async () => {
        await openFollowingDialog(profileUsername);
        await sleep(2200);
      });

      best = pickBestResult(best, {
        users: [...networkCapture.following.users],
        pages: 0,
        method: 'capture-init',
      });
    }

    const docId = resolveDocId(type);
    if (docId) {
      best = pickBestResult(best, await fetchListGraphQL(type, targetUserId, onProgress, expectedTotal, best.users));
      if (!need || best.users.length >= need) return best;
    }

    best = pickBestResult(best, await fetchListRest(type, targetUserId, onProgress, expectedTotal, rankToken));
    if (!need || best.users.length >= need) return best;

    if (type === 'following' && profileUsername) {
      console.warn(`[Threads Analytics Pro] following ${best.users.length}/${expectedTotal} — modal taraması...`);
      const captureMaxMs = Math.max(
        600000,
        Math.ceil((expectedTotal || 500) / CONFIG.FETCH_COUNT) * CONFIG.FETCH_PAGE_DELAY * 2
      );
      const captured = await scrollCaptureFollowing(expectedTotal, onProgress, captureMaxMs);
      best = pickBestResult(best, { users: captured, pages: 0, method: 'capture' });
      if (!need || best.users.length >= need) return best;

      await prefetchFollowingDocId(profileUsername);
      const docId2 = resolveDocId(type);
      if (docId2) {
        best = pickBestResult(best, await fetchListGraphQL(type, targetUserId, onProgress, expectedTotal, best.users));
      }
    } else if (docId || resolveDocId(type)) {
      best = pickBestResult(best, await fetchListGraphQL(type, targetUserId, onProgress, expectedTotal, best.users));
    }

    return best;
  }

  async function getProfileByUsername(name) {
    const uname = (name || '').replace(/^@/, '').trim();
    if (!uname) return null;
    const res = await fetch(
      `${baseUrl}/api/v1/users/web_profile_info/?username=${encodeURIComponent(uname)}`,
      { credentials: 'include', headers: headers() }
    );
    const data = await res.json();
    const u = data?.data?.user;
    if (!u) return null;
    return {
      id: String(u.id || u.pk),
      username: u.username,
      fullName: u.full_name || '',
      followerCount: u.follower_count ?? null,
      followingCount: u.following_count ?? null,
    };
  }

  async function getProfileById(id) {
    try {
      const res = await fetch(`${baseUrl}/api/v1/users/${id}/info/`, {
        credentials: 'include', headers: headers(),
      });
      const data = await res.json();
      const u = data?.user;
      if (!u) return null;
      return {
        id: String(u.pk || u.id),
        username: u.username,
        fullName: u.full_name || '',
        followerCount: u.follower_count ?? null,
        followingCount: u.following_count ?? null,
      };
    } catch (_) {}
    return null;
  }

  async function resolveTargetProfile() {
    const pathMatch = location.pathname.match(/^\/@([^/?#]+)/i);
    const urlUsername = pathMatch?.[1];
    let profile = null;

    if (urlUsername) {
      profile = await getProfileByUsername(urlUsername);
      if (profile && profile.id !== String(userId)) profile = null;
    }

    if (!profile) profile = await getProfileById(userId);
    if (!profile) {
      profile = {
        id: String(userId),
        username: urlUsername || 'profil',
        followerCount: null,
        followingCount: null,
      };
    }

    profile.id = String(userId);
    profile.isOwnProfile = true;
    return profile;
  }

  async function unfollowUser(id) {
    try {
      const res = await fetch(`${baseUrl}/api/v1/friendships/destroy/${id}/`, {
        method: 'POST',
        credentials: 'include',
        headers: { ...headers(), 'content-type': 'application/x-www-form-urlencoded' },
        body: `container_module=profile&user_id=${id}`,
      });
      const data = await res.json();
      if (data.status === 'ok') return true;
    } catch (_) {}
    return false;
  }

  function normalizeUser(u, extra = {}) {
    return {
      id: u.pk || u.id,
      username: u.username || '',
      fullName: u.full_name || '',
      profilePic: u.profile_pic_url || '',
      isVerified: !!u.is_verified,
      isPrivate: !!u.is_private,
      followerCount: u.follower_count ?? null,
      followingCount: u.following_count ?? null,
      profileUrl: `https://www.threads.com/@${u.username}`,
      ...extra,
    };
  }

  function analyzeData(followers, following, profileMeta = null) {
    const userPk = u => String(u.pk || u.id);
    const followerIds = new Set(followers.map(userPk));
    const followingIds = new Set(following.map(userPk));

    const mutual = [];
    const notFollowingBack = [];
    const fans = [];

    for (const u of following) {
      const pk = userPk(u);
      const enriched = normalizeUser(u, {
        relationship: followerIds.has(pk) ? 'mutual' : 'not_following_back',
        followsYou: followerIds.has(pk),
        youFollow: true,
        accountType: u.is_verified ? 'verified' : u.is_private ? 'private' : 'public',
      });
      if (followerIds.has(pk)) mutual.push(enriched);
      else notFollowingBack.push(enriched);
    }

    for (const u of followers) {
      const pk = userPk(u);
      if (!followingIds.has(pk)) {
        fans.push(normalizeUser(u, {
          relationship: 'fan',
          followsYou: true,
          youFollow: false,
          accountType: u.is_verified ? 'verified' : u.is_private ? 'private' : 'public',
        }));
      }
    }

    const allFollowers = followers.map(u => normalizeUser(u, {
      relationship: followingIds.has(userPk(u)) ? 'mutual' : 'fan',
      followsYou: true,
      youFollow: followingIds.has(userPk(u)),
      accountType: u.is_verified ? 'verified' : u.is_private ? 'private' : 'public',
    }));

    const allFollowing = following.map(u => normalizeUser(u, {
      relationship: followerIds.has(userPk(u)) ? 'mutual' : 'not_following_back',
      followsYou: followerIds.has(userPk(u)),
      youFollow: true,
      accountType: u.is_verified ? 'verified' : u.is_private ? 'private' : 'public',
    }));

    const countBy = (arr, fn) => arr.filter(fn).length;
    const followBackRate = following.length ? Math.round((mutual.length / following.length) * 100) : 0;
    const fanRate = followers.length ? Math.round((fans.length / followers.length) * 100) : 0;
    const mutualRateOfFollowers = followers.length ? Math.round((mutual.length / followers.length) * 100) : 0;
    const ratio = followers.length ? (following.length / followers.length).toFixed(2) : '0.00';
    const diff = following.length - followers.length;
    const healthScore = Math.min(100, Math.max(0, Math.round(
      followBackRate * 0.5 + (parseFloat(ratio) <= 1 ? 30 : Math.max(0, 30 - (parseFloat(ratio) - 1) * 10)) + (mutual.length > 0 ? 20 : 0)
    )));

    const stats = {
      followers: followers.length,
      following: following.length,
      mutual: mutual.length,
      notFollowingBack: notFollowingBack.length,
      fans: fans.length,
      followBackRate,
      fanRate,
      mutualRateOfFollowers,
      ratio,
      diff,
      healthScore,
      verifiedMutual: countBy(mutual, u => u.isVerified),
      verifiedNotFollowing: countBy(notFollowingBack, u => u.isVerified),
      verifiedFans: countBy(fans, u => u.isVerified),
      verifiedFollowers: countBy(allFollowers, u => u.isVerified),
      verifiedFollowing: countBy(allFollowing, u => u.isVerified),
      privateNotFollowing: countBy(notFollowingBack, u => u.isPrivate),
      privateFollowers: countBy(allFollowers, u => u.isPrivate),
      privateFollowing: countBy(allFollowing, u => u.isPrivate),
      publicNotFollowing: countBy(notFollowingBack, u => !u.isVerified && !u.isPrivate),
      publicFollowers: countBy(allFollowers, u => !u.isVerified && !u.isPrivate),
      publicFollowing: countBy(allFollowing, u => !u.isVerified && !u.isPrivate),
      totalVerified: countBy([...allFollowers, ...notFollowingBack.filter(u => !followerIds.has(u.id))], u => u.isVerified),
    };

    const insights = [];
    if (stats.notFollowingBack > 0) insights.push({ type: 'warn', titleKey: 'insightNotFollowingTitle', textKey: 'insightNotFollowingText', params: { count: fmtNum(stats.notFollowingBack) } });
    if (stats.followBackRate < 50) insights.push({ type: 'warn', titleKey: 'insightLowBackTitle', textKey: 'insightLowBackText', params: { rate: stats.followBackRate } });
    if (stats.followBackRate >= 70) insights.push({ type: 'good', titleKey: 'insightGoodBackTitle', textKey: 'insightGoodBackText', params: { rate: stats.followBackRate } });
    if (stats.fans > stats.notFollowingBack) insights.push({ type: 'info', titleKey: 'insightFanOppTitle', textKey: 'insightFanOppText', params: { count: fmtNum(stats.fans) } });
    if (parseFloat(stats.ratio) > 1.5) insights.push({ type: 'warn', titleKey: 'insightHighRatioTitle', textKey: 'insightHighRatioText', params: { ratio: stats.ratio } });
    if (stats.notFollowingBack === 0 && stats.following > 0) insights.push({ type: 'good', titleKey: 'insightCleanTitle', textKey: 'insightCleanText', params: {} });
    if (profileMeta?.followingCount && stats.following < profileMeta.followingCount * 0.95) {
      insights.push({
        type: 'warn',
        titleKey: 'insightIncompleteFollowingTitle',
        textKey: 'insightIncompleteFollowingText',
        params: { fetched: fmtNum(stats.following), expected: fmtNum(profileMeta.followingCount) },
      });
    }

    return {
      mutual,
      notFollowingBack,
      fans,
      allFollowers,
      allFollowing,
      stats: {
        ...stats,
        expectedFollowers: profileMeta?.followerCount ?? null,
        expectedFollowing: profileMeta?.followingCount ?? null,
        followersComplete: !profileMeta?.followerCount || stats.followers >= profileMeta.followerCount * 0.95,
        followingComplete: !profileMeta?.followingCount || stats.following >= profileMeta.followingCount * 0.95,
      },
      insights,
      topNotFollowing: [...notFollowingBack].slice(0, 8),
      topFans: [...fans].slice(0, 8),
    };
  }

  function downloadFile(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function usersToCSV(users) {
    const cols = ['username', 'fullName', 'id', 'relationship', 'accountType', 'followsYou', 'youFollow', 'isVerified', 'isPrivate', 'followerCount', 'profileUrl'];
    const header = cols.join(',');
    const rows = users.map(u => cols.map(c => {
      const v = u[c];
      if (typeof v === 'string' && (v.includes(',') || v.includes('"'))) return `"${v.replace(/"/g, '""')}"`;
      return v ?? '';
    }).join(','));
    return '\uFEFF' + header + '\n' + rows.join('\n');
  }

  function buildReport(data, username) {
    const s = data.stats;
    const line = u => `${u.username} — ${u.fullName || t('noName')}${u.isVerified ? ' ✓' : ''}`;
    const lines = [
      '═══════════════════════════════════════════════════',
      `  ${t('reportTitle')}`,
      '═══════════════════════════════════════════════════',
      '',
      `${t('reportAccount')}        : @${username}`,
      `${t('reportDate')}: ${fmtDate(Date.now())}`,
      `${t('reportSource')}       : ${t('reportSourceVal')}`,
      '',
      `── ${t('reportSummary')} ──`,
      `${t('reportFollowers')}              : ${fmtNum(s.followers)}`,
      `${t('reportFollowing')}         : ${fmtNum(s.following)}`,
      `${t('reportMutual')}     : ${fmtNum(s.mutual)}`,
      `${t('reportNotFollowing')}        : ${fmtNum(s.notFollowingBack)}`,
      `${t('reportFans')}: ${fmtNum(s.fans)}`,
      '',
      `${t('reportFollowBack')} : %${s.followBackRate}`,
      `${t('reportFanRate')}              : %${s.fanRate}`,
      `${t('reportRatio')}    : ${s.ratio}`,
      `${t('reportDiff')}     : ${s.diff >= 0 ? '+' : ''}${s.diff}`,
      `${t('reportHealth')}           : ${s.healthScore}/100`,
      `${t('reportMutualFollowers')}: %${s.mutualRateOfFollowers}`,
      '',
      `── ${t('reportTypeDist')} ──`,
      `${t('reportNotFollowing')} (v/p/u): ${s.verifiedNotFollowing} / ${s.privateNotFollowing} / ${s.publicNotFollowing}`,
      `${t('reportFollowers')} (v/p/u)      : ${s.verifiedFollowers} / ${s.privateFollowers} / ${s.publicFollowers}`,
      `${t('reportFollowing')} (v/p/u)        : ${s.verifiedFollowing} / ${s.privateFollowing} / ${s.publicFollowing}`,
      '',
      `── ${t('reportSectionNot')} ──`,
      ...data.notFollowingBack.map((u, i) => `${i + 1}. @${line(u)}`),
      '',
      `── ${t('reportSectionFans')} ──`,
      ...data.fans.map((u, i) => `${i + 1}. @${line(u)}`),
      '',
      `── ${t('reportSectionMutual')} ──`,
      ...data.mutual.map((u, i) => `${i + 1}. @${line(u)}`),
      '',
      '═══════════════════════════════════════════════════',
      `  ${t('reportEnd')}`,
      '═══════════════════════════════════════════════════',
    ];
    return lines.join('\n');
  }

  // ─── UI ───
  document.getElementById('threads-analytics-pro')?.remove();

  const root = document.createElement('div');
  root.id = 'threads-analytics-pro';
  root.innerHTML = `
<style>
  #threads-analytics-pro, #threads-analytics-pro * { box-sizing: border-box; margin: 0; padding: 0; }

  #threads-analytics-pro {
    --bg: #050508;
    --surface: rgba(255,255,255,.04);
    --surface-hover: rgba(255,255,255,.07);
    --border: rgba(255,255,255,.08);
    --border-hover: rgba(255,255,255,.14);
    --text: #f4f4f5;
    --text-muted: #71717a;
    --text-dim: #52525b;
    --accent: #ff375f;
    --accent-2: #bf5af2;
    --accent-3: #5e5ce6;
    --green: #30d158;
    --blue: #64d2ff;
    --orange: #ff9f0a;
    --glass: rgba(12,12,18,.72);
    --radius: 16px;
    --radius-sm: 12px;
    --shadow: 0 24px 80px rgba(0,0,0,.55);
    --ease: cubic-bezier(.4,0,.2,1);

    position: fixed; inset: 0; z-index: 2147483647;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    background: var(--bg); color: var(--text);
    display: flex; flex-direction: column;
    height: 100vh; height: 100dvh;
    overflow: hidden;
    animation: tapFadeIn .5s var(--ease);
    -webkit-font-smoothing: antialiased;
    line-height: 1.5;
  }

  #threads-analytics-pro button,
  #threads-analytics-pro input,
  #threads-analytics-pro select { font-family: inherit; }

  @keyframes tapFadeIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
  @keyframes tapSpin { to { transform: rotate(360deg); } }
  @keyframes tapFloat { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(30px,-20px) scale(1.05); } }
  @keyframes tapShimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
  @keyframes tapPulse { 0%,100% { opacity: .5; transform: scale(1); } 50% { opacity: 1; transform: scale(1.05); } }

  .tap-bg {
    position: absolute; inset: 0; overflow: hidden; pointer-events: none; z-index: 0;
  }
  .tap-bg-blob {
    position: absolute; border-radius: 50%; filter: blur(100px); opacity: .35;
    animation: tapFloat 20s ease-in-out infinite;
  }
  .tap-bg-blob:nth-child(1) { width: 600px; height: 600px; background: #ff375f; top: -200px; left: -100px; }
  .tap-bg-blob:nth-child(2) { width: 500px; height: 500px; background: #bf5af2; bottom: -150px; right: -100px; animation-delay: -7s; }
  .tap-bg-blob:nth-child(3) { width: 400px; height: 400px; background: #5e5ce6; top: 40%; left: 50%; animation-delay: -14s; opacity: .2; }
  .tap-bg-grid {
    position: absolute; inset: 0;
    background-image: linear-gradient(rgba(255,255,255,.03) 1px, transparent 1px),
                      linear-gradient(90deg, rgba(255,255,255,.03) 1px, transparent 1px);
    background-size: 64px 64px;
    mask-image: radial-gradient(ellipse at center, black 20%, transparent 70%);
  }

  .tap-topbar, .tap-body, .tap-footer-bar { position: relative; z-index: 1; }

  .tap-topbar {
    display: flex; align-items: center; justify-content: space-between;
    padding: 16px 28px;
    background: var(--glass);
    backdrop-filter: blur(24px) saturate(180%);
    -webkit-backdrop-filter: blur(24px) saturate(180%);
    border-bottom: 1px solid var(--border);
    flex-shrink: 0;
  }

  .tap-brand { display: flex; align-items: center; gap: 14px; }
  .tap-logo {
    width: 44px; height: 44px; border-radius: 14px;
    background: linear-gradient(135deg, #ff375f 0%, #bf5af2 50%, #5e5ce6 100%);
    display: flex; align-items: center; justify-content: center;
    font-size: 22px; font-weight: 800; color: #fff;
    box-shadow: 0 8px 24px rgba(255,55,95,.35);
    position: relative;
  }
  .tap-logo::after {
    content: ''; position: absolute; inset: -2px; border-radius: 16px;
    background: linear-gradient(135deg, #ff375f, #bf5af2, #5e5ce6);
    z-index: -1; opacity: .4; filter: blur(8px);
  }
  .tap-brand h1 {
    font-size: 17px; font-weight: 700; letter-spacing: -.4px;
    background: linear-gradient(135deg, #fff 0%, #a1a1aa 100%);
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    background-clip: text;
  }
  .tap-brand p { font-size: 12px; color: var(--text-muted); margin-top: 3px; font-weight: 500; }
  .tap-top-actions { display: flex; gap: 10px; align-items: center; flex-shrink: 0; }

  .tap-lang-switch {
    display: flex; padding: 3px; border-radius: 10px;
    background: var(--surface); border: 1px solid var(--border);
  }
  .tap-lang-btn {
    padding: 6px 12px; border: none; border-radius: 8px;
    background: transparent; color: var(--text-muted);
    font-size: 12px; font-weight: 700; cursor: pointer;
    font-family: inherit; transition: all .2s var(--ease);
  }
  .tap-lang-btn.active {
    background: linear-gradient(135deg, rgba(255,55,95,.25), rgba(191,90,242,.2));
    color: #fff; box-shadow: 0 2px 8px rgba(255,55,95,.15);
  }
  .tap-lang-btn:hover:not(.active) { color: var(--text); background: var(--surface-hover); }

  .tap-btn {
    padding: 10px 18px; border-radius: var(--radius-sm); border: 1px solid var(--border);
    background: var(--surface); color: var(--text); font-size: 13px; font-weight: 600;
    cursor: pointer; transition: all .2s var(--ease); white-space: nowrap;
    font-family: inherit; letter-spacing: -.1px;
  }
  .tap-btn:hover { background: var(--surface-hover); border-color: var(--border-hover); transform: translateY(-1px); }
  .tap-btn:active { transform: translateY(0); }
  .tap-btn:disabled { opacity: .4; cursor: not-allowed; transform: none !important; }
  .tap-btn-primary {
    background: linear-gradient(135deg, #ff375f, #bf5af2);
    border-color: transparent; color: #fff;
    box-shadow: 0 4px 20px rgba(255,55,95,.3);
  }
  .tap-btn-primary:hover { box-shadow: 0 8px 28px rgba(255,55,95,.45); filter: brightness(1.05); }
  .tap-btn-danger {
    background: rgba(255,55,95,.12); border-color: rgba(255,55,95,.25); color: #ff6b8a;
  }
  .tap-btn-danger:hover { background: linear-gradient(135deg, #ff375f, #e02850); color: #fff; border-color: transparent; box-shadow: 0 4px 20px rgba(255,55,95,.35); }
  .tap-btn-ghost { background: transparent; border-color: transparent; color: var(--text-muted); }
  .tap-btn-ghost:hover { background: var(--surface); color: var(--text); }
  .tap-btn-icon {
    width: 40px; height: 40px; padding: 0;
    display: flex; align-items: center; justify-content: center;
    font-size: 18px; border-radius: 50%;
  }

  .tap-body { display: flex; flex: 1; min-height: 0; overflow: hidden; }

  .tap-sidebar {
    width: 272px; min-width: 272px;
    background: var(--glass);
    backdrop-filter: blur(24px) saturate(180%);
    -webkit-backdrop-filter: blur(24px) saturate(180%);
    border-right: 1px solid var(--border);
    display: flex; flex-direction: column; flex-shrink: 0;
    overflow: hidden;
  }
  .tap-sidebar-scroll { flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden; }

  .tap-nav-label {
    padding: 20px 20px 8px; font-size: 10px; font-weight: 700;
    text-transform: uppercase; letter-spacing: 1.2px; color: var(--text-dim);
  }

  .tap-nav { padding: 4px 12px 12px; flex: 1; }
  .tap-nav-item {
    display: flex; align-items: center; gap: 10px;
    padding: 10px 12px; border-radius: var(--radius-sm); cursor: pointer;
    font-size: 13px; font-weight: 500; color: var(--text-muted);
    transition: background .2s var(--ease), border-color .2s var(--ease), color .2s var(--ease);
    margin-bottom: 4px; border: 1px solid transparent; background: none;
    width: 100%; text-align: left; min-width: 0;
  }
  .tap-nav-text {
    flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .tap-nav-item:hover { background: var(--surface-hover); color: var(--text); border-color: var(--border); }
  .tap-nav-item.active {
    background: linear-gradient(135deg, rgba(255,55,95,.15), rgba(191,90,242,.1));
    color: #fff; font-weight: 600;
    border-color: rgba(255,55,95,.2);
    box-shadow: 0 4px 16px rgba(255,55,95,.1);
  }
  .tap-nav-icon {
    width: 32px; height: 32px; border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    font-size: 15px; flex-shrink: 0;
    background: var(--surface); border: 1px solid var(--border);
    transition: all .2s var(--ease);
  }
  .tap-nav-item.active .tap-nav-icon {
    background: linear-gradient(135deg, rgba(255,55,95,.3), rgba(191,90,242,.2));
    border-color: rgba(255,55,95,.3);
  }
  .tap-nav-item .badge {
    flex-shrink: 0; margin-left: auto; background: rgba(255,255,255,.06);
    color: var(--text-muted); font-size: 10px;
    padding: 2px 8px; border-radius: 20px; font-weight: 700;
    border: 1px solid var(--border); font-variant-numeric: tabular-nums;
    min-width: 28px; text-align: center;
  }
  .tap-nav-item.active .badge {
    background: rgba(255,55,95,.2); color: #ff8fab;
    border-color: rgba(255,55,95,.3);
  }

  .tap-sidebar-stats {
    padding: 16px; margin: 0 12px 12px;
    background: var(--surface); border: 1px solid var(--border);
    border-radius: var(--radius); flex-shrink: 0;
  }
  .tap-sidebar-stats h3 {
    font-size: 10px; text-transform: uppercase; letter-spacing: 1.2px;
    color: var(--text-dim); margin-bottom: 14px; font-weight: 700;
  }
  .tap-mini-stat {
    display: flex; justify-content: space-between; align-items: center;
    font-size: 12px; padding: 8px 0;
    border-bottom: 1px solid rgba(255,255,255,.04);
  }
  .tap-mini-stat:last-child { border-bottom: none; }
  .tap-mini-stat span:first-child { color: var(--text-muted); font-weight: 500; }
  .tap-mini-stat span:last-child {
    color: var(--text); font-weight: 700; font-variant-numeric: tabular-nums;
    background: var(--surface-hover); padding: 2px 10px; border-radius: 8px;
  }

  .tap-main {
    flex: 1; min-width: 0; min-height: 0;
    display: flex; flex-direction: column; overflow: hidden;
    background: rgba(0,0,0,.15);
  }

  .tap-content-scroll {
    flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden;
    -webkit-overflow-scrolling: touch; display: none;
  }
  .tap-content-scroll.ready { display: block; }

  .tap-loading {
    flex: 1; min-height: 0; display: flex; flex-direction: column;
    align-items: center; justify-content: center; gap: 24px;
  }
  .tap-loading.hidden { display: none; }
  .tap-loading-card {
    background: var(--glass); backdrop-filter: blur(24px);
    border: 1px solid var(--border); border-radius: 24px;
    padding: 48px 56px; text-align: center; max-width: 440px;
    box-shadow: var(--shadow);
  }
  .tap-spinner-wrap { position: relative; width: 64px; height: 64px; margin: 0 auto 24px; }
  .tap-spinner {
    width: 64px; height: 64px; border-radius: 50%;
    border: 2px solid var(--border);
    border-top-color: var(--accent); border-right-color: var(--accent-2);
    animation: tapSpin .9s linear infinite;
  }
  .tap-spinner-wrap::after {
    content: ''; position: absolute; inset: -8px; border-radius: 50%;
    background: radial-gradient(circle, rgba(255,55,95,.2), transparent 70%);
    animation: tapPulse 2s ease-in-out infinite;
  }
  .tap-loading h2 { font-size: 22px; font-weight: 700; letter-spacing: -.5px; margin-bottom: 8px; }
  .tap-loading p { color: var(--text-muted); font-size: 14px; font-weight: 500; }
  .tap-progress-bar {
    width: 100%; height: 4px; background: rgba(255,255,255,.06);
    border-radius: 4px; overflow: hidden; margin-top: 24px;
  }
  .tap-progress-fill {
    height: 100%; border-radius: 4px; transition: width .4s var(--ease); width: 0%;
    background: linear-gradient(90deg, #ff375f, #bf5af2, #5e5ce6);
    background-size: 200% 100%; animation: tapShimmer 2s linear infinite;
  }
  .tap-loading-detail { font-size: 12px; color: var(--text-dim); margin-top: 12px; font-weight: 500; }

  .tap-dashboard { padding: 24px 28px 32px; display: none; }
  .tap-dashboard.visible { display: block; }
  .tap-section { margin-bottom: 28px; }
  .tap-section:last-child { margin-bottom: 0; }
  .tap-section-title {
    font-size: 11px; font-weight: 700; color: var(--text-dim);
    text-transform: uppercase; letter-spacing: 1.2px; margin-bottom: 14px;
    display: flex; align-items: center; gap: 8px;
  }
  .tap-section-title::after {
    content: ''; flex: 1; height: 1px; background: var(--border);
  }

  .tap-profile-banner {
    display: flex; align-items: center; gap: 20px; flex-wrap: wrap;
    padding: 24px 28px; margin-bottom: 24px;
    background: var(--glass); border: 1px solid var(--border);
    border-radius: var(--radius); backdrop-filter: blur(20px);
  }
  .tap-health-ring {
    width: 88px; height: 88px; border-radius: 50%; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    position: relative;
  }
  .tap-health-inner {
    width: 68px; height: 68px; border-radius: 50%;
    background: rgba(5,5,8,.95); border: 1px solid var(--border);
    display: flex; flex-direction: column; align-items: center; justify-content: center;
  }
  .tap-health-inner strong { font-size: 22px; font-weight: 800; line-height: 1; }
  .tap-health-inner span { font-size: 9px; color: var(--text-dim); text-transform: uppercase; letter-spacing: .5px; margin-top: 2px; }
  .tap-profile-info { flex: 1; min-width: 200px; }
  .tap-profile-info h2 { font-size: 22px; font-weight: 800; letter-spacing: -.5px; margin-bottom: 4px; }
  .tap-profile-info p { font-size: 13px; color: var(--text-muted); font-weight: 500; }
  .tap-profile-meta { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
  .tap-meta-pill {
    font-size: 11px; font-weight: 600; padding: 5px 12px; border-radius: 20px;
    background: var(--surface); border: 1px solid var(--border); color: var(--text-muted);
  }
  .tap-profile-actions { display: flex; flex-wrap: wrap; gap: 8px; flex-shrink: 0; }

  .tap-insights { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px; }
  .tap-insight {
    padding: 16px 18px; border-radius: var(--radius-sm);
    border: 1px solid var(--border); background: var(--glass);
    display: flex; gap: 12px; align-items: flex-start;
  }
  .tap-insight-icon {
    width: 36px; height: 36px; border-radius: 10px; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center; font-size: 16px;
  }
  .tap-insight.warn .tap-insight-icon { background: rgba(255,55,95,.15); color: #ff6b8a; }
  .tap-insight.good .tap-insight-icon { background: rgba(48,209,88,.15); color: var(--green); }
  .tap-insight.info .tap-insight-icon { background: rgba(100,210,255,.15); color: var(--blue); }
  .tap-insight h4 { font-size: 13px; font-weight: 700; margin-bottom: 4px; }
  .tap-insight p { font-size: 12px; color: var(--text-muted); line-height: 1.45; }

  .tap-breakdown { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
  .tap-breakdown-card {
    padding: 18px 20px; border-radius: var(--radius-sm);
    border: 1px solid var(--border); background: var(--glass);
  }
  .tap-breakdown-card h4 { font-size: 12px; font-weight: 700; color: var(--text-muted); margin-bottom: 12px; text-transform: uppercase; letter-spacing: .5px; }
  .tap-breakdown-row { display: flex; justify-content: space-between; align-items: center; padding: 6px 0; font-size: 12px; border-bottom: 1px solid rgba(255,255,255,.04); }
  .tap-breakdown-row:last-child { border-bottom: none; }
  .tap-breakdown-row span:first-child { color: var(--text-muted); }
  .tap-breakdown-row span:last-child { font-weight: 700; font-variant-numeric: tabular-nums; }

  .tap-preview-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  @media (max-width: 900px) { .tap-preview-grid { grid-template-columns: 1fr; } }
  .tap-preview-box {
    border: 1px solid var(--border); border-radius: var(--radius);
    background: var(--glass); overflow: hidden;
  }
  .tap-preview-head {
    padding: 14px 18px; border-bottom: 1px solid var(--border);
    display: flex; justify-content: space-between; align-items: center;
    font-size: 13px; font-weight: 700;
  }
  .tap-preview-head span { font-size: 11px; color: var(--text-muted); font-weight: 600; }
  .tap-preview-list { max-height: 280px; overflow-y: auto; }
  .tap-preview-item {
    display: flex; align-items: center; gap: 12px; padding: 10px 18px;
    border-bottom: 1px solid rgba(255,255,255,.04); transition: background .15s;
  }
  .tap-preview-item:hover { background: var(--surface-hover); }
  .tap-preview-item img { width: 36px; height: 36px; border-radius: 50%; object-fit: cover; border: 1px solid var(--border); flex-shrink: 0; }
  .tap-preview-item .info { flex: 1; min-width: 0; }
  .tap-preview-item .info strong { display: block; font-size: 13px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .tap-preview-item .info small { font-size: 11px; color: var(--text-muted); }

  .tap-list-wrap { flex: 1; min-height: 0; display: none; flex-direction: column; overflow: hidden; }
  .tap-list-wrap.visible { display: flex; }
  .tap-list-header {
    padding: 20px 28px 0; flex-shrink: 0;
  }
  .tap-list-header h2 { font-size: 20px; font-weight: 800; letter-spacing: -.4px; margin-bottom: 4px; }
  .tap-list-header p { font-size: 13px; color: var(--text-muted); font-weight: 500; }
  .tap-list-stats {
    display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px;
  }
  .tap-list-stat-chip {
    font-size: 11px; font-weight: 600; padding: 5px 12px; border-radius: 20px;
    background: var(--surface); border: 1px solid var(--border); color: var(--text-muted);
    font-variant-numeric: tabular-nums;
  }

  .tap-cards {
    display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 16px; margin-bottom: 28px;
  }
  .tap-card {
    background: var(--glass); backdrop-filter: blur(20px);
    border: 1px solid var(--border); border-radius: var(--radius);
    padding: 22px 24px; position: relative; overflow: hidden;
    transition: all .25s var(--ease); cursor: default;
  }
  .tap-card:hover {
    border-color: var(--border-hover);
    box-shadow: 0 12px 40px rgba(0,0,0,.25);
  }
  .tap-card-glow {
    position: absolute; top: -40px; right: -40px; width: 120px; height: 120px;
    border-radius: 50%; filter: blur(40px); opacity: .25; pointer-events: none;
  }
  .tap-card.c-blue .tap-card-glow { background: var(--blue); }
  .tap-card.c-green .tap-card-glow { background: var(--green); }
  .tap-card.c-red .tap-card-glow { background: var(--accent); }
  .tap-card.c-purple .tap-card-glow { background: var(--accent-2); }
  .tap-card.c-orange .tap-card-glow { background: var(--orange); }
  .tap-card.c-teal .tap-card-glow { background: #5ac8fa; }
  .tap-card-top { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 14px; }
  .tap-card-icon {
    width: 40px; height: 40px; border-radius: 12px;
    display: flex; align-items: center; justify-content: center; font-size: 18px;
    border: 1px solid var(--border);
  }
  .tap-card.c-blue .tap-card-icon { background: rgba(100,210,255,.12); border-color: rgba(100,210,255,.2); }
  .tap-card.c-green .tap-card-icon { background: rgba(48,209,88,.12); border-color: rgba(48,209,88,.2); }
  .tap-card.c-red .tap-card-icon { background: rgba(255,55,95,.12); border-color: rgba(255,55,95,.2); }
  .tap-card.c-purple .tap-card-icon { background: rgba(191,90,242,.12); border-color: rgba(191,90,242,.2); }
  .tap-card.c-orange .tap-card-icon { background: rgba(255,159,10,.12); border-color: rgba(255,159,10,.2); }
  .tap-card.c-teal .tap-card-icon { background: rgba(90,200,250,.12); border-color: rgba(90,200,250,.2); }
  .tap-card-label { font-size: 12px; color: var(--text-muted); font-weight: 600; letter-spacing: .2px; }
  .tap-card-value {
    font-size: 32px; font-weight: 800; letter-spacing: -1.5px;
    font-variant-numeric: tabular-nums; line-height: 1;
  }
  .tap-card.c-blue .tap-card-value { color: var(--blue); }
  .tap-card.c-green .tap-card-value { color: var(--green); }
  .tap-card.c-red .tap-card-value { color: #ff6b8a; }
  .tap-card.c-purple .tap-card-value { color: #d896ff; }
  .tap-card.c-orange .tap-card-value { color: var(--orange); }
  .tap-card.c-teal .tap-card-value { color: #5ac8fa; }
  .tap-card-sub { font-size: 11px; color: var(--text-dim); margin-top: 8px; font-weight: 500; }

  .tap-charts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
  @media (max-width: 960px) { .tap-charts { grid-template-columns: minmax(0, 1fr); } }
  .tap-chart-box {
    background: var(--glass); backdrop-filter: blur(20px);
    border: 1px solid var(--border); border-radius: var(--radius); padding: 24px 28px;
    transition: border-color .2s var(--ease);
  }
  .tap-chart-box:hover { border-color: var(--border-hover); }
  .tap-chart-box h3 { font-size: 15px; font-weight: 700; margin-bottom: 20px; letter-spacing: -.3px; }
  .tap-donut-wrap { display: flex; align-items: center; gap: 24px; flex-wrap: wrap; }
  .tap-donut {
    width: 110px; height: 110px; border-radius: 50%; position: relative; flex-shrink: 0;
    box-shadow: 0 0 40px rgba(48,209,88,.15);
  }
  .tap-donut-hole {
    position: absolute; inset: 24px;
    background: rgba(5,5,8,.95); border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-size: 20px; font-weight: 800; color: var(--green);
    border: 1px solid var(--border);
  }
  .tap-legend { flex: 1; }
  .tap-legend-item {
    display: flex; align-items: center; gap: 10px;
    font-size: 13px; padding: 7px 0; color: var(--text-muted); font-weight: 500;
  }
  .tap-legend-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
  .tap-legend-item strong { color: var(--text); margin-left: auto; font-variant-numeric: tabular-nums; }

  .tap-bar-chart { display: flex; flex-direction: column; gap: 14px; }
  .tap-bar-row { display: flex; align-items: center; gap: 12px; font-size: 12px; }
  .tap-bar-label { width: 110px; color: var(--text-muted); text-align: right; flex-shrink: 0; font-weight: 600; font-size: 11px; }
  .tap-bar-track { flex: 1; height: 28px; background: rgba(255,255,255,.04); border-radius: 8px; overflow: hidden; border: 1px solid var(--border); }
  .tap-bar-fill {
    height: 100%; border-radius: 7px; display: flex; align-items: center;
    padding-left: 10px; font-size: 11px; font-weight: 700; color: #fff;
    min-width: 36px; transition: width .8s var(--ease);
  }

  .tap-toolbar {
    display: flex; flex-wrap: wrap; gap: 8px; align-items: center;
    padding: 12px 28px; flex-shrink: 0;
    background: var(--glass); backdrop-filter: blur(20px);
    border-bottom: 1px solid var(--border);
  }
  .tap-toolbar > * { flex-shrink: 0; }
  .tap-search-wrap { position: relative; flex: 1 1 200px; min-width: 180px; max-width: 100%; }
  .tap-search {
    width: 100%; padding: 11px 16px 11px 42px;
    background: rgba(255,255,255,.04); border: 1px solid var(--border);
    border-radius: var(--radius-sm); color: var(--text);
    font-size: 13px; outline: none; font-family: inherit; font-weight: 500;
    transition: all .2s var(--ease);
  }
  .tap-search::placeholder { color: var(--text-dim); }
  .tap-search:focus { border-color: rgba(255,55,95,.4); background: rgba(255,255,255,.06); box-shadow: 0 0 0 3px rgba(255,55,95,.1); }
  .tap-search-icon {
    position: absolute; left: 14px; top: 50%; transform: translateY(-50%);
    color: var(--text-dim); pointer-events: none;
  }
  .tap-search-icon svg { width: 16px; height: 16px; stroke: currentColor; fill: none; stroke-width: 2; }
  .tap-select {
    padding: 11px 14px; background: rgba(255,255,255,.04);
    border: 1px solid var(--border); border-radius: var(--radius-sm);
    color: var(--text); font-size: 13px; outline: none; cursor: pointer;
    font-family: inherit; font-weight: 500; transition: all .2s var(--ease);
  }
  .tap-select:hover, .tap-select:focus { border-color: var(--border-hover); background: rgba(255,255,255,.06); }
  .tap-select-check {
    font-size: 12px; color: var(--text-muted); display: inline-flex;
    align-items: center; gap: 8px; cursor: pointer; font-weight: 500;
    padding: 10px 12px; border-radius: var(--radius-sm); height: 42px;
    border: 1px solid var(--border); background: rgba(255,255,255,.03);
    transition: background .2s var(--ease), color .2s var(--ease); white-space: nowrap;
  }
  .tap-select, .tap-search { height: 42px; }
  .tap-btn { height: 42px; display: inline-flex; align-items: center; justify-content: center; }

  .tap-list-area {
    flex: 1; min-height: 0; overflow: auto;
    padding: 12px 28px 24px;
  }
  .tap-table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; }

  .tap-table { width: 100%; border-collapse: separate; border-spacing: 0 6px; table-layout: fixed; min-width: 960px; }
  .tap-table .col-check { width: 44px; }
  .tap-table .col-user { width: 240px; }
  .tap-table .col-rel { width: 120px; }
  .tap-table .col-bool { width: 90px; }
  .tap-table .col-type { width: 110px; }
  .tap-table .col-id { width: 100px; }
  .tap-table .col-link { width: 90px; }
  .tap-table .col-action { width: 100px; }
  .tap-table th {
    text-align: left; font-size: 10px; text-transform: uppercase; letter-spacing: 1px;
    color: var(--text-dim); padding: 10px 14px; position: sticky; top: 0;
    background: rgba(5,5,8,.95); backdrop-filter: blur(12px); z-index: 2; font-weight: 700;
    white-space: nowrap;
  }
  .tap-table td {
    padding: 12px 14px; font-size: 13px; vertical-align: middle;
    background: var(--glass); backdrop-filter: blur(12px);
    border-top: 1px solid var(--border); border-bottom: 1px solid var(--border);
    overflow: hidden;
  }
  .tap-table tr td:first-child { border-left: 1px solid var(--border); border-radius: var(--radius-sm) 0 0 var(--radius-sm); }
  .tap-table tr td:last-child { border-right: 1px solid var(--border); border-radius: 0 var(--radius-sm) var(--radius-sm) 0; }
  .tap-table tbody tr { transition: all .2s var(--ease); }
  .tap-table tbody tr:hover td { background: rgba(255,255,255,.06); border-color: var(--border-hover); }
  .tap-table tbody tr.removed { opacity: .35; filter: grayscale(.5); }

  .tap-user-cell { display: flex; align-items: center; gap: 14px; }
  .tap-avatar-wrap { position: relative; flex-shrink: 0; }
  .tap-avatar {
    width: 44px; height: 44px; border-radius: 50%; object-fit: cover;
    border: 2px solid var(--border); transition: border-color .2s;
  }
  .tap-table tbody tr:hover .tap-avatar { border-color: rgba(255,55,95,.4); }
  .tap-avatar-ring {
    position: absolute; inset: -3px; border-radius: 50%;
    background: linear-gradient(135deg, #ff375f, #bf5af2); opacity: 0;
    transition: opacity .2s; z-index: -1;
  }
  .tap-table tbody tr:hover .tap-avatar-ring { opacity: .5; }
  .tap-user-info .name { font-weight: 600; font-size: 14px; display: flex; align-items: center; gap: 5px; letter-spacing: -.2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .tap-user-info .handle { font-size: 12px; color: var(--text-muted); margin-top: 2px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .tap-id-cell { font-size: 11px; color: var(--text-dim); font-family: ui-monospace, monospace; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .tap-type-tag {
    display: inline-block; font-size: 10px; font-weight: 700; padding: 4px 8px;
    border-radius: 6px; text-transform: uppercase; letter-spacing: .3px;
  }
  .tap-type-verified { background: rgba(100,210,255,.12); color: var(--blue); }
  .tap-type-private { background: rgba(255,159,10,.12); color: var(--orange); }
  .tap-type-public { background: rgba(255,255,255,.06); color: var(--text-muted); }
  .tap-verified {
    display: inline-flex; align-items: center; justify-content: center;
    width: 16px; height: 16px; border-radius: 50%;
    background: var(--blue); color: #fff; font-size: 9px; font-weight: 800;
  }

  .tap-tag {
    display: inline-flex; align-items: center; gap: 4px;
    padding: 5px 12px; border-radius: 20px;
    font-size: 11px; font-weight: 700; letter-spacing: .2px;
    border: 1px solid transparent;
  }
  .tap-tag-mutual { background: rgba(48,209,88,.12); color: var(--green); border-color: rgba(48,209,88,.2); }
  .tap-tag-not { background: rgba(255,55,95,.12); color: #ff6b8a; border-color: rgba(255,55,95,.2); }
  .tap-tag-fan { background: rgba(100,210,255,.12); color: var(--blue); border-color: rgba(100,210,255,.2); }

  .tap-bool-yes { color: var(--green); font-weight: 600; font-size: 12px; }
  .tap-bool-no { color: var(--text-dim); font-weight: 500; font-size: 12px; }

  .tap-action-btn {
    padding: 8px 16px; border-radius: 10px; border: 1px solid var(--border);
    background: rgba(255,255,255,.04); color: var(--text-muted);
    font-size: 12px; font-weight: 600; cursor: pointer;
    transition: all .2s var(--ease); font-family: inherit;
  }
  .tap-action-btn:hover { background: linear-gradient(135deg, #ff375f, #e02850); color: #fff; border-color: transparent; box-shadow: 0 4px 16px rgba(255,55,95,.3); }
  .tap-action-btn.done { background: rgba(48,209,88,.12); color: var(--green); border-color: rgba(48,209,88,.25); cursor: default; transform: none; box-shadow: none; }
  .tap-action-btn:disabled { opacity: .5; cursor: not-allowed; transform: none !important; }
  .tap-link-btn {
    color: var(--text-muted); text-decoration: none; font-size: 12px; font-weight: 600;
    padding: 6px 12px; border-radius: 8px; border: 1px solid var(--border);
    transition: all .2s var(--ease); display: inline-block;
  }
  .tap-link-btn:hover { color: var(--accent); border-color: rgba(255,55,95,.3); background: rgba(255,55,95,.08); }

  .tap-checkbox { width: 17px; height: 17px; accent-color: var(--accent); cursor: pointer; border-radius: 4px; }

  .tap-pagination {
    display: flex; align-items: center; justify-content: center; gap: 16px;
    padding: 20px 0; font-size: 13px; color: var(--text-muted); font-weight: 500;
  }
  .tap-pagination button { padding: 8px 18px; }

  .tap-footer-bar {
    padding: 10px 28px; flex-shrink: 0;
    background: var(--glass); backdrop-filter: blur(20px);
    border-top: 1px solid var(--border);
    font-size: 12px; color: var(--text-dim);
    display: flex; justify-content: space-between; align-items: center; gap: 16px;
    font-weight: 500; min-height: 44px;
  }
  .tap-footer-bar > span:first-child { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .tap-status {
    color: var(--green); font-weight: 600; flex-shrink: 0;
    padding: 4px 12px; border-radius: 8px; max-width: 50%;
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    background: rgba(48,209,88,.1); border: 1px solid rgba(48,209,88,.2);
  }

  @media (max-width: 768px) {
    .tap-sidebar { width: 72px; min-width: 72px; }
    .tap-nav-text, .tap-nav-label, .tap-sidebar-stats, .tap-nav-item .badge { display: none; }
    .tap-nav-item { justify-content: center; padding: 12px 8px; }
    .tap-topbar { padding: 12px 16px; }
    .tap-brand p { display: none; }
    .tap-toolbar, .tap-list-header, .tap-list-area, .tap-dashboard { padding-left: 16px; padding-right: 16px; }
  }

  .tap-export-menu { position: relative; }
  .tap-dropdown {
    display: none; position: absolute; top: calc(100% + 8px); right: 0;
    background: rgba(12,12,18,.95); backdrop-filter: blur(24px);
    border: 1px solid var(--border); border-radius: var(--radius);
    min-width: 260px; padding: 8px; z-index: 10;
    box-shadow: var(--shadow);
    animation: tapFadeIn .2s var(--ease);
  }
  .tap-dropdown.open { display: block; }
  .tap-dropdown-label {
    padding: 8px 14px 6px; font-size: 10px; font-weight: 700;
    text-transform: uppercase; letter-spacing: 1px; color: var(--text-dim);
  }
  .tap-dropdown button {
    display: flex; align-items: center; gap: 10px;
    width: 100%; text-align: left; padding: 10px 14px;
    background: none; border: none; color: var(--text-muted);
    font-size: 13px; font-weight: 500; cursor: pointer;
    border-radius: 10px; font-family: inherit; transition: all .15s var(--ease);
  }
  .tap-dropdown button:hover { background: var(--surface-hover); color: var(--text); }
  .tap-dropdown-divider { height: 1px; background: var(--border); margin: 6px 8px; }

  .tap-empty { text-align: center; padding: 80px 20px; color: var(--text-muted); }
  .tap-empty-icon {
    width: 64px; height: 64px; border-radius: 20px;
    background: var(--surface); border: 1px solid var(--border);
    display: flex; align-items: center; justify-content: center;
    font-size: 28px; margin: 0 auto 16px; opacity: .7;
  }
  .tap-empty p { font-size: 14px; font-weight: 500; }
</style>

<div class="tap-bg">
  <div class="tap-bg-blob"></div>
  <div class="tap-bg-blob"></div>
  <div class="tap-bg-blob"></div>
  <div class="tap-bg-grid"></div>
</div>

<div class="tap-topbar">
  <div class="tap-brand">
    <div class="tap-logo">@</div>
    <div>
      <h1>Threads Analytics Pro</h1>
      <p id="tap-subtitle"></p>
    </div>
  </div>
  <div class="tap-top-actions">
    <div class="tap-lang-switch">
      <button type="button" class="tap-lang-btn" data-lang="tr" id="tap-lang-tr">TR</button>
      <button type="button" class="tap-lang-btn" data-lang="en" id="tap-lang-en">EN</button>
    </div>
    <div class="tap-export-menu">
      <button class="tap-btn" id="tap-export-btn">
        <span style="margin-right:6px">↓</span> <span id="tap-export-label"></span>
      </button>
      <div class="tap-dropdown" id="tap-export-menu">
        <div class="tap-dropdown-label" id="tap-export-reports-label"></div>
        <button data-export="report" id="tap-exp-report"></button>
        <button data-export="json" id="tap-exp-json"></button>
        <div class="tap-dropdown-divider"></div>
        <div class="tap-dropdown-label" id="tap-export-csv-label"></div>
        <button data-export="csv-all" id="tap-exp-all"></button>
        <button data-export="csv-not" id="tap-exp-not"></button>
        <button data-export="csv-mutual" id="tap-exp-mutual"></button>
        <button data-export="csv-fans" id="tap-exp-fans"></button>
        <button data-export="csv-followers" id="tap-exp-followers"></button>
        <button data-export="csv-following" id="tap-exp-following"></button>
      </div>
    </div>
    <button class="tap-btn tap-btn-danger" id="tap-auto-btn" disabled></button>
    <button class="tap-btn tap-btn-icon tap-btn-ghost" id="tap-close-btn" title="">✕</button>
  </div>
</div>

<div class="tap-body">
  <aside class="tap-sidebar">
    <div class="tap-sidebar-scroll">
      <div class="tap-nav-label" id="tap-nav-menu-label"></div>
      <nav class="tap-nav" id="tap-nav">
        <button class="tap-nav-item active" data-tab="overview">
          <span class="tap-nav-icon">◈</span><span class="tap-nav-text" id="tap-nav-overview"></span>
        </button>
        <button class="tap-nav-item" data-tab="notFollowingBack">
          <span class="tap-nav-icon">✕</span><span class="tap-nav-text" id="tap-nav-not"></span><span class="badge" id="badge-not">0</span>
        </button>
        <button class="tap-nav-item" data-tab="mutual">
          <span class="tap-nav-icon">↔</span><span class="tap-nav-text" id="tap-nav-mutual"></span><span class="badge" id="badge-mutual">0</span>
        </button>
        <button class="tap-nav-item" data-tab="fans">
          <span class="tap-nav-icon">★</span><span class="tap-nav-text" id="tap-nav-fans"></span><span class="badge" id="badge-fans">0</span>
        </button>
        <button class="tap-nav-item" data-tab="allFollowers">
          <span class="tap-nav-icon">↓</span><span class="tap-nav-text" id="tap-nav-followers"></span><span class="badge" id="badge-followers">0</span>
        </button>
        <button class="tap-nav-item" data-tab="allFollowing">
          <span class="tap-nav-icon">↑</span><span class="tap-nav-text" id="tap-nav-following"></span><span class="badge" id="badge-following">0</span>
        </button>
      </nav>
    </div>
    <div class="tap-sidebar-stats" id="tap-sidebar-stats">
      <h3 id="tap-summary-label"></h3>
      <div class="tap-mini-stat"><span id="tap-ss-health-label"></span><span id="ss-health">—</span></div>
      <div class="tap-mini-stat"><span id="tap-ss-rate-label"></span><span id="ss-rate">—</span></div>
      <div class="tap-mini-stat"><span id="tap-ss-ratio-label"></span><span id="ss-ratio">—</span></div>
      <div class="tap-mini-stat"><span id="tap-ss-diff-label"></span><span id="ss-diff">—</span></div>
      <div class="tap-mini-stat"><span id="tap-ss-date-label"></span><span id="ss-date">—</span></div>
    </div>
  </aside>

  <div class="tap-main">
    <div class="tap-loading" id="tap-loading">
      <div class="tap-loading-card">
        <div class="tap-spinner-wrap"><div class="tap-spinner"></div></div>
        <h2 id="tap-loading-title"></h2>
        <p id="tap-load-msg"></p>
        <div class="tap-progress-bar"><div class="tap-progress-fill" id="tap-load-bar"></div></div>
        <div class="tap-loading-detail" id="tap-load-detail"></div>
      </div>
    </div>

    <div class="tap-content-scroll" id="tap-content-scroll">
      <div class="tap-dashboard" id="tap-overview">
        <div id="tap-profile-banner"></div>
        <div id="tap-overview-body"></div>
      </div>

      <div class="tap-list-wrap" id="tap-list-wrap">
        <div class="tap-list-header" id="tap-list-header"></div>
        <div class="tap-toolbar" id="tap-toolbar">
          <div class="tap-search-wrap">
            <span class="tap-search-icon"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg></span>
            <input class="tap-search" id="tap-search" />
          </div>
          <select class="tap-select" id="tap-sort"></select>
          <select class="tap-select" id="tap-filter"></select>
          <label class="tap-select-check">
            <input type="checkbox" class="tap-checkbox" id="tap-select-all" /> <span id="tap-select-all-label"></span>
          </label>
          <button class="tap-btn tap-btn-danger" id="tap-bulk-unfollow" disabled></button>
        </div>
        <div class="tap-list-area">
          <div class="tap-table-wrap">
            <table class="tap-table">
              <thead>
                <tr>
                  <th class="col-check"><input type="checkbox" class="tap-checkbox" id="tap-th-check" /></th>
                  <th class="col-user" id="tap-th-user"></th>
                  <th class="col-rel" id="tap-th-rel"></th>
                  <th class="col-type" id="tap-th-type"></th>
                  <th class="col-bool" id="tap-th-follows"></th>
                  <th class="col-bool" id="tap-th-you"></th>
                  <th class="col-id" id="tap-th-id"></th>
                  <th class="col-link" id="tap-th-profile"></th>
                  <th class="col-action" id="tap-th-action"></th>
                </tr>
              </thead>
              <tbody id="tap-tbody"></tbody>
            </table>
          </div>
          <div class="tap-pagination" id="tap-pagination"></div>
        </div>
      </div>
    </div>
  </div>
</div>

<div class="tap-footer-bar">
  <span id="tap-footer-privacy"></span>
  <span class="tap-status" id="tap-footer-status"></span>
</div>
`;

  document.body.appendChild(root);

  const $ = id => document.getElementById(id);

  function applyStaticUI() {
    const set = (id, key) => { const el = $(id); if (el) el.textContent = t(key); };
    set('tap-subtitle', 'appSubtitle');
    set('tap-export-label', 'export');
    set('tap-export-reports-label', 'exportReports');
    set('tap-export-csv-label', 'exportCsv');
    set('tap-exp-report', 'exportReport');
    set('tap-exp-json', 'exportJson');
    set('tap-exp-all', 'exportAll');
    set('tap-exp-not', 'exportNot');
    set('tap-exp-mutual', 'exportMutual');
    set('tap-exp-fans', 'exportFans');
    set('tap-exp-followers', 'exportFollowers');
    set('tap-exp-following', 'exportFollowing');
    set('tap-auto-btn', 'autoClean');
    $('tap-close-btn').title = t('close');
    set('tap-nav-menu-label', 'navMenu');
    set('tap-nav-overview', 'navOverview');
    set('tap-nav-not', 'navNotFollowing');
    set('tap-nav-mutual', 'navMutual');
    set('tap-nav-fans', 'navFans');
    set('tap-nav-followers', 'navFollowers');
    set('tap-nav-following', 'navFollowing');
    set('tap-summary-label', 'summary');
    set('tap-ss-health-label', 'healthScore');
    set('tap-ss-rate-label', 'followBack');
    set('tap-ss-ratio-label', 'ratioTT');
    set('tap-ss-diff-label', 'diffTT');
    set('tap-ss-date-label', 'date');
    set('tap-loading-title', 'loadingTitle');
    set('tap-select-all-label', 'selectAll');
    set('tap-footer-privacy', 'footerPrivacy');
    set('tap-th-user', 'colUser');
    set('tap-th-rel', 'colRel');
    set('tap-th-type', 'colAccount');
    set('tap-th-follows', 'colFollowsYou');
    set('tap-th-you', 'colYouFollow');
    set('tap-th-id', 'colId');
    set('tap-th-profile', 'colProfile');
    set('tap-th-action', 'colAction');
    $('tap-search').placeholder = t('searchPlaceholder');
    const sortOpts = [
      ['username', 'sortUsernameAZ'], ['username-desc', 'sortUsernameZA'],
      ['name', 'sortName'], ['verified', 'sortVerified'],
    ];
    const sortEl = $('tap-sort');
    sortEl.innerHTML = sortOpts.map(([v, k]) => `<option value="${v}">${t(k)}</option>`).join('');
    sortEl.value = sortBy;
    const filterOpts = [['all', 'filterAll'], ['verified', 'filterVerified'], ['private', 'filterPrivate']];
    const filterEl = $('tap-filter');
    filterEl.innerHTML = filterOpts.map(([v, k]) => `<option value="${v}">${t(k)}</option>`).join('');
    filterEl.value = filterBy;
    $('tap-lang-tr').classList.toggle('active', lang === 'tr');
    $('tap-lang-en').classList.toggle('active', lang === 'en');
    const bulkBtn = $('tap-bulk-unfollow');
    if (bulkBtn) bulkBtn.textContent = selectedIds?.size
      ? t('bulkUnfollowN', { n: selectedIds.size }) : t('bulkUnfollow');
  }

  function setLanguage(newLang) {
    if (!I18N[newLang] || newLang === lang) return;
    lang = newLang;
    localStorage.setItem('tap_lang', lang);
    applyStaticUI();
    if (analytics) {
      if (currentTab === 'overview') renderOverview();
      else renderTable();
      updateBadges();
    }
  }

  $('tap-lang-tr').onclick = () => setLanguage('tr');
  $('tap-lang-en').onclick = () => setLanguage('en');

  // ─── State ───
  let analytics = null;
  let currentTab = 'overview';
  let currentPage = 1;
  let searchQuery = '';
  let sortBy = 'username';
  let filterBy = 'all';
  let selectedIds = new Set();
  let autoRunning = false;
  let username = 'profil';

  applyStaticUI();

  $('tap-close-btn').onclick = () => root.remove();

  $('tap-export-btn').onclick = e => {
    e.stopPropagation();
    $('tap-export-menu').classList.toggle('open');
  };
  $('tap-export-menu')?.addEventListener('click', e => e.stopPropagation());
  document.addEventListener('click', () => $('tap-export-menu')?.classList.remove('open'));

  function setLoading(msg, pct, detail) {
    $('tap-load-msg').textContent = msg;
    $('tap-load-bar').style.width = pct + '%';
    $('tap-load-detail').textContent = detail || '';
  }

  function relationshipLabel(r) {
    return { mutual: t('relMutual'), not_following_back: t('relNotFollowing'), fan: t('relFan') }[r] || r;
  }
  function relationshipTag(r) {
    const cls = { mutual: 'tap-tag-mutual', not_following_back: 'tap-tag-not', fan: 'tap-tag-fan' }[r] || '';
    return `<span class="tap-tag ${cls}">${relationshipLabel(r)}</span>`;
  }

  function accountTypeTag(type) {
    const map = {
      verified: ['tap-type-verified', t('accVerified')],
      private: ['tap-type-private', t('accPrivate')],
      public: ['tap-type-public', t('accPublic')],
    };
    const [cls, label] = map[type] || map.public;
    return `<span class="tap-type-tag ${cls}">${label}</span>`;
  }

  function getTabMeta(tab) {
    const keys = {
      notFollowingBack: ['tabNotFollowingTitle', 'tabNotFollowingDesc'],
      mutual: ['tabMutualTitle', 'tabMutualDesc'],
      fans: ['tabFansTitle', 'tabFansDesc'],
      allFollowers: ['tabFollowersTitle', 'tabFollowersDesc'],
      allFollowing: ['tabFollowingTitle', 'tabFollowingDesc'],
    };
    const k = keys[tab];
    return k ? { title: t(k[0]), desc: t(k[1]) } : { title: t('tabList'), desc: '' };
  }

  function renderProfileBanner() {
    const s = analytics.stats;
    const healthColor = s.healthScore >= 70 ? '#30d158' : s.healthScore >= 40 ? '#ff9f0a' : '#ff375f';
    $('tap-profile-banner').innerHTML = `
      <div class="tap-profile-banner">
        <div class="tap-health-ring" style="background:conic-gradient(${healthColor} 0% ${s.healthScore}%, rgba(255,255,255,.08) ${s.healthScore}% 100%)">
          <div class="tap-health-inner">
            <strong>${s.healthScore}</strong>
            <span>${t('score')}</span>
          </div>
        </div>
        <div class="tap-profile-info">
          <h2>@${esc(username)}</h2>
          <p>${t('profileAnalysis')} · ${fmtDate(Date.now())}</p>
          <div class="tap-profile-meta">
            <span class="tap-meta-pill">${t('pillFollowers', { n: fmtNum(s.followers) })}</span>
            <span class="tap-meta-pill">${t('pillFollowing', { n: fmtNum(s.following) })}</span>
            <span class="tap-meta-pill">${t('pillFollowBack', { n: s.followBackRate })}</span>
            <span class="tap-meta-pill">${t('pillRatio', { n: s.ratio })}</span>
            <span class="tap-meta-pill">${t('pillDiff', { n: (s.diff >= 0 ? '+' : '') + fmtNum(s.diff) })}</span>
          </div>
        </div>
        <div class="tap-profile-actions">
          <button class="tap-btn" type="button" id="tap-goto-not">${t('gotoNotFollowing')}</button>
          <button class="tap-btn tap-btn-danger" type="button" id="tap-banner-clean" ${s.notFollowingBack ? '' : 'disabled'}>${t('cleanN', { n: fmtNum(s.notFollowingBack) })}</button>
        </div>
      </div>`;
    const gotoBtn = $('tap-goto-not');
    const cleanBtn = $('tap-banner-clean');
    if (gotoBtn) gotoBtn.onclick = () => switchTab('notFollowingBack');
    if (cleanBtn) cleanBtn.onclick = () => $('tap-auto-btn')?.click();
  }

  function renderPreviewList(users, emptyText) {
    if (!users.length) return `<div class="tap-empty" style="padding:32px"><p>${emptyText}</p></div>`;
    return users.map(u => `
      <div class="tap-preview-item">
        <img src="${esc(u.profilePic)}" alt="" loading="lazy" />
        <div class="info">
          <strong>${esc(u.fullName || u.username)}</strong>
          <small>@${esc(u.username)}${u.isVerified ? ' · ✓' : ''}${u.isPrivate ? ` · ${t('previewPrivate')}` : ''}</small>
        </div>
      </div>`).join('');
  }

  function renderOverview() {
    const s = analytics.stats;
    renderProfileBanner();

    $('tap-overview-body').innerHTML = `
      <div class="tap-section">
        <div class="tap-section-title">${t('sectionStats')}</div>
        <div class="tap-cards">
          <div class="tap-card c-blue"><div class="tap-card-glow"></div><div class="tap-card-top"><div class="tap-card-label">${t('cardFollowers')}</div><div class="tap-card-icon">↓</div></div><div class="tap-card-value">${fmtNum(s.followers)}</div><div class="tap-card-sub">${t('cardFollowersSub', { n: s.mutualRateOfFollowers })}</div></div>
          <div class="tap-card c-purple"><div class="tap-card-glow"></div><div class="tap-card-top"><div class="tap-card-label">${t('cardFollowing')}</div><div class="tap-card-icon">↑</div></div><div class="tap-card-value">${fmtNum(s.following)}</div><div class="tap-card-sub">${t('cardFollowingSub')}</div></div>
          <div class="tap-card c-green"><div class="tap-card-glow"></div><div class="tap-card-top"><div class="tap-card-label">${t('cardMutual')}</div><div class="tap-card-icon">↔</div></div><div class="tap-card-value">${fmtNum(s.mutual)}</div><div class="tap-card-sub">${t('cardMutualSub', { n: s.followBackRate })}</div></div>
          <div class="tap-card c-red"><div class="tap-card-glow"></div><div class="tap-card-top"><div class="tap-card-label">${t('cardNotFollowing')}</div><div class="tap-card-icon">✕</div></div><div class="tap-card-value">${fmtNum(s.notFollowingBack)}</div><div class="tap-card-sub">${t('cardNotFollowingSub', { v: s.verifiedNotFollowing, p: s.privateNotFollowing })}</div></div>
          <div class="tap-card c-orange"><div class="tap-card-glow"></div><div class="tap-card-top"><div class="tap-card-label">${t('cardFans')}</div><div class="tap-card-icon">★</div></div><div class="tap-card-value">${fmtNum(s.fans)}</div><div class="tap-card-sub">${t('cardFansSub', { n: s.fanRate })}</div></div>
          <div class="tap-card c-teal"><div class="tap-card-glow"></div><div class="tap-card-top"><div class="tap-card-label">${t('cardRatio')}</div><div class="tap-card-icon">◈</div></div><div class="tap-card-value">${s.ratio}</div><div class="tap-card-sub">${t('cardRatioSub', { d: (s.diff >= 0 ? '+' : '') + fmtNum(s.diff) })}</div></div>
        </div>
      </div>

      <div class="tap-section">
        <div class="tap-section-title">${t('sectionBreakdown')}</div>
        <div class="tap-breakdown">
          <div class="tap-breakdown-card"><h4>${t('bdNotFollowing')}</h4>
            <div class="tap-breakdown-row"><span>${t('bdVerified')}</span><span>${fmtNum(s.verifiedNotFollowing)}</span></div>
            <div class="tap-breakdown-row"><span>${t('bdPrivate')}</span><span>${fmtNum(s.privateNotFollowing)}</span></div>
            <div class="tap-breakdown-row"><span>${t('bdPublic')}</span><span>${fmtNum(s.publicNotFollowing)}</span></div>
          </div>
          <div class="tap-breakdown-card"><h4>${t('bdFollowers')}</h4>
            <div class="tap-breakdown-row"><span>${t('bdVerified')}</span><span>${fmtNum(s.verifiedFollowers)}</span></div>
            <div class="tap-breakdown-row"><span>${t('bdPrivate')}</span><span>${fmtNum(s.privateFollowers)}</span></div>
            <div class="tap-breakdown-row"><span>${t('bdPublic')}</span><span>${fmtNum(s.publicFollowers)}</span></div>
          </div>
          <div class="tap-breakdown-card"><h4>${t('bdFollowing')}</h4>
            <div class="tap-breakdown-row"><span>${t('bdVerified')}</span><span>${fmtNum(s.verifiedFollowing)}</span></div>
            <div class="tap-breakdown-row"><span>${t('bdPrivate')}</span><span>${fmtNum(s.privateFollowing)}</span></div>
            <div class="tap-breakdown-row"><span>${t('bdPublic')}</span><span>${fmtNum(s.publicFollowing)}</span></div>
          </div>
          <div class="tap-breakdown-card"><h4>${t('bdMutualFan')}</h4>
            <div class="tap-breakdown-row"><span>${t('bdMutualVerified')}</span><span>${fmtNum(s.verifiedMutual)}</span></div>
            <div class="tap-breakdown-row"><span>${t('bdFanVerified')}</span><span>${fmtNum(s.verifiedFans)}</span></div>
            <div class="tap-breakdown-row"><span>${t('healthScore')}</span><span>${s.healthScore}/100</span></div>
          </div>
        </div>
      </div>

      <div class="tap-section">
        <div class="tap-section-title">${t('sectionCharts')}</div>
        <div class="tap-charts">
          <div class="tap-chart-box">
            <h3>${t('chartFollowBack')}</h3>
            <div class="tap-donut-wrap">
              <div class="tap-donut" style="background:conic-gradient(#30d158 0% ${s.followBackRate}%, rgba(255,55,95,.55) ${s.followBackRate}% 100%)">
                <div class="tap-donut-hole">%${s.followBackRate}</div>
              </div>
              <div class="tap-legend">
                <div class="tap-legend-item"><div class="tap-legend-dot" style="background:#30d158"></div> ${t('chartMutual')} <strong>${fmtNum(s.mutual)}</strong></div>
                <div class="tap-legend-item"><div class="tap-legend-dot" style="background:#ff375f"></div> ${t('chartNotFollowingLegend')} <strong>${fmtNum(s.notFollowingBack)}</strong></div>
                <div class="tap-legend-item"><div class="tap-legend-dot" style="background:#52525b"></div> ${t('chartTotalFollowing')} <strong>${fmtNum(s.following)}</strong></div>
              </div>
            </div>
          </div>
          <div class="tap-chart-box">
            <h3>${t('chartDistribution')}</h3>
            <div class="tap-bar-chart">
              ${[
                [t('chartMutual'), s.mutual, 'linear-gradient(90deg,#30d158,#34c759)', false],
                [t('chartNotFollowing'), s.notFollowingBack, 'linear-gradient(90deg,#ff375f,#ff6482)', false],
                [t('chartFans'), s.fans, 'linear-gradient(90deg,#64d2ff,#5ac8fa)', false],
                [t('chartFollowers'), s.followers, 'linear-gradient(90deg,#bf5af2,#5e5ce6)', true],
              ].map(([label, val, grad, full]) => {
                const max = Math.max(s.mutual, s.notFollowingBack, s.fans, s.followers, 1);
                const pct = full ? 100 : (val / max * 100).toFixed(1);
                return `<div class="tap-bar-row"><div class="tap-bar-label">${label}</div><div class="tap-bar-track"><div class="tap-bar-fill" style="width:${pct}%;background:${grad}">${fmtNum(val)}</div></div></div>`;
              }).join('')}
            </div>
          </div>
        </div>
      </div>

      <div class="tap-section">
        <div class="tap-section-title">${t('sectionInsights')}</div>
        <div class="tap-insights">
          ${analytics.insights.map(i => `
            <div class="tap-insight ${i.type}">
              <div class="tap-insight-icon">${i.type === 'good' ? '✓' : i.type === 'warn' ? '!' : 'i'}</div>
              <div><h4>${esc(t(i.titleKey))}</h4><p>${esc(t(i.textKey, i.params))}</p></div>
            </div>`).join('')}
        </div>
      </div>

      <div class="tap-section">
        <div class="tap-section-title">${t('sectionPreview')}</div>
        <div class="tap-preview-grid">
          <div class="tap-preview-box">
            <div class="tap-preview-head">${t('previewNotFollowing')} <span>${t('previewPeople', { n: fmtNum(s.notFollowingBack) })}</span></div>
            <div class="tap-preview-list">${renderPreviewList(analytics.topNotFollowing, t('previewNoNotFollowing'))}</div>
          </div>
          <div class="tap-preview-box">
            <div class="tap-preview-head">${t('previewFans')} <span>${t('previewPeople', { n: fmtNum(s.fans) })}</span></div>
            <div class="tap-preview-list">${renderPreviewList(analytics.topFans, t('previewNoFans'))}</div>
          </div>
        </div>
      </div>`;
  }

  function renderListHeader() {
    const meta = getTabMeta(currentTab);
    const list = filterAndSort(getCurrentList());
    const verified = list.filter(u => u.isVerified).length;
    const priv = list.filter(u => u.isPrivate).length;
    $('tap-list-header').innerHTML = `
      <h2>${meta.title}</h2>
      <p>${meta.desc}</p>
      <div class="tap-list-stats">
        <span class="tap-list-stat-chip">${t('listTotal', { n: fmtNum(getCurrentList().length) })}</span>
        <span class="tap-list-stat-chip">${t('listShowing', { n: fmtNum(list.length) })}</span>
        <span class="tap-list-stat-chip">${t('listVerified', { n: fmtNum(verified) })}</span>
        <span class="tap-list-stat-chip">${t('listPrivate', { n: fmtNum(priv) })}</span>
        ${searchQuery ? `<span class="tap-list-stat-chip">${t('listSearch', { q: esc(searchQuery) })}</span>` : ''}
      </div>`;
  }

  function getCurrentList() {
    if (!analytics) return [];
    const map = {
      notFollowingBack: analytics.notFollowingBack,
      mutual: analytics.mutual,
      fans: analytics.fans,
      allFollowers: analytics.allFollowers,
      allFollowing: analytics.allFollowing,
    };
    return map[currentTab] || [];
  }

  function filterAndSort(list) {
    let result = [...list];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(u =>
        u.username.toLowerCase().includes(q) || u.fullName.toLowerCase().includes(q)
      );
    }
    if (filterBy === 'verified') result = result.filter(u => u.isVerified);
    if (filterBy === 'private') result = result.filter(u => u.isPrivate);

    result.sort((a, b) => {
      if (sortBy === 'verified') return (b.isVerified ? 1 : 0) - (a.isVerified ? 1 : 0);
      if (sortBy === 'name') return a.fullName.localeCompare(b.fullName, 'tr');
      if (sortBy === 'username-desc') return b.username.localeCompare(a.username);
      return a.username.localeCompare(b.username);
    });
    return result;
  }

  function renderTable() {
    renderListHeader();
    const list = filterAndSort(getCurrentList());
    const totalPages = Math.max(1, Math.ceil(list.length / CONFIG.PAGE_SIZE));
    if (currentPage > totalPages) currentPage = totalPages;

    const start = (currentPage - 1) * CONFIG.PAGE_SIZE;
    const pageItems = list.slice(start, start + CONFIG.PAGE_SIZE);

    const tbody = $('tap-tbody');
    if (!pageItems.length) {
      tbody.innerHTML = `<tr><td colspan="9"><div class="tap-empty"><div class="tap-empty-icon">∅</div><p>${t('emptyResults')}</p></div></td></tr>`;
    } else {
      tbody.innerHTML = pageItems.map(u => `
        <tr data-id="${u.id}" class="${u._removed ? 'removed' : ''}">
          <td><input type="checkbox" class="tap-checkbox tap-row-check" data-id="${u.id}" ${selectedIds.has(u.id) ? 'checked' : ''} ${u._removed ? 'disabled' : ''} /></td>
          <td>
            <div class="tap-user-cell">
              <div class="tap-avatar-wrap">
                <div class="tap-avatar-ring"></div>
                <img class="tap-avatar" src="${esc(u.profilePic)}" alt="" loading="lazy" />
              </div>
              <div class="tap-user-info">
                <div class="name">${esc(u.fullName || u.username)} ${u.isVerified ? '<span class="tap-verified">✓</span>' : ''}</div>
                <div class="handle">@${esc(u.username)}</div>
              </div>
            </div>
          </td>
          <td>${relationshipTag(u.relationship)}</td>
          <td>${accountTypeTag(u.accountType)}</td>
          <td><span class="${u.followsYou ? 'tap-bool-yes' : 'tap-bool-no'}">${u.followsYou ? t('yes') : t('no')}</span></td>
          <td><span class="${u.youFollow ? 'tap-bool-yes' : 'tap-bool-no'}">${u.youFollow ? t('yes') : t('no')}</span></td>
          <td><span class="tap-id-cell" title="${esc(u.id)}">${esc(String(u.id).slice(-8))}</span></td>
          <td><a class="tap-link-btn" href="${esc(u.profileUrl)}" target="_blank">↗</a></td>
          <td>${u.youFollow && !u._removed
            ? `<button class="tap-action-btn" data-unfollow="${u.id}">${t('remove')}</button>`
            : u._removed ? `<span class="tap-action-btn done">${t('done')}</span>` : '—'
          }</td>
        </tr>
      `).join('');
    }

    $('tap-pagination').innerHTML = `
      <button class="tap-btn" id="tap-prev" ${currentPage <= 1 ? 'disabled' : ''}>${t('pagePrev')}</button>
      <span>${t('pageInfo', { page: currentPage, total: totalPages, records: fmtNum(list.length) })}</span>
      <button class="tap-btn" id="tap-next" ${currentPage >= totalPages ? 'disabled' : ''}>${t('pageNext')}</button>
    `;

    $('tap-prev')?.addEventListener('click', () => { currentPage--; renderTable(); });
    $('tap-next')?.addEventListener('click', () => { currentPage++; renderTable(); });

    tbody.querySelectorAll('[data-unfollow]').forEach(btn => {
      btn.onclick = async () => {
        btn.disabled = true;
        btn.textContent = t('wait');
        const ok = await unfollowUser(btn.dataset.unfollow);
        if (ok) markRemoved(btn.dataset.unfollow);
        else { btn.textContent = t('error'); btn.disabled = false; }
      };
    });

    tbody.querySelectorAll('.tap-row-check').forEach(cb => {
      cb.onchange = () => {
        if (cb.checked) selectedIds.add(cb.dataset.id);
        else selectedIds.delete(cb.dataset.id);
        updateBulkBtn();
      };
    });

    updateBulkBtn();
  }

  function markRemoved(id) {
    const mark = u => { if (u.id === id) u._removed = true; };
    ['notFollowingBack', 'mutual', 'allFollowing'].forEach(k => analytics[k]?.forEach(mark));
    analytics.allFollowers?.forEach(u => {
      if (u.id === id) { u.youFollow = false; u.relationship = 'fan'; }
    });
    analytics.notFollowingBack = analytics.notFollowingBack.filter(u => u.id !== id);
    analytics.mutual = analytics.mutual.filter(u => u.id !== id);
    analytics.allFollowing = analytics.allFollowing.filter(u => !u._removed || u.id !== id);
    analytics.allFollowing.forEach(u => { if (u.id === id) u._removed = true; });

    analytics.stats.notFollowingBack = analytics.notFollowingBack.length;
    analytics.stats.mutual = analytics.mutual.filter(u => !u._removed).length;
    analytics.stats.following = analytics.allFollowing.filter(u => !u._removed).length;
    analytics.stats.followBackRate = analytics.stats.following
      ? Math.round((analytics.stats.mutual / analytics.stats.following) * 100) : 0;

    updateBadges();
    selectedIds.delete(id);
    $('tap-auto-btn').disabled = analytics.notFollowingBack.length === 0;
    if (currentTab === 'overview') renderOverview();
    else renderTable();
    $('tap-footer-status').textContent = t('unfollowDone', { date: fmtDate(Date.now()) });
  }

  function updateBadges() {
    $('badge-not').textContent = analytics.notFollowingBack.length;
    $('badge-mutual').textContent = analytics.mutual.length;
    $('badge-fans').textContent = analytics.fans.length;
    $('badge-followers').textContent = analytics.allFollowers.length;
    $('badge-following').textContent = analytics.allFollowing.filter(u => !u._removed).length;
    $('ss-health').textContent = analytics.stats.healthScore + '/100';
    $('ss-rate').textContent = '%' + analytics.stats.followBackRate;
    $('ss-ratio').textContent = analytics.stats.ratio;
    $('ss-diff').textContent = (analytics.stats.diff >= 0 ? '+' : '') + fmtNum(analytics.stats.diff);
  }

  function updateBulkBtn() {
    $('tap-bulk-unfollow').disabled = selectedIds.size === 0 || autoRunning;
    $('tap-bulk-unfollow').textContent = selectedIds.size
      ? t('bulkUnfollowN', { n: selectedIds.size }) : t('bulkUnfollow');
  }

  function switchTab(tab) {
    currentTab = tab;
    currentPage = 1;
    selectedIds.clear();
    document.querySelectorAll('.tap-nav-item').forEach(el => {
      el.classList.toggle('active', el.dataset.tab === tab);
    });

    const isOverview = tab === 'overview';
    $('tap-overview').classList.toggle('visible', isOverview);
    $('tap-list-wrap').classList.toggle('visible', !isOverview);
    $('tap-content-scroll').scrollTop = 0;

    if (isOverview) renderOverview();
    else renderTable();
  }

  document.querySelectorAll('.tap-nav-item').forEach(btn => {
    btn.onclick = () => switchTab(btn.dataset.tab);
  });

  $('tap-search').oninput = e => { searchQuery = e.target.value; currentPage = 1; renderTable(); };
  $('tap-sort').onchange = e => { sortBy = e.target.value; renderTable(); };
  $('tap-filter').onchange = e => { filterBy = e.target.value; currentPage = 1; renderTable(); };

  $('tap-select-all').onchange = e => {
    const list = filterAndSort(getCurrentList());
    const start = (currentPage - 1) * CONFIG.PAGE_SIZE;
    const pageItems = list.slice(start, start + CONFIG.PAGE_SIZE);
    pageItems.forEach(u => {
      if (!u._removed && u.youFollow) {
        if (e.target.checked) selectedIds.add(u.id);
        else selectedIds.delete(u.id);
      }
    });
    renderTable();
  };

  async function runBulkUnfollow(ids) {
    autoRunning = true;
    $('tap-auto-btn').disabled = true;
    $('tap-bulk-unfollow').disabled = true;
    let done = 0;
    const total = ids.length;

    for (let i = 0; i < ids.length; i += CONFIG.BATCH_SIZE) {
      const batch = ids.slice(i, i + CONFIG.BATCH_SIZE);
      $('tap-footer-status').textContent = t('bulkProgress', { done, total, batch: batch.length });

      for (const id of batch) {
        const ok = await unfollowUser(id);
        if (ok) { markRemoved(id); done++; }
        await sleep(CONFIG.ITEM_DELAY);
      }

      if (i + CONFIG.BATCH_SIZE < ids.length) {
        $('tap-footer-status').textContent = t('bulkWait', { sec: CONFIG.BATCH_DELAY / 1000, done, total });
        await sleep(CONFIG.BATCH_DELAY);
      }
    }

    autoRunning = false;
    $('tap-auto-btn').disabled = analytics.notFollowingBack.length === 0;
    $('tap-footer-status').textContent = t('bulkComplete', { n: done, date: fmtDate(Date.now()) });
    alert(t('bulkAlert', { n: done }));
    if (Notification.permission === 'granted') {
      new Notification(t('notifyTitle'), { body: t('notifyBody', { n: done }) });
    }
  }

  $('tap-bulk-unfollow').onclick = () => {
    if (!selectedIds.size) return;
    if (!confirm(t('bulkConfirm', { n: selectedIds.size }))) return;
    runBulkUnfollow([...selectedIds]);
  };

  $('tap-auto-btn').onclick = () => {
    const ids = analytics.notFollowingBack.map(u => u.id);
    if (!ids.length) return;
    if (!confirm(t('autoConfirm', { n: ids.length, sec: CONFIG.BATCH_DELAY / 1000 }))) return;
    runBulkUnfollow(ids);
  };

  $('tap-export-menu').querySelectorAll('[data-export]').forEach(btn => {
    btn.onclick = e => {
      e.stopPropagation();
      const type = btn.dataset.export;
      const ts = new Date().toISOString().slice(0, 10);
      const exports = {
        'report': () => downloadFile(buildReport(analytics, username), `threads-rapor-${username}-${ts}.txt`, 'text/plain;charset=utf-8'),
        'csv-all': () => {
          const all = [...analytics.allFollowers, ...analytics.notFollowingBack.filter(u => !analytics.allFollowers.find(f => f.id === u.id))];
          downloadFile(usersToCSV(all), `threads-tum-veriler-${username}-${ts}.csv`, 'text/csv;charset=utf-8');
        },
        'csv-not': () => downloadFile(usersToCSV(analytics.notFollowingBack), `threads-takip-etmeyen-${username}-${ts}.csv`, 'text/csv;charset=utf-8'),
        'csv-mutual': () => downloadFile(usersToCSV(analytics.mutual), `threads-karsilikli-${username}-${ts}.csv`, 'text/csv;charset=utf-8'),
        'csv-fans': () => downloadFile(usersToCSV(analytics.fans), `threads-fanlar-${username}-${ts}.csv`, 'text/csv;charset=utf-8'),
        'csv-followers': () => downloadFile(usersToCSV(analytics.allFollowers), `threads-takipciler-${username}-${ts}.csv`, 'text/csv;charset=utf-8'),
        'csv-following': () => downloadFile(usersToCSV(analytics.allFollowing.filter(u => !u._removed)), `threads-takip-edilen-${username}-${ts}.csv`, 'text/csv;charset=utf-8'),
        'json': () => downloadFile(JSON.stringify({ username, analyzedAt: new Date().toISOString(), stats: analytics.stats, mutual: analytics.mutual, notFollowingBack: analytics.notFollowingBack, fans: analytics.fans, allFollowers: analytics.allFollowers, allFollowing: analytics.allFollowing }, null, 2), `threads-veri-${username}-${ts}.json`, 'application/json'),
      };
      exports[type]?.();
      $('tap-export-menu').classList.remove('open');
      $('tap-footer-status').textContent = t('exportDone', { name: btn.textContent.trim(), date: fmtDate(Date.now()) });
    };
  });

  // ─── Load data ───
  try {
    setLoading(t('loadingFollowers'), 5, t('loadingDefault'));
    const profileMeta = await resolveTargetProfile();
    username = profileMeta.username;

    const progressText = ({ typeLabel, count, page, expected }) => expected
      ? t('fetchProgress', { current: fmtNum(count), expected: fmtNum(expected), type: typeLabel })
      : t('fetchProgressUnknown', { current: fmtNum(count), type: typeLabel, page });

    setLoading(t('loadingFollowers'), 10, `@${username}`);
    const followersResult = await fetchList('followers', profileMeta.id, ({ typeLabel, count, page, expected }) => {
      setLoading(t('loadingFollowers'), Math.min(10 + page * 7, 45), progressText({ typeLabel, count, page, expected }));
    }, profileMeta.followerCount);

    setLoading(t('loadingFollowing'), 50, t('loadFollowersDone', { count: fmtNum(followersResult.users.length) }));
    setLoading(t('loadingFollowing'), 52, t('loadingFollowingBootstrap'));
    const followingResult = await fetchList('following', profileMeta.id, ({ typeLabel, count, page, expected, method }) => {
      const detail = method === 'capture'
        ? t('loadingFollowingCapture', { current: fmtNum(count), expected: fmtNum(expected || profileMeta.followingCount || count) })
        : progressText({ typeLabel, count, page, expected });
      setLoading(t('loadingFollowing'), Math.min(50 + page * 7, 92), detail);
    }, profileMeta.followingCount, username);

    setLoading(t('loadingAnalyze'), 95, t('loadingCalc'));
    await sleep(300);

    const followers = followersResult.users;
    const following = followingResult.users;
    analytics = analyzeData(followers, following, profileMeta);

    $('tap-subtitle').textContent = `@${username} — ${fmtDate(Date.now())}`;
    $('tap-loading').classList.add('hidden');
    $('tap-content-scroll').classList.add('ready');
    $('ss-date').textContent = new Date().toLocaleDateString(locale());

    updateBadges();
    $('tap-auto-btn').disabled = analytics.notFollowingBack.length === 0;
    switchTab('overview');

    const followingStatus = profileMeta.followingCount && following.length < profileMeta.followingCount * 0.95
      ? t('fetchIncomplete', { fetched: fmtNum(following.length), expected: fmtNum(profileMeta.followingCount), type: t('typeFollowing') })
      : t('fetchComplete', { n: fmtNum(following.length), type: t('typeFollowing') });

    $('tap-footer-status').textContent = t('analysisDone', {
      followers: fmtNum(analytics.stats.followers),
      following: fmtNum(analytics.stats.following),
      not: fmtNum(analytics.stats.notFollowingBack),
    }) + ' · ' + followingStatus;
    console.log('[Threads Analytics Pro]', { profileMeta, followersPages: followersResult.pages, followingPages: followingResult.pages, analytics });
  } catch (err) {
    $('tap-loading').innerHTML = `
      <div class="tap-loading-card">
        <div class="tap-empty-icon" style="margin-bottom:20px">!</div>
        <h2 style="color:#ff6b8a;margin-bottom:8px">${t('errTitle')}</h2>
        <p style="color:var(--text-muted);max-width:360px;line-height:1.5">${esc(err.message)}</p>
        <button class="tap-btn tap-btn-primary" style="margin-top:24px" onclick="document.getElementById('threads-analytics-pro').remove()">${t('close')}</button>
      </div>
    `;
    console.error('[Threads Analytics Pro]', err);
  }
})();

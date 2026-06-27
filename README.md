# Threads Analytics Pro

**Threads takip ilişkileri analiz ve temizleme aracı**  
**Threads follow relationship analytics & cleanup tool**

> Bu proje **[dijitaldanismanin.com](https://dijitaldanismanin.com)** tarafından hazırlanmıştır.  
> This project was prepared by **[dijitaldanismanin.com](https://dijitaldanismanin.com)**.

---

## İçindekiler / Table of Contents

| Türkçe | English |
|--------|---------|
| [Genel Bakış](#genel-bakış) | [Overview](#overview-en) |
| [Özellikler](#özellikler) | [Features](#features-en) |
| [Gereksinimler](#gereksinimler) | [Requirements](#requirements-en) |
| [Kurulum ve Kullanım](#kurulum-ve-kullanım) | [Installation & Usage](#installation--usage-en) |
| [Arayüz Rehberi](#arayüz-rehberi) | [UI Guide](#ui-guide-en) |
| [Kategoriler](#kategoriler) | [Categories](#categories-en) |
| [Dışa Aktarma](#dışa-aktarma) | [Export](#export-en) |
| [Otomatik Temizleme](#otomatik-temizleme) | [Auto Cleanup](#auto-cleanup-en) |
| [Dil Desteği](#dil-desteği) | [Language Support](#language-support-en) |
| [Gizlilik](#gizlilik) | [Privacy](#privacy-en) |
| [Yapılandırma](#yapılandırma) | [Configuration](#configuration-en) |
| [Sorun Giderme](#sorun-giderme) | [Troubleshooting](#troubleshooting-en) |
| [SSS](#sss) | [FAQ](#faq-en) |
| [Uyarılar](#uyarılar) | [Warnings](#warnings-en) |

---

# Türkçe

## Genel Bakış

**Threads Analytics Pro**, [threads.com](https://www.threads.com) üzerinde tarayıcı oturumunuzu kullanarak takipçi ve takip listelerinizi analiz eden, **kimin sizi takip etmediğini** tespit eden ve toplu takipten çıkarma işlemlerini güvenli aralıklarla otomatikleştiren profesyonel bir **tarayıcı konsol aracıdır**.

Kurulum gerektirmez. Tek bir JavaScript dosyasını (`threads-takip-temizleyici.js`) tarayıcı konsoluna yapıştırmanız yeterlidir. Tam ekran modern bir analiz paneli açılır; tüm veriler **yalnızca sizin tarayıcınızda** işlenir.

### Ne işe yarar?

- Takip ettiğiniz ama **sizi takip etmeyen** hesapları bulur
- **Karşılıklı takip** (mutual) ilişkilerini listeler
- Sizi takip eden ama sizin takip etmediğiniz **fan** hesaplarını gösterir
- Takip/takipçi oranı, sağlık skoru ve detaylı istatistikler sunar
- CSV, JSON ve TXT raporları indirmenizi sağlar
- Tek tek veya toplu **takipten çıkarma** yapar

---

## Özellikler

### Analiz ve istatistikler

| Özellik | Açıklama |
|---------|----------|
| **Sağlık skoru (0–100)** | Takip geri dönüş oranı ve takip/takipçi dengesine göre hesaplanır |
| **6 istatistik kartı** | Takipçi, takip, karşılıklı, takip etmeyen, fan, oran |
| **Hesap dağılımı** | Doğrulanmış, gizli ve açık hesap sayıları (kategori bazlı) |
| **Grafikler** | Donut (geri dönüş oranı) ve bar (ilişki dağılımı) |
| **Akıllı öneriler** | Düşük geri dönüş, yüksek oran, temiz liste vb. uyarılar |
| **Hızlı önizleme** | Takip etmeyenler ve fanlar için ilk 8 kayıt |

### Liste ve filtreleme

- 5 ayrı sekme: Takip etmeyen, karşılıklı, fanlar, tüm takipçiler, tüm takip edilenler
- Kullanıcı adı / isim **arama**
- **Sıralama:** A-Z, Z-A, isim, doğrulanmış önce
- **Filtre:** Tümü, doğrulanmış, gizli hesaplar
- Sayfalama (25 kayıt/sayfa)
- Profil fotoğrafı, doğrulanmış rozeti, hesap tipi, kullanıcı ID

### Takipten çıkarma

- **Tek tek** çıkarma (satır bazlı)
- **Toplu seçim** ve seçilenleri çıkarma
- **Otomatik temizleme:** 10’lu gruplar, 5 saniye ara (yapılandırılabilir)
- İşlem sonunda tarayıcı bildirimi ve durum mesajı

### Dışa aktarma

- Tam TXT raporu
- JSON (tüm ham veri)
- CSV: tüm veriler, takip etmeyenler, karşılıklı, fanlar, takipçiler, takip edilenler

### Dil ve arayüz

- **Türkçe / İngilizce** (TR | EN geçişi)
- Tercih `localStorage` ile kalıcı
- Modern glassmorphism arayüz, tam ekran panel
- Mobil uyumlu sidebar (dar ikon modu)

---

## Gereksinimler

| Gereksinim | Detay |
|------------|-------|
| **Tarayıcı** | Google Chrome, Microsoft Edge veya Chromium tabanlı tarayıcı (önerilir) |
| **Hesap** | [threads.com](https://www.threads.com) üzerinde **giriş yapılmış** oturum |
| **Dosya** | `threads-takip-temizleyici.js` |
| **İnternet** | Liste çekme sırasında aktif bağlantı |
| **Kurulum** | Gerekmez — eklenti veya sunucu yok |

---

## Kurulum ve Kullanım

### Adım 1 — Giriş yapın

1. [https://www.threads.com](https://www.threads.com) adresine gidin
2. Kendi hesabınızla **giriş yapın**

### Adım 2 — Profilinize gidin

Kendi profil sayfanızı açın, örneğin:

```
https://www.threads.com/@kullaniciadiniz
```

### Adım 3 — Geliştirici konsolunu açın

| İşletim sistemi | Kısayol |
|-----------------|---------|
| Windows / Linux | `F12` veya `Ctrl + Shift + J` |
| macOS | `Cmd + Option + J` |

**Console** sekmesine geçin.

### Adım 4 — Scripti çalıştırın

1. `threads-takip-temizleyici.js` dosyasını bir metin editöründe açın
2. **Tüm içeriği** kopyalayın (`Ctrl+A` → `Ctrl+C`)
3. Konsola yapıştırın (`Ctrl+V`)
4. **Enter** tuşuna basın

> Chrome “Bu kodu yapıştırmak istediğinizden emin misiniz?” uyarısı verebilir. Bu sizin çalıştırdığınız kendi scriptinizdir; onaylayabilirsiniz.

### Adım 5 — Analizi bekleyin

Panel açılır; takipçi ve takip listeleri otomatik çekilir. Liste büyüklüğüne göre birkaç dakika sürebilir. **Sekmeyi kapatmayın.**

### Adım 6 — Sonuçları inceleyin

- **Genel Bakış:** özet istatistikler ve grafikler
- Sol menüden kategorilere geçin
- **Dışa Aktar** ile rapor indirin
- Gerekirse **Otomatik Temizle** veya tek tek **Çıkar** kullanın

---

## Arayüz Rehberi

```
┌─────────────────────────────────────────────────────────────┐
│  @ Logo   Threads Analytics Pro          TR|EN  Export  X  │
├──────────┬──────────────────────────────────────────────────┤
│  Menü    │  Profil banner · Sağlık skoru · Meta pill'ler   │
│          │  ─────────────────────────────────────────────  │
│  Genel   │  İstatistik kartları · Dağılım · Grafikler      │
│  Takip   │  Öneriler · Hızlı önizleme                      │
│  Etmeyen │  ─── veya liste görünümü ───                    │
│  ...     │  Arama · Sıralama · Filtre · Tablo · Sayfalama  │
├──────────┴──────────────────────────────────────────────────┤
│  Gizlilik mesajı                          Durum / bildirim │
└─────────────────────────────────────────────────────────────┘
```

### Üst çubuk

| Eleman | İşlev |
|--------|-------|
| **TR / EN** | Dil değiştirme |
| **Dışa Aktar** | TXT, JSON, CSV indirme menüsü |
| **Otomatik Temizle** | Tüm takip etmeyenleri batch halinde çıkarır |
| **✕** | Paneli kapatır |

### Sol sidebar — Özet

- Sağlık skoru
- Geri dönüş oranı (%)
- Takip / Takipçi oranı
- Fark (Takip − Takipçi)
- Analiz tarihi

---

## Kategoriler

| Kategori | Anlamı |
|----------|--------|
| **Takip Etmeyen** | Siz onları takip ediyorsunuz, onlar sizi **takip etmiyor** → temizlik adayı |
| **Karşılıklı** | İkiniz de birbirinizi takip ediyorsunuz |
| **Fanlar** | Onlar sizi takip ediyor, siz onları **takip etmiyorsunuz** |
| **Tüm Takipçiler** | Sizi takip eden herkes |
| **Takip Edilenler** | Sizin takip ettiğiniz herkes |

### İlişki etiketleri (tabloda)

| Etiket | Açıklama |
|--------|----------|
| Karşılıklı | Mutual follow |
| Takip Etmiyor | You follow, they don't |
| Fan | They follow, you don't |

### Hesap tipleri

| Tip | Açıklama |
|-----|----------|
| Doğrulanmış | Mavi tikli hesap |
| Gizli | Private hesap |
| Açık | Herkese açık hesap |

---

## Dışa Aktarma

**Dışa Aktar** menüsünden:

| Dosya | İçerik |
|-------|--------|
| `threads-rapor-{kullanici}-{tarih}.txt` | Tam metin raporu — özet + tüm listeler |
| `threads-veri-{kullanici}-{tarih}.json` | JSON — stats + tüm kategoriler |
| `threads-takip-etmeyen-....csv` | Sadece takip etmeyenler |
| `threads-karsilikli-....csv` | Karşılıklı takip |
| `threads-fanlar-....csv` | Fanlar |
| `threads-takipciler-....csv` | Tüm takipçiler |
| `threads-takip-edilen-....csv` | Tüm takip edilenler |
| `threads-tum-veriler-....csv` | Birleşik veri seti |

CSV dosyaları UTF-8 BOM ile kaydedilir; Excel’de Türkçe karakterler düzgün açılır.

---

## Otomatik Temizleme

**Otomatik Temizle** butonu, **takip etmeyen** kategorisindeki tüm hesapları sırayla takipten çıkarır.

### Varsayılan davranış

| Ayar | Değer |
|------|-------|
| Batch boyutu | 10 kişi |
| Batch arası bekleme | 5 saniye |
| Kişi başı gecikme | 800 ms |

Onay penceresinde toplam kişi sayısı gösterilir. İşlem bitince alert ve (izin verildiyse) masaüstü bildirimi gelir.

> Agresif kullanım Threads tarafından geçici kısıtlamaya yol açabilir. Varsayılan değerler güvenli kullanım için ayarlanmıştır.

---

## Dil Desteği

- Sağ üst **TR | EN** düğmeleri
- İlk açılış: tarayıcı dili Türkçe ise TR, aksi halde EN
- Tercih `localStorage` anahtarı: `tap_lang`
- Dil değişince menü, tablolar, grafikler ve raporlar anında güncellenir
- Tarih/sayı formatları: `tr-TR` / `en-US`

---

## Gizlilik

| Konu | Durum |
|------|-------|
| Veri nerede işlenir? | Yalnızca tarayıcınızda |
| Sunucuya gönderim | **Yok** — harici API veya backend yok |
| Veri saklama | Script kapanınca bellekten silinir (dil tercihi hariç) |
| Kimlik bilgileri | Mevcut threads.com oturum çerezleriniz kullanılır; script şifre istemez |

---

## Yapılandırma

`threads-takip-temizleyici.js` dosyasının başındaki `CONFIG` nesnesini düzenleyebilirsiniz:

```javascript
const CONFIG = {
  BATCH_SIZE: 10,      // Otomatik temizlemede her seferde kaç kişi
  BATCH_DELAY: 5000,   // Batch sonrası bekleme (ms)
  ITEM_DELAY: 800,     // Kişi başı gecikme (ms)
  FETCH_DELAY: 400,    // API sayfa istekleri arası (ms)
  PAGE_SIZE: 25,       // Tablo sayfa boyutu
};
```

| Parametre | Artırılırsa | Azaltılırsa |
|-----------|-------------|-------------|
| `BATCH_SIZE` | Daha hızlı temizlik, daha yüksek risk | Daha yavaş, daha güvenli |
| `BATCH_DELAY` | Daha güvenli | Daha hızlı |
| `FETCH_DELAY` | API’ye daha az yük | Liste daha hızlı yüklenir |
| `PAGE_SIZE` | Sayfada daha çok satır | Daha az satır |

---

## Sorun Giderme

| Sorun | Çözüm |
|-------|-------|
| “Giriş yapmanız gerekiyor” | threads.com’da oturum açık olduğundan emin olun; sayfayı yenileyin |
| Liste gelmiyor / API hatası | Profilinizde Takipçiler veya Takip modalını bir kez açıp kapatın; scripti tekrar çalıştırın |
| Takipten çıkarma başarısız | Birkaç saniye bekleyip tekrar deneyin; oturum süresi dolmuş olabilir |
| Panel açılmıyor | Konsolda kırmızı hata var mı kontrol edin; scriptin tamamını kopyaladığınızdan emin olun |
| Çok yavaş yükleme | Normal — binlerce kayıt sayfa sayfa çekilir; sekmeyi açık bırakın |
| Dil değişmiyor | Sayfayı yenileyip scripti tekrar çalıştırın |

---

## SSS

**Bu resmi bir Threads aracı mı?**  
Hayır. Meta / Threads ile resmi bağlantısı yoktur. Tarayıcı oturumunuz üzerinden threads.com API’sini kullanan bağımsız bir konsol aracıdır.

**Mobil telefonda çalışır mı?**  
Mobil tarayıcılarda geliştirici konsolu sınırlıdır. Masaüstü Chrome veya Edge önerilir.

**Hesabım banlanır mı?**  
Toplu işlemler risk taşır. Varsayılan gecikmeleri kullanın; günde çok büyük hacimlerden kaçının.

**Verilerim kaydedilir mi?**  
Hayır. Yalnızca indirdiğiniz CSV/JSON/TXT dosyaları cihazınızda kalır.

**Başka hesabı analiz edebilir miyim?**  
Script giriş yaptığınız hesabın (`ds_user_id` çerezi) verilerini çeker. Başka hesap için o hesapla giriş yapmanız gerekir.

---

## Uyarılar

- Bu araç **eğitim ve kişisel hesap yönetimi** amacıyla sunulmuştur.
- Threads kullanım şartlarına uygun hareket etmek **kullanıcının sorumluluğundadır**.
- Toplu takipten çıkarma işlemleri hesap kısıtlaması riski taşıyabilir.
- **dijitaldanismanin.com** ve geliştiriciler, yanlış veya aşırı kullanımdan doğabilecek hesap sorunlarından sorumlu tutulamaz.

---

---

# English

## Overview {#overview-en}

**Threads Analytics Pro** is a professional **browser console tool** that uses your [threads.com](https://www.threads.com) session to analyze follower and following lists, detect **who does not follow you back**, and automate unfollow actions with safe delays.

No installation required. Paste a single JavaScript file (`threads-takip-temizleyici.js`) into the browser console. A full-screen analytics dashboard opens; all data is processed **only in your browser**.

### What does it do?

- Finds accounts you follow who **do not follow you back**
- Lists **mutual** follow relationships
- Shows **fans** (they follow you, you don't follow them)
- Provides follow/follower ratio, health score, and detailed statistics
- Lets you download CSV, JSON, and TXT reports
- Supports single and bulk **unfollow**

---

## Features {#features-en}

### Analytics & statistics

| Feature | Description |
|---------|-------------|
| **Health score (0–100)** | Based on follow-back rate and follow/follower balance |
| **6 stat cards** | Followers, following, mutual, not following back, fans, ratio |
| **Account breakdown** | Verified, private, and public counts per category |
| **Charts** | Donut (follow-back rate) and bar (relationship distribution) |
| **Smart insights** | Warnings for low follow-back, high ratio, clean list, etc. |
| **Quick preview** | First 8 records for non-followers and fans |

### Lists & filtering

- 5 tabs: Not following back, mutual, fans, all followers, all following
- **Search** by username or display name
- **Sort:** A-Z, Z-A, name, verified first
- **Filter:** All, verified, private accounts
- Pagination (25 rows/page)
- Profile photo, verified badge, account type, user ID

### Unfollow actions

- **Single** unfollow per row
- **Bulk select** and unfollow selected
- **Auto cleanup:** batches of 10, 5-second delay (configurable)
- Browser notification and status message when done

### Export

- Full TXT report
- JSON (all raw data)
- CSV: all data, non-followers, mutual, fans, followers, following

### Language & UI

- **Turkish / English** (TR | EN toggle)
- Preference saved in `localStorage`
- Modern glassmorphism full-screen panel
- Mobile-friendly sidebar (compact icon mode)

---

## Requirements {#requirements-en}

| Requirement | Details |
|-------------|---------|
| **Browser** | Google Chrome, Microsoft Edge, or Chromium-based browser (recommended) |
| **Account** | **Logged-in** session on [threads.com](https://www.threads.com) |
| **File** | `threads-takip-temizleyici.js` |
| **Internet** | Active connection while fetching lists |
| **Installation** | None — no extension or server needed |

---

## Installation & Usage {#installation--usage-en}

### Step 1 — Log in

1. Go to [https://www.threads.com](https://www.threads.com)
2. **Log in** with your account

### Step 2 — Open your profile

Open your profile page, for example:

```
https://www.threads.com/@yourusername
```

### Step 3 — Open Developer Console

| OS | Shortcut |
|----|----------|
| Windows / Linux | `F12` or `Ctrl + Shift + J` |
| macOS | `Cmd + Option + J` |

Switch to the **Console** tab.

### Step 4 — Run the script

1. Open `threads-takip-temizleyici.js` in a text editor
2. **Copy all content** (`Ctrl+A` → `Ctrl+C`)
3. Paste into the console (`Ctrl+V`)
4. Press **Enter**

> Chrome may warn “Don't paste code you don't understand.” This is your own script; you may confirm.

### Step 5 — Wait for analysis

The panel opens and lists are fetched automatically. Large lists may take several minutes. **Do not close the tab.**

### Step 6 — Review results

- **Overview:** summary stats and charts
- Use the left menu to switch categories
- **Export** to download reports
- Use **Auto Clean** or **Remove** as needed

---

## UI Guide {#ui-guide-en}

### Top bar

| Element | Function |
|---------|----------|
| **TR / EN** | Switch language |
| **Export** | Download TXT, JSON, CSV |
| **Auto Clean** | Unfollow all non-followers in batches |
| **✕** | Close panel |

### Left sidebar — Summary

- Health score
- Follow-back rate (%)
- Following / Followers ratio
- Difference (Following − Followers)
- Analysis date

---

## Categories {#categories-en}

| Category | Meaning |
|----------|---------|
| **Not Following** | You follow them, they **don't follow you** → cleanup candidates |
| **Mutual** | You both follow each other |
| **Fans** | They follow you, you **don't follow them** |
| **All Followers** | Everyone who follows you |
| **Following** | Everyone you follow |

---

## Export {#export-en}

From the **Export** menu:

| File | Content |
|------|---------|
| `threads-rapor-{user}-{date}.txt` | Full text report |
| `threads-veri-{user}-{date}.json` | JSON with stats + all categories |
| Category-specific `.csv` files | Filtered lists per category |

CSV files use UTF-8 BOM for proper Excel compatibility.

---

## Auto Cleanup {#auto-cleanup-en}

The **Auto Clean** button unfollows all accounts in the **not following back** category.

### Default behavior

| Setting | Value |
|---------|-------|
| Batch size | 10 users |
| Delay between batches | 5 seconds |
| Per-user delay | 800 ms |

> Aggressive use may trigger temporary Threads restrictions. Default values are tuned for safer use.

---

## Language Support {#language-support-en}

- **TR | EN** buttons in the top bar
- First launch: TR if browser language is Turkish, else EN
- Preference key: `tap_lang` in `localStorage`
- UI, tables, charts, and reports update instantly on switch
- Date/number formats: `tr-TR` / `en-US`

---

## Privacy {#privacy-en}

| Topic | Status |
|-------|--------|
| Where is data processed? | Only in your browser |
| External servers | **None** |
| Data retention | Cleared when panel closes (except language preference) |
| Credentials | Uses existing threads.com session cookies; no password prompt |

---

## Configuration {#configuration-en}

Edit the `CONFIG` object at the top of `threads-takip-temizleyici.js`:

```javascript
const CONFIG = {
  BATCH_SIZE: 10,      // Users per auto-clean batch
  BATCH_DELAY: 5000,   // Delay after each batch (ms)
  ITEM_DELAY: 800,     // Delay per unfollow (ms)
  FETCH_DELAY: 400,    // Delay between API pages (ms)
  PAGE_SIZE: 25,       // Table rows per page
};
```

---

## Troubleshooting {#troubleshooting-en}

| Issue | Solution |
|-------|----------|
| “Please log in” | Ensure you're logged in on threads.com; refresh the page |
| List fetch error | Open Followers/Following modal once, then rerun the script |
| Unfollow fails | Wait and retry; session may have expired |
| Panel won't open | Check console for errors; copy the full script |
| Slow loading | Normal for large lists; keep the tab open |

---

## FAQ {#faq-en}

**Is this an official Threads tool?**  
No. It is an independent console tool using your browser session. Not affiliated with Meta/Threads.

**Does it work on mobile?**  
Mobile dev tools are limited. Desktop Chrome or Edge is recommended.

**Can my account get banned?**  
Bulk actions carry risk. Use default delays; avoid very high daily volumes.

**Is my data stored?**  
No. Only files you explicitly download are saved on your device.

---

## Warnings {#warnings-en}

- This tool is provided for **education and personal account management**.
- Compliance with Threads Terms of Use is **the user's responsibility**.
- Bulk unfollowing may risk account restrictions.
- **dijitaldanismanin.com** and developers are not liable for account issues from misuse.

---

## Dosya yapısı / File structure

```
kod/
├── threads-takip-temizleyici.js   # Ana script / Main script
└── README.md                      # Bu dosya / This file
```

---

## Hakkında / About

| | |
|---|---|
| **Proje** | Threads Analytics Pro |
| **Geliştirici** | [dijitaldanismanin.com](https://dijitaldanismanin.com) |
| **Platform** | threads.com (browser console) |
| **Diller** | Türkçe, English |
| **Lisans** | Kişisel kullanım — ticari kullanım için dijitaldanismanin.com ile iletişime geçin |

---

<p align="center">
  <strong>dijitaldanismanin.com</strong> tarafından hazırlanmıştır<br>
  Prepared by <strong>dijitaldanismanin.com</strong>
</p>

<p align="center">
  <a href="https://dijitaldanismanin.com">dijitaldanismanin.com</a>
</p>

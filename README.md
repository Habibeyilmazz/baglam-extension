# Bağlam · İngilizce–Türkçe kişisel sözlük

Bilmediğin kelimeyi çevir; karşılaştığın cümle, kaynak ve kendi notunla sakla. Aynı kelimenin farklı kullanımları biriktikçe sana ait bir İngilizce–Türkçe sözlük oluşsun.

**[Son sürümü indir](https://github.com/Habibeyilmazz/baglam-extension/releases/latest)** · [English](README.en.md) · [Gizlilik](PRIVACY.md) · [MIT lisansı](LICENSE)

## Ne yapar?

- YouTube, web siteleri, Google Scholar, Archive.org ve makale/PDF okurken ikondan aç; kelimeyi yazıp **Enter** ile çevir. Sayfada kelime seçmek zorunlu değil.
- Seçili kelime için **sağ tık → Bağlam** ile sayfa içinde bir panel aç.
- Erişilebilen cümleyi, sayfa başlığını, bağlantıyı, video zamanını ve altyazıyı kaydet. Eksik cümleyi elle ekleyebilirsin.
- **Cümle ve not ekle** alanından kendi notunu yaz; **Sözlüğüme kaydet** ile sakla. Türkçe karşılık yoksa önce çevrilir, sonra kaydedilir.
- ↗ ile ayrı pencere açıp okurken veya video izlerken sözlüğü açık tut.
- Kelime, çeviri, cümle ve notlarda ara; kayıtları düzenle, “öğrendim” diye işaretle.
- JSON yedeğiyle sözlüğünü taşı; Markdown çıktısını Obsidian’a ekle.

Hesap, API anahtarı, derleme veya kendi sunucunu kurman gerekmez. Arayüz Türkçedir. Çeviri MyMemory tarafından sağlanır; sözcük karşılığı bağlamdan bağımsız bir öneridir ve düzenlenebilir.

## Chrome kurulumu

1. [Releases](https://github.com/Habibeyilmazz/baglam-extension/releases/latest) bölümündeki `baglam-extension-v….zip` paketini indir ve aç.
2. Chrome’da `chrome://extensions` adresine git; **Geliştirici modu**nu aç.
3. **Paketlenmemiş öğe yükle / Load unpacked** düğmesine bas. İçinde doğrudan `manifest.json` bulunan klasörü seç.
4. Yapboz menüsünden **Bağlam**’ı araç çubuğuna sabitle.

Kaynak kodu klonladıysan yüklenecek klasör `extension/`. Kurulumdan sonra bu klasörü yerinde tut.

**Güncelleme:** Yeni dosyaları aynı klasöre koy → `chrome://extensions` → Bağlam kartında **↻ Yeniden yükle** → açık web sayfasını yenile. Eklentiyi kaldırman gerekmez; aynı kurulumun yerel sözlüğü korunur.

## Safari · macOS

Safari için standart Manifest V3 WebExtension dosyaları ve bir Xcode paketleme yardımcısı sağlanır. **Safari’de uçtan uca çalışma testi henüz yapılmadı.**

Yeni Safari sürümlerinde hızlı deneme:

1. **Safari → Ayarlar → İleri Düzey → Web geliştiricileri için özellikleri göster** seçeneğini aç.
2. **Ayarlar → Geliştirici → Geçici Uzantı Ekle / Add Temporary Extension** yolunu kullan.
3. Sürüm ZIP’ini veya `extension/` klasörünü seç; Safari’nin kendi doğrulamasını tamamla.
4. **Uzantılar** bölümünden Bağlam’ı ve kullanacağın sayfa için erişimi etkinleştir.

Apple’a göre geçici uzantı Safari kapandığında veya 24 saat sonra kaldırılır. Bu süre bitmeden JSON yedeği al; yeniden kurulumda kayıtların korunacağını varsayma. Eski Safari’de bu seçenek yoksa Xcode gerekir.

Kalıcı uygulama paketi için tam Xcode ile proje klasöründe:

```sh
zsh scripts/safari.command
```

Üretilen `safari-project/` içindeki projeyi Xcode’da aç; kendi imzalama takımını seçip macOS hedefini çalıştır. Özel bundle identifier için `BAGLAM_BUNDLE_IDENTIFIER` ortam değişkenini kullanabilirsin. İmzalı macOS uygulaması bu repoda dağıtılmaz.

Resmi Apple rehberleri: [çalıştırma ve geçici kurulum](https://developer.apple.com/documentation/safariservices/running-your-safari-web-extension), [Xcode ile paketleme](https://developer.apple.com/documentation/safariservices/packaging-a-web-extension-for-safari).

## Kullanım ve sınırlar

**Kısayol:** `Option + Shift + B` / `Alt + Shift + B`. Chrome’da çakışırsa `chrome://extensions/shortcuts` üzerinden değiştir.

Video zamanını ve erişilebilir altyazıyı açılış anından alır. YouTube kaynak bağlantısı kaydedilen zamana gider. Mikrofon dinleme, ses kaydı veya konuşmadan metin üretme yoktur. Canvas altyazıları, korumalı oynatıcılar ve erişilemeyen iframe’lerde cümleyi elle yazmak gerekebilir.

Tarayıcının PDF görüntüleyicisi veya bazı özel sayfalar metin erişimini reddedebilir. Kelimeyi elle yazarak arama yine kullanılabilir. Yerel `file://` kaynak bağlantıları kaydedilmez.

Chrome ve Safari ayrı yerel depolar kullanır; otomatik eşitleme yoktur. **Sözlüğüm → Ayarlar ve yedekleme** bölümündeki JSON dışa/içe aktarmayla taşıyabilirsin. İçe aktarma mevcut kayıtları koruyarak birleştirir. Eklentiyi/profili kaldırmadan veya Safari geçici kurulum süresi dolmadan yedek al.

## Gizlilik ve çeviri

Kelimeler, bağlamlar ve notlar tarayıcıda tutulur. Çeviri açıkken yalnız çevrilecek metin [MyMemory](https://mymemory.translated.net/doc/spec.php) hizmetine gönderilir; cümle için ayrıca **Cümleyi de çevir** düğmesine basılır. Kaynak adresi ve kişisel not çeviri isteğine eklenmez. Çevrimiçi çeviri ayarlardan kapatılabilir.

MyMemory’nin kullanım kotası ve tek istekte 500 UTF-8 bayt sınırı vardır. Kota, ağ sorunu veya uygun Türkçe karşılık bulunamaması halinde çeviriyi elle yazabilirsin. Ayrıntılar: [Gizlilik](PRIVACY.md), [servis kotaları](https://mymemory.translated.net/doc/usagelimits.php).

## Geliştirme

Normal kullanımda Node veya Python gerekmez. Geliştirme testleri Node 22/24 üzerinde CI’da çalışır:

```sh
node --test tests/*.test.cjs
```

29 test; veri birleştirme, yedekleme, kayıt, çeviri yanıtı/önbelleği, eşzamanlı yazma, PDF erişimi reddi, YouTube bağlamı ve klavye olaylarını kapsar. Veri ve servis testleri çevrimdışı test doubles kullanır. Arayüz, Chrome’da yerel test köprüsüyle ayrıca incelendi; bu kontrol gerçek eklenti izin akışının tamamını doğrulamaz.

İsteğe bağlı gerçek Chromium eklenti testi:

```sh
npm install
npx playwright install chromium
npm run test:browser
```

Dağıtım ZIP’i ve SHA-256 özeti oluşturmak için Python 3 ile:

```sh
python3 scripts/package.py
```

Çıktılar `dist/` altında oluşur. Paketleme yalnız eklenti kaynaklarını, ikonları ve lisansı içerir; yerel imzalama anahtarlarını, profilleri veya `.crx` dosyalarını almaz.

Hata ve öneriler için [issue açabilirsin](https://github.com/Habibeyilmazz/baglam-extension/issues). Kod [MIT lisansı](LICENSE) ile kullanılabilir, değiştirilebilir ve paylaşılabilir.

# Gizlilik

Bağlam bir hesap veya kendi sunucusunu kullanmaz. Kelimeler, karşılaşılan cümleler, kaynak başlıkları/bağlantıları, video zamanları, notlar ve öğrenme durumu tarayıcı profilinin `storage.local` alanında tutulur. Taslaklar ve sınırlı çeviri önbelleği de yereldir. Tarayıcılar arasında otomatik eşitleme yapılmaz.

## Çeviri isteği

Çevrimiçi çeviri açıkken seçtiğiniz/yazdığınız kelime, HTTPS üzerinden **MyMemory / Translated** hizmetine gönderilir. Cümle, yalnız **Cümleyi de çevir** düğmesine bastığınızda gönderilir. Türkçe karşılık yokken **Sözlüğüme kaydet** düğmesine basmak önce kelimeyi çevirir, sonra kaydeder.

Eklenti çeviri isteğine kaynak adresini, sayfa başlığını veya kişisel notu eklemez. Hizmet, normal ağ bağlantısındaki IP adresini görebilir. MyMemory bağımsız bir üçüncü taraf hizmetidir; kendi [kullanım koşulları](https://mymemory.translated.net/doc/terms.php) geçerlidir.

**Sözlüğüm → Ayarlar ve yedekleme** bölümünden çevrimiçi çeviriyi kapatıp Türkçe karşılıkları elle yazabilirsiniz. Önbellekte en fazla 300 çeviri, 30 gün boyunca yeniden kullanım amacıyla saklanır; süresi dolan kayıtlar yeniden kullanılmaz.

## Sayfa erişimi

Eklenti kullanıcı etkileşimiyle etkin sekmedeki seçili metni, yakın cümleyi ve erişilebilir altyazıyı almaya çalışır. Bütün sitelerde sürekli çalışan bir içerik betiği yoktur. Mikrofon, ses kaydı veya konuşmadan metin üretme kullanılmaz. Sayfa içindeki panel, açık Shadow DOM kullanır; bu paneli hassas bilgiler için güvenli bir giriş alanı olarak değerlendirmeyin.

## Dışa aktarma ve silme

JSON ve Markdown dosyalarını kendiniz indirirsiniz. Bu dosyalar notlarınızı ve kaynak adreslerinizi içerebilir; paylaşmadan önce içeriklerini kontrol edin. Eklenti bu dosyaları GitHub’a veya başka bir hesaba otomatik yüklemez.

Kelimeler sözlük ekranından silinebilir. Eklentinin kaldırılması veya tarayıcı profilinin silinmesi yerel kayıtların kaybına neden olabilir. Özellikle Safari’nin geçici kurulumlarında süre bitmeden JSON yedeği alın.

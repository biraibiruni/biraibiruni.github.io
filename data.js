/* TÜM DEĞİŞTİRİLEBİLİR İÇERİK BURADA.
   Fotoğraf: dosyayı img/ klasörüne koyun, img alanına "img/dosya-adi.jpg" yazın. */
const BIRAI_DATA = {
  // Üyelik adımları: her görselin açıklaması
  membership: [
    { text: "Okul e-postanız ve şifrenizle sisteme giriş yapın.", img: "img/uyelik-1.webp" },
    { text: "Yeni başvuru için kırmızı artı (+) butonuna tıklayın.", img: "img/uyelik-2.webp" },
    { text: "Listeden BİRUNİ YAPAY ZEKA TOPLULUĞU’nu seçin.", img: "img/uyelik-3.webp" },
    { text: "Metinleri okuyup iki kutuyu işaretleyin ve Kaydet'e tıklayın.", img: "img/uyelik-4.webp" },
    { text: "Başvurunuzun durumunu bu listeden takip edin.", img: "img/uyelik-5.webp" }],
  socialNames: { instagram: "@biraibiruni", linkedin: "BirAI Yapay Zeka Kulübü" },
  images: { hero: "img/hero-mac.jpg" }, // heroImages boş kalırsa bu görsel gösterilir
  // Hero slaytı: yeni ekip fotoğrafı için listeye "img/dosya-adi.jpg" ekleyin.
  heroImages: ["img/zirve-1.jpg", "img/zirve-2.jpg", "img/zirve-3.jpg", "img/zirve-7.jpg"],
  manifesto: "Teknolojiyi sadece kullanan bir nesil olmanın ötesinde; nasıl çalıştığını merak eden, kendi sorusunu soran ve cevabını birlikte inşa eden bir topluluğuz. BirAI, yalnızca algoritmaların değil; fikirlerin, estetiğin ve cesur denemelerin buluştuğu yer. Farklı disiplinlerden gelen öğrencileri ortak bir merak etrafında topluyor, geleceği bugünden tasarlıyoruz.",
  email: "biraibiruni@gmail.com",
  links: { instagram: "https://www.instagram.com/biraibiruni/", linkedin: "https://www.linkedin.com/company/birai-campus", form: "https://forms.gle/YL6ks4fstUYQLT9H9" },
  stats: [["1.000+","Katılımcı & Takipçi"],["12+","Zirve Konuşmacısı"],["7+","Gerçekleşen Etkinlik"],["Açık","Çekirdek Ekip"]],
  pillars: [
    ["Uygulamalı Yapay Zeka & Derin Öğrenme","Teoriden pratiğe atölye ve bootcamp’ler."],
    ["Zirveler & Kariyer Günleri","Sektörün öncü isimleriyle yüz yüze buluşmalar."],
    ["Teknik Geziler & Ekosistem","İTÜ Çekirdek ve teknoloji merkezlerine doğrudan erişim."],
    ["BirAI Proton","Erken aşama fikirleri yapay zeka ile ürüne dönüştürme programı."]],
  upcoming: [
    {cat:"Program", title:"BirAI Proton: Fikirden Ürüne AI Programı", date:"Yakında", status:"Yakında", desc:"Erken aşama fikirleri yapay zeka ile ölçeklendirme ve ekip kurma odaklı 8 haftalık pilot program.", place:"Biruni Üniversitesi", scopeTitle: "Program Kapsamı",
      scope: ["Fikrini netleştirme ve çözeceği problemi doğrulama", "Yapay zeka araçlarıyla ilk prototipi oluşturma", "Ekip kurma ve projeyi sunuma hazırlama"],
      note: "Kontenjan ve tarih bilgisi yakında duyurulacak.", link:""},
    {cat:"Eğitim", title:"Neşe Rihani ile Siber Güvenlik Eğitimi", date:"Planlanan", status:"Yakında", desc:"Neşe Rihani ile uygulamalı siber güvenlik temelleri ve farkındalık eğitimi.", place:"Biruni Üniversitesi", scopeTitle: "Neler Konuşulacak?",
      scope: ["Oltalama (phishing) ve sosyal mühendislik tuzaklarını tanıma", "Güçlü parola ve iki adımlı doğrulama alışkanlıkları", "Uygulamalı örneklerle güvenli internet kullanımı"],
      note: "Kontenjan ve tarih bilgisi yakında duyurulacak.", link:""}],
  past: [
    {cat:"Zirve", title:"BirAI Yapay Zeka Zirvesi 2026", date:"10 Aralık 2026", desc:"12 konuşmacıyla yapay zekayı kampüste konuştuğumuz kapsamlı zirve.", place:"Biruni Üniversitesi Konferans Salonu", img:"",
      subtitle: "Yapay zeka gündemi kampüste buluştu",
      participants: "12 Konuşmacı",
      images: ["img/zirve-1.jpg", "img/zirve-2.jpg", "img/zirve-3.jpg", "img/zirve-4.jpg", "img/zirve-5.jpg", "img/zirve-6.jpg", "img/zirve-7.jpg"],
      summary: "On iki farklı bakış açısı, tek bir salon. Yapay zekanın sadece kod satırlarında değil, hayatın tam ortasında nasıl bir şey olduğunu konuştuk.",
      highlights: ["Ekran başından kalkıp gerçek insanlarla fikir çarpıştırmak", "Sektörün mutfağındaki soruları doğrudan sormak", "Kampüste uzun süre konuşulacak bir gün"],
      speakers: [
        { name: "Mustafa Saraç", role: "Albaraka Türk Veri Yönetimi ve Analitik Bölümü Başkanı", linkedin: "" },
        { name: "Pelin Kuzey", role: "PLab kurucusu & WIRED Türkiye Yazarı", linkedin: "" },
        { name: "Tolga Vuranel", role: "Yapay Zeka Dönüşüm Partneri", linkedin: "" },
        { name: "Emre Savcı", role: "Trendyol Grup Teknoloji Lideri & MongoDB MUG Lideri", linkedin: "" },
        { name: "Uzay Çetin", role: "Üretken Yapay Zeka ve LLM Uzmanı & Summarify Kurucu Ortağı & Galatasaray Üniversitesi Dr. Öğr. Üyesi", linkedin: "" },
        { name: "Özgür Çetin", role: "uruninceleme.net Kurucusu & Dijital İçerik Üreticisi", linkedin: "" },
        { name: "Gurur Güner", role: "Dijital İçerik Üreticisi", linkedin: "" },
        { name: "Irmak Kandemir", role: "Yayıncı & Dijital İçerik Üreticisi", linkedin: "" },
        { name: "Zeynep Alkoç", role: "Hyundai Electric Yazılım Mühendisi", linkedin: "" },
        { name: "Nergiz Çakıcı", role: "Canva Öğretmen Elçisi", linkedin: "" },
        { name: "Ceren Kavukçu", role: "Dijital İçerik Üreticisi", linkedin: "" },
        { name: "Duru Osmanlı", role: "Dijital İçerik Üreticisi", linkedin: "" }]},
    {cat:"Gezi", title:"İTÜ Çekirdek Kuluçka Merkezi Teknik Gezisi", date:"25 Kasım 2026", desc:"Girişimcilik ekosistemini ve fikirden ürüne giden yolu yerinde gördüğümüz gezi.", place:"İTÜ Arı Teknopark / Maslak", img:"",
      subtitle: "Girişimcilik Ekosistemi",
      participants: "",
      images: ["img/itu-cekirdek-1.webp", "img/itu-cekirdek-2.webp"],
      summary: "İyi fikirlerin kağıt üzerinde değil, cesaret ve doğru ekosistemle büyüdüğünü yerinde gördük. Kampüsün dışına çıkıp girişimciliğin mutfağına biraz yakından baktık.",
      highlights: ["Kuluçka ekosistemini yerinde deneyimlemek", "Fikirden ürüne giden yolun gerçek hikayelerini dinlemek"],
      speakers: [
        { name: "Şevval Koçak", role: "Sektörel Programlar ve Yatırımcı İlişkiler Kıdemli Uzmanı", linkedin: "" }]},
    {cat:"Kariyer", title:"Mevlüt Dinç ile Söyleşi: Hayat Bir Oyun", date:"23 Kasım 2026", desc:"Mevlüt Dinç’le oyun dünyası, kariyer ve pes etmemek üzerine samimi bir sohbet.", place:"Webinar / Online", img:"",
      subtitle: "Oyun dünyasından kariyer hikâyeleri",
      participants: "",
      images: ["img/mevlut-1.jpg"],
      summary: "Kodlardan, ekranlardan ve kariyer basamaklarından çok; pes etmemek, merak etmek ve hayatı biraz da oyun gibi ciddiye almak üzerine samimi bir sohbet.",
      highlights: ["Oyun sektöründen deneyim paylaşımı", "Kariyer ve girişimcilik üzerine sohbet", "Soru-cevap bölümü"],
      speakers: [
        { name: "Mevlüt Dinç", role: "Video Oyun Tasarımcısı", linkedin: "" }]},
    {cat:"Eğitim", title:"LinkedIn Eğitimi: Kariyer Canavarı Olmak", date:"11 Kasım 2026", desc:"Profilini güçlendirmek ve doğru ağ kurmak üzerine pratik bir kariyer eğitimi.", place:"Webinar / Online", img:"",
      subtitle: "Profesyonel profilini güçlendir",
      participants: "",
      images: ["img/linkedin-1.jpg"],
      summary: "Kendini pazarlamadan, olduğun gibi ama doğru şekilde anlatmanın incelikleri. LinkedIn'de sadece görünmek değil, iz bırakmak üzerine pratik bir buluşma.",
      highlights: ["Etkili profil başlığı ve özeti", "Doğru bağlantılarla ağ kurma", "Staj ve iş fırsatlarını takip etme"],
      speakers: [
        { name: "Nil Aydın", role: "Uluslararası Eğitim & Genç Kariyer Stratejisti", linkedin: "" }]},
    {cat:"Zirve", title:"İTÜ Yapay Zeka Zirvesi'ne Ekipçe Katılım", date:"5 Kasım 2026", desc:"Ekipçe büyük sahneleri izleyip yeni ilham ve sorularla döndüğümüz zirve günü.", place:"İTÜ Ayazağa Kampüsü", img:"",
      subtitle: "Zirve Katılımı",
      participants: "",
      images: ["img/itu-zirve-1.webp", "img/itu-zirve-2.webp"],
      summary: "Bazen en iyi dersler amfinin dışında alınır. Ekipçe yola çıkıp büyük sahneleri izledik, notlar aldık ve kendi vizyonumuza yeni sorular ekledik.",
      highlights: ["Ekipçe sektörün nabzını tutmak", "Kendi etkinliklerimiz için ilham ve yeni bakış açıları toplamak"],
      speakers: []},
    {cat:"Eğitim", title:"Deep Learning 101: Yapay Zeka Nasıl Öğrenir?", date:"28 Ekim 2026", desc:"Yapay sinir ağlarının nasıl öğrendiğini örneklerle sadeleştirdiğimiz eğitim.", place:"Webinar / Online", img:"",
      subtitle: "Sinir ağlarına uygulamalı giriş",
      participants: "",
      images: ["img/dl101-1.webp"],
      summary: "Sihir gibi görünen şeyin arkasındaki matematiği ve mantığı sadeleştirdik. Makinelerin nasıl 'öğrendiğini' anlamak, kendi düşünme biçimimize de küçük bir ayna tutmak gibiydi.",
      highlights: ["Yapay sinir ağlarının temel yapısı", "Eğitim verisi ve öğrenme süreci", "Uygulamalı örnekler"],
      speakers: [
        { name: "Ayça Sudem Harnupçu", role: "", linkedin: "" }]},
    {cat:"Tanıtım", title:"Okula Dönüş: Kulüp Tanıtım Günleri", date:"6-7-8 Ekim 2026", desc:"Fuaye alanındaki standımızda yeni dönemin meraklı yüzleriyle tanıştık.", place:"Biruni Üniversitesi Fuaye Alanı", img:"",
      subtitle: "Kulüp Standı",
      participants: "",
      images: ["img/tanitim-1.webp", "img/tanitim-2.webp", "img/tanitim-3.webp", "img/tanitim-4.webp", "img/tanitim-5.webp", "img/tanitim-6.webp"],
      summary: "Her şey bir masanın etrafında 'merhaba' demekle başlar. Yeni dönemin ilk günlerinde kampüste buluştuk, meraklı yüzlerle tanıştık ve BirAI'ın yeni hikayesine ilk adımı attık.",
      highlights: ["Kampüste yüz yüze ilk tanışma", "Yeni dönem için yeni yol arkadaşları"],
      speakers: []}],
  coreTeam: [
    {name:"Fatih Kadim Çelik", role:"Kulüp Başkanı", dept:"Eczacılık • 1. Sınıf", photo:"img/fatihkadimcelik.webp"},
    {name:"İclal Sarı", role:"Kulüp Eş Başkanı", dept:"Ergoterapi • 1. Sınıf", photo:"img/iclalsari.webp"},
    {name:"Emirhan Efe Altay", role:"Kulüp Başkan Yardımcısı", dept:"Bilgisayar Mühendisliği • 1. Sınıf", photo:"img/emirhanefealtay.webp"}],
  // Departman üyeleri. Yönetim ve Denetim Kurulu coreTeam'den otomatik gelir (buraya tekrar yazmayın).
  // +N sayısı coreTeam dışındaki benzersiz isimlerden otomatik hesaplanır.
  departments: [
    {name:"Yönetim ve Denetim Kurulu", members:[]},
    {name:"Etkinlik ve Organizasyon Departmanı", members:[
      {name:"Emirhan Efe Altay", role:"Departman Başkanı", dept:"Bilgisayar Mühendisliği • 1. Sınıf"},
      {name:"İrem Taşdelen", role:"Üye", dept:"Bilgisayar Mühendisliği • 1. Sınıf"},
      {name:"Zeynep Sena Çavuş", role:"Üye", dept:"Bilgisayar Mühendisliği • 1. Sınıf"},
      {name:"Şeyma Çetinkaya", role:"Üye", dept:"Bilgisayar Mühendisliği • 1. Sınıf"},
      {name:"Aya Honnos", role:"Üye", dept:"Bilgisayar Mühendisliği • 1. Sınıf"},
      {name:"Zeynep Çoğullular", role:"Üye", dept:"Yazılım Geliştirme • 1. Sınıf"},
      {name:"Ecem Zarman", role:"Üye", dept:"Yazılım Geliştirme • 1. Sınıf"},
      {name:"Ece İnan", role:"Üye", dept:"Yazılım Geliştirme • 1. Sınıf"},
      {name:"Eslem Özyazıcı", role:"Üye", dept:"Yazılım Mühendisliği • 1. Sınıf"},
      {name:"Şükran Basmacı", role:"Üye", dept:"Dil ve Konuşma Terapisi • 1. Sınıf"},
      {name:"Rima Dablan", role:"Üye", dept:"Bilgisayar Mühendisliği • 2. Sınıf"}
    ]},
    {name:"Grafik Tasarım Departmanı", members:[
      {name:"Aysima Yalanuz", role:"Departman Başkanı", dept:"Dil ve Konuşma Terapisi • 2. Sınıf"},
      {name:"Zeynepgül Tuna", role:"Üye", dept:"Dil ve Konuşma Terapisi • 2. Sınıf"},
      {name:"Zehra Naz Tanin", role:"Üye", dept:"Dil ve Konuşma Terapisi • 2. Sınıf"}
    ]},
    {name:"Sosyal Medya ve İçerik Departmanı", members:[
      {name:"İclal Sarı", role:"Departman Başkanı", dept:"Ergoterapi • 1. Sınıf"},
      {name:"Ecrin Bilgin", role:"Üye", dept:"Ergoterapi • 1. Sınıf"},
      {name:"Aylin Nisa Çamoğlu", role:"Üye", dept:"Ergoterapi • 1. Sınıf"},
      {name:"Ayşe Duru Ergün", role:"Üye", dept:"Ergoterapi • 1. Sınıf"},
      {name:"Göksu Düzgün", role:"Üye", dept:"Ergoterapi • 1. Sınıf"},
      {name:"İlknur Sözeri", role:"Üye", dept:"Anestezi • 1. Sınıf"},
      {name:"Medine Çalışkan", role:"Üye", dept:"Odyoloji • 1. Sınıf"}
    ]},
    {name:"Sponsorluk ve İşbirlikleri Departmanı", members:[
      {name:"Dilara Özcan", role:"Departman Başkanı", dept:"Yazılım Mühendisliği • 2. Sınıf"},
      {name:"Sena Demirel", role:"Üye", dept:"Anestezi • 1. Sınıf"},
      {name:"Umut Ali Alkaşi", role:"Üye", dept:"Hemşirelik • 1. Sınıf"},
      {name:"Ömer Kuşaslan", role:"Üye", dept:"Bilgisayar Mühendisliği • 1. Sınıf"}
    ]}
  ]
};

/* Sertifika Sistemi. Yeni etkinlik için yalnızca bu CERTIFICATE_CONFIG'e bir kayıt ekleyin.
   x, y ve maxWidth, boş sertifika görselinin piksel değerleridir; x metnin ortasıdır. */
const CERTIFICATE_CONFIG = {
  verifyBase: "https://biraibiruni.github.io/sertifika/dogrulama/", // sonuna KOD eklenir
  linkedinOrgId: "145244803", // linkedin.com/company/145244803
  events: [
    {
      id: "mevlut-dinc-2026",
      title: "Mevlüt Dinç ile Söyleşi: Hayat Bir Oyun",
      date: "23.11.2026",
      imageUrl: "img/sertifika-sablon.png?v=2", // tüm etkinliklerde kullanılabilir boş şablon
      participants: "data/katilimcilar/mevlut-dinc.txt", // her etkinliğe ayrı .txt
      // Gövde metni: {date} ve {title} yukarıdan gelir; { b: "..." } kalın yazılır
      lines: [
        { x: 1005, y: 919, maxWidth: 1540, size: 28.5, family: "CertSans", color: "#404040",
          parts: ["{date} tarihinde Biruni Üniversitesi BirAI Yapay Zeka Topluluğu tarafından gerçekleştirilen"] },
        { x: 1005, y: 980, maxWidth: 1540, size: 28.5, family: "CertSans", color: "#404040",
          parts: ["\" ", { b: "{title}" }, " \" etkinliğine katılarak bu belgeyi almaya hak kazanmıştır."] }
      ],
      name: { prefix: "Sayın ", x: 1005, y: 727, maxWidth: 1540, size: 70, minSize: 26, weight: 700, family: "CertSans", color: "#404040" },
      code: { x: 1005, y: 1270, maxWidth: 700, size: 22, minSize: 16, weight: 500, family: "JetBrains Mono", color: "#404040" }
    },
    {
      id: "deep-learning-101-2026",
      title: "Deep Learning 101: Yapay Zeka Nasıl Öğrenir?",
      date: "28.10.2026",
      imageUrl: "img/sertifika-sablon.png?v=2", // tüm etkinliklerde kullanılabilir boş şablon
      participants: "data/katilimcilar/deep-learning-101.txt", // her etkinliğe ayrı .txt
      // Gövde metni: {date} ve {title} yukarıdan gelir; { b: "..." } kalın yazılır
      lines: [
        { x: 1005, y: 919, maxWidth: 1540, size: 28.5, family: "CertSans", color: "#404040",
          parts: ["{date} tarihinde Biruni Üniversitesi BirAI Yapay Zeka Topluluğu tarafından gerçekleştirilen"] },
        { x: 1005, y: 980, maxWidth: 1540, size: 28.5, family: "CertSans", color: "#404040",
          parts: ["\" ", { b: "{title}" }, " \" etkinliğine katılarak bu belgeyi almaya hak kazanmıştır."] }
      ],
      name: { prefix: "Sayın ", x: 1005, y: 727, maxWidth: 1540, size: 70, minSize: 26, weight: 700, family: "CertSans", color: "#404040" },
      code: { x: 1005, y: 1270, maxWidth: 700, size: 22, minSize: 16, weight: 500, family: "JetBrains Mono", color: "#404040" }
    },
    {
      id: "linkedin-egitimi-2026",
      title: "LinkedIn Eğitimi: Kariyer Canavarı Olmak",
      date: "11.11.2026",
      imageUrl: "img/sertifika-sablon.png?v=2", // tüm etkinliklerde kullanılabilir boş şablon
      participants: "data/katilimcilar/linkedin-egitimi.txt", // her etkinliğe ayrı .txt
      // Gövde metni: {date} ve {title} yukarıdan gelir; { b: "..." } kalın yazılır
      lines: [
        { x: 1005, y: 919, maxWidth: 1540, size: 28.5, family: "CertSans", color: "#404040",
          parts: ["{date} tarihinde Biruni Üniversitesi BirAI Yapay Zeka Topluluğu tarafından gerçekleştirilen"] },
        { x: 1005, y: 980, maxWidth: 1540, size: 28.5, family: "CertSans", color: "#404040",
          parts: ["\" ", { b: "{title}" }, " \" etkinliğine katılarak bu belgeyi almaya hak kazanmıştır."] }
      ],
      name: { prefix: "Sayın ", x: 1005, y: 727, maxWidth: 1540, size: 70, minSize: 26, weight: 700, family: "CertSans", color: "#404040" },
      code: { x: 1005, y: 1270, maxWidth: 700, size: 22, minSize: 16, weight: 500, family: "JetBrains Mono", color: "#404040" }
    },
    {
      id: "zirve-2026",
      title: "BirAI Yapay Zeka Zirvesi 2026",
      date: "10.12.2026",
      imageUrl: "img/sertifika-sablon.png?v=2", // tüm etkinliklerde kullanılabilir boş şablon
      participants: "data/katilimcilar/zirve-2026.txt", // her etkinliğe ayrı .txt
      // Gövde metni: {date} ve {title} yukarıdan gelir; { b: "..." } kalın yazılır
      lines: [
        { x: 1005, y: 919, maxWidth: 1540, size: 28.5, family: "CertSans", color: "#404040",
          parts: ["{date} tarihinde Biruni Üniversitesi BirAI Yapay Zeka Topluluğu tarafından gerçekleştirilen"] },
        { x: 1005, y: 980, maxWidth: 1540, size: 28.5, family: "CertSans", color: "#404040",
          parts: ["\" ", { b: "{title}" }, " \" etkinliğine katılarak bu belgeyi almaya hak kazanmıştır."] }
      ],
      name: { prefix: "Sayın ", x: 1005, y: 727, maxWidth: 1540, size: 70, minSize: 26, weight: 700, family: "CertSans", color: "#404040" },
      code: { x: 1005, y: 1270, maxWidth: 700, size: 22, minSize: 16, weight: 500, family: "JetBrains Mono", color: "#404040" }
    }
  ]
};

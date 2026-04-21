import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// Türkiye'nin 81 ili ve ilçeleri
const provinces = [
  {
    name: "Adana",
    code: "01",
    districts: [
      "Aladağ","Ceyhan","Çukurova","Feke","İmamoğlu","Karaisalı","Karataş",
      "Kozan","Pozantı","Saimbeyli","Sarıçam","Seyhan","Tufanbeyli","Yumurtalık","Yüreğir",
    ],
  },
  {
    name: "Adıyaman",
    code: "02",
    districts: [
      "Besni","Çelikhan","Gerger","Gölbaşı","Kahta","Merkez","Samsat","Sincik","Tut",
    ],
  },
  {
    name: "Afyonkarahisar",
    code: "03",
    districts: [
      "Başmakçı","Bayat","Bolvadin","Çay","Çobanlar","Dazkırı","Dinar","Emirdağ",
      "Evciler","Hocalar","İhsaniye","İscehisar","Kızılören","Merkez","Sandıklı",
      "Sinanpaşa","Sultandağı","Şuhut",
    ],
  },
  {
    name: "Ağrı",
    code: "04",
    districts: [
      "Diyadin","Doğubayazıt","Eleşkirt","Hamur","Merkez","Patnos","Taşlıçay","Tutak",
    ],
  },
  {
    name: "Amasya",
    code: "05",
    districts: [
      "Göynücek","Gümüşhacıköy","Hamamözü","Merkez","Merzifon","Suluova","Taşova",
    ],
  },
  {
    name: "Ankara",
    code: "06",
    districts: [
      "Akyurt","Altındağ","Ayaş","Bala","Beypazarı","Çamlıdere","Çankaya","Çubuk",
      "Elmadağ","Etimesgut","Evren","Gölbaşı","Güdül","Haymana","Kalecik",
      "Kızılcahamam","Mamak","Nallıhan","Polatlı","Pursaklar","Sincan",
      "Şereflikoçhisar","Yenimahalle",
    ],
  },
  {
    name: "Antalya",
    code: "07",
    districts: [
      "Akseki","Aksu","Alanya","Demre","Döşemealtı","Elmalı","Finike","Gazipaşa",
      "Gündoğmuş","İbradı","Kaş","Kemer","Kepez","Konyaaltı","Korkuteli","Kumluca",
      "Manavgat","Muratpaşa","Serik",
    ],
  },
  {
    name: "Artvin",
    code: "08",
    districts: [
      "Ardanuç","Arhavi","Borçka","Hopa","Kemalpaşa","Merkez","Murgul","Şavşat","Yusufeli",
    ],
  },
  {
    name: "Aydın",
    code: "09",
    districts: [
      "Bozdoğan","Buharkent","Çine","Didim","Efeler","Germencik","İncirliova",
      "Karacasu","Karpuzlu","Koçarlı","Köşk","Kuşadası","Kuyucak","Merkez",
      "Nazilli","Söke","Sultanhisar","Yenipazar",
    ],
  },
  {
    name: "Balıkesir",
    code: "10",
    districts: [
      "Altıeylül","Ayvalık","Balya","Bandırma","Bigadiç","Burhaniye","Dursunbey",
      "Edremit","Erdek","Gömeç","Gönen","Havran","İvrindi","Karesi","Kepsut",
      "Manyas","Marmara","Savaştepe","Sındırgı","Susurluk",
    ],
  },
  {
    name: "Bilecik",
    code: "11",
    districts: ["Bozüyük","Gölpazarı","İnhisar","Merkez","Osmaneli","Pazaryeri","Söğüt","Yenipazar"],
  },
  {
    name: "Bingöl",
    code: "12",
    districts: ["Adaklı","Genç","Karlıova","Kiğı","Merkez","Solhan","Yayladere","Yedisu"],
  },
  {
    name: "Bitlis",
    code: "13",
    districts: ["Adilcevaz","Ahlat","Güroymak","Hizan","Merkez","Mutki","Tatvan"],
  },
  {
    name: "Bolu",
    code: "14",
    districts: ["Dörtdivan","Gerede","Göynük","Kıbrıscık","Mengen","Merkez","Mudurnu","Seben","Yeniçağa"],
  },
  {
    name: "Burdur",
    code: "15",
    districts: ["Ağlasun","Altınyayla","Bucak","Çavdır","Çeltikçi","Gölhisar","Karamanlı","Kemer","Merkez","Tefenni","Yeşilova"],
  },
  {
    name: "Bursa",
    code: "16",
    districts: [
      "Büyükorhan","Gemlik","Gürsu","Harmancık","İnegöl","İznik","Karacabey",
      "Keles","Kestel","Mudanya","Mustafakemalpaşa","Nilüfer","Orhaneli","Orhangazi",
      "Osmangazi","Yıldırım","Yenişehir",
    ],
  },
  {
    name: "Çanakkale",
    code: "17",
    districts: [
      "Ayvacık","Bayramiç","Biga","Bozcaada","Çan","Eceabat","Ezine","Gelibolu",
      "Gökçeada","Lapseki","Merkez","Yenice",
    ],
  },
  {
    name: "Çankırı",
    code: "18",
    districts: ["Atkaracalar","Bayramören","Çerkeş","Eldivan","Ilgaz","Kızılırmak","Korgun","Kurşunlu","Merkez","Orta","Şabanözü","Yapraklı"],
  },
  {
    name: "Çorum",
    code: "19",
    districts: ["Alaca","Bayat","Boğazkale","Dodurga","İskilip","Kargı","Laçin","Mecitözü","Merkez","Oğuzlar","Ortaköy","Osmancık","Sungurlu","Uğurludağ"],
  },
  {
    name: "Denizli",
    code: "20",
    districts: [
      "Acıpayam","Babadağ","Baklan","Bekilli","Beyağaç","Bozkurt","Buldan","Çal",
      "Çameli","Çardak","Çivril","Güney","Honaz","Kale","Merkezefendi","Pamukkale",
      "Sarayköy","Serinhisar","Tavas",
    ],
  },
  {
    name: "Diyarbakır",
    code: "21",
    districts: [
      "Bağlar","Bismil","Çermik","Çınar","Çüngüş","Dicle","Eğil","Ergani",
      "Hani","Hazro","Kayapınar","Kocaköy","Kulp","Lice","Silvan","Sur","Yenişehir",
    ],
  },
  {
    name: "Edirne",
    code: "22",
    districts: ["Enez","Havsa","İpsala","Keşan","Lalapaşa","Meriç","Merkez","Süloğlu","Uzunköprü"],
  },
  {
    name: "Elazığ",
    code: "23",
    districts: ["Ağın","Alacakaya","Arıcak","Baskil","Karakoçan","Keban","Kovancılar","Maden","Merkez","Palu","Sivrice"],
  },
  {
    name: "Erzincan",
    code: "24",
    districts: ["Çayırlı","İliç","Kemah","Kemaliye","Merkez","Otlukbeli","Refahiye","Tercan","Üzümlü"],
  },
  {
    name: "Erzurum",
    code: "25",
    districts: [
      "Aşkale","Aziziye","Çat","Hınıs","Horasan","İspir","Karaçoban","Karayazı",
      "Köprüköy","Narman","Oltu","Olur","Palandöken","Pasinler","Pazaryolu",
      "Şenkaya","Tekman","Tortum","Uzundere","Yakutiye",
    ],
  },
  {
    name: "Eskişehir",
    code: "26",
    districts: [
      "Alpu","Beylikova","Çifteler","Günyüzü","Han","İnönü","Mahmudiye","Mihalgazi",
      "Mihalıççık","Odunpazarı","Sarıcakaya","Seyitgazi","Sivrihisar","Tepebaşı",
    ],
  },
  {
    name: "Gaziantep",
    code: "27",
    districts: ["Araban","İslahiye","Karkamış","Nizip","Nurdağı","Oğuzeli","Şahinbey","Şehitkamil","Yavuzeli"],
  },
  {
    name: "Giresun",
    code: "28",
    districts: ["Alucra","Bulancak","Çamoluk","Çanakçı","Dereli","Doğankent","Espiye","Eynesil","Görele","Güce","Keşap","Merkez","Piraziz","Şebinkarahisar","Tirebolu","Yağlıdere"],
  },
  {
    name: "Gümüşhane",
    code: "29",
    districts: ["Kelkit","Köse","Kürtün","Merkez","Şiran","Torul"],
  },
  {
    name: "Hakkari",
    code: "30",
    districts: ["Çukurca","Derecik","Merkez","Şemdinli","Yüksekova"],
  },
  {
    name: "Hatay",
    code: "31",
    districts: [
      "Altınözü","Antakya","Arsuz","Belen","Defne","Dörtyol","Erzin","Hassa",
      "İskenderun","Kırıkhan","Kumlu","Payas","Reyhanlı","Samandağ","Yayladağı",
    ],
  },
  {
    name: "Isparta",
    code: "32",
    districts: ["Aksu","Atabey","Eğirdir","Gelendost","Gönen","Keçiborlu","Merkez","Senirkent","Sütçüler","Şarkikaraağaç","Uluborlu","Yalvaç","Yenişarbademli"],
  },
  {
    name: "Mersin",
    code: "33",
    districts: ["Akdeniz","Anamur","Aydıncık","Bozyazı","Çamlıyayla","Erdemli","Gülnar","Mezitli","Mut","Silifke","Tarsus","Toroslar","Yenişehir"],
  },
  {
    name: "İstanbul",
    code: "34",
    districts: [
      "Adalar","Arnavutköy","Ataşehir","Avcılar","Bağcılar","Bahçelievler",
      "Bakırköy","Başakşehir","Bayrampaşa","Beşiktaş","Beykoz","Beylikdüzü",
      "Beyoğlu","Büyükçekmece","Çatalca","Çekmeköy","Esenler","Esenyurt",
      "Eyüpsultan","Fatih","Gaziosmanpaşa","Güngören","Kadıköy","Kağıthane",
      "Kartal","Küçükçekmece","Maltepe","Pendik","Sancaktepe","Sarıyer",
      "Silivri","Sultanbeyli","Sultangazi","Şile","Şişli","Tuzla",
      "Ümraniye","Üsküdar","Zeytinburnu",
    ],
  },
  {
    name: "İzmir",
    code: "35",
    districts: [
      "Aliağa","Balçova","Bayındır","Bayraklı","Bergama","Beydağ","Bornova",
      "Buca","Çeşme","Çiğli","Dikili","Foça","Gaziemir","Güzelbahçe",
      "Karabağlar","Karaburun","Karşıyaka","Kemalpaşa","Kınık","Kiraz",
      "Konak","Menderes","Menemen","Narlıdere","Ödemiş","Seferihisar",
      "Selçuk","Tire","Torbalı","Urla",
    ],
  },
  {
    name: "Kars",
    code: "36",
    districts: ["Akyaka","Arpaçay","Digor","Kağızman","Merkez","Sarıkamış","Selim","Susuz"],
  },
  {
    name: "Kastamonu",
    code: "37",
    districts: ["Abana","Ağlı","Araç","Azdavay","Bozkurt","Cide","Çatalzeytin","Daday","Devrekani","Doğanyurt","Hanönü","İhsangazi","İnebolu","Küre","Merkez","Pınarbaşı","Seydiler","Şenpazar","Taşköprü","Tosya"],
  },
  {
    name: "Kayseri",
    code: "38",
    districts: ["Akkışla","Bünyan","Develi","Felahiye","Hacılar","İncesu","Kocasinan","Melikgazi","Özvatan","Pınarbaşı","Sarıoğlan","Sarız","Talas","Tomarza","Yahyalı","Yeşilhisar"],
  },
  {
    name: "Kırklareli",
    code: "39",
    districts: ["Babaeski","Demirköy","Kofçaz","Lüleburgaz","Merkez","Pehlivanköy","Pınarhisar","Vize"],
  },
  {
    name: "Kırşehir",
    code: "40",
    districts: ["Akçakent","Akpınar","Boztepe","Çiçekdağı","Kaman","Merkez","Mucur"],
  },
  {
    name: "Kocaeli",
    code: "41",
    districts: ["Başiskele","Çayırova","Darıca","Derince","Dilovası","Gebze","Gölcük","İzmit","Kandıra","Karamürsel","Kartepe","Körfez"],
  },
  {
    name: "Konya",
    code: "42",
    districts: [
      "Ahırlı","Akören","Akşehir","Altınekin","Beyşehir","Bozkır","Cihanbeyli",
      "Çeltik","Çumra","Derbent","Derebucak","Doğanhisar","Emirgazi","Ereğli",
      "Güneysınır","Hadim","Halkapınar","Hüyük","Ilgın","Kadınhanı","Karapınar",
      "Karatay","Kulu","Meram","Sarayönü","Selçuklu","Seydişehir","Taşkent",
      "Tuzlukçu","Yalıhüyük","Yunak",
    ],
  },
  {
    name: "Kütahya",
    code: "43",
    districts: ["Altıntaş","Aslanapa","Çavdarhisar","Domaniç","Dumlupınar","Emet","Gediz","Hisarcık","Merkez","Pazarlar","Simav","Şaphane","Tavşanlı"],
  },
  {
    name: "Malatya",
    code: "44",
    districts: ["Akçadağ","Arapgir","Arguvan","Battalgazi","Darende","Doğanşehir","Doğanyol","Hekimhan","Kale","Kuluncak","Pütürge","Yazıhan","Yeşilyurt"],
  },
  {
    name: "Manisa",
    code: "45",
    districts: ["Ahmetli","Akhisar","Alaşehir","Demirci","Gölmarmara","Gördes","Kırkağaç","Köprübaşı","Kula","Merkez","Salihli","Sarıgöl","Saruhanlı","Selendi","Soma","Şehzadeler","Turgutlu","Yunusemre"],
  },
  {
    name: "Kahramanmaraş",
    code: "46",
    districts: ["Afşin","Andırın","Çağlayancerit","Dulkadiroğlu","Ekinözü","Elbistan","Göksun","Nurhak","Onikişubat","Pazarcık","Türkoğlu"],
  },
  {
    name: "Mardin",
    code: "47",
    districts: ["Artuklu","Dargeçit","Derik","Kızıltepe","Mazıdağı","Midyat","Nusaybin","Ömerli","Savur","Yeşilli"],
  },
  {
    name: "Muğla",
    code: "48",
    districts: ["Bodrum","Dalaman","Datça","Fethiye","Kavaklıdere","Köyceğiz","Marmaris","Menteşe","Milas","Ortaca","Seydikemer","Ula","Yatağan"],
  },
  {
    name: "Muş",
    code: "49",
    districts: ["Bulanık","Hasköy","Korkut","Malazgirt","Merkez","Varto"],
  },
  {
    name: "Nevşehir",
    code: "50",
    districts: ["Acıgöl","Avanos","Derinkuyu","Gülşehir","Hacıbektaş","Kozaklı","Merkez","Ürgüp"],
  },
  {
    name: "Niğde",
    code: "51",
    districts: ["Altunhisar","Bor","Çamardı","Çiftlik","Merkez","Ulukışla"],
  },
  {
    name: "Ordu",
    code: "52",
    districts: ["Akkuş","Altınordu","Aybastı","Çamaş","Çatalpınar","Çaybaşı","Fatsa","Gölköy","Gülyalı","Gürgentepe","İkizce","Kabadüz","Kabataş","Korgan","Kumru","Mesudiye","Perşembe","Ulubey","Ünye"],
  },
  {
    name: "Rize",
    code: "53",
    districts: ["Ardeşen","Çamlıhemşin","Çayeli","Derepazarı","Fındıklı","Güneysu","Hemşin","İkizdere","İyidere","Kalkandere","Merkez","Pazar"],
  },
  {
    name: "Sakarya",
    code: "54",
    districts: ["Adapazarı","Akyazı","Arifiye","Erenler","Ferizli","Geyve","Hendek","Karapürçek","Karasu","Kaynarca","Kocaali","Mithatpaşa","Pamukova","Sapanca","Serdivan","Söğütlü","Taraklı"],
  },
  {
    name: "Samsun",
    code: "55",
    districts: ["Alaçam","Asarcık","Atakum","Ayvacık","Bafra","Canik","Çarşamba","Havza","İlkadım","Kavak","Ladik","Ondokuzmayıs","Salıpazarı","Tekkeköy","Terme","Vezirköprü","Yakakent"],
  },
  {
    name: "Siirt",
    code: "56",
    districts: ["Baykan","Eruh","Kurtalan","Merkez","Pervari","Şirvan","Tillo"],
  },
  {
    name: "Sinop",
    code: "57",
    districts: ["Ayancık","Boyabat","Dikmen","Durağan","Erfelek","Gerze","Merkez","Saraydüzü","Türkeli"],
  },
  {
    name: "Sivas",
    code: "58",
    districts: ["Akıncılar","Altınyayla","Divriği","Doğanşar","Gemerek","Gölova","Gürün","Hafik","İmranlı","Kangal","Koyulhisar","Merkez","Şarkışla","Suşehri","Ulaş","Yıldızeli","Zara"],
  },
  {
    name: "Tekirdağ",
    code: "59",
    districts: ["Çerkezköy","Çorlu","Ergene","Hayrabolu","Kapaklı","Malkara","Marmaraereğlisi","Muratlı","Saray","Süleymanpaşa","Şarköy"],
  },
  {
    name: "Tokat",
    code: "60",
    districts: ["Almus","Artova","Başçiftlik","Erbaa","Merkez","Niksar","Pazar","Reşadiye","Sulusaray","Turhal","Yeşilyurt","Zile"],
  },
  {
    name: "Trabzon",
    code: "61",
    districts: ["Akçaabat","Araklı","Arsin","Beşikdüzü","Çarşıbaşı","Çaykara","Dernekpazarı","Düzköy","Hayrat","Köprübaşı","Maçka","Merkez","Of","Ortahisar","Sürmene","Şalpazarı","Tonya","Vakfıkebir","Yomra"],
  },
  {
    name: "Tunceli",
    code: "62",
    districts: ["Çemişgezek","Hozat","Mazgirt","Merkez","Nazımiye","Ovacık","Pertek","Pülümür"],
  },
  {
    name: "Şanlıurfa",
    code: "63",
    districts: ["Akçakale","Birecik","Bozova","Ceylanpınar","Eyyübiye","Halfeti","Haliliye","Harran","Hilvan","Karaköprü","Siverek","Suruç","Viranşehir"],
  },
  {
    name: "Uşak",
    code: "64",
    districts: ["Banaz","Eşme","Karahallı","Merkez","Sivaslı","Ulubey"],
  },
  {
    name: "Van",
    code: "65",
    districts: ["Bahçesaray","Başkale","Çaldıran","Çatak","Edremit","Erciş","Gevaş","Gürpınar","İpekyolu","Muradiye","Özalp","Saray","Tuşba"],
  },
  {
    name: "Yozgat",
    code: "66",
    districts: ["Akdağmadeni","Aydıncık","Boğazlıyan","Çandır","Çayıralan","Çekerek","Kadışehri","Merkez","Saraykent","Sarıkaya","Şefaatli","Sorgun","Yenifakılı","Yerköy"],
  },
  {
    name: "Zonguldak",
    code: "67",
    districts: ["Alaplı","Çaycuma","Devrek","Ereğli","Gökçebey","Kilimli","Kozlu","Merkez"],
  },
  {
    name: "Aksaray",
    code: "68",
    districts: ["Ağaçören","Eskil","Gülağaç","Güzelyurt","Merkez","Ortaköy","Sarıyahşi","Sultanhanlı"],
  },
  {
    name: "Bayburt",
    code: "69",
    districts: ["Aydıntepe","Demirözü","Merkez"],
  },
  {
    name: "Karaman",
    code: "70",
    districts: ["Ayrancı","Başyayla","Ermenek","Kazımkarabekir","Merkez","Sarıveliler"],
  },
  {
    name: "Kırıkkale",
    code: "71",
    districts: ["Bahşili","Balışeyh","Çelebi","Delice","Karakeçili","Keskin","Merkez","Sulakyurt","Yahşihan"],
  },
  {
    name: "Batman",
    code: "72",
    districts: ["Beşiri","Gercüş","Hasankeyf","Kozluk","Merkez","Sason"],
  },
  {
    name: "Şırnak",
    code: "73",
    districts: ["Beytüşşebap","Cizre","Güçlükonak","İdil","Merkez","Silopi","Uludere"],
  },
  {
    name: "Bartın",
    code: "74",
    districts: ["Amasra","Kurucaşile","Merkez","Ulus"],
  },
  {
    name: "Ardahan",
    code: "75",
    districts: ["Çıldır","Damal","Göle","Hanak","Merkez","Posof"],
  },
  {
    name: "Iğdır",
    code: "76",
    districts: ["Aralık","Karakoyunlu","Merkez","Tuzluca"],
  },
  {
    name: "Yalova",
    code: "77",
    districts: ["Altınova","Armutlu","Çınarcık","Çiftlikköy","Merkez","Termal"],
  },
  {
    name: "Karabük",
    code: "78",
    districts: ["Eflani","Eskipazar","Merkez","Ovacık","Safranbolu","Yenice"],
  },
  {
    name: "Kilis",
    code: "79",
    districts: ["Elbeyli","Merkez","Musabeyli","Polateli"],
  },
  {
    name: "Osmaniye",
    code: "80",
    districts: ["Bahçe","Düziçi","Hasanbeyli","Kadirli","Merkez","Sumbas","Toprakkale"],
  },
  {
    name: "Düzce",
    code: "81",
    districts: ["Akçakoca","Cumayeri","Çilimli","Gölyaka","Gümüşova","Kaynaşlı","Merkez","Yığılca"],
  },
];

async function seedProvinces() {
  console.log("🇹🇷 Türkiye il/ilçe verileri yükleniyor...");

  for (const prov of provinces) {
    const province = await prisma.province.upsert({
      where: { name: prov.name },
      update: {},
      create: { name: prov.name, code: prov.code },
    });

    for (const distName of prov.districts) {
      await prisma.district.upsert({
        where: { name_provinceId: { name: distName, provinceId: province.id } },
        update: {},
        create: { name: distName, provinceId: province.id },
      });
    }
  }

  console.log(`✅ ${provinces.length} il ve ${provinces.reduce((s, p) => s + p.districts.length, 0)} ilçe yüklendi`);
}

async function seedUsers() {
  console.log("👤 Kullanıcılar oluşturuluyor...");

  const adminPassword = await bcrypt.hash(
    process.env.SEED_ADMIN_PASSWORD ?? "HİERA2024!",
    12
  );

  await prisma.user.upsert({
    where: { email: process.env.SEED_ADMIN_EMAIL ?? "admin@HİERA.com.tr" },
    update: {},
    create: {
      name: "HİERA Admin",
      email: process.env.SEED_ADMIN_EMAIL ?? "admin@HİERA.com.tr",
      password: adminPassword,
      role: "SUPER_ADMIN",
      emailVerified: new Date(),
    },
  });

  await prisma.user.upsert({
    where: { email: "editor@HİERA.com.tr" },
    update: {},
    create: {
      name: "İçerik Editörü",
      email: "editor@HİERA.com.tr",
      password: await bcrypt.hash("Editor2024!", 12),
      role: "EDITOR",
      emailVerified: new Date(),
    },
  });

  await prisma.user.upsert({
    where: { email: "musteri@HİERA.com.tr" },
    update: {},
    create: {
      name: "Ayşe Yılmaz",
      email: "musteri@HİERA.com.tr",
      password: await bcrypt.hash("Musteri2024!", 12),
      role: "CUSTOMER",
      emailVerified: new Date(),
      phone: "5551234567",
    },
  });

  console.log("✅ 3 kullanıcı oluşturuldu (super admin, editor, musteri)");
}

async function seedSettings() {
  console.log("⚙️ Site ayarları yükleniyor...");

  const defaults = [
    { key: "site_name", value: "HİERA" },
    { key: "site_description", value: "Premium butik moda ve aksesuar koleksiyonu" },
    { key: "contact_phone", value: "05554443322" },
    { key: "contact_email", value: "info@HİERA.com.tr" },
    { key: "contact_address", value: "Nişantaşı, Şişli, Istanbul" },
    { key: "contact_whatsapp", value: "905554443322" },
    { key: "social_instagram", value: "https://instagram.com/HİERA" },
    { key: "social_facebook", value: "https://facebook.com/HİERA" },
    { key: "social_tiktok", value: "https://tiktok.com/@HİERA" },
    { key: "social_pinterest", value: "https://pinterest.com/HİERA" },
    { key: "currency", value: "TRY" },
    { key: "currency_symbol", value: "₺" },
    { key: "shipping_fee", value: "49.90" },
    { key: "free_shipping_limit", value: "500" },
    { key: "cod_fee", value: "50" },
    { key: "payment_bank_transfer_enabled", value: "true" },
    { key: "payment_cod_enabled", value: "true" },
    { key: "payment_shopier_enabled", value: "true" },
    { key: "shopier_api_key", value: "" },
    { key: "shopier_api_secret", value: "" },
    { key: "shopier_website_index", value: "1" },
    { key: "bank_transfer_discount_percent", value: "0" },
    { key: "bank_transfer_discount_fixed", value: "0" },
    { key: "announcement_bar_enabled", value: "true" },
    { key: "announcement_bar_text", value: "🌹 500 TL ve üzeri alışverişlerde ücretsiz kargo!" },
    { key: "announcement_bar_bg", value: "#9e3055" },
    { key: "announcement_bar_color", value: "#ffffff" },
    { key: "footer_text", value: "© 2024 HİERA. Tüm hakları saklıdır." },
    { key: "footer_about", value: "HİERA, kadın modasında premium butik deneyimi sunan Türkiye'nin önde gelen e-ticaret platformlarından biridir." },
    { key: "seo_title", value: "HİERA — Premium Butik Moda" },
    { key: "seo_description", value: "Türkiye'nin en zarif butik moda koleksiyonu. Kadın giyim, aksesuar ve daha fazlası." },
    { key: "seo_keywords", value: "butik moda, kadın giyim, aksesuar, premium elbise, istanbul butik" },
    { key: "theme_primary_color", value: "#9e3055" },
    { key: "theme_accent_color", value: "#c9975a" },
  ];

  for (const setting of defaults) {
    await prisma.siteSetting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }

  console.log("✅ Site ayarları yüklendi");
}

async function seedCategories() {
  console.log("📂 Kategoriler oluşturuluyor...");

  const categories = [
    { name: "Giyim", slug: "giyim", description: "Kadın giyim koleksiyonu", sortOrder: 1 },
    { name: "Aksesuar", slug: "aksesuar", description: "Şık aksesuarlar", sortOrder: 2 },
    { name: "Çanta", slug: "canta", description: "Premium çanta koleksiyonu", sortOrder: 3 },
    { name: "Ayakkabı", slug: "ayakkabi", description: "Zarif ayakkabılar", sortOrder: 4 },
    { name: "Takı", slug: "taki", description: "Özel el yapımı takılar", sortOrder: 5 },
  ];

  const subCategories = [
    { name: "Elbise", slug: "elbise", parentSlug: "giyim", sortOrder: 1 },
    { name: "Bluz", slug: "bluz", parentSlug: "giyim", sortOrder: 2 },
    { name: "Pantolon", slug: "pantolon", parentSlug: "giyim", sortOrder: 3 },
    { name: "Ceket", slug: "ceket", parentSlug: "giyim", sortOrder: 4 },
    { name: "Etek", slug: "etek", parentSlug: "giyim", sortOrder: 5 },
    { name: "Güneş Gözlüğü", slug: "gunes-gozlugu", parentSlug: "aksesuar", sortOrder: 1 },
    { name: "Kemer", slug: "kemer", parentSlug: "aksesuar", sortOrder: 2 },
    { name: "Atkı & Şal", slug: "atki-sal", parentSlug: "aksesuar", sortOrder: 3 },
    { name: "El Çantası", slug: "el-cantasi", parentSlug: "canta", sortOrder: 1 },
    { name: "Omuz Çantası", slug: "omuz-cantasi", parentSlug: "canta", sortOrder: 2 },
    { name: "Sırt Çantası", slug: "sirt-cantasi", parentSlug: "canta", sortOrder: 3 },
    { name: "Sandalet", slug: "sandalet", parentSlug: "ayakkabi", sortOrder: 1 },
    { name: "Topuklu", slug: "topuklu", parentSlug: "ayakkabi", sortOrder: 2 },
    { name: "Düz Topuk", slug: "duz-topuk", parentSlug: "ayakkabi", sortOrder: 3 },
    { name: "Kolye", slug: "kolye", parentSlug: "taki", sortOrder: 1 },
    { name: "Bileklik", slug: "bileklik", parentSlug: "taki", sortOrder: 2 },
    { name: "Küpe", slug: "kupe", parentSlug: "taki", sortOrder: 3 },
  ];

  const createdCategories: Record<string, string> = {};

  for (const cat of categories) {
    const created = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: { ...cat, isActive: true },
    });
    createdCategories[cat.slug] = created.id;
  }

  for (const sub of subCategories) {
    const parentId = createdCategories[sub.parentSlug];
    await prisma.category.upsert({
      where: { slug: sub.slug },
      update: {},
      create: {
        name: sub.name,
        slug: sub.slug,
        parentId,
        sortOrder: sub.sortOrder,
        isActive: true,
      },
    });
  }

  console.log("✅ Kategoriler ve alt kategoriler oluşturuldu");
  return createdCategories;
}

async function seedBrands() {
  console.log("🏷️ Markalar oluşturuluyor...");

  const brands = [
    { name: "HİERA Originals", slug: "HİERA-originals" },
    { name: "Atelier Rose", slug: "atelier-rose" },
    { name: "Maison Élégant", slug: "maison-elegant" },
    { name: "Studio Noir", slug: "studio-noir" },
  ];

  const brandIds: string[] = [];
  for (const brand of brands) {
    const created = await prisma.brand.upsert({
      where: { slug: brand.slug },
      update: {},
      create: { ...brand, isActive: true },
    });
    brandIds.push(created.id);
  }

  console.log("✅ Markalar oluşturuldu");
  return brandIds;
}

async function seedProducts(categoryIds: Record<string, string>, brandIds: string[]) {
  console.log("🛍️ Demo ürünler oluşturuluyor...");

  const products = [
    {
      name: "Saten Gece Elbisesi",
      slug: "saten-gece-elbisesi",
      shortDescription: "İpek dokusu saten kumaştan zarif gece elbisesi",
      description: "Özel geceleriniz için tasarlanmış bu nefes kesici saten elbise, kusursuz drapesi ve zarif silueti ile sizi farklı kılacak. Yüksek kalite saten kumaş, tüm gece boyunca konfor sunmaktadır.",
      sku: "GEC-001",
      price: 1299.90,
      discountPrice: 999.90,
      stock: 25,
      categoryId: categoryIds["elbise"],
      brandId: brandIds[0],
      isActive: true,
      isNew: true,
      isFeatured: true,
      hasVariants: true,
      shippingNote: "Özel paketleme ile gönderilir",
      estimatedDelivery: "2-4 iş günü",
      metaTitle: "Saten Gece Elbisesi | HİERA",
      metaDesc: "Premium saten kumaştan zarif gece elbisesi. S/M/L/XL bedenlerinde.",
    },
    {
      name: "Fransız Ekose Blazer",
      slug: "fransiz-ekose-blazer",
      shortDescription: "Klasik Fransız ekose desenli şık blazer ceket",
      description: "Fransız kumaş dokusundan ilham alan bu blazer, hem iş hem de özel yaşamınıza zarafet katacak. Yapısal kesimi ile siluetinizi mükemmel şekillendiriyor.",
      sku: "CAK-001",
      price: 1599.90,
      stock: 15,
      categoryId: categoryIds["ceket"],
      brandId: brandIds[1],
      isActive: true,
      isFeatured: true,
      hasVariants: true,
      metaTitle: "Fransız Ekose Blazer | HİERA",
      metaDesc: "Klasik ekose desen blazer ceket. Premium kumaş.",
    },
    {
      name: "İpek Fular Bluz",
      slug: "ipek-fular-bluz",
      shortDescription: "Doğal ipekten zarif fular yaka bluz",
      description: "100% doğal ipekten üretilen bu bluz, fular yakası ile şıklığınızı tamamlıyor. Hafif ve nefes alan kumaşı yaz aylarında da konforlu bir seçim sunuyor.",
      sku: "BLZ-001",
      price: 899.90,
      discountPrice: 699.90,
      stock: 30,
      categoryId: categoryIds["bluz"],
      brandId: brandIds[0],
      isActive: true,
      isNew: true,
      isBestSeller: true,
      hasVariants: true,
      metaTitle: "İpek Fular Bluz | HİERA",
      metaDesc: "100% doğal ipek fular yaka bluz.",
    },
    {
      name: "Midi Wrap Etek",
      slug: "midi-wrap-etek",
      shortDescription: "Zarif midi boy wrap etek",
      description: "Her bedene uyum sağlayan wrap kesim bu midi etek, vücudunuzu mükemmel şekilde sarıyor. Çeşitli renk seçenekleri ile gardırobunuzun vazgeçilmezi olacak.",
      sku: "ETK-001",
      price: 749.90,
      discountPrice: 599.90,
      stock: 20,
      categoryId: categoryIds["etek"],
      brandId: brandIds[2],
      isActive: true,
      isBestSeller: true,
      hasVariants: true,
      metaTitle: "Midi Wrap Etek | HİERA",
      metaDesc: "Zarif midi boy wrap etek. Çeşitli renkler.",
    },
    {
      name: "Deri Omuz Çantası",
      slug: "deri-omuz-cantasi",
      shortDescription: "El yapımı gerçek deri omuz çantası",
      description: "İtalyan sanatçılar tarafından elle yapılan bu deri çanta, uzun yıllar boyunca yanınızda olacak. Her günün vazgeçilmez aksesuarı.",
      sku: "CNT-001",
      price: 2499.90,
      stock: 10,
      categoryId: categoryIds["omuz-cantasi"],
      brandId: brandIds[3],
      isActive: true,
      isFeatured: true,
      metaTitle: "Deri Omuz Çantası | HİERA",
      metaDesc: "El yapımı İtalyan derisi omuz çantası.",
    },
    {
      name: "Altın Zincir Kolye",
      slug: "altin-zincir-kolye",
      shortDescription: "925 gümüş altın kaplama zarif zincir kolye",
      description: "Usta kuyumcular tarafından el işçiliği ile üretilen bu zarif zincir kolye, her kombine uyum sağlıyor. 925 ayar gümüş üzerine altın kaplama.",
      sku: "KLY-001",
      price: 599.90,
      stock: 50,
      categoryId: categoryIds["kolye"],
      brandId: brandIds[0],
      isActive: true,
      isNew: true,
      isFeatured: true,
      metaTitle: "Altın Zincir Kolye | HİERA",
      metaDesc: "925 gümüş altın kaplama zincir kolye.",
    },
    {
      name: "Yüksek Bel Pantolon",
      slug: "yuksek-bel-pantolon",
      shortDescription: "Klasik kesim yüksek bel palazzo pantolon",
      description: "Zamansız klasik kesimi ve yüksek beli ile bu pantolon, hem iş hem de özel günlerde şıklığınızı tamamlıyor. Nefes alan viskon karışımı kumaşı ile gün boyu konfor.",
      sku: "PNT-001",
      price: 1099.90,
      discountPrice: 849.90,
      stock: 18,
      categoryId: categoryIds["pantolon"],
      brandId: brandIds[1],
      isActive: true,
      hasVariants: true,
      metaTitle: "Yüksek Bel Pantolon | HİERA",
      metaDesc: "Klasik yüksek bel palazzo pantolon.",
    },
    {
      name: "İnci Küpe Set",
      slug: "inci-kupe-set",
      shortDescription: "Doğal inci damla ve saplı küpe set",
      description: "Doğal tatlı su incisinden tasarlanan bu küpe seti, farklı boyutlarda iki çift küpe içermektedir. Hem günlük hem de özel günlerde kullanım için ideal.",
      sku: "KPE-001",
      price: 449.90,
      discountPrice: 349.90,
      stock: 35,
      categoryId: categoryIds["kupe"],
      brandId: brandIds[0],
      isActive: true,
      isNew: true,
      isBestSeller: true,
      metaTitle: "İnci Küpe Set | HİERA",
      metaDesc: "Doğal tatlı su incisi küpe seti.",
    },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {},
      create: {
        ...product,
        variants:
          product.hasVariants
            ? {
                create: product.slug.includes("elbise") || product.slug.includes("bluz") || product.slug.includes("ceket") || product.slug.includes("etek") || product.slug.includes("pantolon")
                  ? [
                      { name: "XS", size: "XS", stock: Math.floor(product.stock / 4), priceDiff: 0 },
                      { name: "S", size: "S", stock: Math.floor(product.stock / 4), priceDiff: 0 },
                      { name: "M", size: "M", stock: Math.floor(product.stock / 4), priceDiff: 0 },
                      { name: "L", size: "L", stock: Math.floor(product.stock / 4), priceDiff: 0 },
                      { name: "XL", size: "XL", stock: Math.floor(product.stock / 4), priceDiff: 50 },
                    ]
                  : [
                      { name: "Standart", stock: product.stock, priceDiff: 0 },
                    ],
              }
            : undefined,
      },
    });
  }

  console.log("✅ Demo ürünler oluşturuldu");
}

async function seedBankAccounts() {
  console.log("🏦 Banka hesapları oluşturuluyor...");

  const accounts = [
    {
      bankName: "Ziraat Bankası",
      accountName: "HİERA Tekstil Ltd. Şti.",
      iban: "TR330006100519786457840001",
      branch: "Nişantaşı Şubesi",
      description: "Havale/EFT ödemelerinizde açıklama kısmına sipariş numaranızı yazmayı unutmayın.",
      isActive: true,
      sortOrder: 1,
    },
    {
      bankName: "Garanti BBVA",
      accountName: "HİERA Tekstil Ltd. Şti.",
      iban: "TR260006200119000006672564",
      branch: "Şişli Şubesi",
      description: "Havale/EFT ödemelerinizde mutlaka sipariş numaranızı belirtin.",
      isActive: true,
      sortOrder: 2,
    },
  ];

  for (const account of accounts) {
    const existing = await prisma.bankAccount.findFirst({
      where: { iban: account.iban },
    });
    if (!existing) {
      await prisma.bankAccount.create({ data: account });
    }
  }

  console.log("✅ Banka hesapları oluşturuldu");
}

async function seedCoupons() {
  console.log("🎟️ Demo kuponlar oluşturuluyor...");

  const coupons = [
    {
      code: "HİERA10",
      description: "%10 indirim kuponu",
      discountType: "PERCENTAGE" as const,
      discountValue: 10,
      isPublic: true,
      isActive: true,
    },
    {
      code: "ILKKARGO",
      description: "50 TL indirim - İlk alışveriş",
      discountType: "FIXED" as const,
      discountValue: 50,
      minOrderAmount: 300,
      isPublic: true,
      isActive: true,
    },
    {
      code: "VIP2024",
      description: "VIP müşteri %20 indirim",
      discountType: "PERCENTAGE" as const,
      discountValue: 20,
      minOrderAmount: 500,
      maxUsage: 100,
      isPublic: false,
      isActive: true,
    },
  ];

  for (const coupon of coupons) {
    await prisma.coupon.upsert({
      where: { code: coupon.code },
      update: {},
      create: coupon,
    });
  }

  console.log("✅ Demo kuponlar oluşturuldu");
}

async function seedHomepageSections() {
  console.log("🏠 Ana sayfa bölümleri oluşturuluyor...");

  const sections = [
    {
      type: "ANNOUNCEMENT_BAR" as const,
      title: "Duyuru Barı",
      isActive: true,
      sortOrder: 0,
    },
    {
      type: "HERO_SLIDER" as const,
      title: "Hero Slider",
      subtitle: "Yeni Koleksiyon",
      content: {
        slides: [
          {
            title: "Yeni Sezon Koleksiyonu",
            subtitle: "Premium & Zarif",
            description: "2024 İlkbahar-Yaz koleksiyonumuz ile doğanın tazeliğini gardırobunuza taşıyın.",
            buttonText: "Koleksiyonu Keşfet",
            buttonLink: "/kategori/giyim",
          },
        ],
      },
      isActive: true,
      sortOrder: 1,
    },
    {
      type: "FEATURED_CATEGORIES" as const,
      title: "Öne Çıkan Kategoriler",
      isActive: true,
      sortOrder: 2,
    },
    {
      type: "NEW_ARRIVALS" as const,
      title: "Yeni Gelenler",
      subtitle: "Bu Sezonun En Yeni Parçaları",
      isActive: true,
      sortOrder: 3,
    },
    {
      type: "CAMPAIGN_BANNERS" as const,
      title: "Kampanya Bannerları",
      isActive: true,
      sortOrder: 4,
    },
    {
      type: "BEST_SELLERS" as const,
      title: "En Çok Satanlar",
      subtitle: "Müşterilerimizin Favorileri",
      isActive: true,
      sortOrder: 5,
    },
    {
      type: "DISCOUNTED_PRODUCTS" as const,
      title: "İndirimli Ürünler",
      subtitle: "Fırsatları Kaçırmayın",
      isActive: true,
      sortOrder: 6,
    },
    {
      type: "TESTIMONIALS" as const,
      title: "Müşteri Yorumları",
      isActive: true,
      sortOrder: 7,
      content: {
        testimonials: [
          { name: "Ayşe K.", text: "Ürün kalitesi mükemmel, kargo çok hızlı geldi. Kesinlikle tekrar alacağım!", rating: 5 },
          { name: "Zeynep M.", text: "HİERA'nın elbiselerini çok seviyorum. Her seferinde harika bir deneyim.", rating: 5 },
          { name: "Selin A.", text: "Müşteri hizmetleri çok ilgili ve yardımsever. Teşekkürler!", rating: 5 },
        ],
      },
    },
    {
      type: "NEWSLETTER" as const,
      title: "Bülten",
      subtitle: "Özel Tekliflerden Haberdar Olun",
      isActive: true,
      sortOrder: 8,
    },
  ];

  for (const section of sections) {
    const existing = await prisma.homepageSection.findFirst({
      where: { type: section.type },
    });
    if (!existing) {
      await prisma.homepageSection.create({ data: section });
    }
  }

  console.log("✅ Ana sayfa bölümleri oluşturuldu");
}

async function seedStaticPages() {
  console.log("📄 Statik sayfalar oluşturuluyor...");

  const pages = [
    {
      slug: "hakkimizda",
      title: "Hakkımızda",
      content: `<h1>HİERA Hakkında</h1>
<p>HİERA, 2020 yılında İstanbul'un kalbinde, Nişantaşı'nda kurulan premium butik moda markasıdır. Türk kadınının zarafetini ve özgüvenini ön plana çıkaran koleksiyonlarımız ile modanın sınırlarını yeniden çiziyoruz.</p>
<h2>Vizyonumuz</h2>
<p>Her kadının kendine özgü stilini bulmasına yardımcı olmak ve premium kaliteyi erişilebilir kılmak temel vizyonumuzdur.</p>
<h2>Misyonumuz</h2>
<p>Sürdürülebilir üretim anlayışı ile yüksek kalite materyalleri kullanarak, zamansız parçalar yaratmak misyonumuzdur.</p>`,
      metaTitle: "Hakkımızda | HİERA",
      metaDesc: "HİERA butik moda markası hakkında bilgi edinin.",
      isActive: true,
    },
    {
      slug: "iletisim",
      title: "İletişim",
      content: `<h1>İletişim</h1>
<p>Sorularınız ve önerileriniz için bize ulaşın.</p>
<p><strong>E-posta:</strong> info@HİERA.com.tr</p>
<p><strong>Telefon:</strong> 0555 444 33 22</p>
<p><strong>Adres:</strong> Nişantaşı, Şişli, İstanbul</p>`,
      metaTitle: "İletişim | HİERA",
      metaDesc: "HİERA ile iletişime geçin.",
      isActive: true,
    },
    {
      slug: "teslimat-ve-kargo",
      title: "Teslimat ve Kargo",
      content: `<h1>Teslimat ve Kargo Politikası</h1>
<h2>Kargo Süresi</h2>
<p>Siparişleriniz onaylandıktan sonra 1-3 iş günü içinde kargoya verilmektedir. Kargo süresi 2-4 iş günüdür.</p>
<h2>Kargo Ücreti</h2>
<p>500 TL ve üzeri alışverişlerinizde kargo ücretsizdir. Altındaki siparişlerde 49,90 TL kargo ücreti uygulanır.</p>
<h2>Kapıda Ödeme</h2>
<p>Kapıda ödeme seçeneğinde ek 50 TL hizmet bedeli uygulanmaktadır.</p>`,
      metaTitle: "Teslimat ve Kargo | HİERA",
      metaDesc: "HİERA kargo ve teslimat bilgileri.",
      isActive: true,
    },
    {
      slug: "iade-ve-degisim",
      title: "İade ve Değişim",
      content: `<h1>İade ve Değişim Politikası</h1>
<h2>İade Koşulları</h2>
<p>Ürünlerinizi teslim aldıktan sonra 14 gün içinde iade edebilirsiniz. İade edilen ürünlerin kullanılmamış, etiketli ve orijinal ambalajında olması gerekmektedir.</p>
<h2>İade Süreci</h2>
<p>İade talebinizi hesabınızdan veya email yoluyla iletebilirsiniz. İade onayından sonra kargo firması aracılığıyla gönderim yapabilirsiniz.</p>`,
      metaTitle: "İade ve Değişim | HİERA",
      metaDesc: "HİERA iade ve değişim politikası.",
      isActive: true,
    },
    {
      slug: "gizlilik-politikasi",
      title: "Gizlilik Politikası",
      content: `<h1>Gizlilik Politikası</h1>
<p>HİERA olarak kişisel verilerinizin güvenliğini önemsiyoruz. Bu politika, hangi verileri topladığımızı ve nasıl kullandığımızı açıklamaktadır.</p>
<h2>Toplanan Veriler</h2>
<p>Ad, e-posta, adres ve ödeme bilgileri gibi veriler sipariş işlemleri için toplanmaktadır.</p>
<h2>Verilerin Kullanımı</h2>
<p>Verileriniz yalnızca sipariş işlemleri ve müşteri hizmetleri amacıyla kullanılmaktadır. Üçüncü partilerle paylaşılmamaktadır.</p>`,
      metaTitle: "Gizlilik Politikası | HİERA",
      metaDesc: "HİERA gizlilik politikası.",
      isActive: true,
    },
    {
      slug: "kvkk",
      title: "KVKK Aydınlatma Metni",
      content: `<h1>KVKK Aydınlatma Metni</h1>
<p>6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında kişisel verilerinizin işlenmesine ilişkin bilgilendirme metnidir.</p>
<h2>Veri Sorumlusu</h2>
<p>HİERA Tekstil Ltd. Şti. veri sorumlusudur.</p>
<h2>Kişisel Verilerin İşlenme Amaçları</h2>
<p>Kişisel verileriniz sipariş yönetimi, müşteri hizmetleri ve yasal yükümlülüklerin yerine getirilmesi amacıyla işlenmektedir.</p>`,
      metaTitle: "KVKK | HİERA",
      metaDesc: "HİERA KVKK aydınlatma metni.",
      isActive: true,
    },
    {
      slug: "mesafeli-satis-sozlesmesi",
      title: "Mesafeli Satış Sözleşmesi",
      content: `<h1>Mesafeli Satış Sözleşmesi</h1>
<p>İşbu sözleşme, HİERA Tekstil Ltd. Şti. ile müşteri arasındaki elektronik ortamda gerçekleştirilen satış işlemlerine ilişkin hükümleri düzenlemektedir.</p>
<h2>Taraflar</h2>
<p><strong>Satıcı:</strong> HİERA Tekstil Ltd. Şti.</p>
<p><strong>Alıcı:</strong> Siparişi veren müşteri</p>
<h2>Konu</h2>
<p>Bu sözleşme, alıcının HİERA.com.tr üzerinden verdiği siparişlere ilişkin hükümleri kapsamaktadır.</p>`,
      metaTitle: "Mesafeli Satış Sözleşmesi | HİERA",
      metaDesc: "HİERA mesafeli satış sözleşmesi.",
      isActive: true,
    },
    {
      slug: "sss",
      title: "Sık Sorulan Sorular",
      content: `<h1>Sık Sorulan Sorular</h1>
<h2>Siparişim ne zaman gelir?</h2>
<p>Siparişler 1-3 iş günü içinde kargoya verilir ve 2-4 iş günü içinde teslim edilir.</p>
<h2>Nasıl iade yapabilirim?</h2>
<p>Ürünlerinizi teslim aldıktan sonra 14 gün içinde iade edebilirsiniz. İade talebi için hesabınızdan veya email yoluyla bizimle iletişime geçin.</p>
<h2>Hangi ödeme yöntemlerini kabul ediyorsunuz?</h2>
<p>Kredi/banka kartı, havale/EFT ve kapıda ödeme seçeneklerini kabul ediyoruz.</p>`,
      metaTitle: "SSS | HİERA",
      metaDesc: "HİERA sık sorulan sorular.",
      isActive: true,
    },
  ];

  for (const page of pages) {
    await prisma.staticPage.upsert({
      where: { slug: page.slug },
      update: {},
      create: page,
    });
  }

  console.log("✅ Statik sayfalar oluşturuldu");
}

async function main() {
  console.log("🌱 HİERA seed başlıyor...\n");

  await seedUsers();
  await seedSettings();
  const categoryIds = await seedCategories();
  const brandIds = await seedBrands();
  await seedProducts(categoryIds, brandIds);
  await seedBankAccounts();
  await seedCoupons();
  await seedHomepageSections();
  await seedStaticPages();
  await seedProvinces();

  console.log("\n✨ HİERA seed tamamlandı!");
  console.log("\n📋 Demo Hesaplar:");
  console.log("  Super Admin: admin@HİERA.com.tr / HİERA2024!");
  console.log("  Editor:      editor@HİERA.com.tr / Editor2024!");
  console.log("  Müşteri:     musteri@HİERA.com.tr / Musteri2024!");
}

main()
  .catch((e) => {
    console.error("❌ Seed hatası:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

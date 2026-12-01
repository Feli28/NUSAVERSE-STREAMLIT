export const topics = ["Tari", "Pakaian", "Rumah", "Makanan"];

export const cultures = [
  {id:"ambon", name:"Ambon", icon:"🌊", color:"sea", entries:[
    ["Cakalele","Tari perang tradisional yang dikenal di Maluku.","⚔️"],
    ["Baju Cele","Pakaian adat Maluku yang kerap memakai motif kotak atau garis.","👚"],
    ["Baileo","Balai adat tempat pertemuan masyarakat di Maluku.","🏡"],
    ["Papeda","Bubur sagu yang sering dinikmati dengan ikan kuah kuning.","🥣"],
  ]},
  {id:"batak", name:"Batak", icon:"⛰️", color:"hill", entries:[
    ["Tortor","Tarian yang hadir dalam berbagai upacara adat Batak.","💃"],
    ["Ulos","Kain tenun yang diberikan dalam berbagai upacara adat Batak.","🧣"],
    ["Rumah Bolon","Rumah adat Batak Toba dengan atap melengkung.","🏠"],
    ["Arsik","Hidangan ikan berbumbu yang dikenal dalam kuliner Batak.","🐟"],
  ]},
  {id:"chinese", name:"Chinese", icon:"🏮", color:"rose", entries:[
    ["Barongsai","Pertunjukan tari singa yang sering tampil saat Imlek.","🦁"],
    ["Cheongsam","Busana tradisional Tionghoa yang juga dikenal sebagai qipao.","👗"],
    ["Rumah Tjong A Fie","Rumah bersejarah di Medan yang memadukan unsur arsitektur Tionghoa, Melayu, dan Eropa.","🏘️"],
    ["Kue Keranjang","Kue dari tepung ketan yang sering disajikan saat Imlek.","🍘"],
  ]},
  {id:"javanese", name:"Javanese", icon:"🌾", color:"gold", entries:[
    ["Serimpi","Tari klasik keraton Jawa dengan gerak yang terukur.","💃"],
    ["Kebaya","Busana yang dikenal di Jawa dan berbagai daerah lain di Nusantara.","👚"],
    ["Joglo","Rumah tradisional Jawa yang dikenal dengan empat tiang utama bernama soko guru.","🏡"],
    ["Gudeg","Hidangan nangka muda berbumbu yang terkenal dari Yogyakarta.","🍲"],
  ]},
  {id:"kalimantan", name:"Kalimantan", icon:"🌿", color:"leaf", entries:[
    ["Tari Hudoq","Tari bertopeng yang dipraktikkan oleh beberapa komunitas Dayak.","🎭"],
    ["King Baba","Busana tradisional pria Dayak di Kalimantan Barat.","👕"],
    ["Rumah Betang","Rumah panjang yang dikenal di sejumlah komunitas Dayak.","🏘️"],
    ["Juhu Singkah","Masakan berbahan umbut rotan yang dikenal di Kalimantan Tengah.","🥬"],
  ]},
  {id:"toraja", name:"Toraja", icon:"☀️", color:"earth", entries:[
    ["Pa’gellu","Tari yang sering dibawakan dalam perayaan masyarakat Toraja.","💃"],
    ["Seppa Tallung Buku","Pakaian tradisional pria Toraja dengan celana selutut.","👖"],
    ["Tongkonan","Rumah adat Toraja yang memiliki atap melengkung menyerupai perahu.","🏠"],
    ["Pa’piong","Hidangan berbumbu yang dimasak di dalam bambu.","🎋"],
  ]},
  {id:"papuan", name:"Papuan", icon:"🌺", color:"lake", entries:[
    ["Tari Yospan","Tari pergaulan Papua yang berkembang dari Yosim dan Pancar.","💃"],
    ["Koteka","Busana tradisional yang digunakan oleh sebagian masyarakat dataran tinggi Papua.","🌿"],
    ["Honai","Rumah tradisional bundar beratap jerami yang dikenal di pegunungan Papua.","🛖"],
    ["Sagu Lempeng","Olahan sagu yang dipanggang hingga menjadi lempengan.","🍞"],
  ]},
];

export const facts = cultures.flatMap(culture => culture.entries.map(([name, text, icon], index) => ({
  cultureId:culture.id, cultureName:culture.name, name, text, icon, topic:topics[index],
})));

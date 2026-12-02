export const topics = ["Dance", "Attire", "Architecture", "Food"];

export const cultures = [
  {id:"ambon", name:"Ambon", icon:"🌊", color:"sea", entries:[
    ["Cakalele","A traditional war dance from Maluku.","⚔️"],
    ["Baju Cele","Traditional clothing from Maluku, often patterned with checks or stripes.","👚"],
    ["Baileo","A traditional meeting hall used by communities in Maluku.","🏡"],
    ["Papeda","A sago porridge often served with fish in yellow broth.","🥣"],
  ]},
  {id:"batak", name:"Batak", icon:"⛰️", color:"hill", entries:[
    ["Tortor","A dance performed at many Batak ceremonies.","💃"],
    ["Ulos","A woven textile presented on many Batak ceremonial occasions.","🧣"],
    ["Rumah Bolon","A traditional Batak Toba house with a curved roof.","🏠"],
    ["Arsik","A spiced fish dish in Batak cuisine.","🐟"],
  ]},
  {id:"chinese", name:"Chinese", icon:"🏮", color:"rose", entries:[
    ["Barongsai","A lion dance often performed during Lunar New Year.","🦁"],
    ["Cheongsam","A traditional Chinese garment also called qipao.","👗"],
    ["Rumah Tjong A Fie","A historic house in Medan that combines Chinese, Malay, and European architectural features.","🏘️"],
    ["Kue Keranjang","A sticky rice cake often served during Lunar New Year.","🍘"],
  ]},
  {id:"javanese", name:"Javanese", icon:"🌾", color:"gold", entries:[
    ["Serimpi","A classical Javanese court dance with measured movements.","💃"],
    ["Kebaya","A garment worn in Java and many other parts of Indonesia.","👚"],
    ["Joglo","A traditional Javanese house with four main pillars called soko guru.","🏡"],
    ["Gudeg","A dish of spiced young jackfruit associated with Yogyakarta.","🍲"],
  ]},
  {id:"kalimantan", name:"Kalimantan", icon:"🌿", color:"leaf", entries:[
    ["Tari Hudoq","A masked dance practiced by some Dayak communities.","🎭"],
    ["King Baba","Traditional Dayak menswear from West Kalimantan.","👕"],
    ["Rumah Betang","A longhouse found in several Dayak communities.","🏘️"],
    ["Juhu Singkah","A dish made with tender rattan shoots and associated with Central Kalimantan.","🥬"],
  ]},
  {id:"toraja", name:"Toraja", icon:"☀️", color:"earth", entries:[
    ["Pa’gellu","A dance often performed at Toraja celebrations.","💃"],
    ["Seppa Tallung Buku","Traditional Toraja menswear with knee-length trousers.","👖"],
    ["Tongkonan","A traditional Toraja house with a curved, boat-shaped roof.","🏠"],
    ["Pa’piong","A seasoned dish cooked inside a bamboo tube.","🎋"],
  ]},
  {id:"papuan", name:"Papuan", icon:"🌺", color:"lake", entries:[
    ["Tari Yospan","A Papuan social dance that developed from Yosim and Pancar.","💃"],
    ["Koteka","A traditional garment worn by some communities in the Papuan highlands.","🌿"],
    ["Honai","A round, thatched house traditionally found in the Papuan highlands.","🛖"],
    ["Sagu Lempeng","A flat cake made from baked sago.","🍞"],
  ]},
];

export const facts = cultures.flatMap(culture => culture.entries.map(([name, text, icon], index) => ({
  cultureId:culture.id, cultureName:culture.name, name, text, icon, topic:topics[index],
})));

export const traditionalMusic = {
  ambon:["Tifa", "This single-headed drum accompanies songs, dances, and ceremonies in Maluku."],
  batak:["Gondang sabangunan", "This Batak Toba ceremonial ensemble brings together tuned drums, gongs, and a reed instrument called the sarune bolon."],
  chinese:["Gambang kromong", "This ensemble developed in Batavia, blending Chinese string instruments with local percussion such as the gambang xylophone and kromong gongs."],
  javanese:["Gamelan", "Javanese gamelan ensembles use instruments such as bronze gongs and metallophones for ceremonies and performances, including wayang puppetry."],
  kalimantan:["Sape’", "This plucked wooden lute is played by several Dayak communities in Borneo."],
  toraja:["Pa’pompang", "In this Toraja ensemble, players blow bamboo tubes of different lengths to produce different pitches."],
  papuan:["Pikon", "This bamboo mouth harp is played in parts of the Papuan highlands."],
};

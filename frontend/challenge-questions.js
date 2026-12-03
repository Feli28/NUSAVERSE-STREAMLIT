// Challenge question bank. Keep the ID and order of each slot.
export const quizzes = {
  quick: [
    // Round 1
    {id:0, prompt:"Which dance uses a handkerchief as its main prop?", options:["Cakalele Dance", "Lenso Dance", "Sawat Dance", "Katreji Dance"], answer:"Lenso Dance"},
    {id:1, prompt:"Which Batak woven cloth may be given to relatives as a symbol of blessings and respect?", options:["Jarik", "Passapu", "Hanfu", "Ulos"], answer:"Ulos"},
    {id:2, prompt:"Which sticky rice cake is traditionally associated with Lunar New Year?", options:["Lapet", "Serabi", "Kue Keranjang", "Mooncake"], answer:"Kue Keranjang"},
    {id:3, prompt:"Which instrument in the Javanese gallery is a bamboo flute?", options:["Suling", "Kendang", "Bonang", "Saron"], answer:"Suling"},
    {id:4, prompt:"Which people in the Baliem Valley are known for traditional Honai houses?", options:["Tehit", "Dani", "Arfak", "Korowai"], answer:"Dani"},
    // Round 2
    {id:5, prompt:"Which dish is cooked inside bamboo over a fire?", options:["Pa’piong", "Dangkot", "Deppa Tori", "Tu’tuk Utan"], answer:"Pa’piong"},
    {id:6, prompt:"Which East Kalimantan dance is influenced by Malay and Islamic traditions?", options:["Hudoq Dance", "Kancet Ledo Dance", "Jepen Dance", "Gong Dance"], answer:"Jepen Dance"},
    {id:7, prompt:"Which Batak instrument is a set of different-sized drums played with sticks?", options:["Hasapi", "Sulim", "Sarune Bolon", "Taganing"], answer:"Taganing"},
    {id:8, prompt:"In the Ambonese directional terms kadara and kalao, what does kalao mean?", options:["Toward the sea", "Toward a market", "Toward the mountains", "Toward a village center"], answer:"Toward the sea"},
    {id:9, prompt:"Which garment is also called qipao?", options:["Cheongsam", "Hanfu", "Surjan", "Tang Suit"], answer:"Cheongsam"},
    // Round 3
    {id:10, prompt:"What is the main ingredient in gudeg?", options:["Sticky rice", "Young jackfruit", "Sago starch", "Grated cassava"], answer:"Young jackfruit"},
    {id:11, prompt:"Which small bamboo instrument is associated with the Dani people?", options:["Pikon", "Arababu", "Hasapi", "Suona"], answer:"Pikon"},
    {id:12, prompt:"Which Toraja ceremony honors the deceased?", options:["Rambu Tuka", "Angpao", "Qingming", "Rambu Solo’"], answer:"Rambu Solo’"},
    {id:13, prompt:"Which Maluku outfit is described as having geometric striped patterns?", options:["Kebaya Putih", "Baniang", "Baju Cele", "Kebaya Dansa"], answer:"Baju Cele"},
    {id:14, prompt:"Which dish is associated with West Kalimantan and made with rice, vegetables, herbs, and spices?", options:["Bubur Pedas", "Amplang", "Bingka", "Soto Banjar"], answer:"Bubur Pedas"},
    // Round 4
    {id:15, prompt:"What animal does a Barongsai costume represent?", options:["Eagle", "Dragon", "Lion", "Horse"], answer:"Lion"},
    {id:16, prompt:"Which Batak fish dish is prepared without cooking the fish over direct heat?", options:["Arsik", "Saksang", "Mie Gomak", "Naniura"], answer:"Naniura"},
    {id:17, prompt:"What is the traditional Javanese writing system called?", options:["Ngoko", "Weton", "Aksara Jawa", "Banyumasan"], answer:"Aksara Jawa"},
    {id:18, prompt:"Which Toraja item is a traditional head covering worn by men?", options:["Seppa Tallung", "Passapu", "Pokko’", "Jarik"], answer:"Passapu"},
    {id:19, prompt:"Which performance combines elements of singing, dancing, and music in Biak traditions?", options:["Sajojo Dance", "Yospan Dance", "Wor Dance", "Isosolo Dance"], answer:"Wor Dance"},
    // Round 5
    {id:20, prompt:"Which Dayak instrument consists of a set of small gong-like instruments?", options:["Kelentangan", "Tifa", "Gambus Kutai", "Keledi"], answer:"Kelentangan"},
    {id:21, prompt:"Which Maluku dish combines rice, cowpeas, and grated coconut?", options:["Kohu-Kohu", "Ikan Kuah Kuning", "Sagu Lempeng", "Nasi Lapola"], answer:"Nasi Lapola"},
    {id:22, prompt:"During which festival do families visit and clean their ancestors’ graves?", options:["Mid-Autumn Festival", "Qingming", "Dragon Boat Festival", "Lunar New Year"], answer:"Qingming"},
    {id:23, prompt:"Which dance is associated with the Batak Karo community and a bird of the same name?", options:["Tor-Tor Somba", "Piso Surit Dance", "Tor-Tor Pangurason", "Tor-Tor Naposo Bulung"], answer:"Piso Surit Dance"},
    {id:24, prompt:"What material is traditionally used to make a koteka?", options:["Bronze", "Cotton felt", "Woven silk", "Dried gourd"], answer:"Dried gourd"},
    // Round 6
    {id:25, prompt:"Which Toraja instrument is a small bamboo mouth harp?", options:["Karombi", "Sarune Bolon", "Gendang Toraja", "Suling"], answer:"Karombi"},
    {id:26, prompt:"Which dance from Java features graceful hand movements and is performed at welcoming events?", options:["Lenso Dance", "Sajojo Dance", "Hudoq Dance", "Gambyong Dance"], answer:"Gambyong Dance"},
    {id:27, prompt:"Which technique adds colorful patterns to many of the Dayak outfits described in Explore?", options:["Metal casting", "Beadwork", "Stone carving", "Wax-resist dyeing"], answer:"Beadwork"},
    {id:28, prompt:"Which food is wrapped in bamboo leaves and associated with the Dragon Boat Festival?", options:["Kue Keranjang", "Lumpia", "Bakcang", "Mooncake"], answer:"Bakcang"},
    {id:29, prompt:"Which ceremony honors Batak ancestors by moving their remains to a different resting place?", options:["Mangokal Holi", "Qingming", "Rambu Tuka", "Rambu Solo’"], answer:"Mangokal Holi"},
    // Round 7
    {id:30, prompt:"Which instrument from Maluku is made from a conch shell?", options:["Totobuang", "Tifa", "Tahuri", "Arababu"], answer:"Tahuri"},
    {id:31, prompt:"What gives papeda its sticky texture?", options:["Rice noodles", "Ground peanuts", "Wheat flour", "Sago starch"], answer:"Sago starch"},
    {id:32, prompt:"Which Toraja funeral performance involves participants moving in a circle while singing?", options:["Manimbong Dance", "Ma’badong Dance", "Ma’randing Dance", "Pa’gellu Dance"], answer:"Ma’badong Dance"},
    {id:33, prompt:"Which textile tradition uses a wax-resist process to create patterns?", options:["Ulos", "Hanfu", "Batik", "Baju Cele"], answer:"Batik"},
    {id:34, prompt:"Which Dayak tradition described in Fun Facts is associated with long earlobes and cultural identity?", options:["Telingaan Aruu", "Mangokal Holi", "Rambu Tuka", "Weton"], answer:"Telingaan Aruu"},
    // Round 8
    {id:35, prompt:"Which instrument is a plucked lute with a pear-shaped body?", options:["Erhu", "Suona", "Pipa", "Gong"], answer:"Pipa"},
    {id:36, prompt:"Which spice gives Batak dishes a distinctive tingling sensation?", options:["Grated coconut", "Turmeric", "Palm sugar", "Andaliman"], answer:"Andaliman"},
    {id:37, prompt:"Which museum is named in the Fun Facts about Ambon?", options:["Batik Museum of Yogyakarta", "Siwalima Museum", "Ullen Sentalu Museum", "National Museum of Indonesia"], answer:"Siwalima Museum"},
    {id:38, prompt:"Which place in Papua is highlighted for its coral reefs and marine biodiversity?", options:["Puncak Jaya", "Raja Ampat", "Lake Sentani", "Baliem Valley"], answer:"Raja Ampat"},
    {id:39, prompt:"Which Toraja ceremony expresses gratitude and can mark a new or renovated Tongkonan?", options:["Mangokal Holi", "Qingming", "Rambu Solo’", "Rambu Tuka"], answer:"Rambu Tuka"},
  ],
  picture: [
    // Round 1
    {
      id: 0,
      prompt: "Which dance is shown in this illustration?",
      options: ["Cakalele","Tortor","Barongsai","Serimpi"],
      answer: "Cakalele",
      visual: "assets/challenge/01.webp",
    },
    {
      id: 1,
      prompt: "Which garment is shown in this illustration?",
      options: ["Cheongsam","Baju Cele","Kebaya","King Baba"],
      answer: "Baju Cele",
      visual: "assets/challenge/02.webp",
    },
    // Round 2
    {
      id: 2,
      prompt: "Which building is shown in this illustration?",
      options: ["Joglo","Rumah Betang","Baileo","Tongkonan"],
      answer: "Baileo",
      visual: "assets/challenge/03.webp",
    },
    {
      id: 3,
      prompt: "Which dish is shown in this illustration?",
      options: ["Juhu Singkah","Pa’piong","Sagu Lempeng","Papeda"],
      answer: "Papeda",
      visual: "assets/challenge/04.webp",
    },
    // Round 3
    {
      id: 4,
      prompt: "Which garment is shown in this illustration?",
      options: ["Ulos","Seppa Tallung Buku","Koteka","Baju Cele"],
      answer: "Ulos",
      visual: "assets/challenge/05.webp",
    },
    {
      id: 5,
      prompt: "Which building is shown in this illustration?",
      options: ["Honai","Rumah Bolon","Baileo","Rumah Tjong A Fie"],
      answer: "Rumah Bolon",
      visual: "assets/challenge/06.webp",
    },
    // Round 4
    {
      id: 6,
      prompt: "Which dish is shown in this illustration?",
      options: ["Papeda","Kue Keranjang","Arsik","Gudeg"],
      answer: "Arsik",
      visual: "assets/challenge/07.webp",
    },
    {
      id: 7,
      prompt: "Which dance is shown in this illustration?",
      options: ["Tortor","Serimpi","Tari Hudoq","Barongsai"],
      answer: "Barongsai",
      visual: "assets/challenge/08.webp",
    },
    // Round 5
    {
      id: 8,
      prompt: "Which garment is shown in this illustration?",
      options: ["Cheongsam","Kebaya","King Baba","Seppa Tallung Buku"],
      answer: "Cheongsam",
      visual: "assets/challenge/09.webp",
    },
    {
      id: 9,
      prompt: "Which building is shown in this illustration?",
      options: ["Rumah Betang","Rumah Tjong A Fie","Tongkonan","Honai"],
      answer: "Rumah Tjong A Fie",
      visual: "assets/challenge/10.webp",
    },
    // Round 6
    {
      id: 10,
      prompt: "Which dish is shown in this illustration?",
      options: ["Pa’piong","Sagu Lempeng","Kue Keranjang","Papeda"],
      answer: "Kue Keranjang",
      visual: "assets/challenge/11.webp",
    },
    {
      id: 11,
      prompt: "Which building is shown in this illustration?",
      options: ["Honai","Baileo","Rumah Bolon","Joglo"],
      answer: "Joglo",
      visual: "assets/challenge/12.webp",
    },
    // Round 7
    {
      id: 12,
      prompt: "Which dance is shown in this illustration?",
      options: ["Tari Hudoq","Cakalele","Tortor","Barongsai"],
      answer: "Tari Hudoq",
      visual: "assets/challenge/13.webp",
    },
    {
      id: 13,
      prompt: "Which dance is shown in this illustration?",
      options: ["Tortor","Pa’gellu","Barongsai","Serimpi"],
      answer: "Pa’gellu",
      visual: "assets/challenge/14.webp",
    },
    // Round 8
    {
      id: 14,
      prompt: "Which building is shown in this illustration?",
      options: ["Rumah Tjong A Fie","Joglo","Tongkonan","Rumah Betang"],
      answer: "Tongkonan",
      visual: "assets/challenge/15.webp",
    },
    {
      id: 15,
      prompt: "Which building is shown in this illustration?",
      options: ["Joglo","Rumah Betang","Tongkonan","Honai"],
      answer: "Honai",
      visual: "assets/challenge/16.webp",
    },
  ],
};

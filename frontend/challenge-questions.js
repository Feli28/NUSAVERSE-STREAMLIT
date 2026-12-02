// Challenge question bank. Keep the ID and order of each slot.
export const quizzes = {
  quick: [
    // Round 1
    {
      id: 0,
      prompt: "Which dance from the Ambon collection matches this clue? A traditional war dance from Maluku.",
      options: ["Cakalele","Tortor","Barongsai","Serimpi"],
      answer: "Cakalele",
    },
    {
      id: 1,
      prompt: "Which garment from the Ambon collection matches this clue? Traditional clothing from Maluku, often patterned with checks or stripes.",
      options: ["Cheongsam","Baju Cele","Kebaya","King Baba"],
      answer: "Baju Cele",
    },
    {
      id: 2,
      prompt: "Which building from the Ambon collection matches this clue? A traditional meeting hall used by communities in Maluku.",
      options: ["Joglo","Rumah Betang","Baileo","Tongkonan"],
      answer: "Baileo",
    },
    {
      id: 3,
      prompt: "Which dish from the Ambon collection matches this clue? A sago porridge often served with fish in yellow broth.",
      options: ["Juhu Singkah","Pa’piong","Sagu Lempeng","Papeda"],
      answer: "Papeda",
    },
    {
      id: 4,
      prompt: "Which dance from the Batak collection matches this clue? A dance performed at many Batak ceremonies.",
      options: ["Tortor","Pa’gellu","Tari Yospan","Cakalele"],
      answer: "Tortor",
    },
    // Round 2
    {
      id: 5,
      prompt: "Which garment from the Batak collection matches this clue? A woven textile presented on many Batak ceremonial occasions.",
      options: ["Koteka","Ulos","Baju Cele","Cheongsam"],
      answer: "Ulos",
    },
    {
      id: 6,
      prompt: "Which building from the Batak collection matches this clue? A traditional Batak Toba house with a curved roof.",
      options: ["Baileo","Rumah Tjong A Fie","Rumah Bolon","Joglo"],
      answer: "Rumah Bolon",
    },
    {
      id: 7,
      prompt: "Which dish from the Batak collection matches this clue? A spiced fish dish in Batak cuisine.",
      options: ["Kue Keranjang","Gudeg","Juhu Singkah","Arsik"],
      answer: "Arsik",
    },
    {
      id: 8,
      prompt: "Which dance from the Chinese collection matches this clue? A lion dance often performed during Lunar New Year.",
      options: ["Barongsai","Serimpi","Tari Hudoq","Pa’gellu"],
      answer: "Barongsai",
    },
    {
      id: 9,
      prompt: "Which garment from the Chinese collection matches this clue? A traditional Chinese garment also called qipao.",
      options: ["King Baba","Cheongsam","Seppa Tallung Buku","Koteka"],
      answer: "Cheongsam",
    },
    // Round 3
    {
      id: 10,
      prompt: "Which building from the Chinese collection matches this clue? A historic house in Medan that combines Chinese, Malay, and European architectural features.",
      options: ["Tongkonan","Honai","Rumah Tjong A Fie","Baileo"],
      answer: "Rumah Tjong A Fie",
    },
    {
      id: 11,
      prompt: "Which dish from the Chinese collection matches this clue? A sticky rice cake often served during Lunar New Year.",
      options: ["Sagu Lempeng","Papeda","Arsik","Kue Keranjang"],
      answer: "Kue Keranjang",
    },
    {
      id: 12,
      prompt: "Which dance from the Javanese collection matches this clue? A classical Javanese court dance with measured movements.",
      options: ["Serimpi","Cakalele","Tortor","Barongsai"],
      answer: "Serimpi",
    },
    {
      id: 13,
      prompt: "Which garment from the Javanese collection matches this clue? A garment worn in Java and many other parts of Indonesia.",
      options: ["Ulos","Kebaya","Cheongsam","King Baba"],
      answer: "Kebaya",
    },
    {
      id: 14,
      prompt: "Which building from the Javanese collection matches this clue? A traditional Javanese house with four main pillars called soko guru.",
      options: ["Rumah Tjong A Fie","Rumah Betang","Joglo","Tongkonan"],
      answer: "Joglo",
    },
    // Round 4
    {
      id: 15,
      prompt: "Which dish from the Javanese collection matches this clue? A dish of spiced young jackfruit associated with Yogyakarta.",
      options: ["Juhu Singkah","Pa’piong","Sagu Lempeng","Gudeg"],
      answer: "Gudeg",
    },
    {
      id: 16,
      prompt: "Which dance from the Kalimantan collection matches this clue? A masked dance practiced by some Dayak communities.",
      options: ["Tari Hudoq","Pa’gellu","Tari Yospan","Cakalele"],
      answer: "Tari Hudoq",
    },
    {
      id: 17,
      prompt: "Which garment from the Kalimantan collection matches this clue? Traditional Dayak menswear from West Kalimantan.",
      options: ["Koteka","King Baba","Baju Cele","Ulos"],
      answer: "King Baba",
    },
    {
      id: 18,
      prompt: "Which building from the Kalimantan collection matches this clue? A longhouse found in several Dayak communities.",
      options: ["Baileo","Rumah Bolon","Rumah Betang","Rumah Tjong A Fie"],
      answer: "Rumah Betang",
    },
    {
      id: 19,
      prompt: "Which dish from the Kalimantan collection matches this clue? A dish made with tender rattan shoots and associated with Central Kalimantan.",
      options: ["Arsik","Kue Keranjang","Gudeg","Juhu Singkah"],
      answer: "Juhu Singkah",
    },
    // Round 5
    {
      id: 20,
      prompt: "Which dance from the Toraja collection matches this clue? A dance often performed at Toraja celebrations.",
      options: ["Pa’gellu","Barongsai","Serimpi","Tari Hudoq"],
      answer: "Pa’gellu",
    },
    {
      id: 21,
      prompt: "Which garment from the Toraja collection matches this clue? Traditional Toraja menswear with knee-length trousers.",
      options: ["Kebaya","Seppa Tallung Buku","King Baba","Koteka"],
      answer: "Seppa Tallung Buku",
    },
    {
      id: 22,
      prompt: "Which building from the Toraja collection matches this clue? A traditional Toraja house with a curved, boat-shaped roof.",
      options: ["Rumah Betang","Honai","Tongkonan","Baileo"],
      answer: "Tongkonan",
    },
    {
      id: 23,
      prompt: "Which dish from the Toraja collection matches this clue? A seasoned dish cooked inside a bamboo tube.",
      options: ["Sagu Lempeng","Papeda","Arsik","Pa’piong"],
      answer: "Pa’piong",
    },
    {
      id: 24,
      prompt: "Which dance from the Papuan collection matches this clue? A Papuan social dance that developed from Yosim and Pancar.",
      options: ["Tari Yospan","Cakalele","Tortor","Barongsai"],
      answer: "Tari Yospan",
    },
    // Round 6
    {
      id: 25,
      prompt: "Which garment from the Papuan collection matches this clue? A traditional garment worn by some communities in the Papuan highlands.",
      options: ["Ulos","Koteka","Cheongsam","Kebaya"],
      answer: "Koteka",
    },
    {
      id: 26,
      prompt: "Which building from the Papuan collection matches this clue? A round, thatched house traditionally found in the Papuan highlands.",
      options: ["Rumah Tjong A Fie","Joglo","Honai","Rumah Betang"],
      answer: "Honai",
    },
    {
      id: 27,
      prompt: "Which dish from the Papuan collection matches this clue? A flat cake made from baked sago.",
      options: ["Gudeg","Juhu Singkah","Pa’piong","Sagu Lempeng"],
      answer: "Sagu Lempeng",
    },
    {
      id: 28,
      prompt: "Which term matches this description? A traditional war dance from Maluku.",
      options: ["Cakalele","Pa’gellu","Tari Yospan","Tortor"],
      answer: "Cakalele",
    },
    {
      id: 29,
      prompt: "Which term matches this description? Traditional clothing from Maluku, often patterned with checks or stripes.",
      options: ["Koteka","Baju Cele","Ulos","Cheongsam"],
      answer: "Baju Cele",
    },
    // Round 7
    {
      id: 30,
      prompt: "Which term matches this description? A traditional meeting hall used by communities in Maluku.",
      options: ["Rumah Bolon","Rumah Tjong A Fie","Baileo","Joglo"],
      answer: "Baileo",
    },
    {
      id: 31,
      prompt: "Which term matches this description? A sago porridge often served with fish in yellow broth.",
      options: ["Kue Keranjang","Gudeg","Juhu Singkah","Papeda"],
      answer: "Papeda",
    },
    {
      id: 32,
      prompt: "Which term matches this description? A dance performed at many Batak ceremonies.",
      options: ["Tortor","Serimpi","Tari Hudoq","Pa’gellu"],
      answer: "Tortor",
    },
    {
      id: 33,
      prompt: "Which term matches this description? A woven textile presented on many Batak ceremonial occasions.",
      options: ["King Baba","Ulos","Seppa Tallung Buku","Koteka"],
      answer: "Ulos",
    },
    {
      id: 34,
      prompt: "Which term matches this description? A traditional Batak Toba house with a curved roof.",
      options: ["Tongkonan","Honai","Rumah Bolon","Baileo"],
      answer: "Rumah Bolon",
    },
    // Round 8
    {
      id: 35,
      prompt: "Which term matches this description? A spiced fish dish in Batak cuisine.",
      options: ["Sagu Lempeng","Papeda","Kue Keranjang","Arsik"],
      answer: "Arsik",
    },
    {
      id: 36,
      prompt: "Which term matches this description? A lion dance often performed during Lunar New Year.",
      options: ["Barongsai","Cakalele","Tortor","Serimpi"],
      answer: "Barongsai",
    },
    {
      id: 37,
      prompt: "Which term matches this description? A traditional Chinese garment also called qipao.",
      options: ["Ulos","Cheongsam","Kebaya","King Baba"],
      answer: "Cheongsam",
    },
    {
      id: 38,
      prompt: "Which term matches this description? A historic house in Medan that combines Chinese, Malay, and European architectural features.",
      options: ["Joglo","Rumah Betang","Rumah Tjong A Fie","Tongkonan"],
      answer: "Rumah Tjong A Fie",
    },
    {
      id: 39,
      prompt: "Which term matches this description? A sticky rice cake often served during Lunar New Year.",
      options: ["Juhu Singkah","Pa’piong","Sagu Lempeng","Kue Keranjang"],
      answer: "Kue Keranjang",
    },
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

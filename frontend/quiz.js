const miniQuizzes = {
  ambon:[
    {id:0, prompt:"Which pair of props is associated with Cakalele?", options:["A gong and a mallet", "A handkerchief and a ribbon", "A parang and a salawaku", "A fan and a parasol"], answer:"A parang and a salawaku"},
    {id:1, prompt:"How are the small gongs in a totobuang set played?", options:["Their strings are plucked.", "They are struck with mallets.", "They are blown through.", "They are rubbed with a bow."], answer:"They are struck with mallets."},
    {id:2, prompt:"What is the main piece of a Kebaya Putih outfit?", options:["A striped jacket", "A woven head covering", "A pair of embroidered trousers", "A white kebaya"], answer:"A white kebaya"},
    {id:3, prompt:"What is a defining feature of ikan kuah kuning?", options:["Its sweet palm sugar filling", "Its sticky sago dough", "Its grilled banana-leaf wrapper", "Its yellow, spice-rich fish broth"], answer:"Its yellow, spice-rich fish broth"},
  ],
  batak:[
    {id:0, prompt:"What do the gestures of Tor-Tor Somba express?", options:["A farewell to travelers", "Celebration after a hunt", "The gathering of a harvest", "Respect and honor"], answer:"Respect and honor"},
    {id:1, prompt:"How is a hasapi played?", options:["By striking its drumhead", "By bowing its strings", "By blowing through a bamboo tube", "By plucking its strings"], answer:"By plucking its strings"},
    {id:2, prompt:"What inspires the patterns on Ulos Ragi Hotang?", options:["The appearance of woven rattan", "The outline of waves", "The shape of a bird’s wings", "The pattern of a roof tile"], answer:"The appearance of woven rattan"},
    {id:3, prompt:"What is the main ingredient in Dali Ni Horbo?", options:["Glutinous rice", "Coconut milk", "Buffalo milk", "Sago starch"], answer:"Buffalo milk"},
  ],
  chinese:[
    {id:0, prompt:"What do performers use to trace flowing patterns in the Chinese Ribbon Dance?", options:["Lion masks", "Wooden fans", "Long ribbons", "Paper lanterns"], answer:"Long ribbons"},
    {id:1, prompt:"How is the erhu played?", options:["Its two strings are bowed.", "Air is blown through its reed.", "Its metal keys are struck.", "Its strings are plucked with a plectrum."], answer:"Its two strings are bowed."},
    {id:2, prompt:"What design feature is highlighted in the gallery’s description of Hanfu?", options:["A fitted silhouette with a high collar", "Flowing fabrics and layered garments", "A head covering wrapped from woven cloth", "A short jacket with a straight cut"], answer:"Flowing fabrics and layered garments"},
    {id:3, prompt:"What holds the filling of a lumpia together?", options:["A firm sago cake", "A dried bamboo tube", "A thin wrapper", "A folded banana leaf"], answer:"A thin wrapper"},
  ],
  javanese:[
    {id:0, prompt:"What prop is used in Kuda Lumping?", options:["A conch shell", "A flat woven horse figure", "A set of folding fans", "A lion costume"], answer:"A flat woven horse figure"},
    {id:1, prompt:"What role does the kendang play in a gamelan ensemble?", options:["It produces wind tones through a reed.", "It is used only as a display piece.", "It provides the melody on strings.", "It helps control rhythm and tempo."], answer:"It helps control rhythm and tempo."},
    {id:2, prompt:"Which garment is commonly worn with a jarik cloth?", options:["Pokko’", "Baniang", "Kebaya", "Tang Suit"], answer:"Kebaya"},
    {id:3, prompt:"Which ingredient is associated with rawon’s dark broth?", options:["Kluwek", "Sago starch", "Turmeric", "Palm sugar"], answer:"Kluwek"},
  ],
  kalimantan:[
    {id:0, prompt:"What occasion is traditionally associated with Hudoq and its distinctive masks?", options:["Agricultural rituals and prayers for a good harvest", "The Dragon Boat Festival", "A ceremony for relocating ancestors’ remains", "A celebration for a newly built Tongkonan"], answer:"Agricultural rituals and prayers for a good harvest"},
    {id:1, prompt:"How does the keledi produce sound?", options:["Air flows through the instrument.", "A bow rubs a string.", "A hand strikes an animal-skin drumhead.", "A mallet strikes a metal gong."], answer:"Air flows through the instrument."},
    {id:2, prompt:"Which materials are used in examples of Dayak accessories described in Explore?", options:["Glazed ceramic tiles", "Glass sheets and steel rods", "Beads and other natural materials", "Paper and wax sheets"], answer:"Beads and other natural materials"},
    {id:3, prompt:"Which ingredient gives Juhu Singkah its distinctive character?", options:["Young jackfruit", "Sago starch", "Bamboo leaves", "Young rattan shoots"], answer:"Young rattan shoots"},
  ],
  papuan:[
    {id:0, prompt:"Which lake is associated with Isosolo Dance?", options:["Lake Sentani", "Lake Toba", "Lake Tempe", "Lake Poso"], answer:"Lake Sentani"},
    {id:1, prompt:"What is a traditional triton made from?", options:["A wooden string frame", "A set of small gongs", "A large sea shell", "A carved bronze block"], answer:"A large sea shell"},
    {id:2, prompt:"Which group of materials is mentioned in the description of Papuan headpieces?", options:["Silk, lace, and velvet", "Stone, bronze, and clay", "Steel, glass, and enamel", "Feathers, leaves, and shells"], answer:"Feathers, leaves, and shells"},
    {id:3, prompt:"How is Ikan Bakar Manokwari prepared and served?", options:["Fried into cakes with sago starch", "Grilled and served with a spicy chili topping", "Boiled and served in sweet coconut milk", "Steamed and wrapped in bamboo leaves"], answer:"Grilled and served with a spicy chili topping"},
  ],
  toraja:[
    {id:0, prompt:"Who mainly performs Manimbong, according to the gallery?", options:["Pairs wearing lion costumes", "Men wearing traditional clothing and accessories", "Children carrying handkerchiefs", "Solo dancers carrying folding fans"], answer:"Men wearing traditional clothing and accessories"},
    {id:1, prompt:"How is the gendang used in Toraja traditions?", options:["To play a melody by plucking bamboo", "To accompany dances and ceremonies with rhythm", "To signal the start of a meal with a wind tone", "To mark the day on a traditional calendar"], answer:"To accompany dances and ceremonies with rhythm"},
    {id:2, prompt:"What pieces commonly make up a Pokko’ outfit?", options:["A jacket and knee-length trousers", "A colorful top and a traditional skirt", "A white blouse and a plain sarong", "A head covering and a woven belt"], answer:"A colorful top and a traditional skirt"},
    {id:3, prompt:"Where is Toraja coffee grown?", options:["The highlands around Toraja", "The banks of Lake Sentani", "The coastal beaches of Maluku", "The lowlands around Batavia"], answer:"The highlands around Toraja"},
  ],
};

export function miniQuiz(culture) {
  return miniQuizzes[culture.id];
}

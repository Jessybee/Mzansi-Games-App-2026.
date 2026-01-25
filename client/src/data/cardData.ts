export type ThemeType = "kasi" | "safari" | "food" | "landmarks" | "mixed";

export interface CardData {
  id: string;
  name: string;
  theme: ThemeType;
  infoLine1: string;
  infoLine2: string;
  imageFile: string; // filename only, e.g. "taxi.png"
}

// KASI THEME - Township/Urban South African culture
export const kasiCards: CardData[] = [
  {
    id: "taxi",
    name: "Minibus Taxi",
    theme: "kasi",
    infoLine1: "The lifeblood of SA transport",
    infoLine2: "Over 15 million trips daily!",
    imageFile: "taxi.png"
  },
  {
    id: "kota",
    name: "Kota",
    theme: "kasi",
    infoLine1: "Quarter loaf of heaven",
    infoLine2: "Born in Soweto townships",
    imageFile: "kota.png"
  },
  {
    id: "spaza",
    name: "Spaza Shop",
    theme: "kasi",
    infoLine1: "The corner store legend",
    infoLine2: "Found in every neighborhood",
    imageFile: "spaza.png"
  },
  {
    id: "gumboot",
    name: "Gumboot Dance",
    theme: "kasi",
    infoLine1: "Born in the gold mines",
    infoLine2: "Communication through rhythm",
    imageFile: "gumboot.png"
  },
  {
    id: "shisa_nyama",
    name: "Shisa Nyama",
    theme: "kasi",
    infoLine1: "Burn the meat!",
    infoLine2: "Community BBQ tradition",
    imageFile: "shisa_nyama.png"
  },
  {
    id: "amapiano",
    name: "Amapiano",
    theme: "kasi",
    infoLine1: "SA's global music export",
    infoLine2: "Log drum & jazz fusion",
    imageFile: "amapiano.png"
  },
  {
    id: "pantsula",
    name: "Pantsula",
    theme: "kasi",
    infoLine1: "Street dance style",
    infoLine2: "Started in 1950s townships",
    imageFile: "pantsula.png"
  },
  {
    id: "shweshwe",
    name: "Shweshwe",
    theme: "kasi",
    infoLine1: "Iconic printed fabric",
    infoLine2: "The denim of South Africa",
    imageFile: "shweshwe.png"
  },
  {
    id: "stoep",
    name: "Stoep",
    theme: "kasi",
    infoLine1: "The front porch gathering",
    infoLine2: "Where stories are shared",
    imageFile: "stoep.png"
  },
  {
    id: "jozi",
    name: "eGoli/Jozi",
    theme: "kasi",
    infoLine1: "City of Gold",
    infoLine2: "Johannesburg's heart",
    imageFile: "jozi.png"
  },
  {
    id: "madiba_shirt",
    name: "Madiba Shirt",
    theme: "kasi",
    infoLine1: "Nelson Mandela's style",
    infoLine2: "Symbol of unity",
    imageFile: "madiba_shirt.png"
  },
  {
    id: "vuvuzela",
    name: "Vuvuzela",
    theme: "kasi",
    infoLine1: "World Cup 2010 fame",
    infoLine2: "The sound of SA soccer",
    imageFile: "vuvuzela.png"
  },
  {
    id: "makarapa",
    name: "Makarapa",
    theme: "kasi",
    infoLine1: "Custom fan helmet",
    infoLine2: "Soccer supporter art",
    imageFile: "makarapa.png"
  },
  {
    id: "sakkie_sakkie",
    name: "Sakkie Sakkie",
    theme: "kasi",
    infoLine1: "Langarm dance moves",
    infoLine2: "Beloved at festivals",
    imageFile: "sakkie_sakkie.png"
  },
  {
    id: "township",
    name: "Township",
    theme: "kasi",
    infoLine1: "Heart of SA culture",
    infoLine2: "Resilience & community",
    imageFile: "township.png"
  },
  {
    id: "chickenfeet",
    name: "Chicken Feet",
    theme: "kasi",
    infoLine1: "Walkie Talkies delicacy",
    infoLine2: "Nothing goes to waste",
    imageFile: "chickenfeet.png"
  },
  {
    id: "mshoza",
    name: "Kwaito",
    theme: "kasi",
    infoLine1: "House music SA style",
    infoLine2: "Born in the 90s townships",
    imageFile: "kwaito.png"
  },
  {
    id: "boombox",
    name: "Boombox",
    theme: "kasi",
    infoLine1: "Street corner vibes",
    infoLine2: "Music for the people",
    imageFile: "boombox.png"
  }
];

// SAFARI THEME - Wildlife & Nature
export const safariCards: CardData[] = [
  {
    id: "lion",
    name: "Lion",
    theme: "safari",
    infoLine1: "King of the African bush",
    infoLine2: "Big Five member",
    imageFile: "lion.png"
  },
  {
    id: "elephant",
    name: "Elephant",
    theme: "safari",
    infoLine1: "Largest land mammal",
    infoLine2: "Can live 70+ years",
    imageFile: "elephant.png"
  },
  {
    id: "rhino",
    name: "Rhino",
    theme: "safari",
    infoLine1: "Critically endangered",
    infoLine2: "SA has 80% of world's rhinos",
    imageFile: "rhino.png"
  },
  {
    id: "leopard",
    name: "Leopard",
    theme: "safari",
    infoLine1: "Master of stealth",
    infoLine2: "Most elusive Big Five",
    imageFile: "leopard.png"
  },
  {
    id: "buffalo",
    name: "Buffalo",
    theme: "safari",
    infoLine1: "Cape Buffalo",
    infoLine2: "Most dangerous Big Five",
    imageFile: "buffalo.png"
  },
  {
    id: "springbok",
    name: "Springbok",
    theme: "safari",
    infoLine1: "National animal of SA",
    infoLine2: "Can jump 3m high!",
    imageFile: "springbok.png"
  },
  {
    id: "giraffe",
    name: "Giraffe",
    theme: "safari",
    infoLine1: "Tallest land animal",
    infoLine2: "Up to 5.5m tall",
    imageFile: "giraffe.png"
  },
  {
    id: "zebra",
    name: "Zebra",
    theme: "safari",
    infoLine1: "Each stripe is unique",
    infoLine2: "Like human fingerprints",
    imageFile: "zebra.png"
  },
  {
    id: "hadeda",
    name: "Hadeda Ibis",
    theme: "safari",
    infoLine1: "SA's alarm clock",
    infoLine2: "Loudest bird at dawn",
    imageFile: "hadeda.png"
  },
  {
    id: "hippo",
    name: "Hippo",
    theme: "safari",
    infoLine1: "Third largest land mammal",
    infoLine2: "Most deaths in Africa",
    imageFile: "hippo.png"
  },
  {
    id: "cheetah",
    name: "Cheetah",
    theme: "safari",
    infoLine1: "Fastest land animal",
    infoLine2: "120 km/h top speed",
    imageFile: "cheetah.png"
  },
  {
    id: "meerkat",
    name: "Meerkat",
    theme: "safari",
    infoLine1: "Kalahari lookout",
    infoLine2: "Lives in mobs of 30+",
    imageFile: "meerkat.png"
  },
  {
    id: "wild_dog",
    name: "African Wild Dog",
    theme: "safari",
    infoLine1: "Painted wolf",
    infoLine2: "80% hunting success rate",
    imageFile: "wild_dog.png"
  },
  {
    id: "protea",
    name: "King Protea",
    theme: "safari",
    infoLine1: "National flower of SA",
    infoLine2: "Symbol of diversity",
    imageFile: "protea.png"
  },
  {
    id: "baobab",
    name: "Baobab Tree",
    theme: "safari",
    infoLine1: "Tree of life",
    infoLine2: "Can live 3000+ years",
    imageFile: "baobab.png"
  },
  {
    id: "fynbos",
    name: "Fynbos",
    theme: "safari",
    infoLine1: "Cape Floral Kingdom",
    infoLine2: "9000+ plant species",
    imageFile: "fynbos.png"
  },
  {
    id: "kruger",
    name: "Kruger Park",
    theme: "safari",
    infoLine1: "Largest game reserve",
    infoLine2: "Size of Israel!",
    imageFile: "kruger.png"
  },
  {
    id: "ostrich",
    name: "Ostrich",
    theme: "safari",
    infoLine1: "Largest living bird",
    infoLine2: "Can run 70 km/h",
    imageFile: "ostrich.png"
  }
];

// FOOD & DRINKS THEME
export const foodCards: CardData[] = [
  {
    id: "braai",
    name: "Braai",
    theme: "food",
    infoLine1: "More than just a BBQ",
    infoLine2: "It's a way of life",
    imageFile: "braai.png"
  },
  {
    id: "biltong",
    name: "Biltong",
    theme: "food",
    infoLine1: "Cured meat perfection",
    infoLine2: "Dutch settlers' invention",
    imageFile: "biltong.png"
  },
  {
    id: "bobotie",
    name: "Bobotie",
    theme: "food",
    infoLine1: "SA's national dish",
    infoLine2: "Cape Malay origins",
    imageFile: "bobotie.png"
  },
  {
    id: "bunny_chow",
    name: "Bunny Chow",
    theme: "food",
    infoLine1: "Durban's curry bread bowl",
    infoLine2: "Indian heritage cuisine",
    imageFile: "bunny_chow.png"
  },
  {
    id: "rooibos",
    name: "Rooibos Tea",
    theme: "food",
    infoLine1: "Red bush tea",
    infoLine2: "Only grows in SA",
    imageFile: "rooibos.png"
  },
  {
    id: "koeksister",
    name: "Koeksister",
    theme: "food",
    infoLine1: "Twisted syrupy treat",
    infoLine2: "Cape Dutch specialty",
    imageFile: "koeksister.png"
  },
  {
    id: "malva",
    name: "Malva Pudding",
    theme: "food",
    infoLine1: "Sweet sponge dessert",
    infoLine2: "Served with custard",
    imageFile: "malva.png"
  },
  {
    id: "boerewors",
    name: "Boerewors",
    theme: "food",
    infoLine1: "Farmer's sausage",
    infoLine2: "Braai essential",
    imageFile: "boerewors.png"
  },
  {
    id: "pap",
    name: "Pap",
    theme: "food",
    infoLine1: "Maize porridge staple",
    infoLine2: "Pairs with everything",
    imageFile: "pap.png"
  },
  {
    id: "chakalaka",
    name: "Chakalaka",
    theme: "food",
    infoLine1: "Spicy veggie relish",
    infoLine2: "Township creation",
    imageFile: "chakalaka.png"
  },
  {
    id: "vetkoek",
    name: "Vetkoek",
    theme: "food",
    infoLine1: "Deep fried dough",
    infoLine2: "Fill with mince or jam",
    imageFile: "vetkoek.png"
  },
  {
    id: "amarula",
    name: "Amarula",
    theme: "food",
    infoLine1: "Marula fruit cream",
    infoLine2: "Elephants love it too!",
    imageFile: "amarula.png"
  },
  {
    id: "melktert",
    name: "Melktert",
    theme: "food",
    infoLine1: "Milk tart dessert",
    infoLine2: "Dutch heritage sweet",
    imageFile: "melktert.png"
  },
  {
    id: "gatsby",
    name: "Gatsby Sandwich",
    theme: "food",
    infoLine1: "Cape Town mega sub",
    infoLine2: "Feeds 4 people!",
    imageFile: "gatsby.png"
  },
  {
    id: "potjie",
    name: "Potjiekos",
    theme: "food",
    infoLine1: "Cast iron pot stew",
    infoLine2: "Slow-cooked outdoors",
    imageFile: "potjie.png"
  },
  {
    id: "samp",
    name: "Samp & Beans",
    theme: "food",
    infoLine1: "Crushed corn & beans",
    infoLine2: "Xhosa traditional dish",
    imageFile: "samp.png"
  },
  {
    id: "droewors",
    name: "Droewors",
    theme: "food",
    infoLine1: "Dried sausage snack",
    infoLine2: "Perfect road trip food",
    imageFile: "droewors.png"
  },
  {
    id: "sosatie",
    name: "Sosatie",
    theme: "food",
    infoLine1: "Cape Malay kebabs",
    infoLine2: "Apricot glaze magic",
    imageFile: "sosatie.png"
  }
];

// LANDMARKS THEME
export const landmarksCards: CardData[] = [
  {
    id: "table_mountain",
    name: "Table Mountain",
    theme: "landmarks",
    infoLine1: "New 7 Wonders of Nature",
    infoLine2: "600 million years old",
    imageFile: "table_mountain.png"
  },
  {
    id: "robben_island",
    name: "Robben Island",
    theme: "landmarks",
    infoLine1: "Mandela's prison",
    infoLine2: "UNESCO World Heritage",
    imageFile: "robben_island.png"
  },
  {
    id: "cape_point",
    name: "Cape Point",
    theme: "landmarks",
    infoLine1: "Where oceans meet",
    infoLine2: "Atlantic & Indian",
    imageFile: "cape_point.png"
  },
  {
    id: "drakensberg",
    name: "Drakensberg",
    theme: "landmarks",
    infoLine1: "Dragon Mountains",
    infoLine2: "Ancient San rock art",
    imageFile: "drakensberg.png"
  },
  {
    id: "blyde_canyon",
    name: "Blyde River Canyon",
    theme: "landmarks",
    infoLine1: "Third largest canyon",
    infoLine2: "Greenest on Earth",
    imageFile: "blyde_canyon.png"
  },
  {
    id: "sun_city",
    name: "Sun City",
    theme: "landmarks",
    infoLine1: "Palace of Lost City",
    infoLine2: "SA's Vegas oasis",
    imageFile: "sun_city.png"
  },
  {
    id: "apartheid_museum",
    name: "Apartheid Museum",
    theme: "landmarks",
    infoLine1: "Never forget history",
    infoLine2: "Johannesburg landmark",
    imageFile: "apartheid_museum.png"
  },
  {
    id: "voortrekker",
    name: "Voortrekker Monument",
    theme: "landmarks",
    infoLine1: "Pretoria landmark",
    infoLine2: "Built in 1949",
    imageFile: "voortrekker.png"
  },
  {
    id: "cradle",
    name: "Cradle of Humankind",
    theme: "landmarks",
    infoLine1: "Where humanity began",
    infoLine2: "3.5 million year fossils",
    imageFile: "cradle.png"
  },
  {
    id: "garden_route",
    name: "Garden Route",
    theme: "landmarks",
    infoLine1: "Scenic coastal drive",
    infoLine2: "300km of beauty",
    imageFile: "garden_route.png"
  },
  {
    id: "bo_kaap",
    name: "Bo-Kaap",
    theme: "landmarks",
    infoLine1: "Colorful Cape Town",
    infoLine2: "Cape Malay Quarter",
    imageFile: "bo_kaap.png"
  },
  {
    id: "union_buildings",
    name: "Union Buildings",
    theme: "landmarks",
    infoLine1: "Seat of government",
    infoLine2: "Mandela's inauguration",
    imageFile: "union_buildings.png"
  },
  {
    id: "moses_mabhida",
    name: "Moses Mabhida",
    theme: "landmarks",
    infoLine1: "World Cup 2010 stadium",
    infoLine2: "Durban's iconic arch",
    imageFile: "moses_mabhida.png"
  },
  {
    id: "big_hole",
    name: "Big Hole",
    theme: "landmarks",
    infoLine1: "Kimberley diamond mine",
    infoLine2: "Largest hand-dug hole",
    imageFile: "big_hole.png"
  },
  {
    id: "augrabies",
    name: "Augrabies Falls",
    theme: "landmarks",
    infoLine1: "Place of great noise",
    infoLine2: "56m waterfall drop",
    imageFile: "augrabies.png"
  },
  {
    id: "soweto",
    name: "Soweto",
    theme: "landmarks",
    infoLine1: "South Western Townships",
    infoLine2: "Mandela & Tutu's home",
    imageFile: "soweto.png"
  },
  {
    id: "sardine_run",
    name: "Sardine Run",
    theme: "landmarks",
    infoLine1: "Greatest migration",
    infoLine2: "KZN coast phenomenon",
    imageFile: "sardine_run.png"
  },
  {
    id: "johannesburg_skyline",
    name: "Johannesburg Skyline",
    theme: "landmarks",
    infoLine1: "City of Gold",
    infoLine2: "Africa's economic hub",
    imageFile: "johannesburg_skyline.png"
  }
];

// Get cards by theme
export function getCardsByTheme(theme: ThemeType): CardData[] {
  switch (theme) {
    case "kasi":
      return kasiCards;
    case "safari":
      return safariCards;
    case "food":
      return foodCards;
    case "landmarks":
      return landmarksCards;
    case "mixed":
      // Mix cards from all themes
      const allCards = [...kasiCards, ...safariCards, ...foodCards, ...landmarksCards];
      // Shuffle and take what we need
      for (let i = allCards.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [allCards[i], allCards[j]] = [allCards[j], allCards[i]];
      }
      return allCards;
    default:
      return kasiCards;
  }
}

// Theme display info
export const themeInfo: Record<ThemeType, { name: string; description: string; color: string }> = {
  kasi: { 
    name: "Kasi Life", 
    description: "Township culture & vibes",
    color: "bg-purple-500"
  },
  safari: { 
    name: "Safari", 
    description: "Wildlife & nature",
    color: "bg-green-600"
  },
  food: { 
    name: "Food & Drinks", 
    description: "SA cuisine favorites",
    color: "bg-orange-500"
  },
  landmarks: { 
    name: "Landmarks", 
    description: "Famous SA places",
    color: "bg-blue-500"
  },
  mixed: { 
    name: "Mixed", 
    description: "A bit of everything",
    color: "bg-gradient-to-r from-purple-500 via-green-500 to-orange-500"
  }
};

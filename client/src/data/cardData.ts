export interface CardData {
  id: string;
  name: string;
  infoLine1: string;
  infoLine2: string;
  imageFile: string;
}

export const mixedCards: CardData[] = [
  {
    id: "hadeda",
    name: "Hadeda Ibis",
    infoLine1: "SA's alarm clock",
    infoLine2: "Loudest bird at dawn",
    imageFile: "hadeda.png"
  },
  {
    id: "puff_adder",
    name: "Puff Adder",
    infoLine1: "Most dangerous snake in SA",
    infoLine2: "Responsible for most bites",
    imageFile: "puff_adder.png"
  },
  {
    id: "sunlight",
    name: "Sunlight Soap",
    infoLine1: "SA household icon",
    infoLine2: "Trusted since 1884",
    imageFile: "sunlight.png"
  },
  {
    id: "chakalaka",
    name: "Chakalaka",
    infoLine1: "Spicy veggie relish",
    infoLine2: "Township creation",
    imageFile: "chakalaka.png"
  },
  {
    id: "koo_beans",
    name: "KOO Beans",
    infoLine1: "SA's favorite baked beans",
    infoLine2: "Only the best will do!",
    imageFile: "koo_beans.png"
  },
  {
    id: "sanipass",
    name: "Sani Pass",
    infoLine1: "Highest road in SA",
    infoLine2: "2876m mountain pass",
    imageFile: "sanipass.png"
  },
  {
    id: "cederberg",
    name: "Cederberg",
    infoLine1: "Ancient rock formations",
    infoLine2: "San rock art treasure",
    imageFile: "cederberg.png"
  },
  {
    id: "drakensberg",
    name: "Drakensberg",
    infoLine1: "Dragon Mountains",
    infoLine2: "Ancient San rock art",
    imageFile: "drakensberg.png"
  },
  {
    id: "table_mountain",
    name: "Table Mountain",
    infoLine1: "New 7 Wonders of Nature",
    infoLine2: "600 million years old",
    imageFile: "table_mountain.png"
  },
  {
    id: "karoo",
    name: "The Karoo",
    infoLine1: "Semi-desert heartland",
    infoLine2: "Stargazing paradise",
    imageFile: "karoo.png"
  },
  {
    id: "cape_point",
    name: "Cape Point",
    infoLine1: "Where oceans meet",
    infoLine2: "Atlantic & Indian",
    imageFile: "cape_point.png"
  },
  {
    id: "boulders_beach",
    name: "Boulders Beach",
    infoLine1: "African penguin colony",
    infoLine2: "Over 3000 penguins",
    imageFile: "boulders_beach.png"
  },
  {
    id: "lion",
    name: "Lion",
    infoLine1: "King of the African bush",
    infoLine2: "Big Five member",
    imageFile: "lion.png"
  },
  {
    id: "giraffe",
    name: "Giraffe",
    infoLine1: "Tallest land animal",
    infoLine2: "Up to 5.5m tall",
    imageFile: "giraffe.png"
  },
  {
    id: "wildebeest",
    name: "Wildebeest",
    infoLine1: "The Great Migration",
    infoLine2: "Also called Gnu",
    imageFile: "wildebeest.png"
  },
  {
    id: "baboon",
    name: "Chacma Baboon",
    infoLine1: "Cape Town's cheeky locals",
    infoLine2: "Highly intelligent primates",
    imageFile: "baboon.png"
  },
  {
    id: "cheetah",
    name: "Cheetah",
    infoLine1: "Fastest land animal",
    infoLine2: "120 km/h top speed",
    imageFile: "cheetah.png"
  },
  {
    id: "pilchards",
    name: "Lucky Star",
    infoLine1: "SA's iconic pilchards",
    infoLine2: "Pantry staple since 1955",
    imageFile: "pilchards.png"
  },
  {
    id: "taxi",
    name: "Minibus Taxi",
    infoLine1: "The lifeblood of SA transport",
    infoLine2: "Over 15 million trips daily!",
    imageFile: "taxi.png"
  },
  {
    id: "spaza",
    name: "Spaza Shop",
    infoLine1: "The corner store legend",
    infoLine2: "Found in every neighborhood",
    imageFile: "spaza.png"
  },
  {
    id: "amapiano",
    name: "Amapiano",
    infoLine1: "SA's global music export",
    infoLine2: "Log drum & jazz fusion",
    imageFile: "amapiano.png"
  },
  {
    id: "braai",
    name: "Braai",
    infoLine1: "More than just a BBQ",
    infoLine2: "It's a way of life",
    imageFile: "braai.png"
  },
  {
    id: "soweto",
    name: "Soweto Towers",
    infoLine1: "Iconic cooling towers",
    infoLine2: "Orlando Towers bungee jump",
    imageFile: "soweto.png"
  },
  {
    id: "dungbeetle",
    name: "Dung Beetle",
    infoLine1: "Nature's recycler",
    infoLine2: "Navigates by the Milky Way",
    imageFile: "dungbeetle.png"
  },
  {
    id: "zebra",
    name: "Zebra",
    infoLine1: "Each stripe is unique",
    infoLine2: "Like human fingerprints",
    imageFile: "zebra.png"
  },
  {
    id: "hippo",
    name: "Hippo",
    infoLine1: "Third largest land mammal",
    infoLine2: "Most dangerous in Africa",
    imageFile: "hippo.png"
  },
  {
    id: "amagwinya",
    name: "Amagwinya",
    infoLine1: "Deep fried dough balls",
    infoLine2: "Also called Vetkoek",
    imageFile: "amagwinya.png"
  },
  {
    id: "shweshwe",
    name: "Shweshwe",
    infoLine1: "Iconic printed fabric",
    infoLine2: "The denim of South Africa",
    imageFile: "shweshwe.png"
  },
  {
    id: "bokaap",
    name: "Bo-Kaap",
    infoLine1: "Colorful Cape Town",
    infoLine2: "Cape Malay Quarter",
    imageFile: "bokaap.png"
  }
];

export function getCards(): CardData[] {
  return [...mixedCards];
}

export function getShuffledCards(count: number): CardData[] {
  const cards = [...mixedCards];
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards.slice(0, count);
}

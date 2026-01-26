export interface ScaleLevel {
  id: string;
  name: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  story: string;
  itemCount: number;
  weighingLimit: number;
  targetDiff: number | 'random';
  targetIsUnknown: boolean;
  assets: {
    itemIcon: string;
    itemName: string;
    scaleIcon: string;
  };
}

export const scaleLevels: ScaleLevel[] = [
  {
    id: "vetkoek_bakeoff",
    name: "The Perfect Vetkoek",
    difficulty: "Easy",
    story: "Tannie Bettie made 8 vetkoeks for the church bazaar, but one has extra mince and is heavier! Find it using only 2 weighings.",
    itemCount: 8,
    weighingLimit: 2,
    targetDiff: 1,
    targetIsUnknown: false,
    assets: {
      itemIcon: "🥯",
      itemName: "Vetkoek",
      scaleIcon: "⚖️"
    }
  },
  {
    id: "koeksister_quality",
    name: "The Dry Koeksister",
    difficulty: "Medium",
    story: "One of these 9 koeksisters wasn't soaked in syrup long enough and is lighter! Find the dry one in 2 weighings.",
    itemCount: 9,
    weighingLimit: 2,
    targetDiff: -1,
    targetIsUnknown: false,
    assets: {
      itemIcon: "🍩",
      itemName: "Koeksister",
      scaleIcon: "⚖️"
    }
  },
  {
    id: "krugerrand_heist",
    name: "The Fool's Gold",
    difficulty: "Hard",
    story: "A tsotsi swapped one of 12 Krugerrands with a fake! The fake could be lighter OR heavier. Find it in 3 weighings and determine if it's lighter or heavier!",
    itemCount: 12,
    weighingLimit: 3,
    targetDiff: 'random',
    targetIsUnknown: true,
    assets: {
      itemIcon: "🪙",
      itemName: "Krugerrand",
      scaleIcon: "⚖️"
    }
  }
];

export const getScaleLevelById = (id: string): ScaleLevel | undefined => {
  return scaleLevels.find(level => level.id === id);
};

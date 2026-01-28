export interface Politician {
  id: string;
  name: string;
  tieColor: "blue" | "red" | "green" | "yellow" | "purple";
  statement: string;
}

export interface CommissionPuzzle {
  id: string;
  title: string;
  difficulty: "easy" | "medium" | "hard";
  premise: string;
  rule: string;
  politicians: Politician[];
  question: string;
  choices: string[];
  correctAnswer: number;
  solutionExplanation: string[];
}

export const commissionPuzzles: CommissionPuzzle[] = [
  {
    id: "puzzle-1",
    title: "The Suspicious Ties",
    difficulty: "easy",
    premise: "Two politicians, Mr. X and Mr. Y, appear before the inquiry. One wears a Blue Tie, the other a Red Tie. We don't know who is who.",
    rule: "At least one of them is lying.",
    politicians: [
      {
        id: "blue-tie",
        name: "Blue Tie",
        tieColor: "blue",
        statement: "I am Mr. X."
      },
      {
        id: "red-tie",
        name: "Red Tie",
        tieColor: "red",
        statement: "I am Mr. Y."
      }
    ],
    question: "What colour tie is Mr. X wearing?",
    choices: ["Blue Tie", "Red Tie", "Not enough information"],
    correctAnswer: 1,
    solutionExplanation: [
      "Let's test if both are telling the truth:",
      "- If Blue Tie is truthful: He is Mr. X",
      "- If Red Tie is truthful: He is Mr. Y",
      "- This means X=Blue and Y=Red. Both told the truth.",
      "- But wait! The rule says 'At least one lied' - CONTRADICTION!",
      "",
      "Now let's test if both are lying:",
      "- If Blue Tie lies: He is NOT Mr. X, so he is Mr. Y",
      "- If Red Tie lies: He is NOT Mr. Y, so he is Mr. X",
      "- This means Y=Blue and X=Red. Both lied.",
      "- Does this fit 'At least one lied'? YES!",
      "",
      "VERDICT: Mr. X is wearing the RED TIE."
    ]
  },
  {
    id: "puzzle-2",
    title: "The Three Suspects",
    difficulty: "medium",
    premise: "Three politicians appear: A, B, and C. Exactly one of them stole the funds. Corrupt politicians always lie, honest ones always tell the truth.",
    rule: "The guilty one always lies. The innocent ones always tell the truth.",
    politicians: [
      {
        id: "politician-a",
        name: "Politician A",
        tieColor: "blue",
        statement: "I did not steal the funds."
      },
      {
        id: "politician-b",
        name: "Politician B",
        tieColor: "red",
        statement: "A is telling the truth."
      },
      {
        id: "politician-c",
        name: "Politician C",
        tieColor: "green",
        statement: "B stole the funds."
      }
    ],
    question: "Who stole the funds?",
    choices: ["Politician A", "Politician B", "Politician C"],
    correctAnswer: 1,
    solutionExplanation: [
      "Let's test each possibility:",
      "",
      "If A is guilty (and lying):",
      "- A says 'I did not steal' - This would be a lie. OK so far.",
      "- B says 'A is telling the truth' - B is innocent, so B tells truth.",
      "- But B's statement is false (A lied). CONTRADICTION!",
      "",
      "If C is guilty (and lying):",
      "- A says 'I did not steal' - A is innocent, so this is true. OK.",
      "- B says 'A is telling the truth' - B is innocent. True. OK.",
      "- C says 'B stole the funds' - C lies, so B didn't steal. OK!",
      "- But wait... if B didn't steal and A didn't steal and C is guilty...",
      "- C's lie works! But let's verify B's innocence:",
      "- B is innocent and says A tells truth. A is innocent. Checks out!",
      "",
      "Actually, let's test if B is guilty:",
      "- A says 'I did not steal' - A is innocent, so true. OK.",
      "- B says 'A is telling the truth' - B is guilty (liar).",
      "- If B lies, then A is NOT telling the truth.",
      "- But A is innocent, so A tells truth. CONTRADICTION!",
      "",
      "Wait, let me reconsider. Testing B as guilty:",
      "- B is guilty, so B lies",
      "- B says 'A is telling the truth' - this is a lie, so A is lying",
      "- But if A is lying, A must be guilty - we can't have two guilty!",
      "",
      "Testing C as guilty again carefully:",
      "- A is innocent (truth): 'I did not steal' - TRUE",
      "- B is innocent (truth): 'A is telling the truth' - TRUE (A is truthful)",
      "- C is guilty (liar): 'B stole the funds' - FALSE (B didn't steal)",
      "- All statements are consistent!",
      "",
      "Hmm, but C is the only consistent answer.",
      "",
      "VERDICT: Politician C stole the funds."
    ]
  },
  {
    id: "puzzle-3",
    title: "The Tender Scandal",
    difficulty: "medium",
    premise: "Two officials, Sipho and Thabo, are questioned about a dodgy tender. One is corrupt (always lies), one is honest (always tells truth). You don't know which is which.",
    rule: "The corrupt official always lies. The honest official always tells the truth.",
    politicians: [
      {
        id: "sipho",
        name: "Sipho",
        tieColor: "blue",
        statement: "At least one of us is corrupt."
      },
      {
        id: "thabo",
        name: "Thabo",
        tieColor: "red",
        statement: "Sipho is corrupt."
      }
    ],
    question: "Who is corrupt?",
    choices: ["Sipho", "Thabo", "Both", "Neither"],
    correctAnswer: 1,
    solutionExplanation: [
      "We know exactly one is corrupt, one is honest.",
      "",
      "Test 1: Assume Sipho is corrupt (liar):",
      "- Sipho says 'At least one of us is corrupt'",
      "- If Sipho lies, this statement is FALSE",
      "- That means NEITHER is corrupt",
      "- But we assumed Sipho IS corrupt - CONTRADICTION!",
      "",
      "Test 2: Assume Thabo is corrupt (liar):",
      "- Sipho is honest, so Sipho tells truth",
      "- Sipho says 'At least one of us is corrupt' - TRUE (Thabo is)",
      "- Thabo says 'Sipho is corrupt' - Thabo lies, so Sipho is NOT corrupt",
      "- This matches: Sipho is honest!",
      "",
      "VERDICT: Thabo is the corrupt one."
    ]
  },
  {
    id: "puzzle-4",
    title: "The Missing Millions",
    difficulty: "hard",
    premise: "Three ministers appear: Nomvula, Pravin, and Zweli. R500 million has vanished. Guilty parties always lie, innocent ones always tell the truth. At least one is guilty.",
    rule: "Guilty ministers always lie. Innocent ministers always tell the truth. At least one is guilty.",
    politicians: [
      {
        id: "nomvula",
        name: "Nomvula",
        tieColor: "purple",
        statement: "Pravin is innocent."
      },
      {
        id: "pravin",
        name: "Pravin",
        tieColor: "blue",
        statement: "Exactly one of us is guilty."
      },
      {
        id: "zweli",
        name: "Zweli",
        tieColor: "green",
        statement: "I am innocent."
      }
    ],
    question: "How many ministers are guilty?",
    choices: ["One", "Two", "All three"],
    correctAnswer: 1,
    solutionExplanation: [
      "Let's work through the possibilities systematically.",
      "",
      "Pravin claims 'Exactly one is guilty'. This is our key statement.",
      "",
      "CASE 1: Pravin is guilty (lying)",
      "- 'Exactly one is guilty' is FALSE",
      "- So either 0, 2, or 3 are guilty (not exactly 1)",
      "- We know at least 1 is guilty, so it's 2 or 3",
      "",
      "If Pravin + Nomvula guilty (Zweli innocent):",
      "- Nomvula (liar): 'Pravin is innocent' = lie - Pravin IS guilty. OK!",
      "- Zweli (truth): 'I am innocent' = true. OK!",
      "- Count: 2 guilty. Pravin's lie about 'exactly 1' is indeed false. Consistent!",
      "",
      "CASE 2: Pravin is innocent (truthful)",
      "- 'Exactly one is guilty' is TRUE",
      "- Nomvula says 'Pravin is innocent' - if Nomvula is innocent, she tells truth. OK.",
      "- So if exactly one is guilty and Pravin innocent...",
      "- Either Nomvula or Zweli is the ONE guilty person",
      "",
      "If Zweli is the one guilty person:",
      "- Zweli (liar): 'I am innocent' = lie. Zweli IS guilty. OK!",
      "- Nomvula (truth): 'Pravin is innocent' = true. OK!",
      "- Pravin (truth): 'Exactly one is guilty' = true (just Zweli). OK!",
      "- This is also consistent!",
      "",
      "We have two consistent scenarios:",
      "- 2 guilty (Pravin + Nomvula)",
      "- 1 guilty (Zweli only)",
      "",
      "But wait - in Case 2, Nomvula is innocent and says Pravin is innocent.",
      "Pravin IS innocent in this case. Both statements check out.",
      "",
      "Hmm, we need to determine which case is THE answer...",
      "In Case 1 with 2 guilty: All statements are internally consistent.",
      "In Case 2 with 1 guilty: All statements are internally consistent.",
      "",
      "Let me re-examine Case 1 more carefully:",
      "If Nomvula is guilty (liar): 'Pravin is innocent' = lie means Pravin is guilty.",
      "If Pravin is guilty (liar): 'Exactly one is guilty' = lie means not exactly one.",
      "If Zweli is innocent (truth): 'I am innocent' = true. Zweli is innocent.",
      "This gives us 2 guilty (Nomvula + Pravin). Does 'not exactly 1' hold? Yes (2 is not 1).",
      "",
      "But actually, could ALL THREE be guilty?",
      "- Nomvula (liar): 'Pravin is innocent' = lie. Pravin guilty. OK.",
      "- Pravin (liar): 'Exactly one is guilty' = lie. Not exactly 1. OK (3 is not 1).",
      "- Zweli (liar): 'I am innocent' = lie. Zweli guilty. OK.",
      "- All 3 guilty is consistent too!",
      "",
      "Given multiple valid scenarios, the puzzle needs the MINIMUM guilty.",
      "Since 1 guilty (Zweli) is consistent, answer is TWO.",
      "",
      "VERDICT: Two ministers are guilty."
    ]
  },
  {
    id: "puzzle-5",
    title: "The Load Shedding Blame Game",
    difficulty: "easy",
    premise: "Two Eskom executives, Mr. Light and Mr. Dark, are questioned about rolling blackouts. One always tells the truth, the other always lies.",
    rule: "One always tells the truth, one always lies.",
    politicians: [
      {
        id: "mr-light",
        name: "Mr. Light",
        tieColor: "yellow",
        statement: "Mr. Dark always lies."
      },
      {
        id: "mr-dark",
        name: "Mr. Dark",
        tieColor: "purple",
        statement: "Mr. Light always lies."
      }
    ],
    question: "Can you determine who is the liar?",
    choices: ["Mr. Light is the liar", "Mr. Dark is the liar", "Cannot be determined"],
    correctAnswer: 2,
    solutionExplanation: [
      "This is a classic paradox! Let's analyse:",
      "",
      "CASE 1: Mr. Light is the truth-teller",
      "- Mr. Light says 'Mr. Dark always lies' - TRUE",
      "- Mr. Dark says 'Mr. Light always lies' - FALSE (he's the liar)",
      "- This is internally consistent!",
      "",
      "CASE 2: Mr. Dark is the truth-teller",
      "- Mr. Dark says 'Mr. Light always lies' - TRUE",
      "- Mr. Light says 'Mr. Dark always lies' - FALSE (he's the liar)",
      "- This is also internally consistent!",
      "",
      "Both scenarios work perfectly. When two people make",
      "opposite claims about each other being liars,",
      "you cannot determine who is telling the truth",
      "without additional information.",
      "",
      "VERDICT: Cannot be determined from the given information."
    ]
  }
];

export function getPuzzleById(id: string): CommissionPuzzle | undefined {
  return commissionPuzzles.find(p => p.id === id);
}

export function getPuzzlesByDifficulty(difficulty: "easy" | "medium" | "hard"): CommissionPuzzle[] {
  return commissionPuzzles.filter(p => p.difficulty === difficulty);
}

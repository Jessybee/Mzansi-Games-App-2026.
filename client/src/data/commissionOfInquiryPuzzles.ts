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
    correctAnswer: 2,
    solutionExplanation: [
      "Let's test each suspect systematically:",
      "",
      "TEST 1: If Politician A is guilty (liar):",
      "- A says 'I did not steal' - This is a lie. Fits!",
      "- B (innocent, truthful) says 'A is telling the truth'",
      "- But A is lying! B's statement is false.",
      "- B should tell truth, but B's statement is false. CONTRADICTION!",
      "",
      "TEST 2: If Politician B is guilty (liar):",
      "- A (innocent, truthful) says 'I did not steal' - TRUE. OK.",
      "- B (guilty, liar) says 'A is telling the truth' - This must be a lie.",
      "- If B lies, A is NOT telling the truth. But A IS truthful.",
      "- CONTRADICTION!",
      "",
      "TEST 3: If Politician C is guilty (liar):",
      "- A (innocent, truthful) says 'I did not steal' - TRUE. OK.",
      "- B (innocent, truthful) says 'A is telling the truth' - TRUE (A is honest). OK.",
      "- C (guilty, liar) says 'B stole the funds' - This is a lie. B is innocent. OK!",
      "- All statements are consistent!",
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
    premise: "Three ministers appear: Nomvula, Pravin, and Zweli. R500 million has vanished. Exactly one of them stole it. The guilty one always lies, the innocent ones always tell the truth.",
    rule: "The guilty minister always lies. The innocent ministers always tell the truth. Exactly one is guilty.",
    politicians: [
      {
        id: "nomvula",
        name: "Nomvula",
        tieColor: "purple",
        statement: "I did not steal the money."
      },
      {
        id: "pravin",
        name: "Pravin",
        tieColor: "blue",
        statement: "Nomvula is telling the truth."
      },
      {
        id: "zweli",
        name: "Zweli",
        tieColor: "green",
        statement: "Pravin stole the money."
      }
    ],
    question: "Who stole the R500 million?",
    choices: ["Nomvula", "Pravin", "Zweli"],
    correctAnswer: 2,
    solutionExplanation: [
      "Let's test each suspect systematically:",
      "",
      "TEST 1: If Nomvula is guilty (liar):",
      "- Nomvula says 'I did not steal' - This is a lie. Fits!",
      "- Pravin (innocent, truthful) says 'Nomvula is telling the truth'",
      "- But Nomvula is lying! Pravin's statement is FALSE.",
      "- Pravin should tell truth, but his statement is false. CONTRADICTION!",
      "",
      "TEST 2: If Pravin is guilty (liar):",
      "- Nomvula (innocent, truthful) says 'I did not steal' - TRUE. OK.",
      "- Pravin (guilty, liar) says 'Nomvula is telling the truth'",
      "- This must be a lie. So Nomvula is NOT telling the truth.",
      "- But Nomvula IS truthful (she's innocent). CONTRADICTION!",
      "",
      "TEST 3: If Zweli is guilty (liar):",
      "- Nomvula (innocent, truthful) says 'I did not steal' - TRUE. OK.",
      "- Pravin (innocent, truthful) says 'Nomvula is telling the truth' - TRUE. OK.",
      "- Zweli (guilty, liar) says 'Pravin stole the money' - This is a lie. OK!",
      "- Pravin didn't steal (Zweli did). All statements are consistent!",
      "",
      "VERDICT: Zweli stole the R500 million."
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

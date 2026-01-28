import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Shuffle, Lightbulb, ChefHat, Flame, Delete, Trophy, Star, RotateCcw } from "lucide-react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import confetti from "canvas-confetti";
import type { PotjiekosScore } from "@shared/schema";
import potjiekosOpeningBackground from "@assets/Gemini_Generated_Image_f4k68pf4k68pf4k6_1769545164840.png";

// Separated background and pot assets for better layout control
const tableBackground = "/games/potjiekos/table_bg.png";
const potImage = "/games/potjiekos/pot_isolated.png";

interface Level {
  id: number;
  word: string;
  meaning: string;
  targetWords: string[];
  difficulty: string;
}

interface LevelsData {
  levels: Level[];
}

interface LetterTile {
  letter: string;
  index: number;
  left: number;  // percentage (0-100)
  top: number;   // percentage (0-100)
}

interface SavedProgress {
  currentLevelIndex: number;
  points: number;
  foundWordsByLevel: { [levelIndex: number]: string[] };
  bonusWordsByLevel: { [levelIndex: number]: string[] };
  playerName: string;
}

const STORAGE_KEY = 'potjiekos_progress';
const HINT_COST = 50;
const POINTS_PER_LETTER = 10;
const BONUS_POINTS_PER_LETTER = 5;
const STARTING_POINTS = 200;
const BOARD_CAPACITY = 36; // Maximum words that fit on the board (increased for more variety)

// Helper function to calculate board words for any level (can be called before render)
function calculateBoardWords(level: Level): string[] {
  // Group words by length
  const byLength: { [len: number]: string[] } = {};
  level.targetWords.forEach((word) => {
    const len = word.length;
    if (!byLength[len]) byLength[len] = [];
    byLength[len].push(word);
  });
  
  // Sort each group alphabetically
  Object.keys(byLength).forEach((len) => {
    byLength[Number(len)].sort();
  });
  
  // Get all unique lengths sorted
  const lengths = Object.keys(byLength).map(Number).sort((a, b) => a - b);
  
  // Select words round-robin from each length category for variety
  const selected: string[] = [];
  const indices: { [len: number]: number } = {};
  lengths.forEach((len) => { indices[len] = 0; });
  
  // First, always include the main word (longest, usually the SA word itself)
  const mainWord = level.word.toLowerCase();
  if (level.targetWords.includes(mainWord)) {
    selected.push(mainWord);
    const mainLen = mainWord.length;
    if (byLength[mainLen]) {
      byLength[mainLen] = byLength[mainLen].filter(w => w !== mainWord);
    }
  }
  
  // Round-robin selection: pick one word from each length group until capacity
  let keepGoing = true;
  while (keepGoing && selected.length < BOARD_CAPACITY) {
    keepGoing = false;
    for (const len of lengths) {
      if (selected.length >= BOARD_CAPACITY) break;
      if (indices[len] < byLength[len].length) {
        selected.push(byLength[len][indices[len]]);
        indices[len]++;
        keepGoing = true;
      }
    }
  }
  
  // Sort final selection by length then alphabetically for display
  return selected.sort((a, b) => {
    if (a.length !== b.length) return a.length - b.length;
    return a.localeCompare(b);
  });
}

function loadProgress(): SavedProgress | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch {
  }
  return null;
}

function saveProgress(progress: SavedProgress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
  }
}

export default function Potjiekos() {
  const [, setLocation] = useLocation();
  const [levels, setLevels] = useState<Level[]>([]);
  const [currentLevelIndex, setCurrentLevelIndex] = useState(0);
  const [letters, setLetters] = useState<LetterTile[]>([]);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [foundWords, setFoundWords] = useState<Set<string>>(new Set());
  const [bonusWords, setBonusWords] = useState<Set<string>>(new Set());
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "info">("info");
  const [isLoading, setIsLoading] = useState(true);
  const [levelComplete, setLevelComplete] = useState(false);
  const [points, setPoints] = useState(STARTING_POINTS);
  const [playerName, setPlayerName] = useState("");
  const [showNamePrompt, setShowNamePrompt] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [foundWordsByLevel, setFoundWordsByLevel] = useState<{ [levelIndex: number]: string[] }>({});
  const [bonusWordsByLevel, setBonusWordsByLevel] = useState<{ [levelIndex: number]: string[] }>({});
  const [hintLetters, setHintLetters] = useState<{ [word: string]: string[] }>({});
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showLevelPicker, setShowLevelPicker] = useState(false);
  const [lastFoundWord, setLastFoundWord] = useState<string | null>(null);

  const currentLevel = levels[currentLevelIndex];

  const { data: leaderboard = [], isLoading: leaderboardLoading } = useQuery<PotjiekosScore[]>({
    queryKey: ['/api/potjiekos-scores'],
  });

  const submitScoreMutation = useMutation({
    mutationFn: async (data: { playerName: string; level: number; points: number }) => {
      return apiRequest('POST', '/api/potjiekos-scores', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/potjiekos-scores'] });
    },
  });

  useEffect(() => {
    const savedProgress = loadProgress();
    if (savedProgress) {
      setCurrentLevelIndex(savedProgress.currentLevelIndex);
      setPoints(savedProgress.points);
      setFoundWordsByLevel(savedProgress.foundWordsByLevel);
      setBonusWordsByLevel(savedProgress.bonusWordsByLevel);
      setPlayerName(savedProgress.playerName);
      if (!savedProgress.playerName) {
        setShowNamePrompt(true);
      }
    } else {
      setShowNamePrompt(true);
    }
  }, []);

  useEffect(() => {
    if (playerName) {
      const progress: SavedProgress = {
        currentLevelIndex,
        points,
        foundWordsByLevel,
        bonusWordsByLevel,
        playerName,
      };
      saveProgress(progress);
    }
  }, [currentLevelIndex, points, foundWordsByLevel, bonusWordsByLevel, playerName]);

  useEffect(() => {
    fetch("/games/potjiekos/levels.json")
      .then((res) => res.json())
      .then((data: LevelsData) => {
        setLevels(data.levels);
        setIsLoading(false);
      })
      .catch(() => {
        setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    if (currentLevel && levels.length > 0) {
      const savedFound = foundWordsByLevel[currentLevelIndex] || [];
      const savedBonus = bonusWordsByLevel[currentLevelIndex] || [];
      setFoundWords(new Set(savedFound));
      setBonusWords(new Set(savedBonus));
      
      // Only check board words for level completion (not overflow words)
      const boardWords = calculateBoardWords(currentLevel);
      const allBoardFound = boardWords.every((w) => savedFound.includes(w));
      setLevelComplete(allBoardFound && savedFound.length > 0);
    }
  }, [currentLevelIndex, levels, foundWordsByLevel, bonusWordsByLevel, currentLevel]);

  const shuffleLetters = useCallback(() => {
    if (!currentLevel) return;
    
    const letterArray = currentLevel.word.split("");
    for (let i = letterArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [letterArray[i], letterArray[j]] = [letterArray[j], letterArray[i]];
    }
    
    // Letters orbit around the center anchor point (which is now at 0,0 of the overlay)
    // The overlay is positioned at the visual center of pot opening (45% from top, 50% from left)
    // Radius is 40% of container width to push letters out to the rim (like Word Cookies reference)
    // We use percentage values that will be converted to calc() in the style
    const radius = 40;  // 40% of bowl-zone (expanded to rim)
    
    const newLetters: LetterTile[] = letterArray.map((letter, index) => {
      const angle = (2 * Math.PI * index) / letterArray.length - Math.PI / 2; // Start from top
      // Calculate position as percentage offset from center
      const xPercent = radius * Math.cos(angle);
      const yPercent = radius * Math.sin(angle);
      return {
        letter,
        index,
        left: xPercent,  // Offset from center in percentage units
        top: yPercent,   // Offset from center in percentage units
      };
    });
    
    setLetters(newLetters);
  }, [currentLevel]);

  // CHEAT MODE: Jump to any level
  const jumpToLevel = (levelIndex: number) => {
    setCurrentLevelIndex(levelIndex);
    setFoundWords(new Set(foundWordsByLevel[levelIndex] || []));
    setBonusWords(new Set(bonusWordsByLevel[levelIndex] || []));
    setSelectedIndices([]);
    setHintLetters({});
    setLevelComplete(false);
    setShowLevelPicker(false);
    setMessage("");
  };

  useEffect(() => {
    if (currentLevel) {
      shuffleLetters();
      setSelectedIndices([]);
      setHintLetters({});
    }
  }, [currentLevel, shuffleLetters]);

  const getCurrentWord = () => {
    return selectedIndices.map((i) => letters[i].letter).join("").toLowerCase();
  };

  const handleLetterClick = (index: number) => {
    if (selectedIndices.includes(index)) {
      const lastIndex = selectedIndices[selectedIndices.length - 1];
      if (index === lastIndex) {
        setSelectedIndices(selectedIndices.slice(0, -1));
      }
    } else {
      setSelectedIndices([...selectedIndices, index]);
    }
  };

  const deleteLast = () => {
    if (selectedIndices.length > 0) {
      setSelectedIndices(selectedIndices.slice(0, -1));
    }
  };

  const clearSelection = () => {
    setSelectedIndices([]);
  };

  const submitWord = () => {
    const word = getCurrentWord();
    
    if (word.length < 3) {
      setMessage("Words must be at least 3 letters!");
      setMessageType("error");
      setSelectedIndices([]);
      setTimeout(() => setMessage(""), 1500);
      return;
    }

    if (foundWords.has(word) || bonusWords.has(word)) {
      setMessage("Ag, you got that one already!");
      setMessageType("info");
      setSelectedIndices([]);
      setTimeout(() => setMessage(""), 1500);
      return;
    }

    const isTargetWord = currentLevel?.targetWords.includes(word);
    const boardWords = getBoardWords();
    const isBoardWord = boardWords.includes(word);
    const isOverflowWord = isTargetWord && !isBoardWord;
    
    if (isBoardWord) {
      // Word is on the board - add to found words
      const newFoundWords = new Set(foundWords);
      newFoundWords.add(word);
      setFoundWords(newFoundWords);
      setLastFoundWord(word); // Track for scrolling
      
      const pointsEarned = word.length * POINTS_PER_LETTER;
      const newPoints = points + pointsEarned;
      setPoints(newPoints);
      setMessage(`Lekker! +${pointsEarned} points`);
      setMessageType("success");
      
      // Scroll to the found word after a brief delay
      setTimeout(() => {
        const wordElement = document.querySelector(`[data-testid="word-slot-${word}"]`);
        if (wordElement) {
          wordElement.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 100);
      
      setFoundWordsByLevel((prev) => ({
        ...prev,
        [currentLevelIndex]: Array.from(newFoundWords),
      }));
      
      // Check if all BOARD words found (not overflow words)
      const allBoardWordsFound = boardWords.every((w) => newFoundWords.has(w));
      if (allBoardWordsFound) {
        setLevelComplete(true);
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        });
        
        if (playerName) {
          submitScoreMutation.mutate({
            playerName,
            level: currentLevelIndex + 1,
            points: newPoints,
          });
        }
      }
    } else if (isOverflowWord) {
      // Word is a target but overflows the board - treat as bonus
      const newBonusWords = new Set(bonusWords);
      newBonusWords.add(word);
      setBonusWords(newBonusWords);
      
      const pointsEarned = word.length * POINTS_PER_LETTER;
      setPoints(points + pointsEarned);
      setMessage(`Extra word! +${pointsEarned} points`);
      setMessageType("success");
      
      setBonusWordsByLevel((prev) => ({
        ...prev,
        [currentLevelIndex]: Array.from(newBonusWords),
      }));
    } else {
      const commonWords = new Set([
        // 3-letter words
        "the", "and", "for", "are", "but", "not", "you", "all", "can", "had", "her", "was", "one", "our", "out",
        "ace", "act", "add", "age", "ago", "aid", "aim", "air", "all", "and", "ant", "any", "ape", "arc", "are",
        "ark", "arm", "art", "ash", "ask", "ate", "awe", "axe", "bad", "bag", "ban", "bar", "bat", "bay", "bed",
        "bee", "beg", "bet", "bid", "big", "bin", "bit", "bog", "bow", "box", "boy", "bud", "bug", "bun", "bus",
        "but", "buy", "cab", "can", "cap", "car", "cat", "cop", "cot", "cow", "cry", "cub", "cup", "cut", "dam",
        "day", "den", "dew", "did", "die", "dig", "dim", "dip", "dog", "dot", "dry", "dub", "dud", "due", "dug",
        "dye", "ear", "eat", "eel", "egg", "ego", "elk", "elm", "end", "era", "eve", "eye", "fad", "fan", "far",
        "fat", "fax", "fed", "fee", "few", "fig", "fin", "fir", "fit", "fix", "fly", "foe", "fog", "for", "fox",
        "fry", "fun", "fur", "gab", "gag", "gap", "gas", "gay", "gel", "gem", "get", "gig", "gin", "gnu", "god",
        "got", "gum", "gun", "gut", "guy", "gym", "had", "ham", "has", "hat", "hay", "hem", "hen", "her", "hew",
        "hid", "him", "hip", "his", "hit", "hob", "hog", "hop", "hot", "how", "hub", "hue", "hug", "hum", "hut",
        "ice", "icy", "ill", "imp", "ink", "inn", "ion", "ire", "irk", "its", "ivy", "jab", "jam", "jar", "jaw",
        "jay", "jet", "jig", "job", "jog", "jot", "joy", "jug", "key", "kid", "kin", "kit", "lab", "lad", "lag",
        "lap", "law", "lay", "lea", "led", "leg", "let", "lid", "lie", "lip", "lit", "log", "lot", "low", "lug",
        "mad", "man", "map", "mar", "mat", "maw", "may", "men", "met", "mid", "mix", "mob", "mop", "mow", "mud",
        "mug", "nab", "nag", "nap", "nay", "net", "new", "nil", "nip", "nit", "nod", "nor", "not", "now", "nub",
        "nun", "nut", "oak", "oar", "oat", "odd", "ode", "off", "oft", "ohm", "oil", "old", "one", "opt", "orb",
        "ore", "our", "out", "owe", "owl", "own", "pad", "pal", "pan", "pap", "par", "pat", "paw", "pay", "pea",
        "peg", "pen", "pep", "per", "pet", "pew", "pie", "pig", "pin", "pit", "ply", "pod", "pop", "pot", "pow",
        "pro", "pry", "pub", "pug", "pun", "pup", "pus", "put", "rag", "ram", "ran", "rap", "rat", "raw", "ray",
        "red", "ref", "rep", "rib", "rid", "rig", "rim", "rip", "rob", "rod", "roe", "rot", "row", "rub", "rug",
        "rum", "run", "rut", "rye", "sac", "sad", "sag", "sap", "sat", "saw", "say", "sea", "set", "sew", "she",
        "shy", "sin", "sip", "sir", "sis", "sit", "six", "ski", "sky", "sly", "sob", "sod", "son", "sop", "sot",
        "sow", "soy", "spa", "spy", "sty", "sub", "sue", "sum", "sun", "sup", "tab", "tad", "tag", "tan", "tap",
        "tar", "tat", "tax", "tea", "ten", "the", "thy", "tic", "tie", "tin", "tip", "tit", "toe", "tog", "tom",
        "ton", "too", "top", "tot", "tow", "toy", "try", "tub", "tug", "tun", "two", "ugh", "urn", "use", "van", 
        "vat", "vet", "via", "vie", "vim", "vow", "wad", "wag", "war", "was", "wax", "way", "web", "wed", "wee", 
        "wet", "who", "why", "wig", "win", "wit", "woe", "wok", "won", "woo", "wow", "yak", "yam", "yap", "yaw", 
        "yea", "yen", "yes", "yet", "yew", "yin", "yip", "you", "zap", "zed", "zen", "zig", "zip", "zit", "zoo",
        // 4-letter words
        "able", "ache", "acid", "aged", "also", "area", "army", "away", "baby", "back", "ball", "band", "bank",
        "base", "bath", "bear", "beat", "been", "beer", "bell", "belt", "bend", "bent", "best", "bill", "bird",
        "bite", "blow", "blue", "boat", "body", "boil", "bold", "bomb", "bond", "bone", "book", "boom", "boot",
        "born", "boss", "both", "bowl", "bulk", "burn", "bush", "busy", "cafe", "cage", "cake", "call", "calm",
        "came", "camp", "card", "care", "case", "cash", "cast", "cave", "chef", "chin", "chip", "city", "clam",
        "clay", "clip", "club", "coal", "coat", "code", "coin", "cold", "come", "cook", "cool", "cope", "copy",
        "core", "corn", "cost", "crew", "crop", "curl", "cute", "dame", "damn", "damp", "dare", "dark", "data",
        "date", "dawn", "days", "dead", "deaf", "deal", "dean", "dear", "debt", "deck", "deed", "deep", "deer",
        "demo", "deny", "desk", "dial", "dice", "diet", "dirt", "dish", "disk", "does", "dogs", "dome", "done",
        "door", "dose", "down", "drag", "draw", "drew", "drop", "drug", "drum", "dual", "dumb", "dump", "dust",
        "duty", "each", "earn", "ease", "east", "easy", "edge", "else", "emit", "ends", "euro", "even", "ever",
        "evil", "exam", "exit", "face", "fact", "fade", "fail", "fair", "fake", "fall", "fame", "fare", "farm",
        "fast", "fate", "fear", "feat", "feed", "feel", "feet", "fell", "felt", "file", "fill", "film", "find",
        "fine", "fire", "firm", "fish", "fist", "fits", "five", "flag", "flat", "fled", "flew", "flip", "flow",
        "fold", "folk", "food", "fool", "foot", "ford", "form", "fort", "four", "free", "from", "fuel", "full",
        "fund", "gain", "game", "gang", "gate", "gave", "gaze", "gear", "gene", "gift", "girl", "give", "glad",
        "glow", "glue", "goal", "goes", "gold", "golf", "gone", "good", "grab", "gray", "grew", "grey", "grid",
        "grin", "grip", "grow", "Gulf", "hair", "half", "hall", "hand", "hang", "hard", "harm", "hate", "have",
        "head", "hear", "heat", "heel", "held", "hell", "help", "here", "hero", "hide", "high", "hill", "hint",
        "hire", "hold", "hole", "holy", "home", "hope", "horn", "host", "hour", "huge", "hung", "hunt", "hurt",
        "idea", "inch", "into", "iron", "item", "jack", "jail", "jazz", "jean", "jobs", "john", "join", "joke",
        "jump", "jury", "just", "keen", "keep", "kept", "kick", "kill", "kind", "king", "kiss", "knee", "knew",
        "knit", "know", "lack", "lady", "laid", "lake", "lamb", "lamp", "land", "lane", "last", "late", "lawn",
        "lead", "leaf", "lean", "left", "lens", "less", "lick", "lies", "life", "lift", "like", "limb", "lime",
        "limp", "line", "link", "lion", "list", "live", "load", "loan", "lock", "logo", "long", "look", "loop",
        "lord", "lose", "loss", "lost", "lots", "loud", "love", "luck", "lump", "lung", "made", "mail", "main",
        "make", "male", "mall", "many", "mark", "mars", "mask", "mass", "mate", "meal", "mean", "meat", "meet",
        "menu", "mere", "mess", "mice", "mild", "mile", "milk", "mill", "mind", "mine", "mint", "miss", "mode",
        "mold", "mood", "moon", "more", "most", "moth", "move", "much", "must", "myth", "nail", "name", "near",
        "neat", "neck", "need", "nest", "news", "next", "nice", "nine", "node", "none", "noon", "norm", "nose",
        "note", "noun", "odds", "okay", "once", "ones", "only", "onto", "open", "oral", "oven", "over", "owed",
        "owes", "owns", "pace", "pack", "page", "paid", "pain", "pair", "pale", "palm", "park", "part", "pass",
        "past", "path", "peak", "peel", "peer", "pick", "pike", "pile", "pill", "pine", "pink", "pipe", "plan",
        "play", "plea", "plot", "plug", "plus", "poem", "poet", "poke", "pole", "poll", "pond", "pool", "poor",
        "pope", "pork", "port", "pose", "post", "pour", "pray", "prey", "pull", "pump", "pure", "push", "quit",
        "race", "rack", "rage", "rail", "rain", "rank", "rare", "rate", "rats", "read", "real", "rear", "reed",
        "rely", "rent", "rest", "rice", "rich", "ride", "ring", "riot", "rise", "risk", "road", "roam", "rock",
        "rode", "role", "roll", "roof", "room", "root", "rope", "rose", "ruin", "rule", "rush", "rust", "safe",
        "sage", "said", "sail", "sake", "sale", "salt", "same", "sand", "sang", "sank", "save", "scan", "seal",
        "seat", "seed", "seek", "seem", "seen", "self", "sell", "send", "sent", "sept", "sets", "shed", "ship",
        "shoe", "shop", "shot", "show", "shut", "sick", "side", "sigh", "sign", "silk", "sink", "site", "size",
        "skin", "skip", "slam", "slap", "slew", "slid", "slim", "slip", "slot", "slow", "snap", "snow", "soap",
        "sock", "sofa", "soft", "soil", "sold", "sole", "some", "song", "soon", "sore", "sort", "soul", "soup",
        "span", "spin", "spot", "star", "stay", "stem", "step", "stew", "stir", "stop", "stow", "such", "suit",
        "sung", "sunk", "sure", "surf", "swap", "swim", "swum", "tail", "take", "tale", "talk", "tall", "tank",
        "tape", "task", "team", "tear", "teen", "tell", "tend", "tent", "term", "test", "text", "than", "that",
        "them", "then", "they", "thin", "this", "thus", "tick", "tide", "tied", "ties", "tile", "till", "time",
        "tiny", "tire", "toad", "toes", "told", "toll", "tomb", "tone", "took", "tool", "tops", "tore", "torn",
        "toss", "tour", "town", "trap", "tray", "tree", "trim", "trip", "true", "tube", "tune", "turn", "twin",
        "type", "unit", "upon", "used", "user", "vary", "vast", "verb", "very", "vest", "view", "vine", "visa",
        "vote", "wage", "wait", "wake", "walk", "wall", "want", "warm", "warn", "wash", "wave", "ways", "weak",
        "wear", "week", "well", "went", "were", "west", "what", "when", "wide", "wife", "wild", "will", "wind",
        "wine", "wing", "wire", "wise", "wish", "with", "woke", "wolf", "womb", "wood", "wool", "word", "wore",
        "work", "worm", "worn", "wrap", "yard", "yeah", "year", "yell", "your", "zero", "zone", "zoom",
        // 5-letter words
        "about", "above", "abuse", "actor", "acute", "admit", "adopt", "adult", "after", "again", "agent", "agree",
        "ahead", "alarm", "album", "alert", "alien", "align", "alike", "alive", "allow", "alone", "along", "alter",
        "among", "anger", "angle", "angry", "apart", "apple", "apply", "arena", "argue", "arise", "armed", "armor",
        "array", "arrow", "aside", "asset", "avoid", "award", "aware", "awful", "basic", "basis", "beach", "beast",
        "began", "begin", "being", "bench", "berry", "birth", "black", "blade", "blame", "blank", "blast", "blaze",
        "bleed", "blend", "bless", "blind", "block", "blood", "bloom", "blown", "blues", "board", "boast", "bones",
        "booth", "bound", "brain", "brand", "brass", "brave", "bread", "break", "breed", "brick", "bride", "brief",
        "bring", "broad", "broke", "broom", "brown", "brush", "build", "built", "bunch", "burnt", "burst", "buyer",
        "cable", "camel", "candy", "cargo", "carry", "catch", "cause", "cease", "chain", "chair", "chaos", "charm",
        "chart", "chase", "cheap", "check", "cheek", "cheer", "chess", "chest", "chief", "child", "china", "choir",
        "chose", "chunk", "claim", "clash", "class", "clean", "clear", "clerk", "click", "cliff", "climb", "clock",
        "close", "cloth", "cloud", "coach", "coast", "coral", "couch", "could", "count", "court", "cover", "crack",
        "craft", "crane", "crash", "crazy", "cream", "creek", "creep", "crime", "crisp", "cross", "crowd", "crown",
        "cruel", "crush", "curve", "cycle", "daily", "dance", "dealt", "death", "debut", "decay", "delay", "delta",
        "dense", "depth", "devil", "diary", "dirty", "donor", "doubt", "dozen", "draft", "drain", "drama", "drank",
        "drawn", "dream", "dress", "dried", "drift", "drill", "drink", "drive", "drops", "drown", "drunk", "dying",
        "eager", "early", "earth", "eaten", "eight", "elder", "elect", "elite", "empty", "enemy", "enjoy", "enter",
        "entry", "equal", "error", "essay", "event", "every", "exact", "exist", "extra", "faint", "faith", "false",
        "fancy", "fatal", "fault", "favor", "feast", "fence", "fever", "fewer", "fiber", "field", "fifth", "fifty",
        "fight", "final", "first", "fixed", "flame", "flash", "flesh", "float", "flock", "flood", "floor", "flour",
        "fluid", "flush", "focus", "force", "forge", "forth", "forty", "forum", "found", "frame", "frank", "fraud",
        "fresh", "fried", "fries", "front", "frost", "fruit", "fully", "funny", "ghost", "giant", "given", "glass",
        "globe", "glory", "glove", "grace", "grade", "grain", "grand", "grant", "grape", "grasp", "grass", "grave",
        "great", "greed", "green", "greet", "grief", "gross", "group", "grove", "grown", "guard", "guess", "guest",
        "guide", "guilt", "happy", "harsh", "haven", "heart", "heavy", "hello", "hence", "herbs", "honey", "honor",
        "horse", "hotel", "hotly", "house", "human", "humor", "ideal", "image", "imply", "index", "inner", "input",
        "intel", "intro", "issue", "ivory", "jewel", "joint", "joker", "jolly", "jones", "judge", "juice", "knife",
        "knock", "known", "label", "labor", "large", "laser", "later", "latin", "laugh", "layer", "learn", "lease",
        "least", "leave", "legal", "lemon", "level", "lever", "light", "limit", "liver", "lives", "lobby", "local",
        "lodge", "logic", "lonely", "loose", "loser", "lower", "loyal", "lucky", "lunch", "magic", "major", "maker",
        "manor", "march", "match", "maybe", "mayor", "medal", "media", "mercy", "merge", "merit", "merry", "metal",
        "meter", "might", "miner", "minor", "minus", "mixed", "model", "money", "month", "moral", "motor", "mount",
        "mouse", "mouth", "movie", "music", "naked", "nasty", "naval", "nerve", "never", "newer", "night", "ninth",
        "noble", "noise", "north", "noted", "novel", "nurse", "occur", "ocean", "offer", "often", "olive", "omega",
        "onset", "opera", "orbit", "order", "other", "ought", "ounce", "outer", "owner", "oxide", "ozone", "paint",
        "panel", "panic", "paper", "party", "pasta", "paste", "patch", "pause", "peace", "peach", "pearl", "penny",
        "petty", "phase", "phone", "photo", "piano", "piece", "pilot", "pinch", "pitch", "pixel", "pizza", "place",
        "plain", "plane", "plant", "plate", "plaza", "plead", "pluck", "point", "polar", "porch", "poser", "pound",
        "power", "press", "price", "pride", "prime", "print", "prior", "prize", "probe", "proof", "proud", "prove",
        "proxy", "pulse", "punch", "puppy", "queen", "query", "quest", "queue", "quick", "quiet", "quite", "quota",
        "quote", "radar", "radio", "raise", "rally", "ranch", "range", "rapid", "ratio", "reach", "react", "ready",
        "realm", "rebel", "refer", "reign", "relax", "reply", "rider", "ridge", "rifle", "right", "risky", "rival",
        "river", "robot", "rocky", "roman", "roofs", "roots", "roses", "rough", "round", "route", "royal", "rugby",
        "ruler", "rural", "sadly", "safer", "saint", "salad", "sales", "salty", "sandy", "sauce", "saved", "scale",
        "scarf", "scary", "scene", "scent", "scope", "score", "scout", "scrap", "seize", "sense", "serve", "setup",
        "seven", "shade", "shake", "shall", "shame", "shape", "share", "shark", "sharp", "sheep", "sheer", "sheet",
        "shelf", "shell", "shift", "shine", "shirt", "shock", "shoot", "shore", "short", "shout", "shown", "shows",
        "sided", "siege", "sight", "sigma", "since", "sixth", "sixty", "sized", "skill", "sleep", "slice", "slide",
        "slope", "small", "smart", "smell", "smile", "smoke", "snake", "solar", "solid", "solve", "sorry", "sound",
        "south", "space", "spare", "spark", "speak", "speed", "spell", "spend", "spent", "spice", "spill", "spine",
        "split", "spoke", "spoon", "sport", "spots", "spray", "squad", "stack", "staff", "stage", "stain", "stake",
        "stale", "stamp", "stand", "stare", "stark", "start", "state", "steak", "steal", "steam", "steel", "steep",
        "steer", "stern", "stick", "stiff", "still", "stock", "stole", "stomp", "stone", "stood", "stool", "stoop",
        "store", "storm", "story", "stove", "strap", "straw", "strip", "stuck", "study", "stuff", "style", "sugar",
        "suite", "sunny", "super", "surge", "swamp", "swear", "sweat", "sweep", "sweet", "swept", "swift", "swing",
        "sword", "swore", "sworn", "table", "taken", "taste", "tasty", "taxes", "teach", "tempo", "tends", "tenor",
        "terms", "texas", "thank", "theft", "their", "theme", "there", "these", "thick", "thief", "thing", "think",
        "third", "those", "three", "threw", "throw", "thumb", "tiger", "tight", "timer", "times", "tired", "title",
        "toast", "today", "token", "tolls", "toned", "tones", "topic", "total", "touch", "tough", "tours", "towel",
        "tower", "towns", "toxic", "trace", "track", "trade", "trail", "train", "trait", "trash", "tread", "treat",
        "trend", "trial", "tribe", "trick", "tried", "tries", "troop", "truck", "truly", "trump", "trunk", "trust",
        "truth", "tubes", "tunes", "tutor", "twice", "twist", "types", "uncle", "under", "union", "unite", "unity",
        "until", "upper", "upset", "urban", "urged", "usage", "usual", "valid", "value", "vault", "vegas", "venue",
        "venus", "verse", "video", "views", "villa", "vinyl", "viral", "virus", "visit", "vital", "vivid", "vocal",
        "vodka", "vogue", "voice", "voter", "waist", "waste", "watch", "water", "waves", "weird", "whale", "wheat",
        "wheel", "where", "which", "while", "white", "whole", "whose", "wider", "woman", "women", "world", "worry",
        "worse", "worst", "worth", "would", "wound", "woven", "wreck", "write", "wrong", "wrote", "yield", "young",
        "yours", "youth", "stowe"
      ]);
      
      // Check if this bonus word was already found
      if (bonusWords.has(word)) {
        setMessage("Ag, you got that extra word already!");
        setMessageType("info");
      } else if (commonWords.has(word)) {
        const newBonusWords = new Set(bonusWords);
        newBonusWords.add(word);
        setBonusWords(newBonusWords);
        
        const pointsEarned = word.length * BONUS_POINTS_PER_LETTER;
        setPoints((p) => p + pointsEarned);
        setMessage(`Bonus word! +${pointsEarned} points`);
        setMessageType("success");
        
        setBonusWordsByLevel((prev) => ({
          ...prev,
          [currentLevelIndex]: Array.from(newBonusWords),
        }));
      } else {
        setMessage("Eish, that's not on our list of ingredients!");
        setMessageType("error");
      }
    }
    
    setSelectedIndices([]);
    setTimeout(() => setMessage(""), 1500);
  };

  const buyHint = () => {
    if (points < HINT_COST) {
      setMessage(`Need ${HINT_COST} points for a hint!`);
      setMessageType("error");
      setTimeout(() => setMessage(""), 1500);
      return;
    }
    
    // Only hint board words, not overflow words
    const boardWords = getBoardWords();
    const unFoundWords = boardWords.filter((w) => !foundWords.has(w));
    if (unFoundWords.length === 0) return;
    
    const randomWord = unFoundWords[Math.floor(Math.random() * unFoundWords.length)];
    const currentHints = hintLetters[randomWord] || [];
    
    let nextHintIndex = currentHints.length;
    if (nextHintIndex >= randomWord.length) {
      setMessage("All letters revealed for this word!");
      setMessageType("info");
      setTimeout(() => setMessage(""), 1500);
      return;
    }
    
    const newHintLetters = {
      ...hintLetters,
      [randomWord]: [...currentHints, randomWord[nextHintIndex]],
    };
    setHintLetters(newHintLetters);
    setPoints((p) => p - HINT_COST);
    
    // Scroll to the word where the hint appeared
    setTimeout(() => {
      const wordElement = document.querySelector(`[data-testid="word-slot-${randomWord}"]`);
      if (wordElement) {
        wordElement.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 100);
    
    // If this hint reveals the last letter, auto-complete the word
    if (nextHintIndex + 1 >= randomWord.length) {
      // Word is fully revealed by hints - add to found words
      const newFound = new Set(foundWords);
      newFound.add(randomWord);
      setFoundWords(newFound);
      
      // Update saved progress
      const newFoundByLevel = {
        ...foundWordsByLevel,
        [currentLevelIndex]: [...(foundWordsByLevel[currentLevelIndex] || []), randomWord],
      };
      setFoundWordsByLevel(newFoundByLevel);
      
      // Check level completion - all board words found
      const boardWords = calculateBoardWords(currentLevel!);
      const allBoardFound = boardWords.every((w) => newFound.has(w));
      if (allBoardFound) {
        setLevelComplete(true);
      }
      
      setMessage(`${randomWord.toUpperCase()} revealed! (-${HINT_COST} pts)`);
      setMessageType("success");
    } else {
      setMessage(`Hint: ${randomWord.slice(0, nextHintIndex + 1).toUpperCase()}... (-${HINT_COST} pts)`);
      setMessageType("info");
    }
    setTimeout(() => setMessage(""), 3000);
  };

  const nextLevel = () => {
    if (currentLevelIndex < levels.length - 1) {
      setFoundWords(new Set());
      setBonusWords(new Set());
      setSelectedIndices([]);
      setHintLetters({});
      setLevelComplete(false);
      setCurrentLevelIndex(currentLevelIndex + 1);
    }
  };

  const startGame = () => {
    if (playerName.trim()) {
      setShowNamePrompt(false);
      const progress: SavedProgress = {
        currentLevelIndex: 0,
        points: STARTING_POINTS,
        foundWordsByLevel: {},
        bonusWordsByLevel: {},
        playerName: playerName.trim(),
      };
      setPoints(STARTING_POINTS);
      saveProgress(progress);
    }
  };
  
  // Get words that fit on the board (limited to capacity) - delegates to helper
  const getBoardWords = (): string[] => {
    if (!currentLevel) return [];
    return calculateBoardWords(currentLevel);
  };
  
  // Words that overflow the board capacity (treated as bonus/extra)
  const getOverflowWords = (): string[] => {
    if (!currentLevel) return [];
    const boardWords = getBoardWords();
    return currentLevel.targetWords.filter(w => !boardWords.includes(w));
  };
  
  const getWordsByLength = () => {
    const boardWords = getBoardWords();
    const grouped: { [key: number]: string[] } = {};
    boardWords.forEach((word) => {
      const len = word.length;
      if (!grouped[len]) grouped[len] = [];
      grouped[len].push(word);
    });
    return grouped;
  };

  const renderWordSlot = (word: string) => {
    if (foundWords.has(word)) {
      return word.toUpperCase();
    }
    
    const hints = hintLetters[word] || [];
    if (hints.length > 0) {
      return word.split("").map((letter, i) => {
        if (i < hints.length) {
          return letter.toUpperCase();
        }
        return "_";
      }).join(" ");
    }
    
    return Array(word.length).fill("_").join(" ");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-orange-900 via-orange-800 to-amber-900 flex items-center justify-center" data-testid="loading-screen">
        <div className="text-yellow-400 text-xl">Heating up the pot...</div>
      </div>
    );
  }

  if (showNamePrompt) {
    return (
      <div 
        className="min-h-screen flex items-center justify-center p-4 relative"
        style={{
          backgroundImage: `url(${potjiekosOpeningBackground})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
        data-testid="name-prompt-screen"
      >
        <div className="absolute inset-0 bg-black/30" />
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-amber-950/85 backdrop-blur-sm rounded-2xl p-8 max-w-md w-full border-4 border-amber-600 relative z-10 shadow-2xl"
        >
          <ChefHat className="w-16 h-16 mx-auto text-yellow-400 mb-4" />
          <h2 className="text-3xl font-bold text-yellow-400 text-center mb-2" style={{ fontFamily: "'Fredoka', sans-serif", textShadow: "2px 2px 4px rgba(0,0,0,0.5)" }}>
            Potjiekos
          </h2>
          <p className="text-amber-200 text-center mb-6">
            Be the Braai Master! Find words hidden in the potjie.
          </p>
          
          <div className="space-y-4">
            <div>
              <label className="text-amber-300 text-sm block mb-2">Enter your nickname:</label>
              <Input
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Your nickname"
                className="bg-amber-900/50 border-amber-600 text-yellow-100 placeholder:text-amber-400/50"
                data-testid="input-nickname"
                maxLength={20}
              />
            </div>
            
            <Button
              onClick={startGame}
              disabled={!playerName.trim()}
              className="w-full shadow-lg"
              data-testid="button-start-game"
            >
              <Flame className="w-5 h-5 mr-2" />
              Start Cooking!
            </Button>
            
            <Button
              variant="outline"
              onClick={() => setShowLeaderboard(true)}
              className="w-full border-amber-600 text-amber-400 shadow-lg"
              data-testid="button-view-leaderboard"
            >
              <Trophy className="w-5 h-5 mr-2" />
              View Leaderboard
            </Button>
          </div>
        </motion.div>
        
        <AnimatePresence>
          {showLeaderboard && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 flex items-center justify-center z-50 p-4"
              style={{
                backgroundImage: `url(${potjiekosOpeningBackground})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
              onClick={() => setShowLeaderboard(false)}
              data-testid="leaderboard-modal"
            >
              <div className="absolute inset-0 bg-black/40" />
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.8 }}
                className="bg-amber-950/90 backdrop-blur-sm rounded-2xl p-6 max-w-md w-full border-4 border-amber-600 relative z-10 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <h3 className="text-2xl font-bold text-yellow-400 text-center mb-4 flex items-center justify-center gap-2">
                  <Trophy className="w-6 h-6" />
                  Leaderboard
                </h3>
                
                {leaderboardLoading ? (
                  <p className="text-amber-200 text-center">Loading...</p>
                ) : leaderboard.length === 0 ? (
                  <p className="text-amber-200 text-center">No scores yet. Be the first!</p>
                ) : (
                  <div className="space-y-2">
                    {leaderboard.map((score, index) => (
                      <div
                        key={score.id}
                        className={`flex items-center justify-between p-3 rounded-lg ${
                          index === 0 ? "bg-yellow-600/30" :
                          index === 1 ? "bg-gray-400/20" :
                          index === 2 ? "bg-orange-700/30" :
                          "bg-amber-900/30"
                        }`}
                        data-testid={`leaderboard-row-${index}`}
                      >
                        <div className="flex items-center gap-3">
                          <span className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold ${
                            index === 0 ? "bg-yellow-500 text-yellow-900" :
                            index === 1 ? "bg-gray-300 text-gray-700" :
                            index === 2 ? "bg-orange-400 text-orange-900" :
                            "bg-amber-800 text-amber-200"
                          }`}>
                            {index + 1}
                          </span>
                          <span className="text-yellow-100 font-medium">{score.playerName}</span>
                        </div>
                        <div className="text-right">
                          <div className="text-yellow-400 font-bold">Level {score.level}</div>
                          <div className="text-amber-300 text-sm">{score.points} pts</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                
                <Button
                  onClick={() => setShowLeaderboard(false)}
                  className="w-full mt-4"
                  data-testid="button-close-leaderboard"
                >
                  Close
                </Button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div 
      id="game-screen"
      className="h-screen overflow-hidden flex flex-col"
      style={{
        backgroundImage: `url(${tableBackground})`,
        backgroundSize: "cover",
        backgroundPosition: "center bottom",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* Header - Fixed at top */}
      <div className="flex items-center justify-between px-2 pt-2 pb-1 relative">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setLocation("/")}
          className="text-white drop-shadow-lg"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        
        <div className="text-center flex-1">
          <h1 
            className="text-xl font-bold text-white drop-shadow-lg cursor-pointer hover:text-yellow-300 transition-colors leading-tight" 
            style={{ fontFamily: "'Fredoka', sans-serif", textShadow: "2px 2px 4px rgba(0,0,0,0.5)" }} 
            onClick={() => setShowLevelPicker(true)}
            data-testid="text-title"
          >
            Level {currentLevel?.id || 1} ▼
          </h1>
          <p className="text-xs text-amber-900 font-semibold bg-white/60 rounded px-1 -mt-0.5" data-testid="text-progress-header">
            {foundWords.size}/{getBoardWords().length} words
            {bonusWords.size > 0 && <span className="text-green-700 ml-1">+{bonusWords.size}</span>}
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Scores & Reset buttons - Top right corner */}
          <div 
            className="flex gap-2 bg-black/30 rounded-full px-2 py-1"
            style={{ zIndex: 100 }}
          >
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowLeaderboard(true)}
              className="bg-amber-950/60 text-amber-300 text-xs shadow h-7 px-2"
              data-testid="button-leaderboard"
            >
              <Trophy className="w-3 h-3 mr-1" />
              Scores
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowResetConfirm(true)}
              className="bg-red-950/60 text-red-300 text-xs shadow h-7 px-2"
              data-testid="button-restart"
            >
              <RotateCcw className="w-3 h-3 mr-1" />
              Reset
            </Button>
          </div>
          
          {/* Points display */}
          <div className="flex items-center gap-1 bg-amber-950/70 rounded-full px-2 py-1 shadow-lg">
            <Star className="w-4 h-4 text-yellow-400" />
            <span className="font-bold text-yellow-400 text-sm" data-testid="text-points">{points}</span>
          </div>
        </div>
      </div>

      {/* Zone A - The Board (35% of screen) */}
      <div 
        id="zone-board"
        className="flex flex-col justify-start pt-0 pb-1 px-2 overflow-y-auto"
        style={{ height: "35%" }}
        data-testid="zone-a-board"
      >
        {/* Word Board - Flex-wrap layout that packs like a paragraph */}
        {(() => {
          const boardWords = getBoardWords();
          const wordCount = boardWords.length;
          
          // Sort words by length then alphabetically for display
          const sortedWords = [...boardWords].sort((a, b) => {
            if (a.length !== b.length) return a.length - b.length;
            return a.localeCompare(b);
          });
          
          // Determine density tier based on word count
          // Mobile uses vw-based sizing for maximum readability
          // Desktop uses fixed rem-based sizing
          const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
          
          let tileSize: string;
          let fontSize: string;
          let containerGap = "gap-2";
          let letterGap = "gap-0.5";
          
          if (wordCount > 20) {
            // High density (20+ words) - 25% smaller for more words
            tileSize = isMobile ? "w-[6vw] h-[6vw]" : "w-4 h-4";
            fontSize = isMobile ? "text-[2vw]" : "text-[8px]";
            containerGap = isMobile ? "gap-1.5" : "gap-1";
            letterGap = "gap-px";
          } else if (wordCount > 10) {
            // Medium density (10-20 words) - 25% smaller
            tileSize = isMobile ? "w-[7.5vw] h-[7.5vw]" : "w-4.5 h-4.5";
            fontSize = isMobile ? "text-[2.5vw]" : "text-[10px]";
            containerGap = isMobile ? "gap-2" : "gap-1.5";
            letterGap = "gap-px";
          } else {
            // Low density (< 10 words) - 25% smaller
            tileSize = isMobile ? "w-[9vw] h-[9vw]" : "w-5 h-5";
            fontSize = isMobile ? "text-[3vw]" : "text-[10px]";
            containerGap = isMobile ? "gap-2" : "gap-2";
          }
          
          return (
            <div className="px-1 py-1 w-full overflow-y-auto" style={{ maxHeight: "100%" }} data-testid="word-board">
              {/* Flex-wrap container - packs words like text */}
              <div className={`flex flex-wrap justify-center ${containerGap}`}>
                {sortedWords.map((word, i) => (
                  <div
                    key={`${word}-${i}`}
                    className={`flex ${letterGap} p-0.5 rounded-md ${
                      foundWords.has(word)
                        ? "bg-green-600/90"
                        : hintLetters[word]?.length
                        ? "bg-amber-500/80"
                        : "bg-amber-900/40"
                    }`}
                    data-testid={`word-slot-${word}`}
                  >
                    {(foundWords.has(word) 
                      ? word.split("") 
                      : Array(word.length).fill(null).map((_, idx) => 
                          hintLetters[word]?.[idx] || null
                        )
                    ).map((letter, idx) => (
                      <div
                        key={idx}
                        className={`${tileSize} rounded flex items-center justify-center ${fontSize} font-bold ${
                          foundWords.has(word)
                            ? "bg-green-500 text-white"
                            : letter
                            ? "bg-amber-500 text-white"
                            : "bg-amber-950/40 text-amber-400/50"
                        }`}
                        style={{
                          boxShadow: foundWords.has(word) 
                            ? "none" 
                            : "inset 0 2px 4px rgba(0,0,0,0.3)"
                        }}
                      >
                        {letter?.toUpperCase() || ""}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
          
            </div>
          );
        })()}
      </div>
      {/* End Zone A */}
      
      {/* Current word display - FIXED at 45% from top, just above pot */}
      <div 
        className="fixed left-1/2 -translate-x-1/2 bg-amber-950/90 rounded-lg px-6 py-2 min-w-40 flex items-center justify-center shadow-xl backdrop-blur-sm"
        style={{ top: "45%", zIndex: 50 }}
        data-testid="current-word-display"
      >
        <span className="text-xl sm:text-2xl font-bold text-yellow-400 tracking-widest drop-shadow">
          {getCurrentWord().toUpperCase() || "\u00A0"}
        </span>
      </div>

      {/* Zone B - The Kitchen (bottom 65%) */}
      <div 
        id="zone-kitchen"
        className="relative overflow-hidden"
        style={{ 
          height: "65%",
        }}
        data-testid="zone-b-pot"
      >
        {/* Message display - Fixed popup above everything */}
        <AnimatePresence>
          {message && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.9 }}
              className={`fixed top-16 left-1/2 -translate-x-1/2 text-center py-2 px-4 rounded-full text-sm font-bold shadow-lg ${
                messageType === "success"
                  ? "bg-green-500 text-white"
                  : messageType === "error"
                  ? "bg-red-500 text-white"
                  : "bg-amber-500 text-white"
              }`}
              style={{ zIndex: 10001 }}
              data-testid="text-message"
            >
              {message}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ===== DECOUPLED LAYERS: Pot Visual and Game Wheel are SIBLINGS ===== */}
        
        {/* LAYER 1: POT VISUAL (Image only - no game logic) */}
        <div 
          id="pot-visual-final"
          style={{ 
            position: "fixed",
            left: "50%",
            bottom: "7vh",
            transform: "translateX(-50%)",
            width: "70vmin",
            height: "70vmin",
            zIndex: 1,
            pointerEvents: "none",
          }}
          data-testid="pot-visual-final"
        >
          <img 
            id="pot-image"
            src={potImage} 
            alt="Potjie Pot" 
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              display: "block",
            }}
            data-testid="pot-image"
          />
        </div>
        
        {/* LAYER 2: GAME WHEEL (Independent - can move freely) */}
        {/* Hide when modals are showing */}
        {!levelComplete && !showResetConfirm && (
        <div 
          id="game-wheel-final"
          style={{
            position: "fixed",
            left: "50.5%",
            bottom: "15vh",
            transform: "translateX(-50%)",
            width: "48vmin",
            height: "48vmin",
            borderRadius: "50%",
            zIndex: 9999,
          }}
          data-testid="game-wheel-final"
        >
          
          {/* Letters orbit inside game wheel */}
          {letters.map((tile, index) => (
            <motion.button
              key={`${tile.letter}-${index}`}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => handleLetterClick(index)}
              className={`absolute rounded-full flex items-center justify-center font-bold cursor-pointer select-none touch-manipulation transition-colors ${
                selectedIndices.includes(index)
                  ? "bg-yellow-400 text-amber-900 ring-2 ring-yellow-300 z-10"
                  : "bg-gradient-to-b from-amber-400 to-amber-500 text-amber-900 border-2 border-amber-600"
              }`}
              style={{
                width: "24%",
                height: "24%",
                padding: 0,
                overflow: "hidden",
                fontSize: "1.5rem",
                left: `${42 + tile.left}%`,
                top: `${40 + tile.top}%`,
                transform: "translate(-50%, -50%)",
                boxShadow: selectedIndices.includes(index)
                  ? "0 0 20px rgba(250,204,21,0.9), 0 6px 12px rgba(0,0,0,0.4)"
                  : "0 6px 12px rgba(0,0,0,0.5), inset 0 2px 0 rgba(255,255,255,0.3)",
              }}
              data-testid={`letter-${tile.letter}-${index}`}
            >
              {tile.letter}
            </motion.button>
          ))}
        </div>
        )}

        {/* Bottom action buttons - FIXED positioning to always be visible */}
        <div 
          className="fixed left-0 right-0 flex justify-between items-center px-4 pb-2"
          style={{ bottom: "env(safe-area-inset-bottom, 8px)", zIndex: 100 }}
        >
          {/* Left buttons */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={shuffleLetters}
              className="bg-amber-700 border-2 border-amber-400 text-amber-100 shadow-xl"
              style={{ boxShadow: "0 4px 12px rgba(0,0,0,0.5)" }}
              data-testid="button-shuffle"
            >
              <Shuffle className="w-5 h-5" />
            </Button>
            
            <Button
              variant="outline"
              size="icon"
              onClick={clearSelection}
              disabled={selectedIndices.length === 0}
              className="bg-red-700 border-2 border-red-400 text-red-100 shadow-xl"
              style={{ boxShadow: "0 4px 12px rgba(0,0,0,0.5)" }}
              data-testid="button-clear"
            >
              <span className="text-xl">×</span>
            </Button>
          </div>
          
          {/* Center button - Serve! */}
          <Button
            onClick={submitWord}
            disabled={selectedIndices.length < 3}
            className="shadow-xl font-bold text-lg"
            style={{ boxShadow: "0 4px 12px rgba(0,0,0,0.5)", width: "140px" }}
            data-testid="button-submit"
          >
            Serve!
          </Button>
          
          {/* Right buttons */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={deleteLast}
              disabled={selectedIndices.length === 0}
              className="bg-amber-700 border-2 border-amber-400 text-amber-100 shadow-xl"
              style={{ boxShadow: "0 4px 12px rgba(0,0,0,0.5)" }}
              data-testid="button-delete"
            >
              <Delete className="w-5 h-5" />
            </Button>
            
            <Button
              variant="outline"
              size="icon"
              onClick={buyHint}
              disabled={points < HINT_COST}
              className="bg-yellow-600 border-2 border-yellow-400 text-yellow-100 shadow-xl"
              style={{ boxShadow: "0 4px 12px rgba(0,0,0,0.5)" }}
              data-testid="button-hint"
            >
              <Lightbulb className="w-5 h-5" />
            </Button>
          </div>
        </div>
        
      </div>
      {/* End Zone B */}

      {/* Modals */}
      <AnimatePresence>
          {levelComplete && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
              data-testid="level-complete-modal"
            >
              <div className="bg-gradient-to-b from-amber-800 to-amber-900 rounded-2xl p-8 max-w-md text-center border-4 border-amber-600">
                <Flame className="w-16 h-16 mx-auto text-yellow-400 mb-4" />
                <h2 className="text-3xl font-bold text-yellow-400 mb-2" data-testid="text-complete-title">
                  Laduma!
                </h2>
                <p className="text-amber-200 mb-2">
                  You served the perfect Potjie!
                </p>
                <p className="text-yellow-400 font-bold text-lg mb-2" data-testid="text-master-word">
                  {currentLevel?.word}
                </p>
                <p className="text-amber-300 text-sm italic mb-4" data-testid="text-word-meaning">
                  {currentLevel?.meaning}
                </p>
                <p className="text-yellow-300 font-bold text-lg mb-6">
                  Total Points: {points}
                </p>
                
                <div className="flex gap-4 justify-center">
                  <Button
                    variant="outline"
                    onClick={() => setLocation("/")}
                    className="border-amber-400 text-amber-400"
                    data-testid="button-back-to-lobby"
                  >
                    Back to Lobby
                  </Button>
                  
                  {currentLevelIndex < levels.length - 1 && (
                    <Button
                      variant="default"
                      onClick={nextLevel}
                      data-testid="button-next-level"
                    >
                      Next Level
                    </Button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showLeaderboard && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 flex items-center justify-center z-50 p-4"
              style={{
                backgroundImage: `url(${potjiekosOpeningBackground})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
              onClick={() => setShowLeaderboard(false)}
              data-testid="leaderboard-modal"
            >
              <div className="absolute inset-0 bg-black/40" />
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.8 }}
                className="bg-amber-950/90 backdrop-blur-sm rounded-2xl p-6 max-w-md w-full border-4 border-amber-600 relative z-10 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <h3 className="text-2xl font-bold text-yellow-400 text-center mb-4 flex items-center justify-center gap-2">
                  <Trophy className="w-6 h-6" />
                  Leaderboard
                </h3>
                
                {leaderboardLoading ? (
                  <p className="text-amber-200 text-center">Loading...</p>
                ) : leaderboard.length === 0 ? (
                  <p className="text-amber-200 text-center">No scores yet. Be the first!</p>
                ) : (
                  <div className="space-y-2">
                    {leaderboard.map((score, index) => (
                      <div
                        key={score.id}
                        className={`flex items-center justify-between p-3 rounded-lg ${
                          index === 0 ? "bg-yellow-600/30" :
                          index === 1 ? "bg-gray-400/20" :
                          index === 2 ? "bg-orange-700/30" :
                          "bg-amber-900/30"
                        }`}
                        data-testid={`leaderboard-row-${index}`}
                      >
                        <div className="flex items-center gap-3">
                          <span className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold ${
                            index === 0 ? "bg-yellow-500 text-yellow-900" :
                            index === 1 ? "bg-gray-300 text-gray-700" :
                            index === 2 ? "bg-orange-400 text-orange-900" :
                            "bg-amber-800 text-amber-200"
                          }`}>
                            {index + 1}
                          </span>
                          <span className="text-yellow-100 font-medium">{score.playerName}</span>
                        </div>
                        <div className="text-right">
                          <div className="text-yellow-400 font-bold">Level {score.level}</div>
                          <div className="text-amber-300 text-sm">{score.points} pts</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                
                <Button
                  onClick={() => setShowLeaderboard(false)}
                  className="w-full mt-4"
                  data-testid="button-close-leaderboard"
                >
                  Close
                </Button>
              </motion.div>
            </motion.div>
          )}

          {/* Reset Confirmation Modal */}
          {showResetConfirm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 flex items-center justify-center z-[100] p-4"
              data-testid="reset-confirm-modal"
            >
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="bg-gradient-to-b from-red-900 to-red-950 rounded-2xl p-6 max-w-sm text-center border-4 border-red-600 shadow-2xl"
              >
                <div className="text-5xl mb-4">⚠️</div>
                <h2 className="text-2xl font-bold text-red-100 mb-3">Start Over?</h2>
                <p className="text-red-200 mb-2">
                  This will <span className="font-bold text-red-100">erase ALL your progress</span>:
                </p>
                <ul className="text-red-300 text-sm mb-4 text-left pl-4">
                  <li>• All words found across all levels</li>
                  <li>• Your current level progress</li>
                  <li>• Your points (reset to 200)</li>
                </ul>
                <p className="text-red-100 font-bold mb-6">
                  You will start completely fresh at Level 1.
                </p>
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setShowResetConfirm(false)}
                    className="flex-1 border-red-400 text-red-100 hover:bg-red-800"
                    data-testid="button-cancel-reset"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => {
                      // Full reset - clear EVERYTHING
                      // First, nuke localStorage completely to ensure clean slate
                      try {
                        localStorage.removeItem(STORAGE_KEY);
                      } catch {}
                      
                      // Reset all state to fresh values
                      setCurrentLevelIndex(0);
                      setFoundWords(new Set());
                      setBonusWords(new Set());
                      setFoundWordsByLevel({});
                      setBonusWordsByLevel({});
                      setPoints(STARTING_POINTS);
                      setHintLetters({});
                      setSelectedIndices([]);
                      setLevelComplete(false);
                      
                      // Save fresh progress after a brief delay to ensure state is updated
                      setTimeout(() => {
                        const freshProgress: SavedProgress = {
                          currentLevelIndex: 0,
                          points: STARTING_POINTS,
                          foundWordsByLevel: {},
                          bonusWordsByLevel: {},
                          playerName,
                        };
                        saveProgress(freshProgress);
                      }, 100);
                      
                      setShowResetConfirm(false);
                      setMessage("Game reset! Starting fresh.");
                      setMessageType("info");
                      setTimeout(() => setMessage(""), 2000);
                    }}
                    className="flex-1 bg-red-600 hover:bg-red-500 text-white font-bold"
                    data-testid="button-confirm-reset"
                  >
                    Yes, Reset All
                  </Button>
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* CHEAT MODE: Level Picker Modal */}
          {showLevelPicker && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 flex items-center justify-center z-[10000] p-4"
              onClick={() => setShowLevelPicker(false)}
              data-testid="level-picker-modal"
            >
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="bg-gradient-to-b from-amber-800 to-amber-950 rounded-2xl p-4 max-w-md w-full border-4 border-amber-600 shadow-2xl max-h-[80vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <h2 className="text-xl font-bold text-amber-100 mb-4 text-center" style={{ fontFamily: "'Fredoka', sans-serif" }}>
                  🎮 Jump to Level (Cheat Mode)
                </h2>
                <div className="grid grid-cols-4 gap-2">
                  {levels.map((level, index) => (
                    <Button
                      key={level.id}
                      variant="outline"
                      size="sm"
                      onClick={() => jumpToLevel(index)}
                      className={`text-sm font-bold ${
                        index === currentLevelIndex 
                          ? "bg-yellow-400 text-amber-900 border-yellow-500" 
                          : level.difficulty === "easy" 
                            ? "bg-green-600/50 text-green-100 border-green-500 hover:bg-green-500"
                            : level.difficulty === "medium"
                              ? "bg-blue-600/50 text-blue-100 border-blue-500 hover:bg-blue-500"
                              : level.difficulty === "hard"
                                ? "bg-orange-600/50 text-orange-100 border-orange-500 hover:bg-orange-500"
                                : "bg-red-600/50 text-red-100 border-red-500 hover:bg-red-500"
                      }`}
                      data-testid={`button-jump-level-${level.id}`}
                    >
                      {level.id}
                    </Button>
                  ))}
                </div>
                <div className="mt-4 text-xs text-amber-300 text-center space-y-1">
                  <div><span className="inline-block w-3 h-3 bg-green-600 rounded mr-1"></span> Easy</div>
                  <div><span className="inline-block w-3 h-3 bg-blue-600 rounded mr-1"></span> Medium</div>
                  <div><span className="inline-block w-3 h-3 bg-orange-600 rounded mr-1"></span> Hard</div>
                  <div><span className="inline-block w-3 h-3 bg-red-600 rounded mr-1"></span> Expert</div>
                </div>
                <Button
                  variant="ghost"
                  onClick={() => setShowLevelPicker(false)}
                  className="w-full mt-4 text-amber-200 hover:text-white"
                  data-testid="button-close-level-picker"
                >
                  Close
                </Button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
    </div>
  );
}

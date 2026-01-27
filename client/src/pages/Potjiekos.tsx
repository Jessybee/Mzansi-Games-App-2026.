import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Shuffle, Lightbulb, ChefHat, Flame, Delete, Trophy, Star } from "lucide-react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import confetti from "canvas-confetti";
import type { PotjiekosScore } from "@shared/schema";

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
  x: number;
  y: number;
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
      
      const allFound = currentLevel.targetWords.every((w) => savedFound.includes(w));
      setLevelComplete(allFound && savedFound.length > 0);
    }
  }, [currentLevelIndex, levels, foundWordsByLevel, bonusWordsByLevel, currentLevel]);

  const shuffleLetters = useCallback(() => {
    if (!currentLevel) return;
    
    const letterArray = currentLevel.word.split("");
    for (let i = letterArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [letterArray[i], letterArray[j]] = [letterArray[j], letterArray[i]];
    }
    
    const innerAreaSize = 200;
    const letterSize = 48;
    const centerX = innerAreaSize / 2;
    const centerY = innerAreaSize / 2;
    const outerRadius = (innerAreaSize - letterSize) / 2 - 8;
    
    const newLetters: LetterTile[] = letterArray.map((letter, index) => {
      const angle = (index / letterArray.length) * Math.PI * 2 - Math.PI / 2;
      return {
        letter,
        index,
        x: centerX + Math.cos(angle) * outerRadius - letterSize / 2,
        y: centerY + Math.sin(angle) * outerRadius - letterSize / 2,
      };
    });
    
    setLetters(newLetters);
  }, [currentLevel]);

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
    
    if (isTargetWord) {
      const newFoundWords = new Set(foundWords);
      newFoundWords.add(word);
      setFoundWords(newFoundWords);
      
      const pointsEarned = word.length * POINTS_PER_LETTER;
      const newPoints = points + pointsEarned;
      setPoints(newPoints);
      setMessage(`Lekker! +${pointsEarned} points`);
      setMessageType("success");
      
      setFoundWordsByLevel((prev) => ({
        ...prev,
        [currentLevelIndex]: Array.from(newFoundWords),
      }));
      
      const allFound = currentLevel?.targetWords.every((w) => newFoundWords.has(w));
      if (allFound) {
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
    } else {
      const commonWords = new Set([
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
        "ton", "too", "top", "tot", "tow", "toy", "try", "tub", "tug", "tun", "two", "ugh", "undo", "unit", "unto",
        "urn", "use", "van", "vat", "vet", "via", "vie", "vim", "vow", "wad", "wag", "war", "was", "wax", "way",
        "web", "wed", "wee", "wet", "who", "why", "wig", "win", "wit", "woe", "wok", "won", "woo", "wow", "yak",
        "yam", "yap", "yaw", "yea", "yen", "yes", "yet", "yew", "yin", "yip", "you", "zap", "zed", "zen", "zig",
        "zip", "zit", "zoo"
      ]);
      
      if (commonWords.has(word)) {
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
        setMessage("Eish, that's not a word!");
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
    
    const unFoundWords = currentLevel?.targetWords.filter((w) => !foundWords.has(w)) || [];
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
    setMessage(`Hint: ${randomWord.slice(0, nextHintIndex + 1).toUpperCase()}... (-${HINT_COST} pts)`);
    setMessageType("info");
    setTimeout(() => setMessage(""), 3000);
  };

  const nextLevel = () => {
    if (currentLevelIndex < levels.length - 1) {
      setCurrentLevelIndex(currentLevelIndex + 1);
      setLevelComplete(false);
      setHintLetters({});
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

  const getWordsByLength = () => {
    if (!currentLevel) return {};
    const grouped: { [key: number]: string[] } = {};
    currentLevel.targetWords.forEach((word) => {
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
      <div className="min-h-screen bg-gradient-to-b from-orange-900 via-orange-800 to-amber-900 flex items-center justify-center p-4" data-testid="name-prompt-screen">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-amber-950/90 rounded-2xl p-8 max-w-md w-full border-4 border-amber-600"
        >
          <ChefHat className="w-16 h-16 mx-auto text-yellow-400 mb-4" />
          <h2 className="text-3xl font-bold text-yellow-400 text-center mb-2" style={{ fontFamily: "'Fredoka', sans-serif" }}>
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
              className="w-full bg-yellow-500 hover:bg-yellow-400 text-amber-900 font-bold"
              data-testid="button-start-game"
            >
              <Flame className="w-5 h-5 mr-2" />
              Start Cooking!
            </Button>
            
            <Button
              variant="outline"
              onClick={() => setShowLeaderboard(true)}
              className="w-full border-amber-600 text-amber-400"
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
              className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
              onClick={() => setShowLeaderboard(false)}
              data-testid="leaderboard-modal"
            >
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.8 }}
                className="bg-gradient-to-b from-amber-800 to-amber-900 rounded-2xl p-6 max-w-md w-full border-4 border-amber-600"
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
                          <span className="text-2xl">
                            {index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : `${index + 1}.`}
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
                  className="w-full mt-4 bg-amber-600 hover:bg-amber-500"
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
    <div className="min-h-screen bg-gradient-to-b from-orange-900 via-orange-800 to-amber-900 p-4 overflow-hidden">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center justify-between mb-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setLocation("/")}
            className="text-yellow-400"
            data-testid="button-back"
          >
            <ArrowLeft className="w-6 h-6" />
          </Button>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1 text-yellow-400" data-testid="text-points">
              <Star className="w-5 h-5" />
              <span className="font-bold">{points}</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowLeaderboard(true)}
              className="text-yellow-400"
              data-testid="button-leaderboard"
            >
              <Trophy className="w-5 h-5" />
            </Button>
          </div>
        </div>

        <motion.h1
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-3xl sm:text-4xl font-bold text-center mb-2 text-yellow-400"
          style={{ fontFamily: "'Fredoka', sans-serif" }}
          data-testid="text-title"
        >
          Potjiekos
        </motion.h1>

        <p className="text-center text-orange-200 mb-4 text-sm" data-testid="text-level">
          Level {currentLevel?.id || 1} - {currentLevel?.difficulty || "easy"} | Chef: {playerName}
        </p>

        <div className="bg-amber-950/50 rounded-lg p-4 mb-4 border border-amber-700" data-testid="word-board">
          <h3 className="text-amber-200 text-sm mb-2 font-semibold">Serving Board</h3>
          <div className="space-y-2">
            {Object.entries(getWordsByLength())
              .sort(([a], [b]) => Number(a) - Number(b))
              .map(([length, words]) => (
                <div key={length} className="flex flex-wrap gap-2">
                  {words.map((word, i) => (
                    <div
                      key={`${word}-${i}`}
                      className={`px-2 py-1 rounded text-sm font-mono ${
                        foundWords.has(word)
                          ? "bg-green-700 text-green-100"
                          : hintLetters[word]?.length
                          ? "bg-amber-700/50 text-yellow-300"
                          : "bg-amber-900/50 text-amber-400"
                      }`}
                      data-testid={`word-slot-${word}`}
                    >
                      {renderWordSlot(word)}
                    </div>
                  ))}
                </div>
              ))}
          </div>
          
          <div className="mt-3 text-xs text-amber-400" data-testid="text-progress">
            Found: {foundWords.size} / {currentLevel?.targetWords.length || 0}
            {bonusWords.size > 0 && ` | Skhaftin: ${bonusWords.size}`}
          </div>
        </div>

        <AnimatePresence>
          {message && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`text-center py-2 px-4 rounded-lg mb-4 font-bold ${
                messageType === "success"
                  ? "bg-green-600 text-white"
                  : messageType === "error"
                  ? "bg-red-600 text-white"
                  : "bg-amber-600 text-white"
              }`}
              data-testid="text-message"
            >
              {message}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative flex justify-center mb-4">
          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-48 h-16 flex justify-center gap-1" data-testid="fire-container">
            {[...Array(7)].map((_, i) => (
              <motion.div
                key={i}
                animate={{
                  height: [20, 35, 25, 40, 20],
                  opacity: [0.8, 1, 0.9, 1, 0.8],
                }}
                transition={{
                  duration: 0.5 + Math.random() * 0.3,
                  repeat: Infinity,
                  delay: i * 0.1,
                }}
                className="w-4 bg-gradient-to-t from-red-600 via-orange-500 to-yellow-400 rounded-t-full"
                style={{ originY: 1 }}
              />
            ))}
          </div>

          <div
            className="relative w-60 h-60 rounded-full bg-gradient-to-b from-gray-700 via-gray-800 to-gray-900 border-8 border-gray-600 shadow-2xl"
            style={{
              boxShadow: "inset 0 10px 30px rgba(0,0,0,0.5), 0 10px 40px rgba(0,0,0,0.3)",
            }}
            data-testid="pot-container"
          >
            <div className="absolute inset-4 rounded-full bg-gradient-to-b from-amber-900 to-amber-950 overflow-hidden">
              <div 
                className="absolute inset-0 opacity-30"
                style={{
                  background: "radial-gradient(circle at 30% 30%, rgba(255,200,100,0.3), transparent 50%)",
                }}
              />
              
              {letters.map((tile, index) => (
                <motion.button
                  key={`${tile.letter}-${index}`}
                  initial={{ scale: 0 }}
                  animate={{ 
                    scale: 1,
                    y: selectedIndices.includes(index) ? -5 : 0,
                  }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleLetterClick(index)}
                  className={`absolute w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold cursor-pointer select-none touch-manipulation ${
                    selectedIndices.includes(index)
                      ? "bg-yellow-400 text-amber-900 ring-4 ring-yellow-300 z-10"
                      : "bg-amber-600 text-yellow-100"
                  }`}
                  style={{
                    left: tile.x,
                    top: tile.y,
                    boxShadow: selectedIndices.includes(index)
                      ? "0 0 20px rgba(250,204,21,0.5)"
                      : "0 4px 8px rgba(0,0,0,0.3)",
                  }}
                  data-testid={`letter-${tile.letter}-${index}`}
                >
                  {tile.letter}
                </motion.button>
              ))}
            </div>
            
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 flex gap-8">
              <div className="w-4 h-8 bg-gray-700 rounded-b-full" />
              <div className="w-4 h-8 bg-gray-700 rounded-b-full" />
              <div className="w-4 h-8 bg-gray-700 rounded-b-full" />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 mb-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={clearSelection}
            disabled={selectedIndices.length === 0}
            className="text-amber-400"
            data-testid="button-clear"
          >
            <span className="text-lg">✕</span>
          </Button>
          
          <div className="bg-amber-950/80 rounded-lg px-4 py-2 min-w-32 min-h-10" data-testid="current-word-display">
            <span className="text-2xl font-bold text-yellow-400 tracking-widest">
              {getCurrentWord().toUpperCase() || "\u00A0"}
            </span>
          </div>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={deleteLast}
            disabled={selectedIndices.length === 0}
            className="text-amber-400"
            data-testid="button-delete"
          >
            <Delete className="w-5 h-5" />
          </Button>
        </div>

        <div className="flex justify-center gap-4 mb-6">
          <Button
            variant="outline"
            onClick={shuffleLetters}
            className="border-amber-600 text-amber-400"
            data-testid="button-shuffle"
          >
            <Shuffle className="w-4 h-4 mr-2" />
            Stir Pot
          </Button>
          
          <Button
            variant="outline"
            onClick={buyHint}
            disabled={points < HINT_COST}
            className="border-amber-600 text-amber-400"
            data-testid="button-hint"
          >
            <Lightbulb className="w-4 h-4 mr-2" />
            Hint ({HINT_COST}pts)
          </Button>
          
          <Button
            variant="default"
            onClick={submitWord}
            disabled={selectedIndices.length < 3}
            data-testid="button-submit"
          >
            Serve!
          </Button>
        </div>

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
              className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
              onClick={() => setShowLeaderboard(false)}
              data-testid="leaderboard-modal"
            >
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.8 }}
                className="bg-gradient-to-b from-amber-800 to-amber-900 rounded-2xl p-6 max-w-md w-full border-4 border-amber-600"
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
                          <span className="text-2xl">
                            {index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : `${index + 1}.`}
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
                  className="w-full mt-4 bg-amber-600 hover:bg-amber-500"
                  data-testid="button-close-leaderboard"
                >
                  Close
                </Button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

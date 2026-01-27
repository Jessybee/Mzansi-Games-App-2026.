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
import potjiekosBackground from "@assets/Potjiekos_background_1769543794024.png";
import potjiekosOpeningBackground from "@assets/Gemini_Generated_Image_f4k68pf4k68pf4k6_1769545164840.png";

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
  left: number;  // in vw units
  top: number;   // in vh units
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
    
    // Viewport-based positioning to match pot perspective
    const centerX = 50;  // 50vw - center of screen
    const centerY = 73;  // 73vh - center of pot opening
    const radiusX = 24;  // 24vw base radius
    const radiusY = 24 * 0.85;  // Y-axis compressed for perspective (ellipse)
    
    const newLetters: LetterTile[] = letterArray.map((letter, index) => {
      const angle = (2 * Math.PI * index) / letterArray.length;
      return {
        letter,
        index,
        left: centerX + radiusX * Math.cos(angle),  // in vw
        top: centerY + radiusY * Math.sin(angle),   // in vh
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
      className="min-h-screen overflow-hidden relative flex flex-col"
      style={{
        backgroundImage: `url(${potjiekosBackground})`,
        backgroundSize: "cover",
        backgroundPosition: "center top",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div className="max-w-sm mx-auto relative z-10 flex flex-col h-screen w-full p-2">
        <div className="flex items-center justify-between mb-1">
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
            <h1 className="text-2xl font-bold text-white drop-shadow-lg" style={{ fontFamily: "'Fredoka', sans-serif", textShadow: "2px 2px 4px rgba(0,0,0,0.5)" }} data-testid="text-title">
              Level {currentLevel?.id || 1}
            </h1>
          </div>
          
          <div className="flex items-center gap-1 bg-amber-950/70 rounded-full px-2 py-1 shadow-lg">
            <Star className="w-4 h-4 text-yellow-400" />
            <span className="font-bold text-yellow-400 text-sm" data-testid="text-points">{points}</span>
          </div>
        </div>

        <div className="p-3 mb-2" data-testid="word-board">
          <div className="grid gap-1.5">
            {Object.entries(getWordsByLength())
              .sort(([a], [b]) => Number(a) - Number(b))
              .map(([length, words]) => (
                <div key={length} className="flex flex-wrap gap-1.5 justify-center">
                  {[...words].sort().map((word, i) => (
                    <div
                      key={`${word}-${i}`}
                      className={`flex gap-0.5 p-1 rounded-lg ${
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
                          className={`w-7 h-7 sm:w-8 sm:h-8 rounded flex items-center justify-center text-sm sm:text-base font-bold ${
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
              ))}
          </div>
          
          <div className="mt-2 flex items-center justify-center text-sm">
            <span className="text-amber-900 font-bold drop-shadow-sm" data-testid="text-progress">
              {foundWords.size}/{currentLevel?.targetWords.length || 0} words
            </span>
            {bonusWords.size > 0 && (
              <span className="text-green-700 font-bold ml-2">+{bonusWords.size} bonus</span>
            )}
          </div>
        </div>

        <AnimatePresence>
          {message && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className={`text-center py-1.5 px-3 rounded-full mb-2 text-sm font-bold ${
                messageType === "success"
                  ? "bg-green-500 text-white"
                  : messageType === "error"
                  ? "bg-red-500 text-white"
                  : "bg-amber-500 text-white"
              }`}
              data-testid="text-message"
            >
              {message}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="bg-amber-950/60 rounded-xl px-6 py-2 mb-4 min-h-10 flex items-center justify-center shadow-lg" data-testid="current-word-display">
            <span className="text-2xl sm:text-3xl font-bold text-yellow-400 tracking-widest drop-shadow">
              {getCurrentWord().toUpperCase() || "\u00A0"}
            </span>
          </div>

        </div>

        {/* Letter wheel - full screen overlay with viewport-based positioning */}
        <div 
          className="absolute top-0 left-0 w-screen h-screen pointer-events-none"
          data-testid="pot-container"
        >
          {letters.map((tile, index) => (
            <motion.button
              key={`${tile.letter}-${index}`}
              initial={{ scale: 0 }}
              animate={{ 
                scale: 1,
                y: selectedIndices.includes(index) ? -6 : 0,
              }}
              whileTap={{ scale: 0.9 }}
              onClick={() => handleLetterClick(index)}
              className={`absolute w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center text-xl sm:text-2xl font-bold cursor-pointer select-none touch-manipulation transition-colors pointer-events-auto ${
                selectedIndices.includes(index)
                  ? "bg-yellow-400 text-amber-900 ring-2 ring-yellow-300 z-10"
                  : "bg-gradient-to-b from-amber-400 to-amber-500 text-amber-900 border-2 border-amber-600"
              }`}
              style={{
                left: `${tile.left}vw`,
                top: `${tile.top}vh`,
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

        <div className="flex justify-center gap-3 mt-4">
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
          
          <Button
            onClick={submitWord}
            disabled={selectedIndices.length < 3}
            className="px-8 shadow-xl font-bold text-lg"
            style={{ boxShadow: "0 4px 12px rgba(0,0,0,0.5)" }}
            data-testid="button-submit"
          >
            Serve!
          </Button>
          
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
        
        <div className="flex justify-center gap-4 mt-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowLeaderboard(true)}
            className="bg-amber-950/60 text-amber-300 text-xs shadow"
            data-testid="button-leaderboard"
          >
            <Trophy className="w-4 h-4 mr-1" />
            Leaderboard
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (confirm("Start over from Level 1? This will reset your progress and points.")) {
                setCurrentLevelIndex(0);
                setFoundWords(new Set());
                setBonusWords(new Set());
                setPoints(200);
                setHintLetters({});
                setSelectedIndices([]);
              }
            }}
            className="bg-red-950/60 text-red-300 text-xs shadow"
            data-testid="button-restart"
          >
            <RotateCcw className="w-4 h-4 mr-1" />
            Restart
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
    </div>
  );
}

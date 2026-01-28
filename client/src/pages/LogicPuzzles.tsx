import { useState, useCallback, useEffect, useRef } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Puzzle, Anchor, RotateCcw, Ship, AlertTriangle, CheckCircle, Clock, HelpCircle, Zap, Scale, ShoppingBag, Timer, Droplets, Layers, Target, Trophy, Mountain, Flame, Gavel } from "lucide-react";
import { riverCrossingScenarios, getScenarioById, type RiverCrossingScenario, type Character } from "@/data/riverCrossingScenarios";
import { scaleLevels, getScaleLevelById, type ScaleLevel } from "@/data/scalePuzzleLevels";
import { liquidLevels, type LiquidLevel } from "@/data/liquidPuzzleLevels";
import ScaleGame from "@/components/ScaleGame";
import SpazaShopGame from "@/components/SpazaShopGame";
import PotjieTimerGame from "@/components/PotjieTimerGame";
import LiquidLogicGame from "@/components/LiquidLogicGame";
import KotaBuilderGame from "@/components/KotaBuilderGame";
import KraalSolitaireGame from "@/components/KraalSolitaireGame";
import GreatTrekGame from "@/components/GreatTrekGame";
import SpringbokStrategyGame from "@/components/SpringbokStrategyGame";
import PangolinsPathGame from "@/components/PangolinsPathGame";
import BraaibroodjieDashGame from "@/components/BraaibroodjieDashGame";
import CommissionOfInquiryGame from "@/components/CommissionOfInquiryGame";
import KoesisterMysteryGame from "@/components/KoesisterMysteryGame";
import BushveldMastermindGame from "@/components/BushveldMastermindGame";
import { commissionPuzzles } from "@/data/commissionOfInquiryPuzzles";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface PuzzleProgress {
  [puzzleId: string]: {
    completed: boolean;
    moves?: number;
    time?: number;
  };
}

interface LogicPuzzleProgress {
  riverCrossings: PuzzleProgress;
  balanceScale: PuzzleProgress;
  spazaShop: PuzzleProgress;
  potjieTimer: PuzzleProgress;
  liquidPuzzles: PuzzleProgress;
  kotaBuilder: PuzzleProgress;
  theKraal: PuzzleProgress;
  greatTrek: PuzzleProgress;
  mazes: PuzzleProgress;
  commissionOfInquiry: PuzzleProgress;
  koesisterMystery: PuzzleProgress;
  bushveldMastermind: PuzzleProgress;
}

const STORAGE_KEY = "mzansi_logic_puzzles_progress";

function getStoredProgress(): LogicPuzzleProgress {
  const defaultProgress: LogicPuzzleProgress = {
    riverCrossings: {},
    balanceScale: {},
    spazaShop: {},
    potjieTimer: {},
    liquidPuzzles: {},
    kotaBuilder: {},
    theKraal: {},
    greatTrek: {},
    mazes: {},
    commissionOfInquiry: {},
    koesisterMystery: {},
    bushveldMastermind: {},
  };
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      // Merge with defaults to ensure new categories exist
      return { ...defaultProgress, ...parsed };
    }
  } catch (e) {
    console.error("Error loading progress:", e);
  }
  return defaultProgress;
}

function saveProgress(progress: LogicPuzzleProgress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (e) {
    console.error("Error saving progress:", e);
  }
}

type GameState = "menu" | "river-menu" | "scale-menu" | "liquid-menu" | "mazes-menu" | "scale-playing" | "spaza-playing" | "potjie-playing" | "liquid-playing" | "kota-playing" | "kraal-playing" | "trek-playing" | "springbok-playing" | "pangolin-playing" | "braai-playing" | "commission-playing" | "koesister-playing" | "mastermind-playing" | "playing" | "failed" | "victory" | "leaderboard";

interface GameData {
  leftBank: string[];
  rightBank: string[];
  boat: string[];
  boatLocation: 'left' | 'right';
  moveCount: number;
  timeElapsed: number;
}

interface LeaderboardEntry {
  playerName: string;
  puzzlesSolved: number;
  puzzles: Array<{
    puzzleCategory: string;
    puzzleId: string;
    puzzleName: string;
    moves: number | null;
  }>;
}

export default function LogicPuzzles() {
  const [gameState, setGameState] = useState<GameState>("menu");
  const [selectedScenario, setSelectedScenario] = useState<RiverCrossingScenario | null>(null);
  const [selectedScaleLevel, setSelectedScaleLevel] = useState<ScaleLevel | null>(null);
  const [selectedLiquidLevel, setSelectedLiquidLevel] = useState<LiquidLevel | null>(null);
  const [gameData, setGameData] = useState<GameData>({
    leftBank: [],
    rightBank: [],
    boat: [],
    boatLocation: 'left',
    moveCount: 0,
    timeElapsed: 0
  });
  const [failMessage, setFailMessage] = useState("");
  const [showInstructions, setShowInstructions] = useState(false);
  const [progress, setProgress] = useState<LogicPuzzleProgress>(getStoredProgress);
  const [showNicknameDialog, setShowNicknameDialog] = useState(false);
  const [pendingCompletion, setPendingCompletion] = useState<{
    category: string;
    id: string;
    name: string;
    moves?: number;
    time?: number;
  } | null>(null);
  const [nickname, setNickname] = useState(() => localStorage.getItem("mzansi_logic_nickname") || "");
  const victoryTriggeredRef = useRef<string | null>(null);

  const { data: leaderboard = [] } = useQuery<LeaderboardEntry[]>({
    queryKey: ["/api/logic-puzzle-leaderboard"],
  });

  const submitCompletionMutation = useMutation({
    mutationFn: async (data: {
      playerName: string;
      puzzleCategory: string;
      puzzleId: string;
      puzzleName: string;
      moves?: number;
      timeSeconds?: number;
    }) => {
      const response = await apiRequest("POST", "/api/logic-puzzle-completions", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/logic-puzzle-leaderboard"] });
    },
  });

  const handlePuzzleComplete = useCallback((
    category: keyof LogicPuzzleProgress,
    puzzleId: string,
    puzzleName: string,
    moves?: number,
    time?: number
  ) => {
    setProgress(prev => {
      const updated = {
        ...prev,
        [category]: {
          ...prev[category],
          [puzzleId]: { completed: true, moves, time },
        },
      };
      saveProgress(updated);
      return updated;
    });

    setPendingCompletion({ category, id: puzzleId, name: puzzleName, moves, time });
    
    if (nickname) {
      submitCompletionMutation.mutate({
        playerName: nickname,
        puzzleCategory: category,
        puzzleId,
        puzzleName,
        moves,
        timeSeconds: time,
      });
    } else {
      setShowNicknameDialog(true);
    }
  }, [nickname, submitCompletionMutation]);

  const handleNicknameSubmit = () => {
    if (!nickname.trim() || !pendingCompletion) return;
    
    localStorage.setItem("mzansi_logic_nickname", nickname.trim());
    
    submitCompletionMutation.mutate({
      playerName: nickname.trim(),
      puzzleCategory: pendingCompletion.category,
      puzzleId: pendingCompletion.id,
      puzzleName: pendingCompletion.name,
      moves: pendingCompletion.moves,
      timeSeconds: pendingCompletion.time,
    });

    setShowNicknameDialog(false);
    setPendingCompletion(null);
  };

  const getProgressCount = (category: keyof LogicPuzzleProgress, total: number) => {
    const solved = Object.values(progress[category]).filter(p => p.completed).length;
    return { solved, total };
  };

  const startScenario = useCallback((scenarioId: string) => {
    const scenario = getScenarioById(scenarioId);
    if (!scenario) return;
    
    const boatStarters = scenario.characters.filter(c => c.staysOnBoat).map(c => c.id);
    const bankStarters = scenario.characters.filter(c => !c.staysOnBoat).map(c => c.id);
    
    setSelectedScenario(scenario);
    setGameData({
      leftBank: bankStarters,
      rightBank: [],
      boat: boatStarters,
      boatLocation: 'left',
      moveCount: 0,
      timeElapsed: 0
    });
    setFailMessage("");
    setGameState("playing");
  }, []);

  const resetGame = useCallback(() => {
    if (!selectedScenario) return;
    
    const boatStarters = selectedScenario.characters.filter(c => c.staysOnBoat).map(c => c.id);
    const bankStarters = selectedScenario.characters.filter(c => !c.staysOnBoat).map(c => c.id);
    
    setGameData({
      leftBank: bankStarters,
      rightBank: [],
      boat: boatStarters,
      boatLocation: 'left',
      moveCount: 0,
      timeElapsed: 0
    });
    setFailMessage("");
    setGameState("playing");
  }, [selectedScenario]);

  const getCharacter = useCallback((id: string): Character | undefined => {
    return selectedScenario?.characters.find(c => c.id === id);
  }, [selectedScenario]);

  const canBoardBoat = useCallback((characterId: string): boolean => {
    if (!selectedScenario) return false;
    if (gameData.boat.length >= selectedScenario.boatCapacity) return false;
    
    const currentBank = gameData.boatLocation === 'left' ? gameData.leftBank : gameData.rightBank;
    return currentBank.includes(characterId);
  }, [selectedScenario, gameData]);

  const canDisembark = useCallback((characterId: string): boolean => {
    if (!gameData.boat.includes(characterId)) return false;
    const char = getCharacter(characterId);
    if (char?.staysOnBoat) return false;
    return true;
  }, [gameData.boat, getCharacter]);

  const canSail = useCallback((): boolean => {
    if (!selectedScenario) return false;
    if (gameData.boat.length === 0) return false;
    
    if (selectedScenario.requiresRower) {
      return gameData.boat.some(id => {
        const char = getCharacter(id);
        return char?.canRow;
      });
    }
    return true;
  }, [selectedScenario, gameData.boat, getCharacter]);

  const getSailBlockedReason = useCallback((): string | null => {
    if (!selectedScenario) return null;
    if (gameData.boat.length === 0) return "Board someone first";
    
    if (selectedScenario.requiresRower) {
      const hasRower = gameData.boat.some(id => {
        const char = getCharacter(id);
        return char?.canRow;
      });
      if (!hasRower) {
        const rowers = selectedScenario.characters.filter(c => c.canRow).map(c => c.name);
        return `Needs ${rowers.join(' or ')} to row!`;
      }
    }
    return null;
  }, [selectedScenario, gameData.boat, getCharacter]);

  const checkFailConditions = useCallback((newLeftBank: string[], newRightBank: string[], newBoat: string[], newBoatLocation: 'left' | 'right'): string | null => {
    if (!selectedScenario) return null;
    
    for (const condition of selectedScenario.failConditions) {
      if (condition.check(newLeftBank, newRightBank, newBoat, newBoatLocation)) {
        return condition.message;
      }
    }
    return null;
  }, [selectedScenario]);

  const boardBoat = useCallback((characterId: string) => {
    if (!canBoardBoat(characterId)) return;
    
    setGameData(prev => {
      const newLeftBank = prev.boatLocation === 'left' 
        ? prev.leftBank.filter(id => id !== characterId)
        : prev.leftBank;
      const newRightBank = prev.boatLocation === 'right'
        ? prev.rightBank.filter(id => id !== characterId)
        : prev.rightBank;
      const newBoat = [...prev.boat, characterId];
      
      const failMsg = checkFailConditions(newLeftBank, newRightBank, newBoat, prev.boatLocation);
      if (failMsg) {
        setTimeout(() => {
          setFailMessage(failMsg);
          setGameState("failed");
        }, 300);
      }
      
      return {
        ...prev,
        leftBank: newLeftBank,
        rightBank: newRightBank,
        boat: newBoat
      };
    });
  }, [canBoardBoat, checkFailConditions]);

  const disembark = useCallback((characterId: string) => {
    if (!canDisembark(characterId)) return;
    
    setGameData(prev => {
      const newBoat = prev.boat.filter(id => id !== characterId);
      const newLeftBank = prev.boatLocation === 'left'
        ? [...prev.leftBank, characterId]
        : prev.leftBank;
      const newRightBank = prev.boatLocation === 'right'
        ? [...prev.rightBank, characterId]
        : prev.rightBank;
      
      const failMsg = checkFailConditions(newLeftBank, newRightBank, newBoat, prev.boatLocation);
      if (failMsg) {
        setTimeout(() => {
          setFailMessage(failMsg);
          setGameState("failed");
        }, 300);
      }
      
      return {
        ...prev,
        leftBank: newLeftBank,
        rightBank: newRightBank,
        boat: newBoat
      };
    });
  }, [canDisembark, checkFailConditions]);

  const sail = useCallback(() => {
    if (!canSail() || !selectedScenario) return;
    
    const crossingTime = selectedScenario.isTimeBased
      ? Math.max(...gameData.boat.map(id => getCharacter(id)?.crossingTime || 0))
      : 0;
    
    setGameData(prev => {
      const newBoatLocation = prev.boatLocation === 'left' ? 'right' : 'left';
      const newTimeElapsed = prev.timeElapsed + crossingTime;
      
      if (selectedScenario.isTimeBased && selectedScenario.timeLimit && newTimeElapsed > selectedScenario.timeLimit) {
        setTimeout(() => {
          setFailMessage(`Eish! Stage 6 load shedding hit! You took ${newTimeElapsed} minutes but only had ${selectedScenario.timeLimit}! 💡❌`);
          setGameState("failed");
        }, 500);
        return {
          ...prev,
          boatLocation: newBoatLocation as 'left' | 'right',
          moveCount: prev.moveCount + 1,
          timeElapsed: newTimeElapsed
        };
      }
      
      const failMsg = checkFailConditions(prev.leftBank, prev.rightBank, prev.boat, newBoatLocation as 'left' | 'right');
      if (failMsg) {
        setTimeout(() => {
          setFailMessage(failMsg);
          setGameState("failed");
        }, 500);
      }
      
      return {
        ...prev,
        boatLocation: newBoatLocation as 'left' | 'right',
        moveCount: prev.moveCount + 1,
        timeElapsed: newTimeElapsed
      };
    });
  }, [canSail, selectedScenario, gameData.boat, getCharacter, checkFailConditions]);

  useEffect(() => {
    if (!selectedScenario || gameState !== "playing") return;
    
    if (selectedScenario.victoryCondition(gameData.leftBank, gameData.rightBank, gameData.boat)) {
      if (!selectedScenario.isTimeBased || (selectedScenario.timeLimit && gameData.timeElapsed <= selectedScenario.timeLimit)) {
        setGameState("victory");
      }
    }
  }, [gameData, selectedScenario, gameState]);

  useEffect(() => {
    if (gameState === "victory" && selectedScenario) {
      const victoryKey = `riverCrossings-${selectedScenario.id}`;
      if (victoryTriggeredRef.current !== victoryKey) {
        victoryTriggeredRef.current = victoryKey;
        handlePuzzleComplete(
          "riverCrossings",
          selectedScenario.id,
          selectedScenario.title,
          gameData.moveCount,
          gameData.timeElapsed || undefined
        );
      }
    } else if (gameState === "menu" || gameState === "river-menu") {
      victoryTriggeredRef.current = null;
    }
  }, [gameState, selectedScenario, handlePuzzleComplete, gameData.moveCount, gameData.timeElapsed]);

  const renderCharacter = (id: string, onClick: () => void, isInBoat: boolean = false) => {
    const char = getCharacter(id);
    if (!char) return null;
    
    return (
      <motion.button
        key={id}
        className={`flex flex-col items-center p-2 rounded-lg transition-all ${
          isInBoat ? "bg-blue-200 dark:bg-blue-800" : "bg-white/80 dark:bg-gray-700"
        } hover-elevate`}
        onClick={onClick}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        data-testid={`character-${id}`}
      >
        <span className="text-3xl">{char.emoji}</span>
        <span className="text-xs font-medium mt-1 text-gray-700 dark:text-gray-200">{char.name}</span>
        {char.crossingTime && (
          <span className="text-xs text-gray-500">{char.crossingTime}m</span>
        )}
      </motion.button>
    );
  };

  const renderProgressBadge = (solved: number, total: number) => {
    if (solved === 0) return null;
    const isComplete = solved >= total;
    return (
      <span className={`text-xs px-2 py-1 rounded-full font-medium ml-2 ${
        isComplete 
          ? "bg-green-100 text-green-700" 
          : "bg-yellow-100 text-yellow-700"
      }`}>
        {solved}/{total} {isComplete ? <CheckCircle className="w-3 h-3 inline ml-1" /> : "solved"}
      </span>
    );
  };

  if (gameState === "menu") {
    const riverProgress = getProgressCount("riverCrossings", riverCrossingScenarios.length);
    const scaleProgress = getProgressCount("balanceScale", scaleLevels.length);
    const spazaProgress = getProgressCount("spazaShop", 1);
    const potjieProgress = getProgressCount("potjieTimer", 1);
    const liquidProgress = getProgressCount("liquidPuzzles", liquidLevels.length);
    const kotaProgress = getProgressCount("kotaBuilder", 1);
    const kraalProgress = getProgressCount("theKraal", 1);
    const trekProgress = getProgressCount("greatTrek", 1);
    const mazesProgress = getProgressCount("mazes", 3);
    const commissionProgress = getProgressCount("commissionOfInquiry", commissionPuzzles.length);
    const koesisterProgress = getProgressCount("koesisterMystery", 1);
    const mastermindProgress = getProgressCount("bushveldMastermind", 1);
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-900 via-cyan-800 to-teal-900 p-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <Link href="/">
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/20" data-testid="button-back-home">
                <ArrowLeft className="w-6 h-6" />
              </Button>
            </Link>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-white font-display">Logic Puzzles</h1>
              <p className="text-teal-200">Challenge your brain with SA-themed puzzles!</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20"
              onClick={() => setGameState("leaderboard")}
              data-testid="button-leaderboard"
            >
              <Trophy className="w-6 h-6" />
            </Button>
          </div>

          <div className="space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card 
                className="cursor-pointer hover-elevate bg-white/95 border-2 border-transparent hover:border-cyan-400"
                onClick={() => setGameState("river-menu")}
                data-testid="button-river-crossings"
              >
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-lg">
                    <Anchor className="w-8 h-8" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center flex-wrap gap-1">
                      <h3 className="font-bold text-xl text-gray-800">River Crossings</h3>
                      {renderProgressBadge(riverProgress.solved, riverProgress.total)}
                    </div>
                    <p className="text-gray-600">Classic logic puzzles with a South African twist!</p>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium mt-2 inline-block ${
                      riverProgress.solved > 0 
                        ? riverProgress.solved === riverProgress.total
                          ? 'bg-green-100 text-green-700'
                          : 'bg-cyan-100 text-cyan-700'
                        : 'bg-cyan-100 text-cyan-700'
                    }`}>
                      {riverProgress.solved > 0 
                        ? riverProgress.solved === riverProgress.total
                          ? `All ${riverProgress.total} solved!`
                          : `${riverProgress.solved}/${riverProgress.total} solved`
                        : `${riverCrossingScenarios.length} puzzles available`}
                    </span>
                  </div>
                  <ArrowLeft className="w-6 h-6 rotate-180 text-cyan-500" />
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card 
                className="cursor-pointer hover-elevate bg-white/95 border-2 border-transparent hover:border-orange-500"
                onClick={() => setGameState("trek-playing")}
                data-testid="button-great-trek"
              >
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-orange-600 to-amber-700 text-white shadow-lg">
                    <Mountain className="w-8 h-8" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center flex-wrap gap-1">
                      <h3 className="font-bold text-xl text-gray-800">The Great Trek</h3>
                      {renderProgressBadge(trekProgress.solved, trekProgress.total)}
                    </div>
                    <p className="text-gray-600">Transport mielies across the Drakensberg!</p>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium mt-2 inline-block ${
                      trekProgress.solved > 0 ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                    }`}>
                      {trekProgress.solved > 0 ? 'Solved!' : 'Resource Transport Puzzle'}
                    </span>
                  </div>
                  <ArrowLeft className="w-6 h-6 rotate-180 text-orange-500" />
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card 
                className="cursor-pointer hover-elevate bg-white/95 border-2 border-transparent hover:border-green-500"
                onClick={() => setGameState("mazes-menu")}
                data-testid="button-mazes"
              >
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-green-700 to-yellow-600 text-white shadow-lg">
                    <Puzzle className="w-8 h-8" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center flex-wrap gap-1">
                      <h3 className="font-bold text-xl text-gray-800">Mazes</h3>
                      {renderProgressBadge(mazesProgress.solved, mazesProgress.total)}
                    </div>
                    <p className="text-gray-600">Navigate tricky paths with special rules!</p>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium mt-2 inline-block ${
                      mazesProgress.solved > 0 ? 'bg-green-100 text-green-700' : 'bg-green-100 text-green-700'
                    }`}>
                      {mazesProgress.solved > 0 ? `${mazesProgress.solved}/3 solved` : '3 puzzles'}
                    </span>
                  </div>
                  <ArrowLeft className="w-6 h-6 rotate-180 text-green-500" />
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card 
                className="cursor-pointer hover-elevate bg-white/95 border-2 border-transparent hover:border-amber-400"
                onClick={() => setGameState("scale-menu")}
                data-testid="button-scale-puzzles"
              >
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-amber-500 to-yellow-600 text-white shadow-lg">
                    <Scale className="w-8 h-8" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center flex-wrap gap-1">
                      <h3 className="font-bold text-xl text-gray-800">Balance Scale</h3>
                      {renderProgressBadge(scaleProgress.solved, scaleProgress.total)}
                    </div>
                    <p className="text-gray-600">Find the odd one out with limited weighings!</p>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium mt-2 inline-block ${
                      scaleProgress.solved > 0 
                        ? scaleProgress.solved === scaleProgress.total
                          ? 'bg-green-100 text-green-700'
                          : 'bg-amber-100 text-amber-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}>
                      {scaleProgress.solved > 0 
                        ? scaleProgress.solved === scaleProgress.total
                          ? `All ${scaleProgress.total} solved!`
                          : `${scaleProgress.solved}/${scaleProgress.total} solved`
                        : `${scaleLevels.length} puzzles available`}
                    </span>
                  </div>
                  <ArrowLeft className="w-6 h-6 rotate-180 text-amber-500" />
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card 
                className="cursor-pointer hover-elevate bg-white/95 border-2 border-transparent hover:border-orange-400"
                onClick={() => setGameState("spaza-playing")}
                data-testid="button-spaza-shop"
              >
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-lg">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center flex-wrap gap-1">
                      <h3 className="font-bold text-xl text-gray-800">The Ultimate Spaza Shop</h3>
                      {renderProgressBadge(spazaProgress.solved, spazaProgress.total)}
                    </div>
                    <p className="text-gray-600">Find 4 weights to measure anything from 1-40kg!</p>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium mt-2 inline-block ${
                      spazaProgress.solved > 0 ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                    }`}>
                      {spazaProgress.solved > 0 ? 'Solved!' : 'Balance Scale Challenge'}
                    </span>
                  </div>
                  <ArrowLeft className="w-6 h-6 rotate-180 text-orange-500" />
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Card 
                className="cursor-pointer hover-elevate bg-white/95 border-2 border-transparent hover:border-gray-500"
                onClick={() => setGameState("potjie-playing")}
                data-testid="button-potjie-timer"
              >
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-gray-700 to-gray-900 text-white shadow-lg">
                    <Timer className="w-8 h-8" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center flex-wrap gap-1">
                      <h3 className="font-bold text-xl text-gray-800">The Potjie Timer</h3>
                      {renderProgressBadge(potjieProgress.solved, potjieProgress.total)}
                    </div>
                    <p className="text-gray-600">Measure exactly 45 minutes using two mosquito coils!</p>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium mt-2 inline-block ${
                      potjieProgress.solved > 0 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                    }`}>
                      {potjieProgress.solved > 0 ? 'Solved!' : 'Time Measurement Puzzle'}
                    </span>
                  </div>
                  <ArrowLeft className="w-6 h-6 rotate-180 text-gray-500" />
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <Card 
                className="cursor-pointer hover-elevate bg-white/95 border-2 border-transparent hover:border-blue-400"
                onClick={() => setGameState("liquid-menu")}
                data-testid="button-liquid-puzzles"
              >
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 text-white shadow-lg">
                    <Droplets className="w-8 h-8" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center flex-wrap gap-1">
                      <h3 className="font-bold text-xl text-gray-800">Mix it Majita</h3>
                      {renderProgressBadge(liquidProgress.solved, liquidProgress.total)}
                    </div>
                    <p className="text-gray-600">Pour and measure exact amounts with limited containers!</p>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium mt-2 inline-block ${
                      liquidProgress.solved > 0 
                        ? liquidProgress.solved === liquidProgress.total
                          ? 'bg-green-100 text-green-700'
                          : 'bg-blue-100 text-blue-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}>
                      {liquidProgress.solved > 0 
                        ? liquidProgress.solved === liquidProgress.total
                          ? `All ${liquidProgress.total} solved!`
                          : `${liquidProgress.solved}/${liquidProgress.total} solved`
                        : `${liquidLevels.length} puzzles available`}
                    </span>
                  </div>
                  <ArrowLeft className="w-6 h-6 rotate-180 text-blue-500" />
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              <Card 
                className="cursor-pointer hover-elevate bg-white/95 border-2 border-transparent hover:border-orange-400"
                onClick={() => setGameState("kota-playing")}
                data-testid="button-kota-builder"
              >
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 text-white shadow-lg">
                    <Layers className="w-8 h-8" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center flex-wrap gap-1">
                      <h3 className="font-bold text-xl text-gray-800">Kota Builder</h3>
                      {renderProgressBadge(kotaProgress.solved, kotaProgress.total)}
                    </div>
                    <p className="text-gray-600">Stack kota ingredients from bread to atchar!</p>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium mt-2 inline-block ${
                      kotaProgress.solved > 0 ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                    }`}>
                      {kotaProgress.solved > 0 ? 'Solved!' : 'Towers of Hanoi - 6 Discs'}
                    </span>
                  </div>
                  <ArrowLeft className="w-6 h-6 rotate-180 text-orange-500" />
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
            >
              <Card 
                className="cursor-pointer hover-elevate bg-white/95 border-2 border-transparent hover:border-amber-500"
                onClick={() => setGameState("kraal-playing")}
                data-testid="button-kraal-solitaire"
              >
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-amber-600 to-yellow-700 text-white shadow-lg">
                    <Target className="w-8 h-8" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center flex-wrap gap-1">
                      <h3 className="font-bold text-xl text-gray-800">The Kraal</h3>
                      {renderProgressBadge(kraalProgress.solved, kraalProgress.total)}
                    </div>
                    <p className="text-gray-600">Herd 32 cattle down to one prize bull!</p>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium mt-2 inline-block ${
                      kraalProgress.solved > 0 ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {kraalProgress.solved > 0 ? 'Solved!' : 'Peg Solitaire - 32 Cows'}
                    </span>
                  </div>
                  <ArrowLeft className="w-6 h-6 rotate-180 text-amber-500" />
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 }}
            >
              <Card 
                className="cursor-pointer hover-elevate bg-white/95 border-2 border-transparent hover:border-gray-500"
                onClick={() => setGameState("commission-playing")}
                data-testid="button-commission-of-inquiry"
              >
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-gray-700 to-gray-900 text-white shadow-lg">
                    <Gavel className="w-8 h-8" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center flex-wrap gap-1">
                      <h3 className="font-bold text-xl text-gray-800">Commission of Inquiry</h3>
                      {renderProgressBadge(commissionProgress.solved, commissionProgress.total)}
                    </div>
                    <p className="text-gray-600">Deduce truth from lies at the corruption inquiry!</p>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium mt-2 inline-block ${
                      commissionProgress.solved > 0 
                        ? commissionProgress.solved === commissionProgress.total
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      {commissionProgress.solved > 0 
                        ? commissionProgress.solved === commissionProgress.total
                          ? `All ${commissionProgress.total} solved!`
                          : `${commissionProgress.solved}/${commissionProgress.total} solved`
                        : `${commissionPuzzles.length} cases available`}
                    </span>
                  </div>
                  <ArrowLeft className="w-6 h-6 rotate-180 text-gray-500" />
                </CardContent>
              </Card>
            </motion.div>

            {/* Koesister Mystery */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1 }}
            >
              <Card 
                className="cursor-pointer hover-elevate bg-white/95 border-2 border-transparent hover:border-amber-500"
                onClick={() => setGameState("koesister-playing")}
                data-testid="button-koesister-mystery"
              >
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg">
                    <svg viewBox="0 0 32 16" className="w-8 h-4">
                      <path d="M4 8 Q4 2 10 2 Q16 2 16 8 Q16 14 22 14 Q28 14 28 8" 
                            fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center flex-wrap gap-1">
                      <h3 className="font-bold text-xl text-gray-800">The Missing Koesister</h3>
                      {renderProgressBadge(koesisterProgress.solved, koesisterProgress.total)}
                    </div>
                    <p className="text-gray-600">Wie is die Skelm? Find the greedy family member!</p>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium mt-2 inline-block ${
                      koesisterProgress.solved > 0 
                        ? 'bg-green-100 text-green-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}>
                      {koesisterProgress.solved > 0 ? 'Case solved!' : 'Case open'}
                    </span>
                  </div>
                  <ArrowLeft className="w-6 h-6 rotate-180 text-gray-500" />
                </CardContent>
              </Card>
            </motion.div>

            {/* Bushveld Mastermind */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2 }}
            >
              <Card 
                className="cursor-pointer hover-elevate bg-white/95 border-2 border-transparent hover:border-orange-500"
                onClick={() => setGameState("mastermind-playing")}
                data-testid="button-bushveld-mastermind"
              >
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-orange-500 to-amber-700 text-white shadow-lg text-2xl">
                    🦁
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center flex-wrap gap-1">
                      <h3 className="font-bold text-xl text-gray-800">Bushveld Mastermind</h3>
                      {renderProgressBadge(mastermindProgress.solved, mastermindProgress.total)}
                    </div>
                    <p className="text-gray-600">Crack the secret animal code!</p>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium mt-2 inline-block ${
                      mastermindProgress.solved > 0 
                        ? 'bg-green-100 text-green-700'
                        : 'bg-orange-100 text-orange-700'
                    }`}>
                      {mastermindProgress.solved > 0 ? 'Code cracked!' : 'Can you crack it?'}
                    </span>
                  </div>
                  <ArrowLeft className="w-6 h-6 rotate-180 text-gray-500" />
                </CardContent>
              </Card>
            </motion.div>
          </div>

          <p className="text-center text-teal-300 mt-8 text-sm">SA-themed brain teasers!</p>
        </div>
        
        <Dialog open={showNicknameDialog} onOpenChange={setShowNicknameDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-center">Enter Your Nickname</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <p className="text-sm text-gray-600 text-center">
                Save your progress to the leaderboard!
              </p>
              <Input
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="Your nickname..."
                maxLength={20}
                className="text-center"
                data-testid="input-nickname"
              />
              <Button 
                className="w-full" 
                onClick={handleNicknameSubmit}
                disabled={!nickname.trim()}
                data-testid="button-submit-nickname"
              >
                Save to Leaderboard
              </Button>
              <Button 
                variant="ghost" 
                className="w-full" 
                onClick={() => {
                  setShowNicknameDialog(false);
                  setPendingCompletion(null);
                }}
                data-testid="button-skip-nickname"
              >
                Skip
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  if (gameState === "leaderboard") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-900 via-cyan-800 to-teal-900 p-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-white hover:bg-white/20"
              onClick={() => setGameState("menu")}
              data-testid="button-back-to-menu"
            >
              <ArrowLeft className="w-6 h-6" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-white font-display">Leaderboard</h1>
              <p className="text-teal-200">Top puzzle solvers!</p>
            </div>
          </div>

          {leaderboard.length === 0 ? (
            <Card className="bg-white/95">
              <CardContent className="p-8 text-center">
                <Trophy className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No completions yet. Be the first to solve a puzzle!</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {leaderboard.map((entry, index) => (
                <motion.div
                  key={entry.playerName}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="bg-white/95" data-testid={`card-leaderboard-entry-${index}`}>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${
                          index === 0 ? "bg-yellow-400 text-yellow-900" :
                          index === 1 ? "bg-gray-300 text-gray-700" :
                          index === 2 ? "bg-amber-600 text-amber-100" :
                          "bg-gray-100 text-gray-600"
                        }`} data-testid={`text-rank-${index}`}>
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-gray-800" data-testid={`text-player-name-${index}`}>{entry.playerName}</h3>
                          <p className="text-sm text-gray-600" data-testid={`text-puzzles-solved-${index}`}>
                            {entry.puzzlesSolved} puzzle{entry.puzzlesSolved !== 1 ? "s" : ""} solved
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="flex flex-wrap gap-1 justify-end">
                            {entry.puzzles.slice(0, 5).map((puzzle, i) => (
                              <span 
                                key={i}
                                className="text-xs bg-teal-100 text-teal-700 px-2 py-0.5 rounded-full"
                                title={puzzle.puzzleName}
                              >
                                {puzzle.puzzleName.slice(0, 10)}...
                              </span>
                            ))}
                            {entry.puzzles.length > 5 && (
                              <span className="text-xs text-gray-500">
                                +{entry.puzzles.length - 5} more
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (gameState === "river-menu") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-900 via-cyan-800 to-teal-900 p-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-white hover:bg-white/20"
              onClick={() => setGameState("menu")}
              data-testid="button-back-to-puzzles"
            >
              <ArrowLeft className="w-6 h-6" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-white font-display">River Crossings</h1>
              <p className="text-teal-200">Get everyone across safely!</p>
            </div>
          </div>

          <div className="space-y-4">
            {riverCrossingScenarios.map((scenario, index) => (
              <motion.div
                key={scenario.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card 
                  className="cursor-pointer hover-elevate bg-white/95 border-2 border-transparent hover:border-cyan-400"
                  onClick={() => startScenario(scenario.id)}
                  data-testid={`button-scenario-${scenario.id}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-bold text-lg text-gray-800">{scenario.title}</h3>
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        scenario.difficulty === 'Easy' ? 'bg-green-100 text-green-700' :
                        scenario.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {scenario.difficulty}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{scenario.description}</p>
                    <div className="flex gap-2">
                      {scenario.characters.map(char => (
                        <span key={char.id} className="text-2xl" title={char.name}>{char.emoji}</span>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (gameState === "liquid-menu") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-cyan-800 to-blue-900 p-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-white hover:bg-white/20"
              onClick={() => setGameState("menu")}
              data-testid="button-back-to-puzzles"
            >
              <ArrowLeft className="w-6 h-6" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-white font-display">Mix it Majita</h1>
              <p className="text-blue-200">Pour and measure exact amounts!</p>
            </div>
          </div>

          <div className="space-y-4">
            {liquidLevels.map((level, index) => (
              <motion.div
                key={level.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card 
                  className="cursor-pointer hover-elevate bg-white/95 border-2 border-transparent hover:border-blue-400"
                  onClick={() => {
                    setSelectedLiquidLevel(level);
                    setGameState("liquid-playing");
                  }}
                  data-testid={`button-liquid-${level.id}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-bold text-lg text-gray-800">{level.name}</h3>
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        level.difficulty === 'Easy' ? 'bg-green-100 text-green-700' :
                        level.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {level.difficulty}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{level.description}</p>
                    <div className="flex gap-2">
                      {level.containers.map(container => (
                        <div 
                          key={container.id}
                          className="text-xs px-2 py-1 rounded bg-blue-100 text-blue-700"
                        >
                          {container.name}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (gameState === "liquid-playing" && selectedLiquidLevel) {
    return (
      <LiquidLogicGame
        level={selectedLiquidLevel}
        onBack={() => setGameState("liquid-menu")}
        onComplete={(moves: number) => {
          handlePuzzleComplete("liquidPuzzles", selectedLiquidLevel.id, selectedLiquidLevel.name, moves);
        }}
      />
    );
  }

  if (gameState === "kota-playing") {
    return (
      <KotaBuilderGame
        onBack={() => setGameState("menu")}
        onComplete={(moves: number) => {
          handlePuzzleComplete("kotaBuilder", "kota-builder", "Kota Builder", moves);
        }}
      />
    );
  }

  if (gameState === "kraal-playing") {
    return (
      <KraalSolitaireGame
        onBack={() => setGameState("menu")}
        onComplete={(moves: number) => {
          handlePuzzleComplete("theKraal", "the-kraal", "The Kraal", moves);
        }}
      />
    );
  }

  if (gameState === "trek-playing") {
    return (
      <GreatTrekGame
        onBack={() => setGameState("menu")}
        onComplete={(bagsDelivered: number) => {
          handlePuzzleComplete("greatTrek", "the-great-trek", "The Great Trek", bagsDelivered);
        }}
      />
    );
  }

  if (gameState === "mazes-menu") {
    const springbokComplete = progress.mazes["springbok-strategy"]?.completed;
    const pangoComplete = progress.mazes["pangolins-path"]?.completed;
    const braaiComplete = progress.mazes["braaibroodjie-dash"]?.completed;
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-yellow-900 p-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/20" onClick={() => setGameState("menu")} data-testid="button-back">
              <ArrowLeft className="w-6 h-6" />
            </Button>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-white font-display">Mazes</h1>
              <p className="text-green-200">Navigate tricky paths with special rules!</p>
            </div>
          </div>

          <div className="space-y-4">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <Card 
                className="cursor-pointer hover-elevate bg-white/95 border-2 border-transparent hover:border-green-500"
                onClick={() => setGameState("springbok-playing")}
                data-testid="button-springbok-strategy"
              >
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-green-700 to-yellow-600 text-white shadow-lg text-2xl">
                    🏉
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center flex-wrap gap-2">
                      <h3 className="font-bold text-xl text-gray-800">Springbok Strategy</h3>
                      {springbokComplete && (
                        <Badge className="bg-green-100 text-green-700 no-default-hover-elevate no-default-active-elevate">
                          <CheckCircle className="w-3 h-3 mr-1" /> Solved
                        </Badge>
                      )}
                    </div>
                    <p className="text-gray-600">Alternate Kicks & Passes to score a Try!</p>
                    <span className="text-xs px-2 py-1 rounded-full font-medium mt-2 inline-block bg-green-100 text-green-700">
                      Rugby Theme
                    </span>
                  </div>
                  <ArrowLeft className="w-6 h-6 rotate-180 text-green-500" />
                </CardContent>
              </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <Card 
                className="cursor-pointer hover-elevate bg-white/95 border-2 border-transparent hover:border-amber-500"
                onClick={() => setGameState("pangolin-playing")}
                data-testid="button-pangolins-path"
              >
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-amber-700 to-orange-600 text-white shadow-lg text-2xl">
                    🦔
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center flex-wrap gap-2">
                      <h3 className="font-bold text-xl text-gray-800">Pango's Path</h3>
                      {pangoComplete && (
                        <Badge className="bg-green-100 text-green-700 no-default-hover-elevate no-default-active-elevate">
                          <CheckCircle className="w-3 h-3 mr-1" /> Solved
                        </Badge>
                      )}
                    </div>
                    <p className="text-gray-600">Guide a stiff-jointed pangolin - right turns only!</p>
                    <span className="text-xs px-2 py-1 rounded-full font-medium mt-2 inline-block bg-amber-100 text-amber-700">
                      Safari Theme
                    </span>
                  </div>
                  <ArrowLeft className="w-6 h-6 rotate-180 text-amber-500" />
                </CardContent>
              </Card>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <Card 
                className="cursor-pointer hover-elevate bg-white/95 border-2 border-transparent hover:border-orange-500"
                onClick={() => setGameState("braai-playing")}
                data-testid="button-braaibroodjie-dash"
              >
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-red-500 via-orange-500 to-yellow-500 text-white shadow-lg">
                    <Flame className="w-8 h-8" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center flex-wrap gap-2">
                      <h3 className="font-bold text-xl text-gray-800">The Braaibroodjie Dash</h3>
                      {braaiComplete && (
                        <Badge className="bg-green-100 text-green-700 no-default-hover-elevate no-default-active-elevate">
                          <CheckCircle className="w-3 h-3 mr-1" /> Solved
                        </Badge>
                      )}
                    </div>
                    <p className="text-gray-600">Follow the braai cycle: Fire → Broodjie → Cooler!</p>
                    <span className="text-xs px-2 py-1 rounded-full font-medium mt-2 inline-block bg-orange-100 text-orange-700">
                      Braai Theme
                    </span>
                  </div>
                  <ArrowLeft className="w-6 h-6 rotate-180 text-orange-500" />
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    );
  }

  if (gameState === "springbok-playing") {
    return (
      <SpringbokStrategyGame
        onBack={() => setGameState("mazes-menu")}
        onComplete={(moves: number) => {
          handlePuzzleComplete("mazes", "springbok-strategy", "Springbok Strategy", moves);
        }}
      />
    );
  }

  if (gameState === "pangolin-playing") {
    return (
      <PangolinsPathGame
        onBack={() => setGameState("mazes-menu")}
        onComplete={(moves: number) => {
          handlePuzzleComplete("mazes", "pangolins-path", "Pango's Path", moves);
        }}
      />
    );
  }

  if (gameState === "braai-playing") {
    return (
      <BraaibroodjieDashGame
        onBack={() => setGameState("mazes-menu")}
        onComplete={(moves: number) => {
          handlePuzzleComplete("mazes", "braaibroodjie-dash", "The Braaibroodjie Dash", moves);
        }}
      />
    );
  }

  if (gameState === "commission-playing") {
    const completedPuzzleIds = new Set(
      Object.entries(progress.commissionOfInquiry)
        .filter(([_, p]) => p.completed)
        .map(([id]) => id)
    );
    
    return (
      <CommissionOfInquiryGame
        onBack={() => setGameState("menu")}
        onComplete={(puzzleId: string, puzzleName: string) => {
          handlePuzzleComplete("commissionOfInquiry", puzzleId, puzzleName);
        }}
        completedPuzzles={completedPuzzleIds}
      />
    );
  }

  if (gameState === "koesister-playing") {
    const isCompleted = progress.koesisterMystery["koesister-mystery"]?.completed || false;
    
    return (
      <KoesisterMysteryGame
        onBack={() => setGameState("menu")}
        onComplete={(puzzleId: string) => {
          handlePuzzleComplete("koesisterMystery", puzzleId, "The Missing Koesister");
        }}
        isCompleted={isCompleted}
      />
    );
  }

  if (gameState === "mastermind-playing") {
    const isCompleted = progress.bushveldMastermind["bushveld-mastermind"]?.completed || false;
    
    return (
      <BushveldMastermindGame
        onBack={() => setGameState("menu")}
        onComplete={(puzzleId: string) => {
          handlePuzzleComplete("bushveldMastermind", puzzleId, "Bushveld Mastermind");
        }}
        isCompleted={isCompleted}
      />
    );
  }

  if (gameState === "failed" && selectedScenario) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-900 via-red-800 to-orange-900 p-4 flex items-center justify-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-md w-full"
        >
          <Card className="bg-white/95">
            <CardContent className="p-8 text-center">
              <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Game Over!</h2>
              <p className="text-gray-600 mb-6 text-lg">{failMessage}</p>
              <div className="space-y-3">
                <Button 
                  className="w-full" 
                  onClick={resetGame}
                  data-testid="button-try-again"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Try Again
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => setGameState("river-menu")}
                  data-testid="button-back-to-scenarios"
                >
                  Back to Puzzles
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  if (gameState === "victory" && selectedScenario) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-800 via-teal-700 to-cyan-800 p-4 flex items-center justify-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-md w-full"
        >
          <Card className="bg-white/95">
            <CardContent className="p-8 text-center">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-800 mb-2">{selectedScenario.successMessage}</h2>
              <p className="text-gray-600 mb-2">Completed in {gameData.moveCount} moves</p>
              {selectedScenario.isTimeBased && (
                <p className="text-gray-600 mb-4">Time: {gameData.timeElapsed} / {selectedScenario.timeLimit} minutes</p>
              )}
              <div className="flex justify-center gap-2 mb-6">
                {selectedScenario.characters.map(char => (
                  <span key={char.id} className="text-3xl">{char.emoji}</span>
                ))}
              </div>
              <div className="space-y-3">
                <Button 
                  className="w-full"
                  onClick={() => setGameState("river-menu")}
                  data-testid="button-next-puzzle"
                >
                  Next Puzzle
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={resetGame}
                  data-testid="button-play-again"
                >
                  Play Again
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  if (gameState === "playing" && selectedScenario) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-900 via-cyan-800 to-teal-900 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="icon" 
                className="text-white hover:bg-white/20"
                onClick={() => setGameState("river-menu")}
                data-testid="button-exit-game"
              >
                <ArrowLeft className="w-6 h-6" />
              </Button>
              <div>
                <h1 className="text-xl font-bold text-white">{selectedScenario.title}</h1>
                <p className="text-teal-200 text-sm">{selectedScenario.subtitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/20"
                onClick={() => setShowInstructions(!showInstructions)}
                data-testid="button-help"
              >
                <HelpCircle className="w-6 h-6" />
              </Button>
              <div className="text-white text-right">
                <div className="text-sm opacity-75">Moves: {gameData.moveCount}</div>
                {selectedScenario.isTimeBased && (
                  <div className="text-sm flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {gameData.timeElapsed} / {selectedScenario.timeLimit}m
                  </div>
                )}
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                className="text-white hover:bg-white/20"
                onClick={resetGame}
                data-testid="button-reset"
              >
                <RotateCcw className="w-6 h-6" />
              </Button>
            </div>
          </div>

          <AnimatePresence>
            {showInstructions && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-4"
              >
                <Card className="bg-white/90">
                  <CardContent className="p-4">
                    <h3 className="font-bold mb-2">Instructions:</h3>
                    <ul className="text-sm space-y-1">
                      {selectedScenario.instructions.map((inst, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-cyan-600">•</span>
                          {inst}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex flex-col gap-4 mt-8 max-w-md mx-auto">
            <Card className={selectedScenario.id === 'load-shedding' 
              ? "bg-gray-800 border-gray-700" 
              : "bg-green-100 dark:bg-green-900"}>
              <CardContent className="p-4">
                <h3 className={`font-bold text-center mb-3 ${
                  selectedScenario.id === 'load-shedding' 
                    ? 'text-yellow-400' 
                    : 'text-green-800 dark:text-green-200'
                }`}>
                  {selectedScenario.id === 'load-shedding' ? 'Dark Side' : 'Starting Bank'}
                </h3>
                <div className="flex flex-wrap gap-2 justify-center min-h-[60px]">
                  {gameData.leftBank.map(id => renderCharacter(id, () => {
                    if (gameData.boatLocation === 'left') boardBoat(id);
                  }))}
                </div>
              </CardContent>
            </Card>

            {selectedScenario.id === 'load-shedding' ? (
              <div className="relative h-72 bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 rounded-xl overflow-hidden border-2 border-gray-700">
                <div className="absolute inset-x-0 top-0 bottom-0 flex flex-col justify-between py-4">
                  <div className="h-1 bg-amber-600/60 mx-8" />
                  <div className="h-1 bg-amber-600/40 mx-12" />
                  <div className="h-1 bg-amber-600/30 mx-16" />
                  <div className="h-1 bg-amber-600/40 mx-12" />
                  <div className="h-1 bg-amber-600/60 mx-8" />
                </div>
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-yellow-500 text-2xl">
                  <Zap className="w-8 h-8 animate-pulse" />
                </div>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-yellow-500 text-2xl">
                  <Zap className="w-8 h-8 animate-pulse" />
                </div>
                
                <motion.div
                  className="absolute left-1/2 -translate-x-1/2 z-10"
                  animate={{ y: gameData.boatLocation === 'left' ? 16 : 160 }}
                  transition={{ type: "spring", stiffness: 80, damping: 15 }}
                >
                  <div className="bg-gray-700 rounded-xl p-3 shadow-xl border-2 border-yellow-600">
                    <div className="flex items-center justify-center gap-1 mb-2">
                      <Zap className="w-5 h-5 text-yellow-400" />
                      <span className="text-yellow-400 text-xs font-medium">
                        Bridge {gameData.boat.length}/{selectedScenario.boatCapacity}
                      </span>
                    </div>
                    <div className="flex gap-1 justify-center">
                      {[...Array(selectedScenario.boatCapacity)].map((_, i) => {
                        const characterId = gameData.boat[i];
                        return (
                          <div
                            key={i}
                            className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                              characterId 
                                ? 'bg-gray-600 cursor-pointer' 
                                : 'bg-gray-800/50 border-2 border-dashed border-gray-500/50'
                            }`}
                          >
                            {characterId ? (
                              <motion.button
                                className="text-2xl"
                                onClick={() => disembark(characterId)}
                                whileHover={{ scale: 1.1 }}
                                data-testid={`boat-character-${characterId}`}
                              >
                                {getCharacter(characterId)?.emoji}
                              </motion.button>
                            ) : (
                              <span className="text-gray-500/50 text-xs">Empty</span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
                
                {getSailBlockedReason() && (
                  <div className="absolute left-1/2 -translate-x-1/2 top-2 z-20 bg-red-500/90 text-white text-xs px-2 py-1 rounded-full whitespace-nowrap">
                    {getSailBlockedReason()}
                  </div>
                )}
                <Button
                  className="absolute left-1/2 -translate-x-1/2 bottom-2 z-20 bg-yellow-600 hover:bg-yellow-700"
                  size="sm"
                  disabled={!canSail()}
                  onClick={sail}
                  data-testid="button-sail"
                >
                  Cross {gameData.boatLocation === 'left' ? '↓' : '↑'}
                </Button>
              </div>
            ) : (
              <div className="relative h-72 bg-gradient-to-b from-blue-300 via-blue-400 to-blue-500 dark:from-blue-600 dark:via-blue-700 dark:to-blue-800 rounded-xl overflow-hidden">
                <div className="absolute inset-0 opacity-30">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="absolute w-full h-px bg-blue-200 dark:bg-blue-400" style={{ top: `${20 + i * 15}%` }} />
                  ))}
                </div>
                
                <motion.div
                  className="absolute left-1/2 -translate-x-1/2 z-10"
                  animate={{ y: gameData.boatLocation === 'left' ? 16 : 160 }}
                  transition={{ type: "spring", stiffness: 80, damping: 15 }}
                >
                  <div className="bg-amber-700 rounded-xl p-3 shadow-xl border-2 border-amber-500">
                    <div className="flex items-center justify-center gap-1 mb-2">
                      <Ship className="w-6 h-6 text-amber-200" />
                      <span className="text-amber-200 text-xs font-medium">
                        {gameData.boat.length}/{selectedScenario.boatCapacity}
                      </span>
                    </div>
                    <div className="flex gap-1 justify-center">
                      {[...Array(selectedScenario.boatCapacity)].map((_, i) => {
                        const characterId = gameData.boat[i];
                        const char = characterId ? getCharacter(characterId) : null;
                        const staysOnBoat = char?.staysOnBoat;
                        return (
                          <div
                            key={i}
                            className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                              characterId 
                                ? staysOnBoat 
                                  ? 'bg-amber-800 border-2 border-amber-300' 
                                  : 'bg-amber-500/80 cursor-pointer' 
                                : 'bg-amber-900/50 border-2 border-dashed border-amber-500/50'
                            }`}
                          >
                            {characterId ? (
                              staysOnBoat ? (
                                <div className="text-2xl flex flex-col items-center" data-testid={`boat-character-${characterId}`}>
                                  {char?.emoji}
                                  <span className="text-[8px] text-amber-200">Captain</span>
                                </div>
                              ) : (
                                <motion.button
                                  className="text-2xl"
                                  onClick={() => disembark(characterId)}
                                  whileHover={{ scale: 1.1 }}
                                  data-testid={`boat-character-${characterId}`}
                                >
                                  {char?.emoji}
                                </motion.button>
                              )
                            ) : (
                              <span className="text-amber-500/50 text-xs">Empty</span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
                
                {getSailBlockedReason() && (
                  <div className="absolute left-1/2 -translate-x-1/2 top-2 z-20 bg-red-500/90 text-white text-xs px-2 py-1 rounded-full whitespace-nowrap">
                    {getSailBlockedReason()}
                  </div>
                )}
                <Button
                  className="absolute left-1/2 -translate-x-1/2 bottom-2 z-20 bg-cyan-600 hover:bg-cyan-700"
                  size="sm"
                  disabled={!canSail()}
                  onClick={sail}
                  data-testid="button-sail"
                >
                  Sail {gameData.boatLocation === 'left' ? '↓' : '↑'}
                </Button>
              </div>
            )}

            <Card className={selectedScenario.id === 'load-shedding' 
              ? "bg-gray-800 border-gray-700" 
              : "bg-yellow-100 dark:bg-yellow-900"}>
              <CardContent className="p-4">
                <h3 className={`font-bold text-center mb-3 ${
                  selectedScenario.id === 'load-shedding' 
                    ? 'text-yellow-400' 
                    : 'text-yellow-800 dark:text-yellow-200'
                }`}>
                  {selectedScenario.id === 'load-shedding' ? 'Safe Side' : 'Destination'}
                </h3>
                <div className="flex flex-wrap gap-2 justify-center min-h-[60px]">
                  {gameData.rightBank.map(id => renderCharacter(id, () => {
                    if (gameData.boatLocation === 'right') boardBoat(id);
                  }))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="mt-4 text-center text-teal-200 text-sm">
            Tap characters to board/disembark the boat
          </div>
        </div>
      </div>
    );
  }

  if (gameState === "scale-menu") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-900 via-yellow-800 to-amber-900 p-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-white hover:bg-white/20"
              onClick={() => setGameState("menu")}
              data-testid="button-back-menu"
            >
              <ArrowLeft className="w-6 h-6" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-white font-display">Balance Scale</h1>
              <p className="text-amber-200">Find the odd one out!</p>
            </div>
          </div>

          <div className="space-y-4">
            {scaleLevels.map((level, index) => (
              <motion.div
                key={level.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card 
                  className="cursor-pointer hover-elevate bg-white/95 border-2 border-transparent hover:border-amber-400"
                  onClick={() => {
                    setSelectedScaleLevel(level);
                    setGameState("scale-playing");
                  }}
                  data-testid={`scale-level-${level.id}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <div className="text-4xl">{level.assets.itemIcon}</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold text-lg text-gray-800">{level.name}</h3>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            level.difficulty === 'Easy' ? 'bg-green-100 text-green-700' :
                            level.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {level.difficulty}
                          </span>
                        </div>
                        <p className="text-gray-600 text-sm">{level.story}</p>
                        <div className="flex gap-4 mt-2 text-xs text-gray-500">
                          <span>{level.itemCount} items</span>
                          <span>{level.weighingLimit} weighings</span>
                          {level.targetIsUnknown && <span className="text-amber-600">Unknown weight</span>}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (gameState === "scale-playing" && selectedScaleLevel) {
    return (
      <ScaleGame
        level={selectedScaleLevel}
        onBack={() => setGameState("scale-menu")}
        onComplete={(success, weighingsUsed) => {
          if (success) {
            handlePuzzleComplete("balanceScale", selectedScaleLevel.id, selectedScaleLevel.name, weighingsUsed);
          }
        }}
      />
    );
  }

  if (gameState === "spaza-playing") {
    return (
      <SpazaShopGame
        onBack={() => setGameState("menu")}
        onComplete={() => {
          handlePuzzleComplete("spazaShop", "spaza-shop", "The Ultimate Spaza Shop");
        }}
      />
    );
  }

  if (gameState === "potjie-playing") {
    return (
      <PotjieTimerGame
        onBack={() => setGameState("menu")}
        onComplete={() => {
          handlePuzzleComplete("potjieTimer", "potjie-timer", "The Potjie Timer");
        }}
      />
    );
  }

  return null;
}

import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, RotateCcw, HelpCircle, CheckCircle, Trophy } from "lucide-react";

const STORAGE_KEY = "kota_builder_progress";

interface Ingredient {
  id: string;
  name: string;
  emoji: string;
  color: string;
  size: number;
}

const INGREDIENTS: Ingredient[] = [
  { id: 'bread', name: 'Bread', emoji: '🍞', color: 'from-amber-600 to-amber-800', size: 6 },
  { id: 'chips', name: 'Slap Chips', emoji: '🍟', color: 'from-yellow-400 to-yellow-600', size: 5 },
  { id: 'viennas', name: 'Viennas', emoji: '🌭', color: 'from-red-500 to-red-700', size: 4 },
  { id: 'polony', name: 'Polony', emoji: '🔴', color: 'from-pink-500 to-pink-700', size: 3 },
  { id: 'cheese', name: 'Cheese', emoji: '🧀', color: 'from-orange-400 to-orange-600', size: 2 },
  { id: 'pickles', name: 'Atchar', emoji: '🥒', color: 'from-green-500 to-green-700', size: 1 },
];

type PegId = 'ingredients' | 'prep' | 'kota';

interface KotaBuilderGameProps {
  onBack: () => void;
  onComplete?: (moves: number) => void;
}

const loadProgress = (): { pegs: Record<PegId, string[]>; moves: number } | null => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return null;
    return JSON.parse(saved);
  } catch {
    return null;
  }
};

const saveProgress = (pegs: Record<PegId, string[]>, moves: number) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ pegs, moves }));
};

export default function KotaBuilderGame({ onBack, onComplete }: KotaBuilderGameProps) {
  const savedProgress = loadProgress();
  
  const [pegs, setPegs] = useState<Record<PegId, string[]>>(savedProgress?.pegs || {
    ingredients: INGREDIENTS.slice().reverse().map(i => i.id),
    prep: [],
    kota: [],
  });
  const [moves, setMoves] = useState(savedProgress?.moves || 0);
  const [selectedPeg, setSelectedPeg] = useState<PegId | null>(null);
  const [showInstructions, setShowInstructions] = useState(false);
  const [gameWon, setGameWon] = useState(false);

  useEffect(() => {
    if (!gameWon) {
      saveProgress(pegs, moves);
    }
  }, [pegs, moves, gameWon]);

  const getIngredient = (id: string): Ingredient | undefined => {
    return INGREDIENTS.find(i => i.id === id);
  };

  const getTopIngredient = (pegId: PegId): string | undefined => {
    return pegs[pegId][0];
  };

  const canPlace = (ingredientId: string, targetPegId: PegId): boolean => {
    const ingredient = getIngredient(ingredientId);
    if (!ingredient) return false;
    
    const targetTop = getTopIngredient(targetPegId);
    if (!targetTop) return true;
    
    const targetIngredient = getIngredient(targetTop);
    if (!targetIngredient) return true;
    
    return ingredient.size < targetIngredient.size;
  };

  const moveIngredient = useCallback((fromPeg: PegId, toPeg: PegId) => {
    const topIngredient = getTopIngredient(fromPeg);
    if (!topIngredient) return;
    if (!canPlace(topIngredient, toPeg)) return;

    setPegs(prev => {
      const newPegs = { ...prev };
      newPegs[fromPeg] = prev[fromPeg].slice(1);
      newPegs[toPeg] = [topIngredient, ...prev[toPeg]];
      
      if (toPeg === 'kota' && newPegs.kota.length === INGREDIENTS.length) {
        const finalMoves = moves + 1;
        setTimeout(() => {
          setGameWon(true);
          onComplete?.(finalMoves);
        }, 500);
      }
      
      return newPegs;
    });
    setMoves(m => m + 1);
  }, [pegs, moves, onComplete]);

  const handlePegClick = useCallback((pegId: PegId) => {
    if (selectedPeg === null) {
      if (pegs[pegId].length > 0) {
        setSelectedPeg(pegId);
      }
    } else {
      if (pegId !== selectedPeg) {
        const topIngredient = getTopIngredient(selectedPeg);
        if (topIngredient && canPlace(topIngredient, pegId)) {
          moveIngredient(selectedPeg, pegId);
        }
      }
      setSelectedPeg(null);
    }
  }, [selectedPeg, pegs, moveIngredient]);

  const resetGame = () => {
    setPegs({
      ingredients: INGREDIENTS.slice().reverse().map(i => i.id),
      prep: [],
      kota: [],
    });
    setMoves(0);
    setSelectedPeg(null);
    setGameWon(false);
    localStorage.removeItem(STORAGE_KEY);
  };

  const minMoves = Math.pow(2, INGREDIENTS.length) - 1;

  const renderPeg = (pegId: PegId, title: string, emoji: string) => {
    const pegIngredients = pegs[pegId];
    const isSelected = selectedPeg === pegId;
    const hasIngredients = pegIngredients.length > 0;
    const topIngredient = getTopIngredient(pegId);
    const canReceive = selectedPeg && selectedPeg !== pegId && topIngredient 
      ? canPlace(getTopIngredient(selectedPeg)!, pegId)
      : selectedPeg && selectedPeg !== pegId;

    return (
      <motion.div
        className={`flex-1 cursor-pointer transition-all ${
          isSelected ? 'ring-4 ring-yellow-400 ring-offset-2 ring-offset-orange-900' : ''
        } ${canReceive ? 'ring-2 ring-green-400 ring-offset-1 ring-offset-orange-900' : ''}`}
        onClick={() => handlePegClick(pegId)}
        whileTap={{ scale: 0.98 }}
        data-testid={`peg-${pegId}`}
      >
        <Card className={`h-full ${isSelected ? 'bg-yellow-100 dark:bg-yellow-900/50' : 'bg-white/90 dark:bg-gray-800/90'}`}>
          <CardContent className="p-3 flex flex-col h-full">
            <div className="text-center mb-2">
              <span className="text-2xl">{emoji}</span>
              <h3 className="font-bold text-sm text-gray-800 dark:text-gray-200">{title}</h3>
            </div>
            
            <div className="flex-1 flex flex-col justify-end items-center min-h-[200px] relative">
              <div className="absolute bottom-0 w-full h-2 bg-amber-800 rounded-full" />
              <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-2 h-[180px] bg-amber-700 rounded-t-full" />
              
              <div className="relative z-10 flex flex-col-reverse items-center pb-3">
                <AnimatePresence>
                  {pegIngredients.slice().reverse().map((ingredientId, index) => {
                    const ingredient = getIngredient(ingredientId);
                    if (!ingredient) return null;
                    
                    const width = 40 + ingredient.size * 12;
                    const isTop = index === pegIngredients.length - 1;
                    
                    return (
                      <motion.div
                        key={ingredientId}
                        initial={{ scale: 0, y: -50 }}
                        animate={{ scale: 1, y: 0 }}
                        exit={{ scale: 0, y: -50 }}
                        transition={{ type: "spring", stiffness: 300, damping: 20 }}
                        className={`h-7 rounded-lg bg-gradient-to-r ${ingredient.color} flex items-center justify-center shadow-lg border-2 border-white/30 ${
                          isTop && isSelected ? 'ring-2 ring-yellow-300 animate-pulse' : ''
                        }`}
                        style={{ width: `${width}px` }}
                        title={ingredient.name}
                      >
                        <span className="text-sm">{ingredient.emoji}</span>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>
            
            <div className="text-center mt-2 text-xs text-gray-500">
              {pegIngredients.length} item{pegIngredients.length !== 1 ? 's' : ''}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  };

  if (gameWon) {
    const rating = moves <= minMoves ? 3 : moves <= minMoves + 10 ? 2 : 1;
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-800 via-teal-700 to-cyan-800 p-4 flex items-center justify-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-md w-full"
        >
          <Card className="bg-white/95">
            <CardContent className="p-8 text-center">
              <div className="text-6xl mb-4">🥙</div>
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Kota Complete!</h2>
              <p className="text-gray-600 mb-2">Eish, that looks lekker!</p>
              <p className="text-gray-600 mb-4">Moves: {moves} (Perfect: {minMoves})</p>
              
              <div className="flex justify-center gap-1 mb-6">
                {[1, 2, 3].map(star => (
                  <Trophy
                    key={star}
                    className={`w-8 h-8 ${star <= rating ? 'text-yellow-500' : 'text-gray-300'}`}
                  />
                ))}
              </div>

              <div className="flex flex-col gap-2 mb-4">
                {INGREDIENTS.slice().reverse().map(ingredient => (
                  <div 
                    key={ingredient.id}
                    className={`h-6 rounded bg-gradient-to-r ${ingredient.color} flex items-center justify-center mx-auto shadow`}
                    style={{ width: `${60 + ingredient.size * 15}px` }}
                  >
                    <span className="text-xs text-white font-medium">{ingredient.emoji} {ingredient.name}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <Button 
                  className="w-full"
                  onClick={resetGame}
                  data-testid="button-play-again"
                >
                  Build Another!
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={onBack}
                  data-testid="button-back-to-menu"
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-900 via-amber-800 to-orange-900 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-white hover:bg-white/20"
              onClick={onBack}
              data-testid="button-back"
            >
              <ArrowLeft className="w-6 h-6" />
            </Button>
            <div>
              <h1 className="text-xl font-bold text-white font-display">Build the Kota!</h1>
              <p className="text-orange-200 text-sm">Stack all ingredients on the Kota stand</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20"
              onClick={() => setShowInstructions(!showInstructions)}
              data-testid="button-help"
            >
              <HelpCircle className="w-6 h-6" />
            </Button>
            <div className="text-white text-right px-3">
              <div className="text-lg font-bold">{moves}</div>
              <div className="text-xs opacity-75">moves</div>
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
                  <h3 className="font-bold mb-2 text-gray-800">How to Build Your Kota:</h3>
                  <ul className="text-sm space-y-1 text-gray-700">
                    <li className="flex items-start gap-2">
                      <span className="text-orange-600">•</span>
                      Move all ingredients to the Kota stand (rightmost peg)
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-orange-600">•</span>
                      Tap a peg to select the top ingredient, then tap another peg to move it
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-orange-600">•</span>
                      You can only place smaller ingredients on top of larger ones
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-orange-600">•</span>
                      Bread is the biggest (base), Atchar is smallest (top)
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-orange-600">•</span>
                      Perfect score: {minMoves} moves!
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mb-4">
          <div className="flex gap-2 flex-wrap justify-center">
            {INGREDIENTS.map(ing => (
              <div 
                key={ing.id}
                className={`text-xs px-2 py-1 rounded-full bg-gradient-to-r ${ing.color} text-white flex items-center gap-1`}
              >
                <span>{ing.emoji}</span>
                <span>{ing.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-3 h-[320px]">
          {renderPeg('ingredients', 'Ingredients', '📦')}
          {renderPeg('prep', 'Prep Table', '🔪')}
          {renderPeg('kota', 'Kota Stand', '🥙')}
        </div>

        <p className="text-center text-orange-300 mt-6 text-sm">
          {selectedPeg ? 'Now tap where to place it!' : 'Tap a peg to pick up the top ingredient'}
        </p>
      </div>
    </div>
  );
}

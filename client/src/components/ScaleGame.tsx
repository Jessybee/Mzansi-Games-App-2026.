import { useState, useCallback, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Scale, RotateCcw, CheckCircle, XCircle, HelpCircle } from "lucide-react";
import { type ScaleLevel } from "@/data/scalePuzzleLevels";

interface ScaleItem {
  id: number;
  weight: number;
  isTarget: boolean;
}

interface WeighingResult {
  round: number;
  leftItems: number[];
  rightItems: number[];
  result: 'left' | 'right' | 'balanced';
}

type GamePhase = 'weighing' | 'identifying' | 'result';

interface ScaleGameProps {
  level: ScaleLevel;
  onBack: () => void;
  onComplete: (success: boolean, weighingsUsed: number) => void;
}

export default function ScaleGame({ level, onBack, onComplete }: ScaleGameProps) {
  const [resetKey, setResetKey] = useState(0);
  const [gamePhase, setGamePhase] = useState<GamePhase>('weighing');
  const [weighingsLeft, setWeighingsLeft] = useState(level.weighingLimit);
  const [leftPan, setLeftPan] = useState<number[]>([]);
  const [rightPan, setRightPan] = useState<number[]>([]);
  const [history, setHistory] = useState<WeighingResult[]>([]);
  const [scaleState, setScaleState] = useState<'balanced' | 'left' | 'right'>('balanced');
  const [selectedGuess, setSelectedGuess] = useState<number | null>(null);
  const [guessWeight, setGuessWeight] = useState<'heavier' | 'lighter' | null>(null);
  const [gameResult, setGameResult] = useState<'win' | 'lose' | null>(null);
  const [showInstructions, setShowInstructions] = useState(false);

  const { items, targetId, targetIsHeavier } = useMemo(() => {
    const standardWeight = 10;
    const targetDiff = level.targetDiff === 'random' 
      ? (Math.random() > 0.5 ? 1 : -1) 
      : level.targetDiff;
    
    const targetIdx = Math.floor(Math.random() * level.itemCount);
    const itemsArray: ScaleItem[] = [];
    
    for (let i = 0; i < level.itemCount; i++) {
      itemsArray.push({
        id: i + 1,
        weight: i === targetIdx ? standardWeight + targetDiff : standardWeight,
        isTarget: i === targetIdx
      });
    }
    
    return {
      items: itemsArray,
      targetId: targetIdx + 1,
      targetIsHeavier: targetDiff > 0
    };
  }, [level, resetKey]);

  useEffect(() => {
    if (resetKey > 0) {
      setGamePhase('weighing');
      setWeighingsLeft(level.weighingLimit);
      setLeftPan([]);
      setRightPan([]);
      setHistory([]);
      setScaleState('balanced');
      setSelectedGuess(null);
      setGuessWeight(null);
      setGameResult(null);
    }
  }, [resetKey, level.weighingLimit]);

  const tableItems = useMemo(() => {
    return items.filter(item => 
      !leftPan.includes(item.id) && !rightPan.includes(item.id)
    );
  }, [items, leftPan, rightPan]);

  const getItemById = useCallback((id: number) => items.find(i => i.id === id), [items]);

  const moveToLeftPan = useCallback((itemId: number) => {
    if (leftPan.includes(itemId)) return;
    setRightPan(prev => prev.filter(id => id !== itemId));
    setLeftPan(prev => [...prev, itemId]);
  }, [leftPan]);

  const moveToRightPan = useCallback((itemId: number) => {
    if (rightPan.includes(itemId)) return;
    setLeftPan(prev => prev.filter(id => id !== itemId));
    setRightPan(prev => [...prev, itemId]);
  }, [rightPan]);

  const moveToTable = useCallback((itemId: number) => {
    setLeftPan(prev => prev.filter(id => id !== itemId));
    setRightPan(prev => prev.filter(id => id !== itemId));
  }, []);

  const weigh = useCallback(() => {
    if (weighingsLeft <= 0 || leftPan.length === 0 || rightPan.length === 0) return;

    const leftWeight = leftPan.reduce((sum, id) => sum + (getItemById(id)?.weight || 0), 0);
    const rightWeight = rightPan.reduce((sum, id) => sum + (getItemById(id)?.weight || 0), 0);

    let result: 'left' | 'right' | 'balanced';
    if (leftWeight > rightWeight) {
      result = 'left';
    } else if (rightWeight > leftWeight) {
      result = 'right';
    } else {
      result = 'balanced';
    }

    setScaleState(result);
    setWeighingsLeft(prev => prev - 1);
    setHistory(prev => [...prev, {
      round: prev.length + 1,
      leftItems: [...leftPan],
      rightItems: [...rightPan],
      result
    }]);

    setTimeout(() => setScaleState('balanced'), 1500);
  }, [weighingsLeft, leftPan, rightPan, getItemById]);

  const startIdentifying = useCallback(() => {
    setGamePhase('identifying');
    setLeftPan([]);
    setRightPan([]);
  }, []);

  const selectItem = useCallback((itemId: number) => {
    setSelectedGuess(itemId);
  }, []);

  const submitGuess = useCallback(() => {
    if (selectedGuess === null) return;
    if (level.targetIsUnknown && guessWeight === null) return;

    const isCorrectItem = selectedGuess === targetId;
    const isCorrectWeight = !level.targetIsUnknown || 
      (guessWeight === 'heavier' && targetIsHeavier) ||
      (guessWeight === 'lighter' && !targetIsHeavier);

    const success = isCorrectItem && isCorrectWeight;
    setGameResult(success ? 'win' : 'lose');
    setGamePhase('result');
    onComplete(success, level.weighingLimit - weighingsLeft);
  }, [selectedGuess, guessWeight, targetId, targetIsHeavier, level, weighingsLeft, onComplete]);

  const resetGame = useCallback(() => {
    setResetKey(prev => prev + 1);
  }, []);

  useEffect(() => {
    if (weighingsLeft === 0 && gamePhase === 'weighing') {
      setGamePhase('identifying');
      setLeftPan([]);
      setRightPan([]);
    }
  }, [weighingsLeft, gamePhase]);

  const getScaleRotation = () => {
    switch (scaleState) {
      case 'left': return 8;
      case 'right': return -8;
      default: return 0;
    }
  };

  const renderItem = (itemId: number, location: 'table' | 'left' | 'right', onClick: () => void) => {
    const isSelected = gamePhase === 'identifying' && selectedGuess === itemId;
    return (
      <motion.button
        key={itemId}
        className={`w-12 h-12 rounded-lg flex items-center justify-center text-2xl
          ${isSelected ? 'ring-2 ring-yellow-400 bg-yellow-100 dark:bg-yellow-900' : 'bg-white/90 dark:bg-gray-700'}
          hover-elevate shadow-sm`}
        onClick={onClick}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        data-testid={`item-${itemId}`}
      >
        {level.assets.itemIcon}
        <span className="absolute -bottom-1 -right-1 text-[10px] bg-gray-800 text-white rounded-full w-4 h-4 flex items-center justify-center">
          {itemId}
        </span>
      </motion.button>
    );
  };

  if (gamePhase === 'result') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-900 via-yellow-800 to-amber-900 p-4 flex items-center justify-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          <Card className={`max-w-md w-full bg-white ${gameResult === 'win' ? 'border-green-500' : 'border-red-500'} border-4`}>
            <CardContent className="p-8 text-center">
              {gameResult === 'win' ? (
                <>
                  <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-green-600 mb-2">Lekker!</h2>
                  <p className="text-gray-700 mb-4">
                    You found the {level.targetIsUnknown ? (targetIsHeavier ? 'heavier' : 'lighter') : ''} {level.assets.itemName}!
                  </p>
                  <p className="text-sm text-gray-600">
                    Used {level.weighingLimit - weighingsLeft} of {level.weighingLimit} weighings
                  </p>
                </>
              ) : (
                <>
                  <XCircle className="w-20 h-20 text-red-500 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-red-600 mb-2">Eish!</h2>
                  <p className="text-gray-700 mb-4">
                    Wrong guess! The target was #{targetId} ({targetIsHeavier ? 'heavier' : 'lighter'})
                  </p>
                </>
              )}
              <div className="flex gap-2 justify-center mt-6">
                <Button onClick={resetGame} variant="outline" data-testid="button-try-again">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Try Again
                </Button>
                <Button onClick={onBack} data-testid="button-back-to-menu">
                  Back to Menu
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-900 via-yellow-800 to-amber-900 p-4">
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
              <h1 className="text-xl font-bold text-white font-display">{level.name}</h1>
              <p className="text-amber-200 text-sm">{level.difficulty}</p>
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
              <HelpCircle className="w-5 h-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/20"
              onClick={resetGame}
              data-testid="button-reset"
            >
              <RotateCcw className="w-5 h-5" />
            </Button>
          </div>
        </div>

        <AnimatePresence>
          {showInstructions && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <Card className="mb-4 bg-amber-100 border-amber-300">
                <CardContent className="p-4">
                  <p className="text-amber-900 text-sm">{level.story}</p>
                  <ul className="mt-2 text-xs text-amber-800 space-y-1">
                    <li>• Click items to move them between pans and table</li>
                    <li>• Use WEIGH to compare left vs right pan</li>
                    <li>• When ready, click IDENTIFY to make your guess</li>
                    {level.targetIsUnknown && <li>• You must also guess if the target is heavier or lighter!</li>}
                  </ul>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="bg-amber-800/50 rounded-xl p-4 mb-4">
          <div className="flex justify-between items-center mb-4">
            <div className="bg-gray-900 px-4 py-2 rounded-lg">
              <span className="text-amber-400 font-mono text-lg">
                Weighings: {weighingsLeft}/{level.weighingLimit}
              </span>
            </div>
            {gamePhase === 'weighing' && (
              <div className="flex gap-2">
                <Button
                  onClick={weigh}
                  disabled={leftPan.length === 0 || rightPan.length === 0 || weighingsLeft <= 0}
                  className="bg-amber-600 hover:bg-amber-700"
                  data-testid="button-weigh"
                >
                  <Scale className="w-4 h-4 mr-2" />
                  WEIGH
                </Button>
                <Button
                  onClick={startIdentifying}
                  variant="outline"
                  className="border-amber-400 text-amber-100 hover:bg-amber-700"
                  data-testid="button-identify"
                >
                  IDENTIFY TARGET
                </Button>
              </div>
            )}
          </div>

          <div className="relative">
            <div className="flex justify-center mb-2">
              <div className="w-4 h-8 bg-amber-700 rounded-t-lg" />
            </div>
            
            <motion.div
              className="relative h-8 flex items-center justify-center"
              animate={{ rotate: getScaleRotation() }}
              transition={{ type: "spring", stiffness: 100, damping: 10 }}
            >
              <div className="absolute w-full h-2 bg-amber-600 rounded-full" />
              <div className="absolute w-6 h-6 bg-amber-500 rounded-full border-4 border-amber-700" />
            </motion.div>

            <div className="flex justify-between mt-2">
              <motion.div 
                className="w-[45%]"
                animate={{ y: scaleState === 'left' ? 10 : scaleState === 'right' ? -10 : 0 }}
                transition={{ type: "spring", stiffness: 100, damping: 10 }}
              >
                <div className="h-2 w-1 bg-amber-600 mx-auto" />
                <Card className="bg-amber-100 border-2 border-amber-400 min-h-[100px]">
                  <CardContent className="p-2">
                    <p className="text-center text-xs font-bold text-amber-800 mb-2">LEFT PAN</p>
                    <div className="flex flex-wrap gap-1 justify-center min-h-[48px]">
                      {leftPan.map(id => renderItem(id, 'left', () => moveToTable(id)))}
                      {leftPan.length === 0 && (
                        <span className="text-amber-400 text-xs">Drop items here</span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div 
                className="w-[45%]"
                animate={{ y: scaleState === 'right' ? 10 : scaleState === 'left' ? -10 : 0 }}
                transition={{ type: "spring", stiffness: 100, damping: 10 }}
              >
                <div className="h-2 w-1 bg-amber-600 mx-auto" />
                <Card className="bg-amber-100 border-2 border-amber-400 min-h-[100px]">
                  <CardContent className="p-2">
                    <p className="text-center text-xs font-bold text-amber-800 mb-2">RIGHT PAN</p>
                    <div className="flex flex-wrap gap-1 justify-center min-h-[48px]">
                      {rightPan.map(id => renderItem(id, 'right', () => moveToTable(id)))}
                      {rightPan.length === 0 && (
                        <span className="text-amber-400 text-xs">Drop items here</span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>
        </div>

        <Card className="mb-4 bg-amber-100/90">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-amber-900">
                {gamePhase === 'identifying' ? 'Select the Target' : 'Available Items'}
              </h3>
              {gamePhase === 'weighing' && tableItems.length > 0 && (
                <div className="flex gap-1">
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => tableItems.slice(0, Math.min(3, tableItems.length)).forEach(i => moveToLeftPan(i.id))}
                    className="text-xs"
                    data-testid="button-add-left"
                  >
                    + Left
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => tableItems.slice(0, Math.min(3, tableItems.length)).forEach(i => moveToRightPan(i.id))}
                    className="text-xs"
                    data-testid="button-add-right"
                  >
                    + Right
                  </Button>
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-2 justify-center min-h-[60px]">
              {gamePhase === 'weighing' ? (
                tableItems.length > 0 ? (
                  tableItems.map(item => (
                    <div key={item.id} className="flex flex-col items-center gap-1">
                      {renderItem(item.id, 'table', () => {})}
                      <div className="flex gap-1">
                        <button 
                          className="text-[10px] bg-amber-600 text-white px-1 rounded hover:bg-amber-700"
                          onClick={() => moveToLeftPan(item.id)}
                        >
                          L
                        </button>
                        <button 
                          className="text-[10px] bg-amber-600 text-white px-1 rounded hover:bg-amber-700"
                          onClick={() => moveToRightPan(item.id)}
                        >
                          R
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <span className="text-amber-600 text-sm">All items on scale</span>
                )
              ) : (
                items.map(item => renderItem(item.id, 'table', () => selectItem(item.id)))
              )}
            </div>
          </CardContent>
        </Card>

        {gamePhase === 'identifying' && (
          <Card className="mb-4 bg-yellow-100 border-yellow-400 border-2">
            <CardContent className="p-4">
              <h3 className="font-bold text-yellow-900 mb-3">Make Your Guess</h3>
              {selectedGuess ? (
                <div className="space-y-3">
                  <p className="text-yellow-800">
                    Selected: {level.assets.itemIcon} #{selectedGuess}
                  </p>
                  {level.targetIsUnknown && (
                    <div className="flex gap-2">
                      <Button
                        variant={guessWeight === 'heavier' ? 'default' : 'outline'}
                        onClick={() => setGuessWeight('heavier')}
                        className={guessWeight === 'heavier' ? 'bg-yellow-600' : ''}
                        data-testid="button-guess-heavier"
                      >
                        It's Heavier
                      </Button>
                      <Button
                        variant={guessWeight === 'lighter' ? 'default' : 'outline'}
                        onClick={() => setGuessWeight('lighter')}
                        className={guessWeight === 'lighter' ? 'bg-yellow-600' : ''}
                        data-testid="button-guess-lighter"
                      >
                        It's Lighter
                      </Button>
                    </div>
                  )}
                  <Button
                    onClick={submitGuess}
                    disabled={level.targetIsUnknown && !guessWeight}
                    className="w-full bg-green-600 hover:bg-green-700"
                    data-testid="button-submit-guess"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Submit Guess
                  </Button>
                </div>
              ) : (
                <p className="text-yellow-700 text-sm">Click an item above to select it</p>
              )}
            </CardContent>
          </Card>
        )}

        {history.length > 0 && (
          <Card className="bg-gray-900/80">
            <CardContent className="p-4">
              <h3 className="font-bold text-amber-400 mb-2">Weighing History</h3>
              <div className="space-y-2">
                {history.map(h => (
                  <div key={h.round} className="text-sm text-gray-300 bg-gray-800 rounded p-2">
                    <span className="text-amber-400">Round {h.round}:</span>{' '}
                    [{h.leftItems.join(', ')}] vs [{h.rightItems.join(', ')}] →{' '}
                    <span className={
                      h.result === 'balanced' ? 'text-green-400' :
                      h.result === 'left' ? 'text-blue-400' : 'text-red-400'
                    }>
                      {h.result === 'balanced' ? 'BALANCED' : 
                       h.result === 'left' ? 'LEFT HEAVIER' : 'RIGHT HEAVIER'}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

import { useState, useCallback, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Scale, RotateCcw, CheckCircle, XCircle, HelpCircle, ArrowDown, Minus, ChevronDown, ChevronUp } from "lucide-react";
import { type ScaleLevel } from "@/data/scalePuzzleLevels";

interface ScaleItem {
  id: number;
  weight: number;
  isTarget: boolean;
}

type ItemStatus = 'untested' | 'eliminated' | 'suspicious';

interface WeighingResult {
  round: number;
  leftItems: number[];
  rightItems: number[];
  result: 'left' | 'right' | 'balanced';
}

type GamePhase = 'weighing' | 'identifying' | 'result';
type ItemLocation = 'untested' | 'eliminated' | 'suspicious' | 'left' | 'right';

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
  const [eliminated, setEliminated] = useState<number[]>([]);
  const [suspicious, setSuspicious] = useState<number[]>([]);
  const [history, setHistory] = useState<WeighingResult[]>([]);
  const [scaleState, setScaleState] = useState<'balanced' | 'left' | 'right'>('balanced');
  const [selectedItem, setSelectedItem] = useState<number | null>(null);
  const [selectedGuess, setSelectedGuess] = useState<number | null>(null);
  const [guessWeight, setGuessWeight] = useState<'heavier' | 'lighter' | null>(null);
  const [gameResult, setGameResult] = useState<'win' | 'lose' | null>(null);
  const [showInstructions, setShowInstructions] = useState(true);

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
      setEliminated([]);
      setSuspicious([]);
      setHistory([]);
      setScaleState('balanced');
      setSelectedItem(null);
      setSelectedGuess(null);
      setGuessWeight(null);
      setGameResult(null);
    }
  }, [resetKey, level.weighingLimit]);

  const untestedItems = useMemo(() => {
    return items.filter(item => 
      !leftPan.includes(item.id) && 
      !rightPan.includes(item.id) &&
      !eliminated.includes(item.id) &&
      !suspicious.includes(item.id)
    );
  }, [items, leftPan, rightPan, eliminated, suspicious]);

  const getItemLocation = useCallback((itemId: number): ItemLocation => {
    if (leftPan.includes(itemId)) return 'left';
    if (rightPan.includes(itemId)) return 'right';
    if (eliminated.includes(itemId)) return 'eliminated';
    if (suspicious.includes(itemId)) return 'suspicious';
    return 'untested';
  }, [leftPan, rightPan, eliminated, suspicious]);

  const getItemById = useCallback((id: number) => items.find(i => i.id === id), [items]);

  const removeFromAllLocations = useCallback((itemId: number) => {
    setLeftPan(prev => prev.filter(id => id !== itemId));
    setRightPan(prev => prev.filter(id => id !== itemId));
    setEliminated(prev => prev.filter(id => id !== itemId));
    setSuspicious(prev => prev.filter(id => id !== itemId));
  }, []);

  const moveToLocation = useCallback((itemId: number, location: ItemLocation) => {
    removeFromAllLocations(itemId);
    switch (location) {
      case 'left':
        setLeftPan(prev => [...prev, itemId]);
        break;
      case 'right':
        setRightPan(prev => [...prev, itemId]);
        break;
      case 'eliminated':
        setEliminated(prev => [...prev, itemId]);
        break;
      case 'suspicious':
        setSuspicious(prev => [...prev, itemId]);
        break;
      case 'untested':
        break;
    }
    setSelectedItem(null);
  }, [removeFromAllLocations]);

  const handleItemClick = useCallback((itemId: number) => {
    if (gamePhase === 'identifying') {
      setSelectedGuess(itemId);
      return;
    }
    if (selectedItem === itemId) {
      setSelectedItem(null);
    } else {
      setSelectedItem(itemId);
    }
  }, [selectedItem, gamePhase]);

  const handleZoneClick = useCallback((zone: ItemLocation) => {
    if (selectedItem !== null && gamePhase === 'weighing') {
      moveToLocation(selectedItem, zone);
    }
  }, [selectedItem, moveToLocation, gamePhase]);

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

  const clearPans = useCallback(() => {
    const allPanItems = [...leftPan, ...rightPan];
    setLeftPan([]);
    setRightPan([]);
    allPanItems.forEach(id => {
      if (!eliminated.includes(id) && !suspicious.includes(id)) {
        // Items go back to untested - they're automatically there when not in other arrays
      }
    });
  }, [leftPan, rightPan, eliminated, suspicious]);

  const startIdentifying = useCallback(() => {
    setGamePhase('identifying');
    clearPans();
  }, [clearPans]);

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
      startIdentifying();
    }
  }, [weighingsLeft, gamePhase, startIdentifying]);

  const getScaleRotation = () => {
    switch (scaleState) {
      case 'left': return 10;
      case 'right': return -10;
      default: return 0;
    }
  };

  const getItemStyles = (itemId: number) => {
    const location = getItemLocation(itemId);
    const isSelected = selectedItem === itemId;
    const isGuessSelected = gamePhase === 'identifying' && selectedGuess === itemId;
    
    let bgColor = 'bg-amber-50 border-amber-300';
    let textColor = 'text-amber-900';
    
    if (location === 'eliminated') {
      bgColor = 'bg-green-100 border-green-400';
      textColor = 'text-green-800';
    } else if (location === 'suspicious') {
      bgColor = 'bg-orange-100 border-orange-400';
      textColor = 'text-orange-800';
    }
    
    if (isSelected) {
      bgColor = 'bg-blue-200 border-blue-500 ring-2 ring-blue-400';
    }
    if (isGuessSelected) {
      bgColor = 'bg-yellow-200 border-yellow-500 ring-2 ring-yellow-400';
    }
    
    return { bgColor, textColor };
  };

  const renderItem = (itemId: number) => {
    const { bgColor, textColor } = getItemStyles(itemId);
    const isSelected = selectedItem === itemId || (gamePhase === 'identifying' && selectedGuess === itemId);
    
    return (
      <motion.button
        key={itemId}
        className={`relative w-14 h-14 rounded-xl flex flex-col items-center justify-center border-2
          ${bgColor} ${textColor} shadow-md cursor-pointer transition-all
          ${isSelected ? 'scale-110 z-10' : 'hover:scale-105'}`}
        onClick={() => handleItemClick(itemId)}
        whileTap={{ scale: 0.95 }}
        data-testid={`item-${itemId}`}
        layout
      >
        <span className="text-2xl leading-none">{level.assets.itemIcon}</span>
        <span className="absolute -top-2 -right-2 bg-gray-800 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center shadow-lg border-2 border-white">
          {itemId}
        </span>
      </motion.button>
    );
  };

  const renderZone = (
    title: string, 
    items: number[], 
    zone: ItemLocation, 
    bgColor: string,
    icon: React.ReactNode,
    description: string
  ) => {
    const isDropTarget = selectedItem !== null && getItemLocation(selectedItem) !== zone;
    
    return (
      <Card 
        className={`${bgColor} border-2 transition-all cursor-pointer
          ${isDropTarget ? 'ring-2 ring-blue-400 border-blue-400' : ''}`}
        onClick={() => handleZoneClick(zone)}
        data-testid={`zone-${zone}`}
      >
        <CardContent className="p-3">
          <div className="flex items-center gap-2 mb-2">
            {icon}
            <div>
              <h4 className="font-bold text-sm">{title}</h4>
              <p className="text-xs opacity-70">{description}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 min-h-[60px]">
            {items.map(id => renderItem(id))}
            {items.length === 0 && (
              <span className="text-xs opacity-50 italic">
                {isDropTarget ? 'Click to place selected item here' : 'Empty'}
              </span>
            )}
          </div>
        </CardContent>
      </Card>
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
      <div className="max-w-3xl mx-auto">
        {/* Header */}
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
              <p className="text-amber-200 text-sm">{level.difficulty} - Find the {level.targetDiff === 1 ? 'heavier' : level.targetDiff === -1 ? 'lighter' : 'odd'} one!</p>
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
              {showInstructions ? <ChevronUp className="w-5 h-5" /> : <HelpCircle className="w-5 h-5" />}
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

        {/* Instructions */}
        <AnimatePresence>
          {showInstructions && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <Card className="mb-4 bg-amber-100/95 border-amber-300">
                <CardContent className="p-4">
                  <p className="text-amber-900 text-sm mb-2">{level.story}</p>
                  <div className="grid grid-cols-2 gap-2 text-xs text-amber-800">
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-amber-50 border border-amber-300 rounded" />
                      <span>Untested items</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-green-100 border border-green-400 rounded" />
                      <span>Eliminated (normal weight)</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-orange-100 border border-orange-400 rounded" />
                      <span>Suspicious (could be odd)</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-blue-200 border border-blue-500 rounded" />
                      <span>Selected (click zone to place)</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Weighings Counter & Actions */}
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
                onClick={clearPans}
                variant="outline"
                className="border-amber-400 text-amber-100 hover:bg-amber-700"
                disabled={leftPan.length === 0 && rightPan.length === 0}
                data-testid="button-clear"
              >
                Clear Pans
              </Button>
              <Button
                onClick={startIdentifying}
                className="bg-green-600 hover:bg-green-700"
                data-testid="button-identify"
              >
                MAKE GUESS
              </Button>
            </div>
          )}
        </div>

        {/* Scale Visual */}
        <Card className="mb-4 bg-amber-800/60 border-amber-600">
          <CardContent className="p-4">
            <div className="relative">
              {/* Scale post */}
              <div className="flex justify-center mb-2">
                <div className="w-6 h-10 bg-gradient-to-b from-amber-600 to-amber-800 rounded-t-lg shadow-lg" />
              </div>
              
              {/* Scale beam */}
              <motion.div
                className="relative h-10 flex items-center justify-center"
                animate={{ rotate: getScaleRotation() }}
                transition={{ type: "spring", stiffness: 100, damping: 10 }}
              >
                <div className="absolute w-full h-3 bg-gradient-to-b from-amber-500 to-amber-700 rounded-full shadow-lg" />
                <div className="absolute w-8 h-8 bg-amber-400 rounded-full border-4 border-amber-600 shadow-lg" />
              </motion.div>

              {/* Pans */}
              <div className="flex justify-between mt-2 gap-4">
                {/* Left Pan */}
                <motion.div 
                  className="flex-1"
                  animate={{ y: scaleState === 'left' ? 15 : scaleState === 'right' ? -15 : 0 }}
                  transition={{ type: "spring", stiffness: 100, damping: 10 }}
                >
                  <div className="h-3 w-1 bg-amber-600 mx-auto" />
                  <Card 
                    className={`bg-amber-100 border-2 min-h-[100px] transition-all cursor-pointer
                      ${selectedItem !== null && !leftPan.includes(selectedItem) ? 'border-blue-400 ring-2 ring-blue-300' : 'border-amber-400'}`}
                    onClick={() => handleZoneClick('left')}
                    data-testid="zone-left"
                  >
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-bold text-amber-800">LEFT PAN</span>
                        <span className="text-xs bg-amber-200 px-2 py-0.5 rounded-full text-amber-700">
                          {leftPan.length} items
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2 justify-center min-h-[50px]">
                        {leftPan.map(id => renderItem(id))}
                        {leftPan.length === 0 && (
                          <span className="text-amber-400 text-xs italic">
                            {selectedItem !== null ? 'Click to place here' : 'Select an item first'}
                          </span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Scale result indicator */}
                <div className="flex flex-col items-center justify-center w-16">
                  <AnimatePresence mode="wait">
                    {scaleState !== 'balanced' && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        className={`text-2xl font-bold ${
                          scaleState === 'left' ? 'text-blue-400' : 'text-red-400'
                        }`}
                      >
                        {scaleState === 'left' ? 'LEFT' : 'RIGHT'}
                        <br />
                        <span className="text-sm">HEAVIER</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Right Pan */}
                <motion.div 
                  className="flex-1"
                  animate={{ y: scaleState === 'right' ? 15 : scaleState === 'left' ? -15 : 0 }}
                  transition={{ type: "spring", stiffness: 100, damping: 10 }}
                >
                  <div className="h-3 w-1 bg-amber-600 mx-auto" />
                  <Card 
                    className={`bg-amber-100 border-2 min-h-[100px] transition-all cursor-pointer
                      ${selectedItem !== null && !rightPan.includes(selectedItem) ? 'border-blue-400 ring-2 ring-blue-300' : 'border-amber-400'}`}
                    onClick={() => handleZoneClick('right')}
                    data-testid="zone-right"
                  >
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-bold text-amber-800">RIGHT PAN</span>
                        <span className="text-xs bg-amber-200 px-2 py-0.5 rounded-full text-amber-700">
                          {rightPan.length} items
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2 justify-center min-h-[50px]">
                        {rightPan.map(id => renderItem(id))}
                        {rightPan.length === 0 && (
                          <span className="text-amber-400 text-xs italic">
                            {selectedItem !== null ? 'Click to place here' : 'Select an item first'}
                          </span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Holding Zones */}
        {gamePhase === 'weighing' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
            {renderZone(
              'Untested',
              untestedItems.map(i => i.id),
              'untested',
              'bg-amber-50/95 border-amber-300',
              <div className="w-6 h-6 rounded bg-amber-200 flex items-center justify-center">
                <HelpCircle className="w-4 h-4 text-amber-600" />
              </div>,
              'Not yet weighed'
            )}
            {renderZone(
              'Eliminated',
              eliminated,
              'eliminated',
              'bg-green-50/95 border-green-300',
              <div className="w-6 h-6 rounded bg-green-200 flex items-center justify-center">
                <CheckCircle className="w-4 h-4 text-green-600" />
              </div>,
              'Normal weight'
            )}
            {renderZone(
              'Suspicious',
              suspicious,
              'suspicious',
              'bg-orange-50/95 border-orange-300',
              <div className="w-6 h-6 rounded bg-orange-200 flex items-center justify-center">
                <Scale className="w-4 h-4 text-orange-600" />
              </div>,
              'Could be the odd one'
            )}
          </div>
        )}

        {/* Identification Phase */}
        {gamePhase === 'identifying' && (
          <Card className="mb-4 bg-yellow-100/95 border-yellow-400 border-2">
            <CardContent className="p-4">
              <h3 className="font-bold text-yellow-900 mb-3">Make Your Final Guess!</h3>
              <p className="text-yellow-800 text-sm mb-4">Click on the item you think is the odd one:</p>
              
              <div className="flex flex-wrap gap-3 justify-center mb-4 p-4 bg-yellow-50 rounded-lg">
                {items.map(item => renderItem(item.id))}
              </div>

              {selectedGuess ? (
                <div className="space-y-3 bg-white/50 rounded-lg p-4">
                  <p className="text-yellow-800 font-semibold text-center">
                    Selected: {level.assets.itemIcon} Item #{selectedGuess}
                  </p>
                  {level.targetIsUnknown && (
                    <div className="flex gap-2 justify-center">
                      <Button
                        variant={guessWeight === 'heavier' ? 'default' : 'outline'}
                        onClick={() => setGuessWeight('heavier')}
                        className={guessWeight === 'heavier' ? 'bg-blue-600' : ''}
                        data-testid="button-guess-heavier"
                      >
                        <ChevronUp className="w-4 h-4 mr-1" />
                        It's Heavier
                      </Button>
                      <Button
                        variant={guessWeight === 'lighter' ? 'default' : 'outline'}
                        onClick={() => setGuessWeight('lighter')}
                        className={guessWeight === 'lighter' ? 'bg-red-600' : ''}
                        data-testid="button-guess-lighter"
                      >
                        <ChevronDown className="w-4 h-4 mr-1" />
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
                    Submit Final Answer
                  </Button>
                </div>
              ) : (
                <p className="text-yellow-700 text-sm text-center italic">Click an item above to select your guess</p>
              )}
            </CardContent>
          </Card>
        )}

        {/* Weighing History */}
        {history.length > 0 && (
          <Card className="bg-gray-900/90 border-gray-700">
            <CardContent className="p-4">
              <h3 className="font-bold text-amber-400 mb-3 flex items-center gap-2">
                <Scale className="w-5 h-5" />
                Weighing History
              </h3>
              <div className="space-y-2">
                {history.map(h => (
                  <div key={h.round} className="bg-gray-800 rounded-lg p-3 flex items-center gap-4">
                    <div className="bg-amber-600 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold">
                      {h.round}
                    </div>
                    <div className="flex-1 flex items-center gap-2 text-sm">
                      <div className="bg-blue-900/50 px-3 py-1 rounded-lg text-blue-300 font-mono">
                        [{h.leftItems.join(', ')}]
                      </div>
                      <span className="text-gray-500">vs</span>
                      <div className="bg-red-900/50 px-3 py-1 rounded-lg text-red-300 font-mono">
                        [{h.rightItems.join(', ')}]
                      </div>
                    </div>
                    <div className={`px-3 py-1 rounded-lg font-bold text-sm ${
                      h.result === 'balanced' ? 'bg-green-900/50 text-green-400' :
                      h.result === 'left' ? 'bg-blue-900/50 text-blue-400' : 'bg-red-900/50 text-red-400'
                    }`}>
                      {h.result === 'balanced' ? '= BALANCED' : 
                       h.result === 'left' ? 'LEFT HEAVY' : 'RIGHT HEAVY'}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Selection hint */}
        {selectedItem !== null && gamePhase === 'weighing' && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-blue-600 text-white px-4 py-2 rounded-full shadow-lg"
          >
            Item #{selectedItem} selected - click a zone to place it
          </motion.div>
        )}
      </div>
    </div>
  );
}

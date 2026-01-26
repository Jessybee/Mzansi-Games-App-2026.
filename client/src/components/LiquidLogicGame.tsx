import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, RotateCcw, HelpCircle, CheckCircle, Droplets, ArrowDown, Trash2 } from "lucide-react";
import { type LiquidLevel, type Container } from "@/data/liquidPuzzleLevels";

interface LiquidLogicGameProps {
  level: LiquidLevel;
  onBack: () => void;
}

export default function LiquidLogicGame({ level, onBack }: LiquidLogicGameProps) {
  const [containers, setContainers] = useState<Container[]>(
    level.containers.map(c => ({ ...c }))
  );
  const [selectedContainer, setSelectedContainer] = useState<string | null>(null);
  const [moveCount, setMoveCount] = useState(0);
  const [showInstructions, setShowInstructions] = useState(false);
  const [gameWon, setGameWon] = useState(false);

  const checkWin = useCallback((currentContainers: Container[]) => {
    if (typeof level.goal === 'number') {
      return currentContainers.some(c => c.current === level.goal);
    } else {
      const goalObj = level.goal as { count: number; amount: number };
      const matchingContainers = currentContainers.filter(c => c.current === goalObj.amount);
      return matchingContainers.length >= goalObj.count;
    }
  }, [level.goal]);

  const resetGame = useCallback(() => {
    setContainers(level.containers.map(c => ({ ...c })));
    setSelectedContainer(null);
    setMoveCount(0);
    setGameWon(false);
  }, [level.containers]);

  const fillContainer = useCallback((containerId: string) => {
    if (!level.infiniteSource) return;
    
    setContainers(prev => {
      const newContainers = prev.map(c => 
        c.id === containerId ? { ...c, current: c.capacity } : c
      );
      if (checkWin(newContainers)) {
        setGameWon(true);
      }
      return newContainers;
    });
    setMoveCount(m => m + 1);
    setSelectedContainer(null);
  }, [level.infiniteSource, checkWin]);

  const emptyContainer = useCallback((containerId: string) => {
    if (!level.infiniteSource) return;
    
    setContainers(prev => {
      const newContainers = prev.map(c => 
        c.id === containerId ? { ...c, current: 0 } : c
      );
      if (checkWin(newContainers)) {
        setGameWon(true);
      }
      return newContainers;
    });
    setMoveCount(m => m + 1);
    setSelectedContainer(null);
  }, [level.infiniteSource, checkWin]);

  const pourInto = useCallback((targetId: string) => {
    if (!selectedContainer || selectedContainer === targetId) return;
    
    setContainers(prev => {
      const source = prev.find(c => c.id === selectedContainer);
      const target = prev.find(c => c.id === targetId);
      if (!source || !target) return prev;
      
      const transferAmount = Math.min(source.current, target.capacity - target.current);
      if (transferAmount === 0) return prev;
      
      const newContainers = prev.map(c => {
        if (c.id === selectedContainer) {
          return { ...c, current: c.current - transferAmount };
        }
        if (c.id === targetId) {
          return { ...c, current: c.current + transferAmount };
        }
        return c;
      });
      
      if (checkWin(newContainers)) {
        setGameWon(true);
      }
      return newContainers;
    });
    setMoveCount(m => m + 1);
    setSelectedContainer(null);
  }, [selectedContainer, checkWin]);

  const handleContainerClick = useCallback((containerId: string) => {
    if (gameWon) return;
    
    if (selectedContainer === null) {
      setSelectedContainer(containerId);
    } else if (selectedContainer === containerId) {
      setSelectedContainer(null);
    } else {
      pourInto(containerId);
    }
  }, [selectedContainer, pourInto, gameWon]);

  const getGoalText = () => {
    if (typeof level.goal === 'number') {
      return `Get exactly ${level.goal}L in any container`;
    } else {
      return `Get exactly ${level.goal.amount}L in ${level.goal.count} containers`;
    }
  };

  const renderContainer = (container: Container) => {
    const fillPercent = (container.current / container.capacity) * 100;
    const isSelected = selectedContainer === container.id;
    const isGoalMet = typeof level.goal === 'number' 
      ? container.current === level.goal
      : container.current === level.goal.amount;
    
    return (
      <motion.div
        key={container.id}
        className="flex flex-col items-center gap-2"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="text-sm font-medium text-center">{container.name}</div>
        
        <motion.div
          className={`relative w-20 sm:w-24 cursor-pointer rounded-b-lg border-2 border-t-0 transition-all ${
            isSelected 
              ? 'border-yellow-400 shadow-lg shadow-yellow-400/30' 
              : isGoalMet
              ? 'border-green-400 shadow-lg shadow-green-400/30'
              : 'border-gray-600'
          }`}
          style={{ height: `${Math.max(80, container.capacity * 15)}px` }}
          onClick={() => handleContainerClick(container.id)}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          data-testid={`container-${container.id}`}
        >
          <div className="absolute inset-0 bg-gray-800/50 rounded-b-lg overflow-hidden">
            <motion.div
              className="absolute bottom-0 left-0 right-0 rounded-b-md"
              style={{ backgroundColor: level.liquidColor }}
              initial={{ height: 0 }}
              animate={{ height: `${fillPercent}%` }}
              transition={{ type: "spring", stiffness: 100, damping: 15 }}
            />
          </div>
          
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xl font-bold text-white drop-shadow-lg">
              {container.current}
            </span>
          </div>
          
          {isSelected && (
            <motion.div
              className="absolute -top-2 left-1/2 transform -translate-x-1/2"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <ArrowDown className="w-4 h-4 text-yellow-400" />
            </motion.div>
          )}
        </motion.div>
        
        <div className="text-xs text-muted-foreground">
          {container.current}/{container.capacity}L
        </div>
        
        {level.infiniteSource && isSelected && (
          <div className="flex gap-1 mt-1">
            <Button
              size="sm"
              variant="outline"
              className="text-xs px-2 py-1 h-7"
              onClick={(e) => {
                e.stopPropagation();
                fillContainer(container.id);
              }}
              data-testid={`fill-${container.id}`}
            >
              <Droplets className="w-3 h-3 mr-1" />
              Fill
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="text-xs px-2 py-1 h-7"
              onClick={(e) => {
                e.stopPropagation();
                emptyContainer(container.id);
              }}
              data-testid={`empty-${container.id}`}
            >
              <Trash2 className="w-3 h-3 mr-1" />
              Empty
            </Button>
          </div>
        )}
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted p-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <Button variant="ghost" onClick={onBack} data-testid="button-back">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setShowInstructions(!showInstructions)}
              data-testid="button-help"
            >
              <HelpCircle className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={resetGame}
              data-testid="button-reset"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <Card className="mb-4">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-2">
              <Droplets className="w-5 h-5 text-blue-400" />
              <h2 className="text-xl font-bold">{level.name}</h2>
              <span className={`text-xs px-2 py-0.5 rounded ${
                level.difficulty === 'Easy' ? 'bg-green-500/20 text-green-400' :
                level.difficulty === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                'bg-red-500/20 text-red-400'
              }`}>
                {level.difficulty}
              </span>
            </div>
            <p className="text-sm text-muted-foreground mb-2">{level.story}</p>
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-primary">{getGoalText()}</span>
              <span className="text-muted-foreground">Moves: {moveCount}</span>
            </div>
          </CardContent>
        </Card>

        <AnimatePresence>
          {showInstructions && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <Card className="mb-4 border-blue-500/30 bg-blue-500/5">
                <CardContent className="pt-4">
                  <h3 className="font-bold mb-2">How to Play</h3>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li>1. Tap a container to select it (highlighted in yellow)</li>
                    <li>2. Tap another container to pour into it</li>
                    {level.infiniteSource && (
                      <>
                        <li>3. Use "Fill" to fill from the tap</li>
                        <li>4. Use "Empty" to drain the container</li>
                      </>
                    )}
                    <li>{level.infiniteSource ? '5' : '3'}. {getGoalText()}</li>
                  </ul>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {gameWon && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-4"
            >
              <Card className="border-green-500/50 bg-green-500/10">
                <CardContent className="pt-4 text-center">
                  <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-2" />
                  <h3 className="text-xl font-bold text-green-400 mb-1">Eish, Sharp Sharp!</h3>
                  <p className="text-muted-foreground">
                    You solved it in {moveCount} moves!
                  </p>
                  <Button
                    className="mt-3"
                    onClick={onBack}
                    data-testid="button-next-puzzle"
                  >
                    Try Another Puzzle
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        <Card>
          <CardContent className="pt-6">
            <div className="flex justify-center items-end gap-4 sm:gap-8 flex-wrap">
              {containers.map(renderContainer)}
            </div>
            
            {selectedContainer && (
              <motion.p
                className="text-center text-sm text-yellow-400 mt-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                Now tap another container to pour, or use Fill/Empty buttons
              </motion.p>
            )}
            
            {!selectedContainer && !gameWon && (
              <p className="text-center text-sm text-muted-foreground mt-4">
                Tap a container to select it
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

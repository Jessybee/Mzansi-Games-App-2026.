import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, RotateCcw, HelpCircle, CheckCircle, Droplets, ArrowRight, Waves } from "lucide-react";
import { type LiquidLevel, type Container } from "@/data/liquidPuzzleLevels";
import confetti from "canvas-confetti";

interface LiquidLogicGameProps {
  level: LiquidLevel;
  onBack: () => void;
  onComplete?: (moves: number) => void;
}

export default function LiquidLogicGame({ level, onBack, onComplete }: LiquidLogicGameProps) {
  const [containers, setContainers] = useState<Container[]>(
    level.containers.map(c => ({ ...c }))
  );
  const [selectedContainer, setSelectedContainer] = useState<string | null>(null);
  const [moveCount, setMoveCount] = useState(0);
  const [showInstructions, setShowInstructions] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [pouringFrom, setPouringFrom] = useState<string | null>(null);
  const [pouringTo, setPouringTo] = useState<string | null>(null);

  const checkWin = useCallback((currentContainers: Container[]) => {
    if (typeof level.goal === 'number') {
      return currentContainers.some(c => c.current === level.goal);
    } else {
      const goalObj = level.goal as { count: number; amount: number };
      const matchingContainers = currentContainers.filter(c => c.current === goalObj.amount);
      return matchingContainers.length >= goalObj.count;
    }
  }, [level.goal]);

  const triggerWinEffect = useCallback(() => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#3b82f6', '#06b6d4', '#22c55e', '#eab308']
    });
  }, []);

  const resetGame = useCallback(() => {
    setContainers(level.containers.map(c => ({ ...c })));
    setSelectedContainer(null);
    setMoveCount(0);
    setGameWon(false);
    setPouringFrom(null);
    setPouringTo(null);
  }, [level.containers]);

  const animatePour = (fromId: string, toId: string, callback: () => void) => {
    setPouringFrom(fromId);
    setPouringTo(toId);
    setTimeout(() => {
      callback();
      setPouringFrom(null);
      setPouringTo(null);
    }, 600);
  };

  const fillContainer = useCallback((containerId: string) => {
    if (!level.infiniteSource) return;
    
    const currentMoves = moveCount + 1;
    setContainers(prev => {
      const newContainers = prev.map(c => 
        c.id === containerId ? { ...c, current: c.capacity } : c
      );
      if (checkWin(newContainers)) {
        setGameWon(true);
        triggerWinEffect();
        onComplete?.(currentMoves);
      }
      return newContainers;
    });
    setMoveCount(m => m + 1);
    setSelectedContainer(null);
  }, [level.infiniteSource, checkWin, triggerWinEffect, moveCount, onComplete]);

  const emptyContainer = useCallback((containerId: string) => {
    if (!level.infiniteSource) return;
    
    const currentMoves = moveCount + 1;
    setContainers(prev => {
      const newContainers = prev.map(c => 
        c.id === containerId ? { ...c, current: 0 } : c
      );
      if (checkWin(newContainers)) {
        setGameWon(true);
        triggerWinEffect();
        onComplete?.(currentMoves);
      }
      return newContainers;
    });
    setMoveCount(m => m + 1);
    setSelectedContainer(null);
  }, [level.infiniteSource, checkWin, triggerWinEffect, moveCount, onComplete]);

  const pourInto = useCallback((targetId: string) => {
    if (!selectedContainer || selectedContainer === targetId) return;
    
    const source = containers.find(c => c.id === selectedContainer);
    const target = containers.find(c => c.id === targetId);
    if (!source || !target) return;
    
    const transferAmount = Math.min(source.current, target.capacity - target.current);
    if (transferAmount === 0) {
      setSelectedContainer(null);
      return;
    }
    
    const currentMoves = moveCount + 1;
    animatePour(selectedContainer, targetId, () => {
      setContainers(prev => {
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
          triggerWinEffect();
          onComplete?.(currentMoves);
        }
        return newContainers;
      });
      setMoveCount(m => m + 1);
      setSelectedContainer(null);
    });
  }, [selectedContainer, containers, checkWin, triggerWinEffect, moveCount, onComplete]);

  const handleContainerClick = useCallback((containerId: string) => {
    if (gameWon || pouringFrom) return;
    
    if (selectedContainer === null) {
      const container = containers.find(c => c.id === containerId);
      if (container && (container.current > 0 || level.infiniteSource)) {
        setSelectedContainer(containerId);
      }
    } else if (selectedContainer === containerId) {
      setSelectedContainer(null);
    } else {
      pourInto(containerId);
    }
  }, [selectedContainer, pourInto, gameWon, pouringFrom, containers, level.infiniteSource]);

  const getGoalText = () => {
    if (typeof level.goal === 'number') {
      return `Get exactly ${level.goal}L in any container`;
    } else {
      return `Get exactly ${level.goal.amount}L in ${level.goal.count} containers`;
    }
  };

  const getContainerIndex = (id: string) => containers.findIndex(c => c.id === id);

  const renderPourArrow = () => {
    if (!selectedContainer || gameWon) return null;
    
    const selectedIdx = getContainerIndex(selectedContainer);
    const otherContainers = containers.filter(c => c.id !== selectedContainer);
    
    return (
      <div className="absolute inset-0 pointer-events-none z-20">
        {otherContainers.map(target => {
          const targetIdx = getContainerIndex(target.id);
          const isLeft = targetIdx < selectedIdx;
          
          return (
            <motion.div
              key={target.id}
              className="absolute"
              style={{
                left: `${((targetIdx + 0.5) / containers.length) * 100}%`,
                top: '10%',
              }}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
            >
              <div className={`flex items-center gap-1 ${isLeft ? 'flex-row-reverse' : ''}`}>
                <motion.div
                  animate={{ x: isLeft ? [-5, 0, -5] : [5, 0, 5] }}
                  transition={{ repeat: Infinity, duration: 1 }}
                  className="text-cyan-400"
                >
                  <ArrowRight className={`w-6 h-6 ${isLeft ? 'rotate-180' : ''}`} />
                </motion.div>
              </div>
            </motion.div>
          );
        })}
      </div>
    );
  };

  const renderContainer = (container: Container, index: number) => {
    const fillPercent = (container.current / container.capacity) * 100;
    const isSelected = selectedContainer === container.id;
    const isPouringSource = pouringFrom === container.id;
    const isPouringTarget = pouringTo === container.id;
    const isGoalMet = typeof level.goal === 'number' 
      ? container.current === level.goal
      : container.current === level.goal.amount;
    
    const maxCapacity = Math.max(...containers.map(c => c.capacity));
    const sizeRatio = container.capacity / maxCapacity;
    const containerHeight = 80 + sizeRatio * 80;
    const containerWidth = 50 + sizeRatio * 40;
    
    const getTiltAngle = () => {
      if (!isPouringSource || !pouringTo) return 0;
      const sourceIdx = getContainerIndex(pouringFrom!);
      const targetIdx = getContainerIndex(pouringTo);
      return targetIdx > sourceIdx ? 15 : -15;
    };
    
    return (
      <motion.div
        key={container.id}
        className="flex flex-col items-center gap-3 relative"
        initial={{ opacity: 0, y: 30, scale: 0.8 }}
        animate={{ 
          opacity: 1, 
          y: 0, 
          scale: isPouringSource ? 0.95 : isPouringTarget ? 1.05 : 1,
          rotate: getTiltAngle()
        }}
        transition={{ 
          type: "spring", 
          stiffness: 200, 
          damping: 20,
          delay: index * 0.1 
        }}
      >
        <motion.div 
          className="text-sm font-bold text-center text-white drop-shadow-lg"
          animate={{ scale: isSelected ? 1.1 : 1 }}
        >
          {container.name}
        </motion.div>
        
        <motion.div
          className={`relative cursor-pointer transition-all duration-300`}
          style={{ 
            width: containerWidth,
            height: containerHeight,
          }}
          onClick={() => handleContainerClick(container.id)}
          whileTap={{ scale: 0.98 }}
          data-testid={`container-${container.id}`}
        >
          <div 
            className={`absolute inset-0 rounded-b-2xl rounded-t-sm overflow-hidden transition-all duration-300 ${
              isSelected 
                ? 'ring-4 ring-yellow-400 shadow-[0_0_30px_rgba(250,204,21,0.5)]' 
                : isGoalMet
                ? 'ring-4 ring-green-400 shadow-[0_0_30px_rgba(74,222,128,0.5)]'
                : 'ring-2 ring-white/30'
            }`}
            style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.05) 50%, rgba(0,0,0,0.1) 100%)',
              backdropFilter: 'blur(10px)',
            }}
          >
            <motion.div
              className="absolute bottom-0 left-0 right-0 overflow-hidden"
              initial={{ height: 0 }}
              animate={{ height: `${fillPercent}%` }}
              transition={{ type: "spring", stiffness: 80, damping: 15 }}
            >
              <div 
                className="absolute inset-0"
                style={{ 
                  background: `linear-gradient(180deg, ${level.liquidColor}dd 0%, ${level.liquidColor} 100%)`,
                }}
              />
              
              <motion.div
                className="absolute top-0 left-0 right-0 h-3"
                style={{
                  background: `linear-gradient(180deg, rgba(255,255,255,0.4) 0%, transparent 100%)`,
                }}
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ repeat: Infinity, duration: 2 }}
              />
              
              <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
                <motion.path
                  d={`M 0 8 Q ${containerWidth * 0.25} 4, ${containerWidth * 0.5} 8 T ${containerWidth} 8 L ${containerWidth} 0 L 0 0 Z`}
                  fill="rgba(255,255,255,0.15)"
                  animate={{
                    d: [
                      `M 0 8 Q ${containerWidth * 0.25} 4, ${containerWidth * 0.5} 8 T ${containerWidth} 8 L ${containerWidth} 0 L 0 0 Z`,
                      `M 0 4 Q ${containerWidth * 0.25} 8, ${containerWidth * 0.5} 4 T ${containerWidth} 4 L ${containerWidth} 0 L 0 0 Z`,
                      `M 0 8 Q ${containerWidth * 0.25} 4, ${containerWidth * 0.5} 8 T ${containerWidth} 8 L ${containerWidth} 0 L 0 0 Z`,
                    ]
                  }}
                  transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                />
              </svg>
              
              {container.current > 0 && (
                <>
                  {[...Array(3)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute rounded-full bg-white/30"
                      style={{
                        width: 4 + Math.random() * 4,
                        height: 4 + Math.random() * 4,
                        left: `${20 + Math.random() * 60}%`,
                      }}
                      initial={{ bottom: '10%', opacity: 0.6 }}
                      animate={{ 
                        bottom: ['10%', '90%'],
                        opacity: [0.6, 0],
                        scale: [1, 0.5]
                      }}
                      transition={{ 
                        repeat: Infinity, 
                        duration: 2 + Math.random() * 2,
                        delay: i * 0.5 + Math.random()
                      }}
                    />
                  ))}
                </>
              )}
            </motion.div>
            
            <div 
              className="absolute left-1 top-0 bottom-0 w-0.5 opacity-30"
              style={{ background: 'linear-gradient(180deg, white 0%, transparent 100%)' }}
            />
          </div>
          
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <motion.span 
              className="text-3xl font-bold text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] font-mono"
              animate={{ scale: isPouringTarget ? [1, 1.2, 1] : 1 }}
              transition={{ duration: 0.3 }}
            >
              {container.current}
            </motion.span>
          </div>
          
          {isSelected && (
            <motion.div
              className="absolute -top-6 left-1/2 -translate-x-1/2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: [0, -5, 0] }}
              transition={{ y: { repeat: Infinity, duration: 1 } }}
            >
              <div className="bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded-full shadow-lg">
                {container.current > 0 ? 'POURING' : 'SELECTED'}
              </div>
            </motion.div>
          )}
          
          {isGoalMet && !isSelected && (
            <motion.div
              className="absolute -top-6 left-1/2 -translate-x-1/2"
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <div className="bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg flex items-center gap-1">
                <CheckCircle className="w-3 h-3" />
                GOAL!
              </div>
            </motion.div>
          )}
        </motion.div>
        
        <div className="text-sm font-medium text-cyan-300">
          {container.current}/{container.capacity}L
        </div>
        
        {level.infiniteSource && isSelected && (
          <motion.div 
            className="flex gap-2"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Button
              size="sm"
              className="bg-cyan-500 text-white shadow-lg"
              onClick={(e) => {
                e.stopPropagation();
                fillContainer(container.id);
              }}
              data-testid={`fill-${container.id}`}
            >
              <Droplets className="w-4 h-4 mr-1" />
              Fill
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="border-cyan-400 text-cyan-300"
              onClick={(e) => {
                e.stopPropagation();
                emptyContainer(container.id);
              }}
              data-testid={`empty-${container.id}`}
            >
              <Waves className="w-4 h-4 mr-1" />
              Empty
            </Button>
          </motion.div>
        )}
      </motion.div>
    );
  };

  const renderPouringAnimation = () => {
    if (!pouringFrom || !pouringTo) return null;
    
    const fromIdx = getContainerIndex(pouringFrom);
    const toIdx = getContainerIndex(pouringTo);
    const isLeftToRight = toIdx > fromIdx;
    
    return (
      <motion.div
        className="absolute z-30 pointer-events-none"
        style={{
          left: `${((fromIdx + 0.5) / containers.length) * 100}%`,
          top: '20%',
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              width: 8,
              height: 8,
              backgroundColor: level.liquidColor,
              boxShadow: `0 0 10px ${level.liquidColor}`,
            }}
            initial={{ 
              x: 0, 
              y: 0,
              scale: 1,
              opacity: 1
            }}
            animate={{ 
              x: isLeftToRight ? 100 : -100,
              y: [0, -30, 60],
              scale: [1, 1.2, 0.5],
              opacity: [1, 1, 0]
            }}
            transition={{ 
              duration: 0.5,
              delay: i * 0.05,
              ease: "easeOut"
            }}
          />
        ))}
      </motion.div>
    );
  };

  return (
    <div 
      className="min-h-screen p-4 relative overflow-hidden"
      style={{
        background: `linear-gradient(135deg, #0c1445 0%, #1e3a5f 50%, #0d2847 100%)`,
      }}
    >
      <div 
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: `radial-gradient(circle at 20% 80%, ${level.liquidColor}40 0%, transparent 40%),
                           radial-gradient(circle at 80% 20%, ${level.liquidColor}30 0%, transparent 30%)`,
        }}
      />
      
      <div className="max-w-2xl mx-auto relative z-10">
        <div className="flex items-center justify-between gap-4 mb-6">
          <Button 
            variant="ghost" 
            onClick={onBack} 
            className="text-white"
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back
          </Button>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setShowInstructions(!showInstructions)}
              className="border-white/30 text-white"
              data-testid="button-help"
            >
              <HelpCircle className="w-5 h-5" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={resetGame}
              className="border-white/30 text-white"
              data-testid="button-reset"
            >
              <RotateCcw className="w-5 h-5" />
            </Button>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6"
        >
          <h1 className="text-3xl font-bold text-white mb-2 font-display">{level.name}</h1>
          <p className="text-cyan-200 text-sm max-w-md mx-auto">{level.story}</p>
        </motion.div>

        <Card className="mb-6 bg-white/10 border-white/20 backdrop-blur-sm">
          <CardContent className="py-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div 
                  className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: level.liquidColor }}
                >
                  <Droplets className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-white font-bold">{getGoalText()}</div>
                  <div className="text-cyan-300 text-sm">
                    {level.difficulty} Challenge
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-white font-mono">{moveCount}</div>
                <div className="text-cyan-300 text-xs uppercase tracking-wide">Moves</div>
              </div>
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
              <Card className="mb-6 border-cyan-500/30 bg-cyan-500/10 backdrop-blur-sm">
                <CardContent className="py-4">
                  <h3 className="font-bold mb-3 text-white">How to Play</h3>
                  <ul className="text-sm space-y-2 text-cyan-100">
                    <li className="flex items-start gap-2">
                      <span className="bg-yellow-400 text-yellow-900 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold shrink-0">1</span>
                      <span>Tap a container with liquid to select it</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="bg-yellow-400 text-yellow-900 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold shrink-0">2</span>
                      <span>Tap another container to pour into it</span>
                    </li>
                    {level.infiniteSource && (
                      <>
                        <li className="flex items-start gap-2">
                          <span className="bg-cyan-400 text-cyan-900 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold shrink-0">3</span>
                          <span>Use "Fill" to fill from the tap</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <span className="bg-cyan-400 text-cyan-900 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold shrink-0">4</span>
                          <span>Use "Empty" to drain to the sink</span>
                        </li>
                      </>
                    )}
                  </ul>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {gameWon && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-6"
            >
              <Card className="border-green-400/50 bg-green-500/20 backdrop-blur-sm">
                <CardContent className="py-6 text-center">
                  <motion.div
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ repeat: 3, duration: 0.5 }}
                  >
                    <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-3" />
                  </motion.div>
                  <h3 className="text-2xl font-bold text-green-400 mb-2">Sharp Sharp!</h3>
                  <p className="text-white mb-4">
                    You solved it in <span className="font-bold text-cyan-300">{moveCount}</span> moves!
                  </p>
                  <Button
                    className="bg-green-500 text-white"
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

        <Card className="bg-white/5 border-white/10 backdrop-blur-sm relative overflow-visible">
          <CardContent className="py-8 relative">
            <AnimatePresence>
              {renderPouringAnimation()}
            </AnimatePresence>
            
            <div className="flex justify-center items-end gap-6 sm:gap-10 flex-wrap relative">
              {containers.map((container, index) => renderContainer(container, index))}
            </div>
            
            <AnimatePresence>
              {selectedContainer && !gameWon && (
                <motion.div
                  className="text-center mt-6"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  {(() => {
                    const selected = containers.find(c => c.id === selectedContainer);
                    const hasLiquid = selected && selected.current > 0;
                    
                    if (level.infiniteSource) {
                      return (
                        <div className="inline-flex items-center gap-2 bg-cyan-400/20 text-cyan-300 px-4 py-2 rounded-full border border-cyan-400/30">
                          <span className="text-sm font-medium">
                            {hasLiquid ? 'Pour into another container, or use Fill/Empty' : 'Use Fill to add liquid, or tap another container'}
                          </span>
                        </div>
                      );
                    }
                    
                    return (
                      <div className="inline-flex items-center gap-2 bg-yellow-400/20 text-yellow-300 px-4 py-2 rounded-full border border-yellow-400/30">
                        <motion.div
                          animate={{ x: [0, 5, 0] }}
                          transition={{ repeat: Infinity, duration: 1 }}
                        >
                          <ArrowRight className="w-4 h-4" />
                        </motion.div>
                        <span className="text-sm font-medium">Tap another container to pour</span>
                      </div>
                    );
                  })()}
                </motion.div>
              )}
            </AnimatePresence>
            
            {!selectedContainer && !gameWon && (
              <motion.p 
                className="text-center text-cyan-300/70 mt-6 text-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {level.infiniteSource 
                  ? 'Tap a container to select it' 
                  : 'Tap a container with liquid to start pouring'}
              </motion.p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, RotateCcw, HelpCircle, CheckCircle, Trophy, XCircle } from "lucide-react";

const STORAGE_KEY = "kraal_solitaire_progress";

type CellState = 1 | 0 | null;
type Board = CellState[][];

interface SavedProgress {
  board: Board;
  cowCount: number;
  moves: number;
}

const loadProgress = (): SavedProgress | null => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return null;
    return JSON.parse(saved);
  } catch {
    return null;
  }
};

const saveProgress = (board: Board, cowCount: number, moves: number) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ board, cowCount, moves }));
};

const createInitialBoard = (): Board => [
  [null, null, 1, 1, 1, null, null],
  [null, null, 1, 1, 1, null, null],
  [1, 1, 1, 1, 1, 1, 1],
  [1, 1, 1, 0, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1],
  [null, null, 1, 1, 1, null, null],
  [null, null, 1, 1, 1, null, null],
];

interface Position {
  row: number;
  col: number;
}

interface KraalSolitaireGameProps {
  onBack: () => void;
  onComplete?: (moves: number) => void;
}

export default function KraalSolitaireGame({ onBack, onComplete }: KraalSolitaireGameProps) {
  const savedProgress = loadProgress();
  
  const [board, setBoard] = useState<Board>(savedProgress?.board || createInitialBoard);
  const [selectedCow, setSelectedCow] = useState<Position | null>(null);
  const [cowCount, setCowCount] = useState(savedProgress?.cowCount || 32);
  const [moves, setMoves] = useState(savedProgress?.moves || 0);
  const [showInstructions, setShowInstructions] = useState(false);
  const [gameState, setGameState] = useState<'playing' | 'won' | 'lost'>('playing');
  const [validMoves, setValidMoves] = useState<Position[]>([]);

  useEffect(() => {
    if (gameState === 'playing') {
      saveProgress(board, cowCount, moves);
    }
  }, [board, cowCount, moves, gameState]);

  const getValidMovesForCow = useCallback((row: number, col: number, currentBoard: Board): Position[] => {
    const moves: Position[] = [];
    const directions = [
      { dr: -2, dc: 0, mr: -1, mc: 0 },
      { dr: 2, dc: 0, mr: 1, mc: 0 },
      { dr: 0, dc: -2, mr: 0, mc: -1 },
      { dr: 0, dc: 2, mr: 0, mc: 1 },
    ];

    for (const { dr, dc, mr, mc } of directions) {
      const newRow = row + dr;
      const newCol = col + dc;
      const midRow = row + mr;
      const midCol = col + mc;

      if (
        newRow >= 0 && newRow < 7 && newCol >= 0 && newCol < 7 &&
        currentBoard[newRow][newCol] === 0 &&
        currentBoard[midRow][midCol] === 1
      ) {
        moves.push({ row: newRow, col: newCol });
      }
    }
    return moves;
  }, []);

  const hasAnyValidMoves = useCallback((currentBoard: Board): boolean => {
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 7; col++) {
        if (currentBoard[row][col] === 1) {
          if (getValidMovesForCow(row, col, currentBoard).length > 0) {
            return true;
          }
        }
      }
    }
    return false;
  }, [getValidMovesForCow]);

  const checkGameEnd = useCallback((currentBoard: Board, count: number, currentMoves: number) => {
    if (count === 1 && currentBoard[3][3] === 1) {
      setGameState('won');
      onComplete?.(currentMoves);
    } else if (!hasAnyValidMoves(currentBoard)) {
      setGameState('lost');
    }
  }, [hasAnyValidMoves, onComplete]);

  const handleCellClick = useCallback((row: number, col: number) => {
    if (gameState !== 'playing') return;

    const cell = board[row][col];

    if (cell === 1) {
      const moves = getValidMovesForCow(row, col, board);
      if (moves.length > 0) {
        setSelectedCow({ row, col });
        setValidMoves(moves);
      } else {
        setSelectedCow(null);
        setValidMoves([]);
      }
    } else if (cell === 0 && selectedCow) {
      const isValidTarget = validMoves.some(m => m.row === row && m.col === col);
      
      if (isValidTarget) {
        const midRow = (selectedCow.row + row) / 2;
        const midCol = (selectedCow.col + col) / 2;

        setBoard(prev => {
          const newBoard = prev.map(r => [...r]) as Board;
          newBoard[selectedCow.row][selectedCow.col] = 0;
          newBoard[midRow][midCol] = 0;
          newBoard[row][col] = 1;
          
          const newCount = cowCount - 1;
          const newMoveCount = moves + 1;
          setCowCount(newCount);
          setMoves(newMoveCount);
          
          setTimeout(() => checkGameEnd(newBoard, newCount, newMoveCount), 100);
          
          return newBoard;
        });
        
        setSelectedCow(null);
        setValidMoves([]);
      }
    } else {
      setSelectedCow(null);
      setValidMoves([]);
    }
  }, [board, selectedCow, validMoves, cowCount, moves, gameState, getValidMovesForCow, checkGameEnd]);

  const resetGame = () => {
    setBoard(createInitialBoard());
    setSelectedCow(null);
    setCowCount(32);
    setMoves(0);
    setGameState('playing');
    setValidMoves([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  useEffect(() => {
    if (gameState === 'playing' && cowCount < 32) {
      checkGameEnd(board, cowCount, moves);
    }
  }, [board, cowCount, moves, gameState, checkGameEnd]);

  const renderCell = (row: number, col: number) => {
    const cell = board[row][col];
    
    if (cell === null) {
      return <div key={`${row}-${col}`} className="w-10 h-10 sm:w-12 sm:h-12" />;
    }

    const isSelected = selectedCow?.row === row && selectedCow?.col === col;
    const isValidTarget = validMoves.some(m => m.row === row && m.col === col);
    const hasCow = cell === 1;

    return (
      <motion.button
        key={`${row}-${col}`}
        className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all
          ${hasCow 
            ? isSelected 
              ? 'bg-amber-300 ring-4 ring-yellow-400 shadow-lg' 
              : 'bg-amber-700 hover:bg-amber-600 cursor-pointer shadow-md'
            : isValidTarget
              ? 'bg-green-400/50 ring-2 ring-green-500 cursor-pointer animate-pulse'
              : 'bg-amber-900/60 shadow-inner'
          }`}
        onClick={() => handleCellClick(row, col)}
        whileHover={hasCow || isValidTarget ? { scale: 1.1 } : {}}
        whileTap={hasCow || isValidTarget ? { scale: 0.95 } : {}}
        data-testid={`cell-${row}-${col}`}
      >
        {hasCow && (
          <motion.span 
            className="text-2xl sm:text-3xl"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
          >
            🐄
          </motion.span>
        )}
        {!hasCow && !isValidTarget && (
          <div className="w-4 h-4 rounded-full bg-amber-950/50" />
        )}
        {isValidTarget && (
          <motion.div 
            className="w-6 h-6 rounded-full bg-green-500/50"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 1 }}
          />
        )}
      </motion.button>
    );
  };

  if (gameState === 'won') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-800 via-teal-700 to-cyan-800 p-4 flex items-center justify-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-md w-full"
        >
          <Card className="bg-white/95">
            <CardContent className="p-8 text-center">
              <div className="text-6xl mb-4">🏆</div>
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-800 mb-2">The Prize Bull!</h2>
              <p className="text-gray-600 mb-2">You've herded all the cattle perfectly!</p>
              <p className="text-gray-600 mb-4">Completed in {moves} moves</p>
              
              <div className="flex justify-center gap-1 mb-6">
                {[1, 2, 3].map(star => (
                  <Trophy
                    key={star}
                    className="w-8 h-8 text-yellow-500"
                  />
                ))}
              </div>

              <div className="text-6xl mb-6">🐄</div>

              <div className="space-y-3">
                <Button 
                  className="w-full"
                  onClick={resetGame}
                  data-testid="button-play-again"
                >
                  Herd Again!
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

  if (gameState === 'lost') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-900 via-red-800 to-orange-900 p-4 flex items-center justify-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-md w-full"
        >
          <Card className="bg-white/95">
            <CardContent className="p-8 text-center">
              <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Eish! Cattle Scattered!</h2>
              <p className="text-gray-600 mb-2">No more valid moves remaining</p>
              <p className="text-gray-600 mb-4">{cowCount} cattle left after {moves} moves</p>
              
              <div className="flex flex-wrap justify-center gap-1 mb-6">
                {Array.from({ length: Math.min(cowCount, 10) }).map((_, i) => (
                  <span key={i} className="text-2xl">🐄</span>
                ))}
                {cowCount > 10 && <span className="text-gray-500">+{cowCount - 10}</span>}
              </div>

              <div className="space-y-3">
                <Button 
                  className="w-full"
                  onClick={resetGame}
                  data-testid="button-try-again"
                >
                  Try Again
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
    <div className="min-h-screen bg-gradient-to-br from-amber-800 via-yellow-700 to-amber-900 p-4">
      <div className="max-w-lg mx-auto">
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
              <h1 className="text-xl font-bold text-white font-display">The Kraal</h1>
              <p className="text-amber-200 text-sm">Herd the cattle to one!</p>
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

        <div className="flex justify-center gap-8 mb-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-white">{cowCount}</div>
            <div className="text-xs text-amber-200">Cattle 🐄</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-white">{moves}</div>
            <div className="text-xs text-amber-200">Moves</div>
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
                  <h3 className="font-bold mb-2 text-gray-800">How to Herd:</h3>
                  <ul className="text-sm space-y-1 text-gray-700">
                    <li className="flex items-start gap-2">
                      <span className="text-amber-600">•</span>
                      Tap a cow to select it (shows valid moves)
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-amber-600">•</span>
                      Jump over another cow to remove it
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-amber-600">•</span>
                      You can only jump horizontally or vertically
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-amber-600">•</span>
                      Goal: Leave exactly ONE cow in the center!
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-amber-600">•</span>
                      Green spots show where you can move
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        <Card className="bg-gradient-to-br from-amber-600 to-amber-800 border-4 border-amber-950">
          <CardContent className="p-4">
            <div 
              className="flex flex-col items-center gap-1 p-4 rounded-xl"
              style={{ 
                background: 'repeating-linear-gradient(45deg, #92400e, #92400e 10px, #78350f 10px, #78350f 20px)' 
              }}
            >
              {board.map((row, rowIndex) => (
                <div key={rowIndex} className="flex gap-1">
                  {row.map((_, colIndex) => renderCell(rowIndex, colIndex))}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-amber-300 mt-4 text-sm">
          {selectedCow 
            ? `Cow selected! Tap a green spot to jump.` 
            : `Tap a cow to select it.`
          }
        </p>
      </div>
    </div>
  );
}

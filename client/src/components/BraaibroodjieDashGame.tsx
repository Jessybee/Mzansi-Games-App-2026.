import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, RotateCcw, ArrowUp, ArrowDown, ArrowLeft as Left, ArrowRight } from "lucide-react";

interface BraaibroodjieDashGameProps {
  onBack: () => void;
  onComplete: (moves: number) => void;
}

const GRID_STRING = "000000001000000000000000002000000000000000001000000000111111411131114110100010001000100010200030002000200020100010001000100010111111411121113110100000001000100010300000003000400040100000001000100010111111111121112110100010001000100010100040004000300040100010001000100010112110001121113110100010001000100010100010003000400020100010001000100010113111111111111110000010000000000000000040000000000000000010000000000000";

const COLS = 18;
const ROWS = 23;
const CELL_SIZE = 28;

const COLORS = {
  wall: "#2D5A27",
  path: "#90EE90",
  red: "#FF4444",
  yellow: "#FFD700",
  blue: "#4169E1",
  player: "#8B4513",
  exit: "#00FF00"
};

type CellType = 0 | 1 | 2 | 3 | 4;

interface Position {
  row: number;
  col: number;
}

function parseGrid(): CellType[][] {
  const grid: CellType[][] = [];
  for (let r = 0; r < ROWS; r++) {
    const row: CellType[] = [];
    for (let c = 0; c < COLS; c++) {
      const idx = r * COLS + c;
      row.push(parseInt(GRID_STRING[idx]) as CellType);
    }
    grid.push(row);
  }
  return grid;
}

function findStartAndExit(grid: CellType[][]): { start: Position; exit: Position } {
  let start: Position = { row: ROWS - 1, col: 8 };
  let exit: Position = { row: 0, col: 8 };
  
  for (let c = 0; c < COLS; c++) {
    if (grid[ROWS - 1][c] !== 0) {
      start = { row: ROWS - 1, col: c };
      break;
    }
  }
  
  for (let c = 0; c < COLS; c++) {
    if (grid[0][c] !== 0) {
      exit = { row: 0, col: c };
      break;
    }
  }
  
  return { start, exit };
}

export default function BraaibroodjieDashGame({ onBack, onComplete }: BraaibroodjieDashGameProps) {
  const [grid] = useState<CellType[][]>(parseGrid);
  const [collected, setCollected] = useState<Set<string>>(new Set());
  const [playerPos, setPlayerPos] = useState<Position>({ row: ROWS - 1, col: 8 });
  const [currentPhase, setCurrentPhase] = useState<'red' | 'yellow' | 'blue'>('red');
  const [moves, setMoves] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [failMessage, setFailMessage] = useState<string | null>(null);
  const [showInstructions, setShowInstructions] = useState(true);
  
  const { start, exit } = findStartAndExit(grid);
  
  const countDots = useCallback(() => {
    let red = 0, yellow = 0, blue = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (grid[r][c] === 2) red++;
        if (grid[r][c] === 4) yellow++;
        if (grid[r][c] === 3) blue++;
      }
    }
    return { red, yellow, blue };
  }, [grid]);
  
  const dotCounts = countDots();
  
  const getCollectedCounts = useCallback(() => {
    let red = 0, yellow = 0, blue = 0;
    collected.forEach(key => {
      const [r, c] = key.split(',').map(Number);
      if (grid[r][c] === 2) red++;
      if (grid[r][c] === 4) yellow++;
      if (grid[r][c] === 3) blue++;
    });
    return { red, yellow, blue };
  }, [collected, grid]);
  
  const collectedCounts = getCollectedCounts();
  
  const resetGame = useCallback(() => {
    setPlayerPos(start);
    setCollected(new Set());
    setCurrentPhase('red');
    setMoves(0);
    setGameOver(false);
    setWon(false);
    setFailMessage(null);
  }, [start]);
  
  useEffect(() => {
    resetGame();
  }, [resetGame]);
  
  const movePlayer = useCallback((dr: number, dc: number) => {
    if (gameOver) return;
    
    const newRow = playerPos.row + dr;
    const newCol = playerPos.col + dc;
    
    if (newRow < 0 || newRow >= ROWS || newCol < 0 || newCol >= COLS) return;
    
    const cell = grid[newRow][newCol];
    if (cell === 0) return;
    
    const cellKey = `${newRow},${newCol}`;
    const isCollected = collected.has(cellKey);
    
    if (!isCollected && (cell === 2 || cell === 3 || cell === 4)) {
      const dotType = cell === 2 ? 'red' : cell === 4 ? 'yellow' : 'blue';
      
      if (currentPhase === 'red' && dotType !== 'red') {
        const messages = [
          "Ag no man! Stoke the fire first!",
          "The coals aren't ready yet!",
          "Get those coals glowing first!"
        ];
        setFailMessage(messages[Math.floor(Math.random() * messages.length)]);
        setGameOver(true);
        return;
      }
      
      if (currentPhase === 'yellow' && dotType === 'blue') {
        const messages = [
          "Haibo! Turn the broodjie first!",
          "You'll burn the braaibroodjie!",
          "Flip those sandwiches, my bru!"
        ];
        setFailMessage(messages[Math.floor(Math.random() * messages.length)]);
        setGameOver(true);
        return;
      }
      
      if (currentPhase === 'yellow' && dotType === 'red') {
        setFailMessage("The fire is already going! Turn the broodjie!");
        setGameOver(true);
        return;
      }
      
      if (currentPhase === 'blue' && dotType !== 'blue') {
        const messages = [
          "Time for a cold one! Hit the cooler!",
          "Grab a drink first, you've earned it!",
          "The cooler is calling your name!"
        ];
        setFailMessage(messages[Math.floor(Math.random() * messages.length)]);
        setGameOver(true);
        return;
      }
      
      const newCollected = new Set(collected);
      newCollected.add(cellKey);
      setCollected(newCollected);
      
      const newCounts = {
        red: collectedCounts.red + (dotType === 'red' ? 1 : 0),
        yellow: collectedCounts.yellow + (dotType === 'yellow' ? 1 : 0),
        blue: collectedCounts.blue + (dotType === 'blue' ? 1 : 0)
      };
      
      if (currentPhase === 'red' && newCounts.red >= dotCounts.red) {
        setCurrentPhase('yellow');
      } else if (currentPhase === 'yellow' && newCounts.yellow >= dotCounts.yellow) {
        setCurrentPhase('blue');
      }
    }
    
    setPlayerPos({ row: newRow, col: newCol });
    setMoves(m => m + 1);
    
    if (newRow === exit.row && newCol === exit.col) {
      const totalCollected = collected.size + (!isCollected && (cell === 2 || cell === 3 || cell === 4) ? 1 : 0);
      const totalDots = dotCounts.red + dotCounts.yellow + dotCounts.blue;
      
      if (totalCollected >= totalDots) {
        setWon(true);
        setGameOver(true);
        onComplete(moves + 1);
      }
    }
  }, [playerPos, grid, collected, currentPhase, gameOver, exit, moves, collectedCounts, dotCounts, onComplete]);
  
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameOver) return;
      
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          movePlayer(-1, 0);
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          movePlayer(1, 0);
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          movePlayer(0, -1);
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          movePlayer(0, 1);
          break;
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [movePlayer, gameOver]);
  
  const renderCell = (row: number, col: number) => {
    const cell = grid[row][col];
    const cellKey = `${row},${col}`;
    const isPlayer = playerPos.row === row && playerPos.col === col;
    const isExit = exit.row === row && exit.col === col;
    const isCollected = collected.has(cellKey);
    
    let bgColor = cell === 0 ? COLORS.wall : COLORS.path;
    
    return (
      <div
        key={cellKey}
        style={{
          width: CELL_SIZE,
          height: CELL_SIZE,
          backgroundColor: bgColor,
          border: '1px solid rgba(0,0,0,0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative'
        }}
      >
        {isExit && !isPlayer && (
          <div style={{
            width: CELL_SIZE - 6,
            height: CELL_SIZE - 6,
            backgroundColor: COLORS.exit,
            borderRadius: 4,
            opacity: 0.7
          }} />
        )}
        
        {!isCollected && cell === 2 && (
          <div style={{
            width: 18,
            height: 18,
            backgroundColor: COLORS.red,
            borderRadius: '50%',
            boxShadow: '0 0 8px rgba(255,0,0,0.6)'
          }} />
        )}
        
        {!isCollected && cell === 4 && (
          <div style={{
            width: 16,
            height: 16,
            backgroundColor: COLORS.yellow,
            borderRadius: 2,
            background: `linear-gradient(45deg, ${COLORS.yellow} 25%, #FFA500 50%, ${COLORS.yellow} 75%)`,
            boxShadow: '0 0 6px rgba(255,215,0,0.6)'
          }} />
        )}
        
        {!isCollected && cell === 3 && (
          <div style={{
            width: 16,
            height: 12,
            backgroundColor: COLORS.blue,
            borderRadius: 2,
            boxShadow: '0 0 6px rgba(65,105,225,0.6)'
          }} />
        )}
        
        {isPlayer && (
          <div style={{
            width: 20,
            height: 20,
            backgroundColor: COLORS.player,
            borderRadius: '50%',
            border: '3px solid #FFD700',
            boxShadow: '0 0 10px rgba(255,215,0,0.8)',
            zIndex: 10
          }} />
        )}
      </div>
    );
  };
  
  const phaseColors = {
    red: { bg: '#FF4444', text: 'Fire/Coals', emoji: '🔥' },
    yellow: { bg: '#FFD700', text: 'Braaibroodjie', emoji: '🥪' },
    blue: { bg: '#4169E1', text: 'Cooler Box', emoji: '🧊' }
  };
  
  return (
    <div className="flex flex-col items-center gap-4 p-4">
      <div className="flex items-center justify-between w-full max-w-lg">
        <Button variant="ghost" size="sm" onClick={onBack} data-testid="button-back">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back
        </Button>
        <h2 className="text-xl font-bold text-orange-600">The Braaibroodjie Dash</h2>
        <Button variant="ghost" size="sm" onClick={resetGame} data-testid="button-reset">
          <RotateCcw className="w-4 h-4" />
        </Button>
      </div>
      
      <button
        onClick={() => setShowInstructions(!showInstructions)}
        className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1"
        data-testid="button-toggle-instructions"
      >
        {showInstructions ? '▼' : '▶'} How to Play
      </button>
      
      {showInstructions && (
        <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-3 text-sm max-w-lg">
          <p className="font-semibold text-orange-700 dark:text-orange-300 mb-2">The Braai Cycle:</p>
          <div className="space-y-1 text-orange-600 dark:text-orange-400">
            <p>🔥 <strong>RED (Coals)</strong> - Stoke the fire first!</p>
            <p>🥪 <strong>YELLOW (Broodjie)</strong> - Turn the sandwiches!</p>
            <p>🧊 <strong>BLUE (Cooler)</strong> - Grab a cold one!</p>
          </div>
          <p className="mt-2 text-orange-500">
            Collect ALL dots of each color in order: Red → Yellow → Blue.
            Use arrow keys or WASD to move. Reach the exit after collecting all dots!
          </p>
        </div>
      )}
      
      <div className="flex items-center gap-4 text-sm">
        <div className="flex items-center gap-2">
          <span>Current:</span>
          <div 
            className="px-3 py-1 rounded-full font-bold text-white"
            style={{ backgroundColor: phaseColors[currentPhase].bg }}
          >
            {phaseColors[currentPhase].emoji} {phaseColors[currentPhase].text}
          </div>
        </div>
        <div className="text-muted-foreground">Moves: {moves}</div>
      </div>
      
      <div className="flex gap-4 text-sm">
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 rounded-full" style={{ backgroundColor: COLORS.red }} />
          <span>{collectedCounts.red}/{dotCounts.red}</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 rounded" style={{ backgroundColor: COLORS.yellow }} />
          <span>{collectedCounts.yellow}/{dotCounts.yellow}</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 rounded" style={{ backgroundColor: COLORS.blue }} />
          <span>{collectedCounts.blue}/{dotCounts.blue}</span>
        </div>
      </div>
      
      {gameOver && !won && failMessage && (
        <div className="bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 px-4 py-2 rounded-lg font-bold">
          {failMessage}
        </div>
      )}
      
      {won && (
        <div className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-4 py-2 rounded-lg font-bold">
          Lekker! You served the guests in {moves} moves!
        </div>
      )}
      
      <div 
        className="border-4 border-orange-600 rounded-lg overflow-hidden"
        style={{ 
          display: 'grid',
          gridTemplateColumns: `repeat(${COLS}, ${CELL_SIZE}px)`,
          gridTemplateRows: `repeat(${ROWS}, ${CELL_SIZE}px)`
        }}
      >
        {grid.map((row, r) => row.map((_, c) => renderCell(r, c)))}
      </div>
      
      <div className="grid grid-cols-3 gap-2 mt-2">
        <div />
        <Button 
          variant="outline" 
          size="icon" 
          onClick={() => movePlayer(-1, 0)}
          disabled={gameOver}
          data-testid="button-move-up"
        >
          <ArrowUp className="w-5 h-5" />
        </Button>
        <div />
        <Button 
          variant="outline" 
          size="icon" 
          onClick={() => movePlayer(0, -1)}
          disabled={gameOver}
          data-testid="button-move-left"
        >
          <Left className="w-5 h-5" />
        </Button>
        <Button 
          variant="outline" 
          size="icon" 
          onClick={() => movePlayer(1, 0)}
          disabled={gameOver}
          data-testid="button-move-down"
        >
          <ArrowDown className="w-5 h-5" />
        </Button>
        <Button 
          variant="outline" 
          size="icon" 
          onClick={() => movePlayer(0, 1)}
          disabled={gameOver}
          data-testid="button-move-right"
        >
          <ArrowRight className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}

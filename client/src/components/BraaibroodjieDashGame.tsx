import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, RotateCcw, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, MapPin, Footprints, Target } from "lucide-react";

interface BraaibroodjieDashGameProps {
  onBack: () => void;
  onComplete: (moves: number) => void;
}

const GRID_STRING = "000000001000000000000000002000000000000000001000000000111111411131114110100010001000100010200030002000200020100010001000100010111111411121113110100000001000100010300000003000400040100000001000100010111111111121112110100010001000100010100040004000300040100010001000100010112110001121113110100010001000100010100010003000400020100010001000100010113111111111111110000010000000000000000040000000000000000010000000000000";

const COLS = 18;
const ROWS = 23;
const CELL_SIZE = 24;

type CellType = 0 | 1 | 2 | 3 | 4;

interface Position {
  row: number;
  col: number;
}

interface MoveHistory {
  position: Position;
  action: string;
  collected?: string;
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
  const [visitedPath, setVisitedPath] = useState<Set<string>>(new Set());
  const [playerPos, setPlayerPos] = useState<Position>({ row: ROWS - 1, col: 8 });
  const [currentPhase, setCurrentPhase] = useState<'red' | 'yellow' | 'blue'>('red');
  const [moves, setMoves] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [failMessage, setFailMessage] = useState<string | null>(null);
  const [showInstructions, setShowInstructions] = useState(false);
  const [lastAction, setLastAction] = useState<string>("Game started - find the red coals!");
  const [moveHistory, setMoveHistory] = useState<MoveHistory[]>([]);
  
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
    setVisitedPath(new Set([`${start.row},${start.col}`]));
    setCurrentPhase('red');
    setMoves(0);
    setGameOver(false);
    setWon(false);
    setFailMessage(null);
    setLastAction("Game started - find the red coals!");
    setMoveHistory([{ position: start, action: "Started at entrance" }]);
  }, [start]);
  
  useEffect(() => {
    resetGame();
  }, [resetGame]);

  const getDirectionName = (dr: number, dc: number): string => {
    if (dr === -1) return "up";
    if (dr === 1) return "down";
    if (dc === -1) return "left";
    if (dc === 1) return "right";
    return "";
  };

  const getNextTask = useCallback(() => {
    const counts = getCollectedCounts();
    if (currentPhase === 'red') {
      const remaining = dotCounts.red - counts.red;
      if (remaining > 0) return `Collect ${remaining} more RED coals`;
      return "All coals ready! Find YELLOW broodjies";
    }
    if (currentPhase === 'yellow') {
      const remaining = dotCounts.yellow - counts.yellow;
      if (remaining > 0) return `Turn ${remaining} more YELLOW broodjies`;
      return "Broodjies done! Grab BLUE drinks";
    }
    if (currentPhase === 'blue') {
      const remaining = dotCounts.blue - counts.blue;
      if (remaining > 0) return `Grab ${remaining} more BLUE drinks`;
      return "Head to the EXIT (green square at top)!";
    }
    return "";
  }, [currentPhase, getCollectedCounts, dotCounts]);
  
  const movePlayer = useCallback((dr: number, dc: number) => {
    if (gameOver) return;
    
    const newRow = playerPos.row + dr;
    const newCol = playerPos.col + dc;
    const direction = getDirectionName(dr, dc);
    
    if (newRow < 0 || newRow >= ROWS || newCol < 0 || newCol >= COLS) {
      setLastAction(`Can't move ${direction} - edge of map`);
      return;
    }
    
    const cell = grid[newRow][newCol];
    if (cell === 0) {
      setLastAction(`Can't move ${direction} - wall blocking`);
      return;
    }
    
    const cellKey = `${newRow},${newCol}`;
    const isCollected = collected.has(cellKey);
    
    let actionDescription = `Moved ${direction}`;
    let collectedItem: string | undefined;
    
    if (!isCollected && (cell === 2 || cell === 3 || cell === 4)) {
      const dotType = cell === 2 ? 'red' : cell === 4 ? 'yellow' : 'blue';
      const dotName = cell === 2 ? 'coals' : cell === 4 ? 'braaibroodjie' : 'drink';
      
      if (currentPhase === 'red' && dotType !== 'red') {
        const messages = [
          "Ag no man! Stoke the fire first!",
          "The coals aren't ready yet!",
          "Get those coals glowing first!"
        ];
        setFailMessage(messages[Math.floor(Math.random() * messages.length)]);
        setGameOver(true);
        setLastAction(`FAIL: Tried to grab ${dotName} before coals!`);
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
        setLastAction(`FAIL: Grabbed drink before flipping broodjie!`);
        return;
      }
      
      if (currentPhase === 'yellow' && dotType === 'red') {
        setFailMessage("The fire is already going! Turn the broodjie!");
        setGameOver(true);
        setLastAction(`FAIL: Fire already stoked!`);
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
        setLastAction(`FAIL: Should grab a drink now!`);
        return;
      }
      
      const newCollected = new Set(collected);
      newCollected.add(cellKey);
      setCollected(newCollected);
      
      collectedItem = dotName;
      actionDescription = `Collected ${dotName}!`;
      
      const newCounts = {
        red: collectedCounts.red + (dotType === 'red' ? 1 : 0),
        yellow: collectedCounts.yellow + (dotType === 'yellow' ? 1 : 0),
        blue: collectedCounts.blue + (dotType === 'blue' ? 1 : 0)
      };
      
      if (currentPhase === 'red' && newCounts.red >= dotCounts.red) {
        setCurrentPhase('yellow');
        actionDescription = "All coals ready! Now find broodjies!";
      } else if (currentPhase === 'yellow' && newCounts.yellow >= dotCounts.yellow) {
        setCurrentPhase('blue');
        actionDescription = "Broodjies flipped! Time for drinks!";
      }
    }
    
    const newVisited = new Set(visitedPath);
    newVisited.add(cellKey);
    setVisitedPath(newVisited);
    
    setPlayerPos({ row: newRow, col: newCol });
    setMoves(m => m + 1);
    setLastAction(actionDescription);
    setMoveHistory(prev => [...prev.slice(-9), { 
      position: { row: newRow, col: newCol }, 
      action: actionDescription,
      collected: collectedItem
    }]);
    
    if (newRow === exit.row && newCol === exit.col) {
      const totalCollected = collected.size + (!isCollected && (cell === 2 || cell === 3 || cell === 4) ? 1 : 0);
      const totalDots = dotCounts.red + dotCounts.yellow + dotCounts.blue;
      
      if (totalCollected >= totalDots) {
        setWon(true);
        setGameOver(true);
        setLastAction("Victory! Guests served!");
        onComplete(moves + 1);
      } else {
        setLastAction(`At exit but need ${totalDots - totalCollected} more items!`);
      }
    }
  }, [playerPos, grid, collected, visitedPath, currentPhase, gameOver, exit, moves, collectedCounts, dotCounts, onComplete]);
  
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
    const isStart = start.row === row && start.col === col;
    const isCollected = collected.has(cellKey);
    const isVisited = visitedPath.has(cellKey);
    
    let bgColor = cell === 0 ? "#1a472a" : "#7CCD7C";
    
    if (cell !== 0 && isVisited && !isPlayer) {
      bgColor = "#B8E6B8";
    }
    
    return (
      <div
        key={cellKey}
        style={{
          width: CELL_SIZE,
          height: CELL_SIZE,
          backgroundColor: bgColor,
          border: cell === 0 ? '1px solid #0d2818' : '1px solid #5cb85c',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          transition: 'background-color 0.2s'
        }}
      >
        {isStart && !isPlayer && (
          <div style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(255,165,0,0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 10,
            color: '#8B4513',
            fontWeight: 'bold'
          }}>
            IN
          </div>
        )}
        
        {isExit && !isPlayer && (
          <div style={{
            width: CELL_SIZE - 4,
            height: CELL_SIZE - 4,
            backgroundColor: '#00FF00',
            borderRadius: 3,
            opacity: 0.8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 8,
            color: '#006400',
            fontWeight: 'bold',
            animation: 'pulse 1.5s infinite'
          }}>
            EXIT
          </div>
        )}
        
        {!isCollected && cell === 2 && !isPlayer && (
          <div style={{
            width: 16,
            height: 16,
            background: 'radial-gradient(circle, #FF6B6B 0%, #FF0000 50%, #CC0000 100%)',
            borderRadius: '50%',
            boxShadow: '0 0 8px rgba(255,0,0,0.8), inset 0 -2px 4px rgba(0,0,0,0.3)',
            animation: 'glow-red 1s infinite alternate'
          }} />
        )}
        
        {!isCollected && cell === 4 && !isPlayer && (
          <div style={{
            width: 14,
            height: 14,
            background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 50%, #FF8C00 100%)',
            borderRadius: 2,
            boxShadow: '0 0 6px rgba(255,215,0,0.8), inset 0 1px 2px rgba(255,255,255,0.5)',
            border: '1px solid #CC8800'
          }} />
        )}
        
        {!isCollected && cell === 3 && !isPlayer && (
          <div style={{
            width: 14,
            height: 10,
            background: 'linear-gradient(180deg, #6495ED 0%, #4169E1 50%, #0000CD 100%)',
            borderRadius: 2,
            boxShadow: '0 0 6px rgba(65,105,225,0.8), inset 0 1px 2px rgba(255,255,255,0.5)',
            border: '1px solid #0000AA'
          }} />
        )}
        
        {isCollected && (cell === 2 || cell === 3 || cell === 4) && !isPlayer && (
          <div style={{
            width: 8,
            height: 8,
            backgroundColor: 'rgba(0,0,0,0.2)',
            borderRadius: '50%'
          }} />
        )}
        
        {isPlayer && (
          <div style={{
            width: 18,
            height: 18,
            background: 'radial-gradient(circle, #FFD700 0%, #FFA500 50%, #8B4513 100%)',
            borderRadius: '50%',
            border: '2px solid #FFD700',
            boxShadow: '0 0 12px rgba(255,215,0,1), 0 0 20px rgba(255,165,0,0.6)',
            zIndex: 10,
            animation: 'player-pulse 0.8s infinite alternate'
          }} />
        )}
      </div>
    );
  };
  
  const phaseInfo = {
    red: { bg: 'from-red-500 to-orange-500', text: 'Coals', icon: '🔥', desc: 'Stoke the fire!' },
    yellow: { bg: 'from-yellow-400 to-orange-400', text: 'Broodjie', icon: '🥪', desc: 'Flip the sandwiches!' },
    blue: { bg: 'from-blue-400 to-cyan-400', text: 'Cooler', icon: '🧊', desc: 'Grab a cold one!' }
  };

  const allCollected = collectedCounts.red >= dotCounts.red && 
                       collectedCounts.yellow >= dotCounts.yellow && 
                       collectedCounts.blue >= dotCounts.blue;
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-900 via-red-900 to-yellow-900 p-2 sm:p-4">
      <style>{`
        @keyframes glow-red {
          from { box-shadow: 0 0 8px rgba(255,0,0,0.6); }
          to { box-shadow: 0 0 16px rgba(255,0,0,1); }
        }
        @keyframes player-pulse {
          from { transform: scale(1); }
          to { transform: scale(1.1); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 0.8; }
          50% { opacity: 1; }
        }
      `}</style>
      
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-3">
          <Button variant="ghost" size="sm" onClick={onBack} className="text-white hover:bg-white/20" data-testid="button-back">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back
          </Button>
          <h1 className="text-lg sm:text-2xl font-bold text-white drop-shadow-lg">The Braaibroodjie Dash</h1>
          <Button variant="ghost" size="sm" onClick={resetGame} className="text-white hover:bg-white/20" data-testid="button-reset">
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          <div className="lg:col-span-2 flex flex-col items-center">
            <Card className={`mb-3 p-3 w-full bg-gradient-to-r ${phaseInfo[currentPhase].bg} text-white`}>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{phaseInfo[currentPhase].icon}</span>
                  <div>
                    <div className="font-bold text-lg">Current: {phaseInfo[currentPhase].text}</div>
                    <div className="text-sm opacity-90">{phaseInfo[currentPhase].desc}</div>
                  </div>
                </div>
                <div className="flex gap-3 text-sm">
                  <div className="flex items-center gap-1 bg-white/20 px-2 py-1 rounded">
                    <div className="w-3 h-3 rounded-full bg-red-500 border border-white" />
                    <span className="font-mono">{collectedCounts.red}/{dotCounts.red}</span>
                  </div>
                  <div className="flex items-center gap-1 bg-white/20 px-2 py-1 rounded">
                    <div className="w-3 h-3 rounded bg-yellow-400 border border-white" />
                    <span className="font-mono">{collectedCounts.yellow}/{dotCounts.yellow}</span>
                  </div>
                  <div className="flex items-center gap-1 bg-white/20 px-2 py-1 rounded">
                    <div className="w-3 h-3 rounded bg-blue-500 border border-white" />
                    <span className="font-mono">{collectedCounts.blue}/{dotCounts.blue}</span>
                  </div>
                </div>
              </div>
            </Card>

            {gameOver && !won && failMessage && (
              <Card className="mb-3 p-4 w-full bg-red-600 text-white text-center">
                <div className="text-xl font-bold mb-2">{failMessage}</div>
                <Button onClick={resetGame} className="bg-white text-red-600 hover:bg-gray-100">
                  <RotateCcw className="w-4 h-4 mr-2" /> Try Again
                </Button>
              </Card>
            )}
            
            {won && (
              <Card className="mb-3 p-4 w-full bg-green-600 text-white text-center">
                <div className="text-xl font-bold">Lekker! Guests served in {moves} moves!</div>
              </Card>
            )}

            <div 
              className="border-4 border-orange-400 rounded-lg overflow-hidden shadow-2xl"
              style={{ 
                display: 'grid',
                gridTemplateColumns: `repeat(${COLS}, ${CELL_SIZE}px)`,
                gridTemplateRows: `repeat(${ROWS}, ${CELL_SIZE}px)`,
                background: '#1a472a'
              }}
            >
              {grid.map((row, r) => row.map((_, c) => renderCell(r, c)))}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-1 sm:gap-2">
              <div />
              <Button 
                size="lg"
                className="w-14 h-14 sm:w-16 sm:h-16 bg-white/90 hover:bg-white text-gray-800 shadow-lg"
                onClick={() => movePlayer(-1, 0)}
                disabled={gameOver}
                data-testid="button-move-up"
              >
                <ChevronUp className="w-8 h-8" />
              </Button>
              <div />
              <Button 
                size="lg"
                className="w-14 h-14 sm:w-16 sm:h-16 bg-white/90 hover:bg-white text-gray-800 shadow-lg"
                onClick={() => movePlayer(0, -1)}
                disabled={gameOver}
                data-testid="button-move-left"
              >
                <ChevronLeft className="w-8 h-8" />
              </Button>
              <Button 
                size="lg"
                className="w-14 h-14 sm:w-16 sm:h-16 bg-white/90 hover:bg-white text-gray-800 shadow-lg"
                onClick={() => movePlayer(1, 0)}
                disabled={gameOver}
                data-testid="button-move-down"
              >
                <ChevronDown className="w-8 h-8" />
              </Button>
              <Button 
                size="lg"
                className="w-14 h-14 sm:w-16 sm:h-16 bg-white/90 hover:bg-white text-gray-800 shadow-lg"
                onClick={() => movePlayer(0, 1)}
                disabled={gameOver}
                data-testid="button-move-right"
              >
                <ChevronRight className="w-8 h-8" />
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            <Card className="p-3 bg-white/95">
              <div className="flex items-center gap-2 mb-2 text-orange-600">
                <MapPin className="w-5 h-5" />
                <span className="font-bold">Current Position</span>
              </div>
              <div className="text-sm text-gray-600">
                Row {playerPos.row + 1}, Column {playerPos.col + 1}
              </div>
              <div className="text-xs text-gray-400 mt-1">
                Moves: {moves}
              </div>
            </Card>

            <Card className="p-3 bg-white/95">
              <div className="flex items-center gap-2 mb-2 text-blue-600">
                <Footprints className="w-5 h-5" />
                <span className="font-bold">Last Action</span>
              </div>
              <div className="text-sm text-gray-700 font-medium">
                {lastAction}
              </div>
            </Card>

            <Card className={`p-3 ${allCollected ? 'bg-green-100 border-green-400' : 'bg-yellow-50 border-yellow-400'} border-2`}>
              <div className="flex items-center gap-2 mb-2 text-green-700">
                <Target className="w-5 h-5" />
                <span className="font-bold">Next Task</span>
              </div>
              <div className={`text-sm font-medium ${allCollected ? 'text-green-700' : 'text-yellow-700'}`}>
                {getNextTask()}
              </div>
            </Card>

            <Card className="p-3 bg-white/95">
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-gray-700">Move History</span>
                <span className="text-xs text-gray-400">(last 5)</span>
              </div>
              <div className="space-y-1 text-xs max-h-32 overflow-y-auto">
                {moveHistory.slice(-5).reverse().map((move, i) => (
                  <div 
                    key={i} 
                    className={`p-1.5 rounded ${i === 0 ? 'bg-orange-100 text-orange-800' : 'bg-gray-50 text-gray-600'}`}
                  >
                    {move.action}
                  </div>
                ))}
              </div>
            </Card>

            <button
              onClick={() => setShowInstructions(!showInstructions)}
              className="w-full text-sm text-white/80 hover:text-white flex items-center justify-center gap-1 py-2"
              data-testid="button-toggle-instructions"
            >
              {showInstructions ? '▼' : '▶'} How to Play
            </button>
            
            {showInstructions && (
              <Card className="p-3 bg-orange-50">
                <div className="space-y-2 text-sm text-orange-800">
                  <p className="font-semibold">The Braai Cycle:</p>
                  <div className="space-y-1">
                    <p>🔥 <strong>RED</strong> - Collect all coals first</p>
                    <p>🥪 <strong>YELLOW</strong> - Then flip broodjies</p>
                    <p>🧊 <strong>BLUE</strong> - Finally grab drinks</p>
                  </div>
                  <p className="text-xs text-orange-600 pt-2 border-t border-orange-200">
                    Use arrow keys, WASD, or tap the buttons. 
                    Light green = visited path.
                    Reach the EXIT after collecting all items!
                  </p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

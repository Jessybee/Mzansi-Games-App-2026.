import { useState, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, RotateCcw, CheckCircle, HelpCircle, X, Check } from "lucide-react";

const STORAGE_KEY = "galjeon_puzzle_progress";

type Category = "color" | "resident" | "drink" | "snack" | "pet";
type HouseIndex = 0 | 1 | 2 | 3 | 4;

interface Item {
  id: string;
  label: string;
  emoji: string;
  category: Category;
}

interface GridCell {
  item: Item | null;
  isCorrect: boolean | null;
}

type Grid = Record<Category, GridCell[]>;

const SOLUTION: Record<HouseIndex, Record<Category, string>> = {
  0: { color: "yellow", resident: "braai_master", drink: "oros", snack: "vetkoek", pet: "blue_crane" },
  1: { color: "blue", resident: "rugby_player", drink: "rooibos", snack: "koesisters", pet: "chameleon" },
  2: { color: "red", resident: "taxi_driver", drink: "mageu", snack: "biltong", pet: "galjoen" },
  3: { color: "green", resident: "gogo", drink: "moer_koffie", snack: "bunny_chow", pet: "hadeda" },
  4: { color: "white", resident: "surfer", drink: "castle_lager", snack: "melktert", pet: "meerkat" },
};

const ITEMS: Item[] = [
  { id: "yellow", label: "Yellow", emoji: "🟨", category: "color" },
  { id: "blue", label: "Blue", emoji: "🟦", category: "color" },
  { id: "red", label: "Red", emoji: "🟥", category: "color" },
  { id: "green", label: "Green", emoji: "🟩", category: "color" },
  { id: "white", label: "White", emoji: "⬜", category: "color" },
  
  { id: "braai_master", label: "Braai Master", emoji: "🥩", category: "resident" },
  { id: "rugby_player", label: "Rugby Player", emoji: "🏉", category: "resident" },
  { id: "taxi_driver", label: "Taxi Driver", emoji: "🚕", category: "resident" },
  { id: "gogo", label: "Gogo", emoji: "👵", category: "resident" },
  { id: "surfer", label: "Surfer", emoji: "🏄", category: "resident" },
  
  { id: "oros", label: "Oros", emoji: "🍊", category: "drink" },
  { id: "rooibos", label: "Rooibos", emoji: "🍵", category: "drink" },
  { id: "mageu", label: "Mageu", emoji: "🥛", category: "drink" },
  { id: "moer_koffie", label: "Moer Koffie", emoji: "☕", category: "drink" },
  { id: "castle_lager", label: "Castle Lager", emoji: "🍺", category: "drink" },
  
  { id: "vetkoek", label: "Vetkoek", emoji: "🥯", category: "snack" },
  { id: "koesisters", label: "Koesisters", emoji: "🍩", category: "snack" },
  { id: "biltong", label: "Biltong", emoji: "🥓", category: "snack" },
  { id: "bunny_chow", label: "Bunny Chow", emoji: "🍞", category: "snack" },
  { id: "melktert", label: "Melktert", emoji: "🥧", category: "snack" },
  
  { id: "blue_crane", label: "Blue Crane", emoji: "🦩", category: "pet" },
  { id: "chameleon", label: "Chameleon", emoji: "🦎", category: "pet" },
  { id: "galjoen", label: "Galjoen", emoji: "🐟", category: "pet" },
  { id: "hadeda", label: "Hadeda", emoji: "🦅", category: "pet" },
  { id: "meerkat", label: "Meerkat", emoji: "🐿️", category: "pet" },
];

const CATEGORIES: { key: Category; label: string }[] = [
  { key: "color", label: "House Color" },
  { key: "resident", label: "Resident" },
  { key: "drink", label: "Drink" },
  { key: "snack", label: "Snack" },
  { key: "pet", label: "Pet" },
];

const CLUES = [
  "1. The Braai Master lives in the Yellow house.",
  "2. The Rugby Player has a Chameleon.",
  "3. Gogo drinks Moer Koffie.",
  "4. The Green house is directly to the right of the Red house.",
  "5. The owner of the Galjoen drinks Mageu.",
  "6. The person who eats Vetkoek lives in the Yellow house.",
  "7. The person in the middle house drinks Mageu.",
  "8. The Braai Master lives in the first house.",
  "9. The person who eats Biltong lives next to the Chameleon owner.",
  "10. The person with a Hadeda lives next to the Bunny Chow lover.",
  "11. The person who eats Koesisters drinks Rooibos.",
  "12. The Surfer drinks Castle Lager.",
  "13. The Taxi Driver lives in the Red house.",
  "14. The Braai Master lives next to the Blue house.",
  "15. The Meerkat owner lives in the last house.",
];

const HOUSE_HEADER_STYLES = [
  "bg-stone-600 border-stone-700",
  "bg-stone-600 border-stone-700",
  "bg-stone-600 border-stone-700",
  "bg-stone-600 border-stone-700",
  "bg-stone-600 border-stone-700",
];

const createEmptyGrid = (): Grid => ({
  color: Array(5).fill(null).map(() => ({ item: null, isCorrect: null })),
  resident: Array(5).fill(null).map(() => ({ item: null, isCorrect: null })),
  drink: Array(5).fill(null).map(() => ({ item: null, isCorrect: null })),
  snack: Array(5).fill(null).map(() => ({ item: null, isCorrect: null })),
  pet: Array(5).fill(null).map(() => ({ item: null, isCorrect: null })),
});

interface GaljeoPuzzleProps {
  onBack: () => void;
  onComplete?: (moves: number, time: number) => void;
}

interface SavedProgress {
  grid: Record<Category, { itemId: string | null; isCorrect: boolean | null }[]>;
  inventoryIds: string[];
  moves: number;
  doneClues: number[];
  startTime: number;
}

const loadProgress = (): { grid: Grid; inventory: Item[]; moves: number; doneClues: Set<number>; startTime: number } | null => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return null;
    
    const data: SavedProgress = JSON.parse(saved);
    
    const grid: Grid = {
      color: data.grid.color.map(c => ({ 
        item: c.itemId ? ITEMS.find(i => i.id === c.itemId) || null : null, 
        isCorrect: c.isCorrect 
      })),
      resident: data.grid.resident.map(c => ({ 
        item: c.itemId ? ITEMS.find(i => i.id === c.itemId) || null : null, 
        isCorrect: c.isCorrect 
      })),
      drink: data.grid.drink.map(c => ({ 
        item: c.itemId ? ITEMS.find(i => i.id === c.itemId) || null : null, 
        isCorrect: c.isCorrect 
      })),
      snack: data.grid.snack.map(c => ({ 
        item: c.itemId ? ITEMS.find(i => i.id === c.itemId) || null : null, 
        isCorrect: c.isCorrect 
      })),
      pet: data.grid.pet.map(c => ({ 
        item: c.itemId ? ITEMS.find(i => i.id === c.itemId) || null : null, 
        isCorrect: c.isCorrect 
      })),
    };
    
    const inventory = data.inventoryIds
      .map(id => ITEMS.find(i => i.id === id))
      .filter((i): i is Item => i !== undefined);
    
    return { 
      grid, 
      inventory, 
      moves: data.moves, 
      doneClues: new Set(data.doneClues),
      startTime: data.startTime
    };
  } catch {
    return null;
  }
};

const saveProgress = (grid: Grid, inventory: Item[], moves: number, doneClues: Set<number>, startTime: number) => {
  const data: SavedProgress = {
    grid: {
      color: grid.color.map(c => ({ itemId: c.item?.id || null, isCorrect: c.isCorrect })),
      resident: grid.resident.map(c => ({ itemId: c.item?.id || null, isCorrect: c.isCorrect })),
      drink: grid.drink.map(c => ({ itemId: c.item?.id || null, isCorrect: c.isCorrect })),
      snack: grid.snack.map(c => ({ itemId: c.item?.id || null, isCorrect: c.isCorrect })),
      pet: grid.pet.map(c => ({ itemId: c.item?.id || null, isCorrect: c.isCorrect })),
    },
    inventoryIds: inventory.map(i => i.id),
    moves,
    doneClues: Array.from(doneClues),
    startTime,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export function GaljeoPuzzle({ onBack, onComplete }: GaljeoPuzzleProps) {
  const savedProgress = loadProgress();
  
  const [grid, setGrid] = useState<Grid>(savedProgress?.grid || createEmptyGrid());
  const [inventory, setInventory] = useState<Item[]>(savedProgress?.inventory || [...ITEMS]);
  const [moves, setMoves] = useState(savedProgress?.moves || 0);
  const [startTime] = useState(savedProgress?.startTime || Date.now());
  const [isComplete, setIsComplete] = useState(false);
  const [showClues, setShowClues] = useState(true);
  const [shakeCell, setShakeCell] = useState<string | null>(null);
  const [doneClues, setDoneClues] = useState<Set<number>>(savedProgress?.doneClues || new Set());
  const [draggedClue, setDraggedClue] = useState<number | null>(null);
  
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [selectedSource, setSelectedSource] = useState<{ category: Category; houseIndex: number } | "inventory" | null>(null);
  
  const [draggedItem, setDraggedItem] = useState<Item | null>(null);
  const [dragSource, setDragSource] = useState<{ category: Category; houseIndex: number } | "inventory" | null>(null);

  useEffect(() => {
    if (!isComplete) {
      saveProgress(grid, inventory, moves, doneClues, startTime);
    }
  }, [grid, inventory, moves, doneClues, startTime, isComplete]);

  const handleSelectItem = useCallback((item: Item, source: { category: Category; houseIndex: number } | "inventory") => {
    if (selectedItem?.id === item.id && selectedSource === source) {
      setSelectedItem(null);
      setSelectedSource(null);
    } else {
      setSelectedItem(item);
      setSelectedSource(source);
    }
  }, [selectedItem, selectedSource]);

  const handleDragStart = useCallback((item: Item, source: { category: Category; houseIndex: number } | "inventory") => {
    setDraggedItem(item);
    setDragSource(source);
  }, []);

  const handleDragEnd = useCallback(() => {
    setDraggedItem(null);
    setDragSource(null);
  }, []);

  const placeItem = useCallback((item: Item, source: { category: Category; houseIndex: number } | "inventory", category: Category, houseIndex: number) => {
    if (item.category !== category) return;

    setGrid(prev => {
      const newGrid = { ...prev };
      
      if (source !== "inventory" && source) {
        newGrid[source.category] = [...newGrid[source.category]];
        newGrid[source.category][source.houseIndex] = { item: null, isCorrect: null };
      }

      const existingItem = newGrid[category][houseIndex].item;
      
      newGrid[category] = [...newGrid[category]];
      newGrid[category][houseIndex] = { item, isCorrect: null };

      if (existingItem) {
        setInventory(inv => [...inv, existingItem]);
      }

      return newGrid;
    });

    if (source === "inventory") {
      setInventory(inv => inv.filter(i => i.id !== item.id));
    }

    setMoves(m => m + 1);
  }, []);

  const handleDrop = useCallback((category: Category, houseIndex: number) => {
    if (!draggedItem) return;
    placeItem(draggedItem, dragSource!, category, houseIndex);
    handleDragEnd();
  }, [draggedItem, dragSource, placeItem, handleDragEnd]);

  const handleCellClick = useCallback((category: Category, houseIndex: number) => {
    const cell = grid[category][houseIndex];
    
    if (selectedItem && selectedItem.category === category) {
      placeItem(selectedItem, selectedSource!, category, houseIndex);
      setSelectedItem(null);
      setSelectedSource(null);
    } else if (cell.item) {
      handleSelectItem(cell.item, { category, houseIndex });
    }
  }, [grid, selectedItem, selectedSource, placeItem, handleSelectItem]);

  const handleRemoveFromGrid = useCallback((category: Category, houseIndex: number, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    const item = grid[category][houseIndex].item;
    if (!item) return;

    setGrid(prev => {
      const newGrid = { ...prev };
      newGrid[category] = [...newGrid[category]];
      newGrid[category][houseIndex] = { item: null, isCorrect: null };
      return newGrid;
    });

    setInventory(inv => [...inv, item]);
    setMoves(m => m + 1);
    setSelectedItem(null);
    setSelectedSource(null);
  }, [grid]);

  const checkAnswers = useCallback(() => {
    let allCorrect = true;
    let filledCells = 0;

    setGrid(prev => {
      const newGrid = { ...prev };

      CATEGORIES.forEach(({ key: category }) => {
        newGrid[category] = prev[category].map((cell, houseIndex) => {
          if (!cell.item) return { ...cell, isCorrect: null };
          
          filledCells++;
          const isCorrect = SOLUTION[houseIndex as HouseIndex][category] === cell.item.id;
          
          if (!isCorrect) {
            allCorrect = false;
            setShakeCell(`${category}-${houseIndex}`);
            setTimeout(() => setShakeCell(null), 500);
          }
          
          return { ...cell, isCorrect };
        });
      });

      return newGrid;
    });

    if (allCorrect && filledCells === 25) {
      setIsComplete(true);
      const timeTaken = Math.floor((Date.now() - startTime) / 1000);
      onComplete?.(moves, timeTaken);
    }
  }, [moves, onComplete, startTime]);

  const resetPuzzle = useCallback(() => {
    setGrid(createEmptyGrid());
    setInventory([...ITEMS]);
    setMoves(0);
    setIsComplete(false);
    setSelectedItem(null);
    setSelectedSource(null);
    setDoneClues(new Set());
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const toggleClueDone = useCallback((index: number) => {
    setDoneClues(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  }, []);

  const handleClueDragStart = useCallback((index: number) => {
    setDraggedClue(index);
  }, []);

  const handleClueDragEnd = useCallback(() => {
    setDraggedClue(null);
  }, []);

  const handleDropOnDoneZone = useCallback(() => {
    if (draggedClue !== null) {
      setDoneClues(prev => {
        const newSet = new Set(prev);
        newSet.add(draggedClue);
        return newSet;
      });
      setDraggedClue(null);
    }
  }, [draggedClue]);

  const getItemsByCategory = (category: Category) => 
    inventory.filter(item => item.category === category);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const timeTaken = Math.floor((Date.now() - startTime) / 1000);

  const isItemSelected = (item: Item, source: { category: Category; houseIndex: number } | "inventory") => {
    if (!selectedItem) return false;
    if (selectedItem.id !== item.id) return false;
    if (source === "inventory" && selectedSource === "inventory") return true;
    if (source !== "inventory" && selectedSource !== "inventory" && 
        source.category === selectedSource?.category && 
        source.houseIndex === selectedSource?.houseIndex) return true;
    return false;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-100 via-orange-50 to-rose-100">
      <div className="sticky top-0 z-20 bg-gradient-to-r from-rose-500 via-amber-500 to-teal-500 p-3 shadow-lg">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <Button 
            variant="ghost" 
            onClick={onBack}
            className="text-white hover:bg-white/20"
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back
          </Button>
          
          <h1 className="text-xl md:text-2xl font-bold text-white text-center">
            Who Owns the Galjoen?
          </h1>
          
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowClues(!showClues)}
              className="text-white hover:bg-white/20 md:hidden"
              data-testid="button-toggle-clues"
            >
              <HelpCircle className="w-5 h-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={resetPuzzle}
              className="text-white hover:bg-white/20"
              data-testid="button-reset"
            >
              <RotateCcw className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      {selectedItem && (
        <div className="sticky top-14 z-10 bg-amber-200 border-b-2 border-amber-400 p-2 text-center text-sm font-medium text-amber-800">
          Selected: {selectedItem.emoji} {selectedItem.label} - Tap a {selectedItem.category} cell to place
        </div>
      )}

      <div className="max-w-7xl mx-auto p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <Card className="p-4 bg-white/80 backdrop-blur shadow-xl">
              <div className="flex justify-between items-center mb-4">
                <div className="text-sm font-medium text-gray-600">
                  Moves: <span className="text-rose-600 font-bold">{moves}</span>
                </div>
                <div className="text-sm font-medium text-gray-600">
                  Time: <span className="text-teal-600 font-bold">{formatTime(timeTaken)}</span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <div className="min-w-[600px]">
                  <div className="grid grid-cols-6 gap-1 mb-2">
                    <div className="p-2 font-bold text-gray-700 text-sm"></div>
                    {[1, 2, 3, 4, 5].map(num => (
                      <div 
                        key={num}
                        className={`p-2 text-center font-bold text-white rounded-t-lg ${HOUSE_HEADER_STYLES[num - 1].split(' ')[0]} border-2 ${HOUSE_HEADER_STYLES[num - 1].split(' ')[1]}`}
                      >
                        House {num}
                      </div>
                    ))}
                  </div>

                  {CATEGORIES.map(({ key: category, label }) => (
                    <div key={category} className="grid grid-cols-6 gap-1 mb-1">
                      <div className="p-2 font-semibold text-gray-700 text-sm flex items-center bg-gray-100 rounded-l">
                        {label}
                      </div>
                      {[0, 1, 2, 3, 4].map(houseIndex => {
                        const cell = grid[category][houseIndex];
                        const cellKey = `${category}-${houseIndex}`;
                        const isShaking = shakeCell === cellKey;
                        const isCellSelected = cell.item && isItemSelected(cell.item, { category, houseIndex });
                        const canPlace = selectedItem && selectedItem.category === category;
                        
                        return (
                          <div
                            key={cellKey}
                            onClick={() => handleCellClick(category, houseIndex)}
                            className={`
                              relative min-h-[60px] border-2 rounded flex items-center justify-center
                              transition-all duration-200 cursor-pointer
                              ${cell.isCorrect === true ? 'bg-green-100 border-green-500' : ''}
                              ${cell.isCorrect === false ? 'bg-red-100 border-red-400' : ''}
                              ${cell.isCorrect === null && !isCellSelected && !canPlace ? 'bg-white border-gray-200 hover:border-amber-400' : ''}
                              ${isCellSelected ? 'bg-amber-100 border-amber-500 ring-2 ring-amber-400' : ''}
                              ${canPlace && !cell.item ? 'bg-amber-50 border-amber-300 ring-1 ring-amber-300' : ''}
                              ${isShaking ? 'animate-shake' : ''}
                            `}
                            onDragOver={(e) => {
                              e.preventDefault();
                              if (draggedItem?.category === category) {
                                e.currentTarget.classList.add('ring-2', 'ring-amber-400');
                              }
                            }}
                            onDragLeave={(e) => {
                              e.currentTarget.classList.remove('ring-2', 'ring-amber-400');
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              e.currentTarget.classList.remove('ring-2', 'ring-amber-400');
                              handleDrop(category, houseIndex);
                            }}
                            data-testid={`cell-${category}-${houseIndex}`}
                          >
                            {cell.item ? (
                              <div
                                draggable
                                onDragStart={() => handleDragStart(cell.item!, { category, houseIndex })}
                                onDragEnd={handleDragEnd}
                                className="flex flex-col items-center cursor-pointer p-1 group"
                              >
                                <span className="text-2xl">{cell.item.emoji}</span>
                                <span className="text-[10px] text-gray-600 text-center leading-tight">
                                  {cell.item.label}
                                </span>
                                <button
                                  onClick={(e) => handleRemoveFromGrid(category, houseIndex, e)}
                                  className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity flex items-center justify-center"
                                  data-testid={`remove-${category}-${houseIndex}`}
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            ) : (
                              <span className={`text-xs ${canPlace ? 'text-amber-500' : 'text-gray-300'}`}>
                                {canPlace ? 'Tap here' : 'Drop here'}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex justify-center">
                <Button
                  onClick={checkAnswers}
                  className="bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white px-8"
                  data-testid="button-check-answers"
                >
                  <CheckCircle className="w-5 h-5 mr-2" />
                  Check Answers
                </Button>
              </div>
            </Card>

            <Card className="mt-3 p-3 bg-white/80 backdrop-blur shadow-xl overflow-hidden">
              <h3 className="font-bold text-gray-700 mb-2 text-sm">
                Inventory 
                <span className="text-xs font-normal text-gray-500 ml-1">
                  (tap to select)
                </span>
              </h3>
              
              <div className="space-y-2 max-w-full overflow-x-hidden">
                {CATEGORIES.map(({ key: category, label }) => {
                  const items = getItemsByCategory(category);
                  if (items.length === 0) return null;
                  
                  return (
                    <div key={category}>
                      <div className="text-[10px] font-semibold text-gray-500 mb-1">{label}</div>
                      <div className="flex flex-wrap gap-1">
                        {items.map(item => {
                          const isSelected = isItemSelected(item, "inventory");
                          return (
                            <div
                              key={item.id}
                              draggable
                              onClick={() => handleSelectItem(item, "inventory")}
                              onDragStart={() => handleDragStart(item, "inventory")}
                              onDragEnd={handleDragEnd}
                              className={`
                                flex flex-col items-center p-1 rounded border cursor-pointer
                                transition-all duration-150 select-none min-w-0
                                ${isSelected 
                                  ? 'bg-amber-100 border-amber-500 ring-1 ring-amber-400' 
                                  : 'bg-white hover:bg-amber-50 border-gray-200'
                                }
                                ${draggedItem?.id === item.id ? 'opacity-50' : ''}
                              `}
                              data-testid={`inventory-${item.id}`}
                            >
                              <span className="text-base leading-none">{item.emoji}</span>
                              <span className="text-[8px] text-gray-600 text-center leading-tight truncate max-w-[40px]">
                                {item.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
              
              {inventory.length === 0 && (
                <div className="text-center text-gray-400 py-2 text-sm">
                  All items placed!
                </div>
              )}
            </Card>
          </div>

          <div className={`lg:w-80 ${showClues ? 'block' : 'hidden'} lg:block`}>
            <Card className="p-4 bg-gradient-to-b from-amber-50 to-orange-50 shadow-xl sticky top-20">
              <h3 className="font-bold text-amber-800 mb-3 flex items-center gap-2">
                <HelpCircle className="w-5 h-5" />
                Clues
                <span className="text-xs font-normal text-amber-600 ml-auto">
                  {doneClues.size}/{CLUES.length} done
                </span>
              </h3>
              
              <div 
                className={`mb-3 p-3 border-2 border-dashed rounded-lg transition-all ${
                  draggedClue !== null 
                    ? 'border-green-500 bg-green-50' 
                    : 'border-gray-300 bg-gray-50'
                }`}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.currentTarget.classList.add('border-green-500', 'bg-green-100');
                }}
                onDragLeave={(e) => {
                  e.currentTarget.classList.remove('border-green-500', 'bg-green-100');
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.currentTarget.classList.remove('border-green-500', 'bg-green-100');
                  handleDropOnDoneZone();
                }}
                data-testid="done-zone"
              >
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Check className="w-4 h-4" />
                  <span>Drop clues here when done</span>
                </div>
              </div>

              <div className="max-h-[40vh] overflow-y-auto pr-2 space-y-2">
                {CLUES.map((clue, index) => {
                  const isDone = doneClues.has(index);
                  if (isDone) return null;
                  
                  return (
                    <div 
                      key={index}
                      draggable
                      onDragStart={() => handleClueDragStart(index)}
                      onDragEnd={handleClueDragEnd}
                      onClick={() => toggleClueDone(index)}
                      className={`text-sm text-gray-700 p-2 bg-white/60 rounded border-l-4 border-amber-400 cursor-pointer hover:bg-amber-50 transition-all ${
                        draggedClue === index ? 'opacity-50' : ''
                      }`}
                      data-testid={`clue-${index}`}
                    >
                      {clue}
                    </div>
                  );
                })}
              </div>
              
              {doneClues.size > 0 && (
                <div className="mt-3 pt-3 border-t border-amber-200">
                  <div className="text-xs font-semibold text-green-700 mb-2 flex items-center gap-1">
                    <Check className="w-3 h-3" />
                    Completed Clues
                  </div>
                  <div className="max-h-[20vh] overflow-y-auto pr-2 space-y-1">
                    {CLUES.map((clue, index) => {
                      if (!doneClues.has(index)) return null;
                      
                      return (
                        <div 
                          key={index}
                          onClick={() => toggleClueDone(index)}
                          className="text-xs text-gray-500 p-2 bg-green-50 rounded border-l-4 border-green-400 cursor-pointer hover:bg-green-100 line-through"
                          data-testid={`clue-done-${index}`}
                        >
                          {clue}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>

      {isComplete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="p-8 bg-white max-w-md text-center animate-in zoom-in-95">
            <div className="text-6xl mb-4">🐟</div>
            <h2 className="text-2xl font-bold text-teal-600 mb-2">
              Sharp Sharp!
            </h2>
            <p className="text-gray-600 mb-4">
              You found the Galjoen owner!
              <br />
              The <strong>Taxi Driver</strong> in the <strong>Red house</strong> owns the Galjoen.
            </p>
            <div className="flex justify-center gap-4 text-sm text-gray-500 mb-6">
              <div>Moves: <span className="font-bold text-rose-600">{moves}</span></div>
              <div>Time: <span className="font-bold text-teal-600">{formatTime(timeTaken)}</span></div>
            </div>
            <div className="flex gap-3 justify-center">
              <Button onClick={resetPuzzle} variant="outline" data-testid="button-play-again">
                Play Again
              </Button>
              <Button onClick={onBack} data-testid="button-back-to-puzzles">
                Back to Puzzles
              </Button>
            </div>
          </Card>
        </div>
      )}

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-4px); }
          20%, 40%, 60%, 80% { transform: translateX(4px); }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </div>
  );
}

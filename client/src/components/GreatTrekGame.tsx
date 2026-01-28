import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { ArrowLeft, RotateCcw, MapPin, Package, Truck, ChevronRight, HelpCircle, Trophy, Award, Medal } from "lucide-react";

interface Camp {
  id: number;
  km: number;
  name: string;
  description: string;
  stock: number;
  isStart?: boolean;
  isEnd?: boolean;
}

interface Wagon {
  locationId: number;
  cargo: number;
  maxCapacity: number;
}

interface GreatTrekGameProps {
  onBack: () => void;
  onComplete: (bagsDelivered: number) => void;
}

const initialCamps: Camp[] = [
  { 
    id: 0, 
    km: 0, 
    name: "The Farm", 
    description: "Your journey begins here.",
    stock: 3000, 
    isStart: true 
  },
  { 
    id: 1, 
    km: 200, 
    name: "Bushman's River", 
    description: "A good place to water the oxen.",
    stock: 0 
  },
  { 
    id: 2, 
    km: 350, 
    name: "Giant's Castle", 
    description: "The peaks loom high above.",
    stock: 0 
  },
  { 
    id: 3, 
    km: 533, 
    name: "Spion Kop", 
    description: "A strategic vantage point.",
    stock: 0 
  },
  { 
    id: 4, 
    km: 650, 
    name: "Tugela Ferry", 
    description: "The river runs deep here.",
    stock: 0 
  },
  { 
    id: 5, 
    km: 850, 
    name: "Valley of 1000 Hills", 
    description: "Almost at the coast.",
    stock: 0 
  },
  { 
    id: 6, 
    km: 1000, 
    name: "Port Natal", 
    description: "The settlement! You have arrived.",
    stock: 0, 
    isEnd: true 
  }
];

export default function GreatTrekGame({ onBack, onComplete }: GreatTrekGameProps) {
  const [camps, setCamps] = useState<Camp[]>(initialCamps);
  const [wagon, setWagon] = useState<Wagon>({ locationId: 0, cargo: 0, maxCapacity: 1000 });
  const [feedback, setFeedback] = useState("Welcome to the Great Trek! Load your wagon and begin.");
  const [gameOver, setGameOver] = useState(false);
  const [showInstructions, setShowInstructions] = useState(true);
  const [sliderValue, setSliderValue] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [moveCount, setMoveCount] = useState(0);

  const currentCamp = camps.find(c => c.id === wagon.locationId)!;
  const isVictory = wagon.locationId === 6;
  const isStranded = wagon.cargo === 0 && currentCamp.stock === 0 && wagon.locationId !== 6;

  const getMedal = (bags: number): { type: string; color: string; icon: typeof Trophy } | null => {
    if (bags >= 533) return { type: "Gold", color: "text-yellow-500", icon: Trophy };
    if (bags >= 300) return { type: "Silver", color: "text-gray-400", icon: Award };
    if (bags >= 1) return { type: "Bronze", color: "text-amber-600", icon: Medal };
    return null;
  };

  const handleTravel = useCallback((destinationId: number) => {
    const destination = camps.find(c => c.id === destinationId)!;
    const distance = Math.abs(destination.km - currentCamp.km);
    const cost = distance;

    if (wagon.cargo < cost) {
      setFeedback(`Too far! You need ${cost} bags of feed, but only have ${wagon.cargo}.`);
      return;
    }

    setIsAnimating(true);
    setMoveCount(prev => prev + 1);
    
    setTimeout(() => {
      setWagon(prev => ({
        ...prev,
        locationId: destinationId,
        cargo: prev.cargo - cost
      }));
      setFeedback(`Trek successful! The oxen ate ${cost} bags. (${distance}km traveled)`);
      setSliderValue(0);
      setIsAnimating(false);
    }, 800);
  }, [camps, currentCamp, wagon.cargo]);

  const handleLoadUnload = useCallback((newCargoAmount: number) => {
    const diff = newCargoAmount - wagon.cargo;
    
    if (diff > 0) {
      if (currentCamp.stock < diff) {
        setFeedback("Not enough bags at this camp!");
        return;
      }
      setCamps(prev => prev.map(c => 
        c.id === currentCamp.id ? { ...c, stock: c.stock - diff } : c
      ));
      setWagon(prev => ({ ...prev, cargo: newCargoAmount }));
      setFeedback(`Loaded ${diff} bags onto the wagon.`);
    } else if (diff < 0) {
      setCamps(prev => prev.map(c => 
        c.id === currentCamp.id ? { ...c, stock: c.stock + Math.abs(diff) } : c
      ));
      setWagon(prev => ({ ...prev, cargo: newCargoAmount }));
      setFeedback(`Unloaded ${Math.abs(diff)} bags at ${currentCamp.name}.`);
    }
  }, [wagon.cargo, currentCamp]);

  const resetGame = useCallback(() => {
    setCamps(initialCamps);
    setWagon({ locationId: 0, cargo: 0, maxCapacity: 1000 });
    setFeedback("Trek reset! Load your wagon and try again.");
    setGameOver(false);
    setSliderValue(0);
    setMoveCount(0);
  }, []);

  const getAdjacentCamps = useCallback(() => {
    const current = wagon.locationId;
    const adjacent: Camp[] = [];
    if (current > 0) adjacent.push(camps[current - 1]);
    if (current < camps.length - 1) adjacent.push(camps[current + 1]);
    return adjacent;
  }, [wagon.locationId, camps]);

  const getTravelCost = useCallback((destinationId: number) => {
    const destination = camps.find(c => c.id === destinationId)!;
    return Math.abs(destination.km - currentCamp.km);
  }, [camps, currentCamp]);

  const maxLoadable = Math.min(currentCamp.stock + wagon.cargo, wagon.maxCapacity);

  if (showInstructions) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-900 via-orange-800 to-amber-900 p-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-white hover:bg-white/20"
              onClick={onBack}
              data-testid="button-back"
            >
              <ArrowLeft className="w-6 h-6" />
            </Button>
            <h1 className="text-2xl font-bold text-white font-display">The Great Trek</h1>
          </div>

          <Card className="bg-white/95">
            <CardContent className="p-6 space-y-4">
              <div className="text-center mb-4">
                <span className="text-4xl">🐂</span>
                <h2 className="text-xl font-bold text-gray-800 mt-2">The Great Trek - 1838</h2>
                <p className="text-gray-600">Cross the Drakensberg Mountains</p>
              </div>

              <div className="space-y-3 text-gray-700">
                <div className="flex gap-3 items-start">
                  <MapPin className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
                  <p><strong>Goal:</strong> Transport as many bags of mielies (corn) as possible from The Farm to Port Natal (1,000 km away).</p>
                </div>
                <div className="flex gap-3 items-start">
                  <Truck className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
                  <p><strong>Wagon Capacity:</strong> Your ox wagon can carry a maximum of 1,000 bags at a time.</p>
                </div>
                <div className="flex gap-3 items-start">
                  <Package className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
                  <p><strong>Oxen Hunger:</strong> The oxen eat 1 bag per km traveled. No food = no movement!</p>
                </div>
                <div className="flex gap-3 items-start">
                  <span className="text-amber-600 mt-0.5 shrink-0">📦</span>
                  <p><strong>Starting Supply:</strong> You have 3,000 bags of mielies at The Farm.</p>
                </div>
              </div>

              <div className="bg-amber-50 p-4 rounded-lg">
                <h3 className="font-bold text-amber-800 mb-2">Strategy Tips</h3>
                <ul className="text-sm text-amber-700 space-y-1">
                  <li>• You can drop bags at camps along the way to pick up later</li>
                  <li>• Multiple trips may be necessary</li>
                  <li>• Choose your depot locations wisely!</li>
                </ul>
              </div>

              <div className="bg-gray-100 p-4 rounded-lg">
                <h3 className="font-bold text-gray-800 mb-2">Medals</h3>
                <div className="flex justify-around text-sm">
                  <div className="text-center">
                    <Trophy className="w-6 h-6 text-yellow-500 mx-auto" />
                    <p className="font-medium">Gold: 533+</p>
                  </div>
                  <div className="text-center">
                    <Award className="w-6 h-6 text-gray-400 mx-auto" />
                    <p className="font-medium">Silver: 300-532</p>
                  </div>
                  <div className="text-center">
                    <Medal className="w-6 h-6 text-amber-600 mx-auto" />
                    <p className="font-medium">Bronze: 1-299</p>
                  </div>
                </div>
              </div>

              <Button 
                className="w-full bg-amber-600 hover:bg-amber-700"
                onClick={() => setShowInstructions(false)}
                data-testid="button-start-trek"
              >
                Begin the Trek
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (isVictory) {
    const bagsDelivered = camps[6].stock + wagon.cargo;
    const medal = getMedal(bagsDelivered);
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-900 via-emerald-800 to-green-900 p-4 flex items-center justify-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-md w-full"
        >
          <Card className="bg-white/95">
            <CardContent className="p-8 text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                className="text-6xl mb-4"
              >
                {medal ? <medal.icon className={`w-20 h-20 mx-auto ${medal.color}`} /> : "🏕️"}
              </motion.div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">You've Arrived at Port Natal!</h2>
              <p className="text-gray-600 mb-4">The Great Trek is complete!</p>
              
              <div className="bg-green-50 p-4 rounded-lg mb-4">
                <p className="text-3xl font-bold text-green-700">{bagsDelivered} bags</p>
                <p className="text-green-600">delivered to the settlement</p>
                {medal && (
                  <p className={`font-bold ${medal.color} mt-2`}>{medal.type} Medal!</p>
                )}
              </div>

              <p className="text-sm text-gray-500 mb-4">Completed in {moveCount} moves</p>

              <div className="space-y-2">
                <Button 
                  className="w-full bg-green-600 hover:bg-green-700"
                  onClick={() => {
                    onComplete(bagsDelivered);
                    onBack();
                  }}
                  data-testid="button-complete"
                >
                  Complete Puzzle
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={resetGame}
                  data-testid="button-try-again"
                >
                  Try for More Bags
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  if (isStranded) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-900 via-orange-900 to-red-900 p-4 flex items-center justify-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-md w-full"
        >
          <Card className="bg-white/95">
            <CardContent className="p-8 text-center">
              <div className="text-6xl mb-4">😵</div>
              <h2 className="text-2xl font-bold text-red-700 mb-2">Ag Nee!</h2>
              <p className="text-gray-600 mb-4">You are stranded in the veld. The oxen have refused to move.</p>
              
              <div className="bg-amber-50 p-4 rounded-lg mb-4 text-left">
                <p className="text-sm text-amber-800">
                  <strong>Hint:</strong> Maybe try to push the oxen further before your first stop? 
                  The Bushman's River (200km) looks like a better depot than Giant's Castle (350km).
                </p>
              </div>

              <div className="space-y-2">
                <Button 
                  className="w-full bg-amber-600 hover:bg-amber-700"
                  onClick={resetGame}
                  data-testid="button-restart"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Restart Trek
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
    <div className="min-h-screen bg-gradient-to-br from-amber-900 via-orange-800 to-amber-900 p-4">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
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
              <h1 className="text-xl font-bold text-white font-display">The Great Trek</h1>
              <p className="text-amber-200 text-sm">Moves: {moveCount}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-white hover:bg-white/20"
              onClick={() => setShowInstructions(true)}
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

        <Card className="bg-white/95 mb-4">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🐂</span>
                <div>
                  <p className="font-bold text-gray-800">{currentCamp.name}</p>
                  <p className="text-xs text-gray-500">{currentCamp.description}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Distance: {currentCamp.km} km</p>
                <p className="text-xs text-gray-500">{1000 - currentCamp.km} km remaining</p>
              </div>
            </div>
            
            <div className="bg-amber-50 p-3 rounded-lg">
              <p className="text-sm text-amber-800">{feedback}</p>
            </div>
          </CardContent>
        </Card>

        <div className="relative mb-6 overflow-x-auto pb-2">
          <div className="flex items-center min-w-max px-2">
            {camps.map((camp, index) => {
              const isHere = wagon.locationId === camp.id;
              const distanceFromPrev = index > 0 ? camp.km - camps[index - 1].km : 0;
              
              return (
                <div key={camp.id} className="flex items-center">
                  {index > 0 && (
                    <div className="relative">
                      <div className="w-16 sm:w-20 h-1 bg-amber-300" />
                      <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-xs text-amber-200 whitespace-nowrap">
                        {distanceFromPrev}km
                      </span>
                    </div>
                  )}
                  <motion.div 
                    className={`relative flex flex-col items-center ${isHere ? 'z-10' : ''}`}
                    animate={isHere && isAnimating ? { y: [0, -10, 0] } : {}}
                  >
                    <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center ${
                      isHere 
                        ? 'bg-amber-500 ring-4 ring-amber-300' 
                        : camp.stock > 0 
                          ? 'bg-green-500' 
                          : 'bg-gray-400'
                    }`}>
                      {isHere ? (
                        <span className="text-xl">🐂</span>
                      ) : camp.isEnd ? (
                        <span className="text-xl">🏠</span>
                      ) : (
                        <MapPin className="w-5 h-5 text-white" />
                      )}
                    </div>
                    <p className="text-xs text-white mt-1 text-center max-w-16 sm:max-w-20 truncate">{camp.name}</p>
                    {camp.stock > 0 && (
                      <span className="text-xs bg-green-500 text-white px-1.5 py-0.5 rounded-full mt-1">
                        {camp.stock}
                      </span>
                    )}
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Card className="bg-white/95">
            <CardContent className="p-4">
              <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                <Truck className="w-5 h-5 text-amber-600" />
                Wagon Status
              </h3>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Cargo:</span>
                  <span className="font-bold text-amber-700">{wagon.cargo} / {wagon.maxCapacity} bags</span>
                </div>
                <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-amber-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${(wagon.cargo / wagon.maxCapacity) * 100}%` }}
                  />
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">Camp Stock:</span>
                  <span className="font-medium text-green-700">{currentCamp.stock} bags</span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t">
                <p className="text-sm text-gray-600 mb-2">Load/Unload:</p>
                <Slider
                  value={[wagon.cargo]}
                  min={0}
                  max={maxLoadable}
                  step={1}
                  onValueChange={(value) => setSliderValue(value[0])}
                  onValueCommit={(value) => handleLoadUnload(value[0])}
                  className="mb-2"
                  data-testid="slider-cargo"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Empty</span>
                  <span>Full ({maxLoadable} max)</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/95">
            <CardContent className="p-4">
              <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-amber-600" />
                Travel
              </h3>
              
              <div className="space-y-2">
                {getAdjacentCamps().map(camp => {
                  const cost = getTravelCost(camp.id);
                  const canAfford = wagon.cargo >= cost;
                  const direction = camp.id > wagon.locationId ? "forward" : "back";
                  
                  return (
                    <Button
                      key={camp.id}
                      className={`w-full justify-between ${
                        canAfford 
                          ? direction === "forward"
                            ? "bg-green-600 hover:bg-green-700"
                            : "bg-blue-600 hover:bg-blue-700"
                          : "bg-gray-400"
                      }`}
                      onClick={() => handleTravel(camp.id)}
                      disabled={!canAfford || isAnimating}
                      data-testid={`button-travel-${camp.id}`}
                    >
                      <span className="flex items-center gap-2">
                        {direction === "forward" ? (
                          <ChevronRight className="w-4 h-4" />
                        ) : (
                          <ArrowLeft className="w-4 h-4" />
                        )}
                        {camp.name}
                      </span>
                      <span className="text-sm opacity-90">
                        {cost} bags ({Math.abs(camp.km - currentCamp.km)}km)
                      </span>
                    </Button>
                  );
                })}
              </div>

              {wagon.locationId === 6 && wagon.cargo > 0 && (
                <div className="mt-4 p-3 bg-green-50 rounded-lg">
                  <p className="text-sm text-green-700">
                    You can unload your final cargo here, or travel back for more bags!
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="bg-white/10 mt-4">
          <CardContent className="p-3">
            <div className="flex justify-between text-white text-sm">
              <span>Total at Port Natal:</span>
              <span className="font-bold">{camps[6].stock} bags</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

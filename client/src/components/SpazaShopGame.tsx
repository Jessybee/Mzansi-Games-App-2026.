import { useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Scale, RotateCcw, CheckCircle, XCircle, HelpCircle, ShoppingBag } from "lucide-react";
import maizeBagImg from "@assets/whitestarmaize_1769428464994.png";

type GamePhase = 'input' | 'testing' | 'success' | 'failed';

interface Customer {
  name: string;
  emoji: string;
  greeting: string;
  successMessage: string;
  failMessage: string;
}

const customers: Customer[] = [
  { name: "Gogo", emoji: "👵🏾", greeting: "Sawubona! I need", successMessage: "Ngiyabonga, my child!", failMessage: "Haibo! Gogo walked away disappointed..." },
  { name: "Tata", emoji: "👴🏾", greeting: "Sharp sharp! Give me", successMessage: "Eish, you're a good one!", failMessage: "Tata shook his head and left..." },
  { name: "Sisi", emoji: "👩🏾", greeting: "Heita! Can I get", successMessage: "Sharp! You're the best!", failMessage: "Sisi clicked her tongue and walked out..." },
  { name: "Bhuti", emoji: "👨🏾", greeting: "Aweh my bru! Hook me up with", successMessage: "Lekker, thanks boss!", failMessage: "Bhuti wasn't happy at all..." },
  { name: "Mama", emoji: "👩🏾‍🦱", greeting: "Hello there! I need exactly", successMessage: "Dankie! My family will eat well!", failMessage: "Mama went to the other spaza..." },
  { name: "Malume", emoji: "👨🏾‍🦳", greeting: "Yebo! Can you measure me", successMessage: "You know your business, nephew!", failMessage: "Malume said he'll try next door..." },
  { name: "Auntie", emoji: "👩🏾‍🦳", greeting: "Thobela! Please give me", successMessage: "Ke a leboga! You're so clever!", failMessage: "Auntie wasn't impressed..." },
  { name: "The Schoolboy", emoji: "👦🏾", greeting: "Dumelang! Ma sent me for", successMessage: "Thanks, I'll tell Ma you're the best!", failMessage: "The boy ran home empty-handed..." },
  { name: "The Student", emoji: "👧🏾", greeting: "Hello! I need exactly", successMessage: "Perfect! Now I can make pap!", failMessage: "The student went home disappointed..." },
  { name: "Bab'uMkhize", emoji: "👨🏿", greeting: "Sanibonani! I require", successMessage: "Excellent service! I'll be back!", failMessage: "Bab'uMkhize took his business elsewhere..." },
];

interface SpazaShopGameProps {
  onBack: () => void;
  onComplete?: () => void;
}

const validateSpazaWeights = (weights: number[]): { success: boolean; failedAt?: number } => {
  const sorted = [...weights].sort((a, b) => a - b);
  const maxReach = 40;
  
  for (let t = 1; t <= maxReach; t++) {
    if (!canFormTarget(t, sorted)) {
      return { success: false, failedAt: t };
    }
  }
  return { success: true };
};

const canFormTarget = (target: number, availableWeights: number[]): boolean => {
  if (target === 0) return true;
  if (availableWeights.length === 0) return false;

  const currentWeight = availableWeights[0];
  const remaining = availableWeights.slice(1);

  return (
    canFormTarget(target - currentWeight, remaining) ||
    canFormTarget(target + currentWeight, remaining) ||
    canFormTarget(target, remaining)
  );
};

const getRandomCustomer = (): Customer => {
  return customers[Math.floor(Math.random() * customers.length)];
};

export default function SpazaShopGame({ onBack, onComplete }: SpazaShopGameProps) {
  const [gamePhase, setGamePhase] = useState<GamePhase>('input');
  const [bagWeights, setBagWeights] = useState<string[]>(['', '', '', '']);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [customerRequest, setCustomerRequest] = useState(1);
  const [currentCustomer, setCurrentCustomer] = useState<Customer>(getRandomCustomer());
  const [leftPanBags, setLeftPanBags] = useState<number[]>([]);
  const [rightPanBags, setRightPanBags] = useState<number[]>([]);
  const [successfulMeasurements, setSuccessfulMeasurements] = useState<number[]>([]);
  const [showInstructions, setShowInstructions] = useState(false);
  const [failedAt, setFailedAt] = useState<number | null>(null);
  const [failedCustomer, setFailedCustomer] = useState<Customer | null>(null);

  const parsedWeights = useMemo(() => {
    return bagWeights.map(w => parseInt(w) || 0).filter(w => w > 0);
  }, [bagWeights]);

  const tableBags = useMemo(() => {
    return parsedWeights.filter((_, i) => 
      !leftPanBags.includes(i) && !rightPanBags.includes(i)
    );
  }, [parsedWeights, leftPanBags, rightPanBags]);

  const leftPanTotal = useMemo(() => {
    return leftPanBags.reduce((sum, i) => sum + (parsedWeights[i] || 0), 0);
  }, [leftPanBags, parsedWeights]);

  const rightPanTotal = useMemo(() => {
    return rightPanBags.reduce((sum, i) => sum + (parsedWeights[i] || 0), 0);
  }, [rightPanBags, parsedWeights]);

  const scaleBalance = useMemo(() => {
    return rightPanTotal - (leftPanTotal + customerRequest);
  }, [rightPanTotal, leftPanTotal, customerRequest]);

  const isBalanced = scaleBalance === 0;

  const handleBagWeightChange = (index: number, value: string) => {
    const numValue = value.replace(/[^0-9]/g, '');
    const newWeights = [...bagWeights];
    newWeights[index] = numValue;
    setBagWeights(newWeights);
    setValidationError(null);
  };

  const handleSubmitWeights = useCallback(() => {
    const weights = bagWeights.map(w => parseInt(w) || 0);
    
    if (weights.some(w => w <= 0)) {
      setValidationError("All bags must have a weight greater than 0");
      return;
    }
    
    if (new Set(weights).size !== 4) {
      setValidationError("All bag weights must be different");
      return;
    }
    
    if (weights.some(w => w > 40)) {
      setValidationError("No bag can be heavier than 40kg");
      return;
    }

    const result = validateSpazaWeights(weights);
    
    if (result.success) {
      setGamePhase('testing');
      setCustomerRequest(Math.floor(Math.random() * 40) + 1);
      setCurrentCustomer(getRandomCustomer());
    } else {
      setFailedAt(result.failedAt || 1);
      const failCust = getRandomCustomer();
      setFailedCustomer(failCust);
      setGamePhase('failed');
    }
  }, [bagWeights]);

  const moveBagToLeftPan = useCallback((bagIndex: number) => {
    setRightPanBags(prev => prev.filter(i => i !== bagIndex));
    if (!leftPanBags.includes(bagIndex)) {
      setLeftPanBags(prev => [...prev, bagIndex]);
    }
  }, [leftPanBags]);

  const moveBagToRightPan = useCallback((bagIndex: number) => {
    setLeftPanBags(prev => prev.filter(i => i !== bagIndex));
    if (!rightPanBags.includes(bagIndex)) {
      setRightPanBags(prev => [...prev, bagIndex]);
    }
  }, [rightPanBags]);

  const moveBagToTable = useCallback((bagIndex: number) => {
    setLeftPanBags(prev => prev.filter(i => i !== bagIndex));
    setRightPanBags(prev => prev.filter(i => i !== bagIndex));
  }, []);

  const confirmMeasurement = useCallback(() => {
    if (isBalanced) {
      const newSuccessful = [...successfulMeasurements, customerRequest];
      setSuccessfulMeasurements(newSuccessful);
      
      if (newSuccessful.length >= 5) {
        setGamePhase('success');
        onComplete?.();
      } else {
        let nextRequest: number;
        do {
          nextRequest = Math.floor(Math.random() * 40) + 1;
        } while (newSuccessful.includes(nextRequest));
        
        setCustomerRequest(nextRequest);
        setCurrentCustomer(getRandomCustomer());
        setLeftPanBags([]);
        setRightPanBags([]);
      }
    }
  }, [isBalanced, successfulMeasurements, customerRequest]);

  const resetGame = useCallback(() => {
    setGamePhase('input');
    setBagWeights(['', '', '', '']);
    setValidationError(null);
    setCustomerRequest(1);
    setCurrentCustomer(getRandomCustomer());
    setLeftPanBags([]);
    setRightPanBags([]);
    setSuccessfulMeasurements([]);
    setFailedAt(null);
    setFailedCustomer(null);
  }, []);

  const getScaleRotation = () => {
    if (scaleBalance === 0) return 0;
    return Math.max(-15, Math.min(15, scaleBalance * 2));
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-900 via-amber-800 to-orange-900 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="ghost"
            onClick={onBack}
            className="text-white hover-elevate"
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back
          </Button>
          
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowInstructions(!showInstructions)}
              className="text-white hover-elevate"
              data-testid="button-help"
            >
              <HelpCircle className="w-5 h-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={resetGame}
              className="text-white hover-elevate"
              data-testid="button-reset"
            >
              <RotateCcw className="w-5 h-5" />
            </Button>
          </div>
        </div>

        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-white mb-2 font-fredoka flex items-center justify-center gap-3">
            <ShoppingBag className="w-8 h-8" />
            The Ultimate Spaza Shop
          </h1>
          <p className="text-amber-200 text-lg">
            {gamePhase === 'input' && "Choose 4 bag weights that can measure ANY amount from 1-40kg"}
            {gamePhase === 'testing' && (
              <span className="flex items-center justify-center gap-2 flex-wrap">
                <span className="text-3xl">{currentCustomer.emoji}</span>
                <span>{currentCustomer.greeting} <strong className="text-white">{customerRequest}kg</strong> of maize meal!</span>
              </span>
            )}
            {gamePhase === 'success' && "You've mastered the Spaza Shop!"}
            {gamePhase === 'failed' && failedCustomer && (
              <span className="flex items-center justify-center gap-2 flex-wrap">
                <span className="text-3xl">{failedCustomer.emoji}</span>
                <span>{failedCustomer.name} asked for <strong className="text-white">{failedAt}kg</strong>...</span>
              </span>
            )}
          </p>
        </div>

        <AnimatePresence>
          {showInstructions && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6"
            >
              <Card className="bg-amber-950/50 border-amber-700">
                <CardContent className="p-4 text-amber-100 text-sm space-y-2">
                  <p><strong>The Challenge:</strong> You run a Spaza shop with limited shelf space for only 4 bag sizes.</p>
                  <p><strong>The Goal:</strong> Choose 4 specific weights so you can measure ANY amount from 1-40kg.</p>
                  <p><strong>The Trick:</strong> You can place YOUR bags on EITHER pan!</p>
                  <ul className="list-disc list-inside ml-2 space-y-1">
                    <li><strong>Right Pan:</strong> Adds weight (normal weighing)</li>
                    <li><strong>Left Pan:</strong> Subtracts weight (placed with customer's maize)</li>
                  </ul>
                  <p className="text-amber-300 italic">Hint: Think about powers of a certain number...</p>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {gamePhase === 'input' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <Card className="bg-amber-950/50 border-amber-700">
              <CardContent className="p-6">
                <h2 className="text-xl font-bold text-white mb-4 text-center">Choose Your 4 Bag Weights</h2>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  {bagWeights.map((weight, index) => (
                    <div key={index} className="flex flex-col items-center">
                      <div className="relative w-20 h-24 mb-2">
                        <img 
                          src={maizeBagImg} 
                          alt={`Bag ${index + 1}`}
                          className="w-full h-full object-contain drop-shadow-lg"
                        />
                        <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 bg-black/60 px-2 py-0.5 rounded text-white text-xs font-bold">
                          #{index + 1}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Input
                          type="text"
                          value={weight}
                          onChange={(e) => handleBagWeightChange(index, e.target.value)}
                          className="w-20 text-center bg-amber-900/50 border-amber-600 text-white"
                          placeholder="kg"
                          data-testid={`input-bag-${index + 1}`}
                        />
                        <span className="text-amber-200">kg</span>
                      </div>
                    </div>
                  ))}
                </div>

                {validationError && (
                  <p className="text-red-400 text-center mb-4">{validationError}</p>
                )}

                <div className="flex justify-center">
                  <Button
                    onClick={handleSubmitWeights}
                    className="bg-green-600 hover:bg-green-700 text-white px-8"
                    data-testid="button-submit-weights"
                  >
                    <Scale className="w-5 h-5 mr-2" />
                    Test My Weights
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-amber-950/30 border-amber-800">
              <CardContent className="p-4">
                <p className="text-amber-200 text-center text-sm">
                  The secret: With a balance scale, you can put weights on BOTH sides!
                  <br />
                  This means you need weights that combine to make 1, 2, 3... up to 40.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {gamePhase === 'testing' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            <div className="flex justify-center gap-2 mb-2">
              {successfulMeasurements.map((m, i) => (
                <span key={i} className="bg-green-600 text-white px-2 py-1 rounded text-sm">
                  {m}kg
                </span>
              ))}
              {successfulMeasurements.length > 0 && (
                <span className="text-amber-200 text-sm self-center">
                  ({successfulMeasurements.length}/5 measurements)
                </span>
              )}
            </div>

            <Card className="bg-amber-950/50 border-amber-700">
              <CardContent className="p-6">
                <div className="flex flex-col items-center">
                  <div className="w-full flex justify-between items-start mb-4">
                    <div className="text-center flex-1">
                      <p className="text-amber-200 text-sm mb-2">Left Pan (Subtract)</p>
                      <p className="text-white text-xs">{leftPanTotal}kg + {customerRequest}kg customer</p>
                    </div>
                    <div className="text-center flex-1">
                      <p className="text-amber-200 text-sm mb-2">Right Pan (Add)</p>
                      <p className="text-white text-xs">{rightPanTotal}kg</p>
                    </div>
                  </div>

                  <div className="relative w-full h-48 flex items-center justify-center">
                    <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-4 h-8 bg-amber-600 rounded-t-lg" />
                    
                    <motion.div
                      className="relative w-full"
                      style={{ transformOrigin: 'center top' }}
                      animate={{ rotate: getScaleRotation() }}
                      transition={{ type: 'spring', stiffness: 100 }}
                    >
                      <div className="absolute top-8 left-1/2 transform -translate-x-1/2 w-64 h-2 bg-amber-500 rounded" />
                      
                      <div className="absolute top-6 left-1/2 transform -translate-x-1/2 -ml-28 w-1 h-8 bg-amber-400" />
                      <div className="absolute top-6 left-1/2 transform -translate-x-1/2 ml-28 w-1 h-8 bg-amber-400" />
                      
                      <div 
                        className="absolute top-14 left-1/2 transform -translate-x-1/2 -ml-28 w-24 min-h-20 bg-amber-800/80 rounded-b-lg border-2 border-amber-600 p-2 cursor-pointer"
                        onClick={() => {
                          if (leftPanBags.length > 0) {
                            moveBagToTable(leftPanBags[leftPanBags.length - 1]);
                          }
                        }}
                        data-testid="drop-left-pan"
                      >
                        <div className="bg-gray-500 rounded p-1 mb-1 text-center">
                          <span className="text-white text-xs font-bold">{customerRequest}kg</span>
                        </div>
                        <div className="flex flex-wrap gap-1 justify-center">
                          {leftPanBags.map(i => (
                            <div
                              key={i}
                              className="relative w-8 h-10 cursor-pointer hover:scale-105 transition-transform"
                              onClick={(e) => {
                                e.stopPropagation();
                                moveBagToTable(i);
                              }}
                            >
                              <img src={maizeBagImg} alt={`${parsedWeights[i]}kg`} className="w-full h-full object-contain" />
                              <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 bg-red-600 px-1 rounded text-white text-[8px] font-bold">
                                {parsedWeights[i]}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <div 
                        className="absolute top-14 left-1/2 transform -translate-x-1/2 ml-4 w-24 min-h-20 bg-amber-800/80 rounded-b-lg border-2 border-amber-600 p-2 cursor-pointer"
                        onClick={() => {
                          if (rightPanBags.length > 0) {
                            moveBagToTable(rightPanBags[rightPanBags.length - 1]);
                          }
                        }}
                        data-testid="drop-right-pan"
                      >
                        <div className="flex flex-wrap gap-1 justify-center">
                          {rightPanBags.map(i => (
                            <div
                              key={i}
                              className="relative w-8 h-10 cursor-pointer hover:scale-105 transition-transform"
                              onClick={(e) => {
                                e.stopPropagation();
                                moveBagToTable(i);
                              }}
                            >
                              <img src={maizeBagImg} alt={`${parsedWeights[i]}kg`} className="w-full h-full object-contain" />
                              <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 bg-red-600 px-1 rounded text-white text-[8px] font-bold">
                                {parsedWeights[i]}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                    
                    <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-8 h-12 bg-amber-700 rounded-b-lg" />
                  </div>

                  <div className={`text-center py-2 px-4 rounded-lg mt-4 ${isBalanced ? 'bg-green-600' : 'bg-amber-700'}`}>
                    <span className="text-white font-bold">
                      {isBalanced ? 'BALANCED!' : `Difference: ${Math.abs(scaleBalance)}kg ${scaleBalance > 0 ? '(right heavier)' : '(left heavier)'}`}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-amber-950/50 border-amber-700">
              <CardContent className="p-4">
                <p className="text-amber-200 text-sm text-center mb-3">Click bags to move them to pans, click bags on pans to return them</p>
                <div className="flex justify-center gap-4 flex-wrap">
                  {parsedWeights.map((weight, i) => {
                    const isOnPan = leftPanBags.includes(i) || rightPanBags.includes(i);
                    if (isOnPan) return null;
                    
                    return (
                      <div key={i} className="flex flex-col items-center gap-2">
                        <div
                          className="relative w-14 h-18 cursor-pointer hover:scale-105 transition-transform"
                          data-testid={`bag-${i}`}
                        >
                          <img 
                            src={maizeBagImg} 
                            alt={`${weight}kg bag`}
                            className="w-full h-16 object-contain drop-shadow-lg"
                          />
                          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 bg-red-600 px-2 py-0.5 rounded text-white text-xs font-bold">
                            {weight}kg
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => moveBagToLeftPan(i)}
                            className="text-xs px-2 py-1 h-auto border-amber-600 text-amber-200"
                            data-testid={`btn-left-${i}`}
                          >
                            Left
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => moveBagToRightPan(i)}
                            className="text-xs px-2 py-1 h-auto border-amber-600 text-amber-200"
                            data-testid={`btn-right-${i}`}
                          >
                            Right
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {isBalanced && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-center"
              >
                <Button
                  onClick={confirmMeasurement}
                  className="bg-green-600 hover:bg-green-700 text-white px-8"
                  data-testid="button-confirm"
                >
                  <CheckCircle className="w-5 h-5 mr-2" />
                  Confirm Measurement
                </Button>
              </motion.div>
            )}
          </motion.div>
        )}

        {gamePhase === 'success' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <Card className="bg-green-900/50 border-green-600">
              <CardContent className="p-8">
                <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-white mb-2">Spaza Master!</h2>
                <p className="text-green-200 mb-4">
                  You've proven your weights ({parsedWeights.join(', ')}kg) can measure any amount!
                </p>
                <p className="text-amber-200 text-sm mb-6">
                  The secret: Powers of 3 (1, 3, 9, 27) work because in balanced ternary, 
                  each weight can be on the left (-1), right (+1), or unused (0).
                </p>
                <Button
                  onClick={resetGame}
                  className="bg-amber-600 hover:bg-amber-700 text-white"
                  data-testid="button-play-again"
                >
                  <RotateCcw className="w-5 h-5 mr-2" />
                  Play Again
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {gamePhase === 'failed' && failedCustomer && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <Card className="bg-red-900/50 border-red-600">
              <CardContent className="p-8">
                <div className="text-6xl mb-4">{failedCustomer.emoji}</div>
                <h2 className="text-2xl font-bold text-white mb-2">Business Lost!</h2>
                <p className="text-red-200 mb-2 text-lg italic">
                  "{failedCustomer.failMessage}"
                </p>
                <p className="text-red-300 mb-4">
                  {failedCustomer.name} came in asking for {failedAt}kg, but your weights ({parsedWeights.join(', ')}kg) couldn't measure it!
                </p>
                <p className="text-amber-200 text-sm mb-6">
                  Hint: Think about what number system lets you represent any value 
                  using three states: add, subtract, or don't use.
                </p>
                <Button
                  onClick={resetGame}
                  className="bg-amber-600 hover:bg-amber-700 text-white"
                  data-testid="button-try-again"
                >
                  <RotateCcw className="w-5 h-5 mr-2" />
                  Try Different Weights
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, RotateCcw, HelpCircle, ChevronUp, ChevronDown, Gavel, User, CheckCircle, XCircle, FileText, Scale } from "lucide-react";
import { commissionPuzzles, type CommissionPuzzle } from "@/data/commissionOfInquiryPuzzles";
import confetti from "canvas-confetti";

interface Props {
  onBack: () => void;
  onComplete: (puzzleId: string, puzzleName: string) => void;
  completedPuzzles: Set<string>;
}

const TIE_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  blue: { bg: "bg-blue-600", border: "border-blue-700", text: "text-blue-100" },
  red: { bg: "bg-red-600", border: "border-red-700", text: "text-red-100" },
  green: { bg: "bg-green-600", border: "border-green-700", text: "text-green-100" },
  yellow: { bg: "bg-yellow-500", border: "border-yellow-600", text: "text-yellow-900" },
  purple: { bg: "bg-purple-600", border: "border-purple-700", text: "text-purple-100" },
};

const DIFFICULTY_STYLES: Record<string, { bg: string; text: string }> = {
  easy: { bg: "bg-green-900/50", text: "text-green-300" },
  medium: { bg: "bg-yellow-900/50", text: "text-yellow-300" },
  hard: { bg: "bg-red-900/50", text: "text-red-300" },
};

export default function CommissionOfInquiryGame({ onBack, onComplete, completedPuzzles }: Props) {
  const [selectedPuzzle, setSelectedPuzzle] = useState<CommissionPuzzle | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [showInstructions, setShowInstructions] = useState(true);

  const isCorrect = selectedAnswer === selectedPuzzle?.correctAnswer;

  const handleSubmit = useCallback(() => {
    if (selectedAnswer === null || !selectedPuzzle) return;
    
    setHasSubmitted(true);
    
    if (selectedAnswer === selectedPuzzle.correctAnswer) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#4a5568', '#c4a35a', '#991b1b']
      });
      
      if (!completedPuzzles.has(selectedPuzzle.id)) {
        onComplete(selectedPuzzle.id, selectedPuzzle.title);
      }
    }
  }, [selectedAnswer, selectedPuzzle, completedPuzzles, onComplete]);

  const resetPuzzle = useCallback(() => {
    setSelectedAnswer(null);
    setHasSubmitted(false);
    setShowExplanation(false);
  }, []);

  const backToMenu = useCallback(() => {
    setSelectedPuzzle(null);
    resetPuzzle();
  }, [resetPuzzle]);

  if (!selectedPuzzle) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 p-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-amber-200 hover:bg-white/10" 
              onClick={onBack}
              data-testid="button-back"
            >
              <ArrowLeft className="w-6 h-6" />
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-amber-200 font-display">The Commission of Inquiry</h1>
              <p className="text-gray-400 text-sm">Truth, Lies & Deduction</p>
            </div>
            <Badge variant="outline" className="border-amber-600 text-amber-300">
              {completedPuzzles.size}/{commissionPuzzles.length} Solved
            </Badge>
          </div>

          <Card 
            className="bg-gray-800/80 border-amber-900/50 mb-4 cursor-pointer"
            onClick={() => setShowInstructions(!showInstructions)}
            data-testid="instructions-toggle"
          >
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-amber-400" />
                  <span className="text-amber-200 font-medium">How to Play</span>
                </div>
                {showInstructions ? (
                  <ChevronUp className="w-5 h-5 text-amber-300" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-amber-300" />
                )}
              </div>
              
              <AnimatePresence>
                {showInstructions && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-3 pt-3 border-t border-amber-900/50 space-y-2 text-sm text-gray-300">
                      <p>You are the Chief Investigator at a government inquiry.</p>
                      <p>Politicians make statements, but some may be lying!</p>
                      <ul className="list-disc list-inside space-y-1 ml-2">
                        <li>Read each politician's statement carefully</li>
                        <li>Apply the given rule (who lies, who tells truth)</li>
                        <li>Use logic to deduce the answer</li>
                        <li>If your logic is wrong, study the explanation!</li>
                      </ul>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>

          <div className="space-y-3">
            {commissionPuzzles.map((puzzle, index) => {
              const isCompleted = completedPuzzles.has(puzzle.id);
              const diffStyle = DIFFICULTY_STYLES[puzzle.difficulty];
              
              return (
                <motion.div
                  key={puzzle.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card 
                    className={`cursor-pointer hover-elevate bg-gray-800/90 border-2 ${
                      isCompleted ? 'border-green-600/50' : 'border-amber-900/30 hover:border-amber-600'
                    }`}
                    onClick={() => setSelectedPuzzle(puzzle)}
                    data-testid={`button-puzzle-${puzzle.id}`}
                  >
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className={`p-3 rounded-lg ${isCompleted ? 'bg-green-900/50' : 'bg-amber-900/30'}`}>
                        {isCompleted ? (
                          <CheckCircle className="w-6 h-6 text-green-400" />
                        ) : (
                          <FileText className="w-6 h-6 text-amber-400" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-bold text-amber-100">{puzzle.title}</h3>
                          <Badge className={`${diffStyle.bg} ${diffStyle.text} text-xs`}>
                            {puzzle.difficulty.toUpperCase()}
                          </Badge>
                        </div>
                        <p className="text-gray-400 text-sm mt-1 line-clamp-1">{puzzle.premise}</p>
                      </div>
                      <ArrowLeft className="w-5 h-5 rotate-180 text-amber-500" />
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-4 mb-4">
          <Button 
            variant="ghost" 
            size="icon" 
            className="text-amber-200 hover:bg-white/10" 
            onClick={backToMenu}
            data-testid="button-back-to-menu"
          >
            <ArrowLeft className="w-6 h-6" />
          </Button>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-amber-200 font-display">{selectedPuzzle.title}</h1>
            <Badge className={`${DIFFICULTY_STYLES[selectedPuzzle.difficulty].bg} ${DIFFICULTY_STYLES[selectedPuzzle.difficulty].text} text-xs mt-1`}>
              {selectedPuzzle.difficulty.toUpperCase()}
            </Badge>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="text-amber-200 hover:bg-white/10"
            onClick={resetPuzzle}
            data-testid="button-reset"
          >
            <RotateCcw className="w-5 h-5" />
          </Button>
        </div>

        <Card className="bg-amber-50/10 border-amber-900/50 mb-4">
          <CardContent className="p-4 space-y-4">
            <div className="flex items-start gap-3">
              <FileText className="w-5 h-5 text-amber-400 mt-1 shrink-0" />
              <div>
                <h3 className="text-amber-300 font-semibold text-sm mb-1">CASE FILE</h3>
                <p className="text-gray-300 text-sm">{selectedPuzzle.premise}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3 bg-red-900/20 rounded-lg p-3 border border-red-800/30">
              <Scale className="w-5 h-5 text-red-400 mt-0.5 shrink-0" />
              <div>
                <h3 className="text-red-300 font-semibold text-sm mb-1">THE RULE</h3>
                <p className="text-red-200 text-sm">{selectedPuzzle.rule}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <h3 className="text-amber-300 font-semibold mb-3 flex items-center gap-2">
          <Gavel className="w-5 h-5" />
          WITNESS STATEMENTS
        </h3>

        <div className="space-y-3 mb-6">
          {selectedPuzzle.politicians.map((politician) => {
            const tieStyle = TIE_COLORS[politician.tieColor];
            
            return (
              <motion.div
                key={politician.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="bg-gray-800/80 border-gray-700">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      <div className="relative">
                        <div className="w-14 h-14 rounded-full bg-gray-600 flex items-center justify-center">
                          <User className="w-8 h-8 text-gray-300" />
                        </div>
                        <div className={`absolute -bottom-1 -right-1 w-6 h-8 ${tieStyle.bg} ${tieStyle.border} border-2 rounded-b-full`} 
                          style={{ clipPath: 'polygon(50% 0%, 100% 30%, 80% 100%, 50% 85%, 20% 100%, 0% 30%)' }}
                        />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`font-bold ${tieStyle.bg} ${tieStyle.text} px-2 py-0.5 rounded text-sm`}>
                            {politician.name}
                          </span>
                        </div>
                        <div className="bg-gray-700/50 rounded-lg p-3 relative">
                          <div className="absolute -left-2 top-3 w-0 h-0 border-t-8 border-t-transparent border-b-8 border-b-transparent border-r-8 border-r-gray-700/50" />
                          <p className="text-gray-200 italic">"{politician.statement}"</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        <Card className="bg-amber-900/30 border-amber-700/50 mb-4">
          <CardContent className="p-4">
            <h3 className="text-amber-200 font-bold mb-3 flex items-center gap-2">
              <HelpCircle className="w-5 h-5" />
              {selectedPuzzle.question}
            </h3>
            
            <div className="space-y-2">
              {selectedPuzzle.choices.map((choice, index) => {
                let buttonClass = "w-full text-left justify-start border-2 ";
                
                if (hasSubmitted) {
                  if (index === selectedPuzzle.correctAnswer) {
                    buttonClass += "border-green-500 bg-green-900/50 text-green-200";
                  } else if (index === selectedAnswer) {
                    buttonClass += "border-red-500 bg-red-900/50 text-red-200";
                  } else {
                    buttonClass += "border-gray-600 bg-gray-800/50 text-gray-400";
                  }
                } else if (index === selectedAnswer) {
                  buttonClass += "border-amber-500 bg-amber-900/50 text-amber-200";
                } else {
                  buttonClass += "border-gray-600 bg-gray-800/50 text-gray-300 hover:border-amber-600 hover:bg-amber-900/30";
                }
                
                return (
                  <Button
                    key={index}
                    variant="outline"
                    className={buttonClass}
                    onClick={() => !hasSubmitted && setSelectedAnswer(index)}
                    disabled={hasSubmitted}
                    data-testid={`button-choice-${index}`}
                  >
                    <span className="font-mono mr-2 text-amber-400">{String.fromCharCode(65 + index)}.</span>
                    {choice}
                    {hasSubmitted && index === selectedPuzzle.correctAnswer && (
                      <CheckCircle className="w-5 h-5 ml-auto text-green-400" />
                    )}
                    {hasSubmitted && index === selectedAnswer && index !== selectedPuzzle.correctAnswer && (
                      <XCircle className="w-5 h-5 ml-auto text-red-400" />
                    )}
                  </Button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {!hasSubmitted ? (
          <Button
            className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-3"
            disabled={selectedAnswer === null}
            onClick={handleSubmit}
            data-testid="button-submit"
          >
            <Gavel className="w-5 h-5 mr-2" />
            SUBMIT VERDICT
          </Button>
        ) : (
          <div className="space-y-3">
            <Card className={`border-2 ${isCorrect ? 'bg-green-900/30 border-green-600' : 'bg-red-900/30 border-red-600'}`}>
              <CardContent className="p-4 text-center">
                {isCorrect ? (
                  <>
                    <h3 className="text-2xl font-bold text-green-300 mb-1">CASE CLOSED!</h3>
                    <p className="text-green-200">You caught them, Chief Investigator!</p>
                  </>
                ) : (
                  <>
                    <h3 className="text-2xl font-bold text-red-300 mb-1">OBJECTION!</h3>
                    <p className="text-red-200">Your logic is flawed. Study the evidence again.</p>
                  </>
                )}
              </CardContent>
            </Card>

            <Button
              variant="outline"
              className="w-full border-amber-600 text-amber-300 hover:bg-amber-900/30"
              onClick={() => setShowExplanation(!showExplanation)}
              data-testid="button-show-explanation"
            >
              {showExplanation ? "Hide Explanation" : "Show Logical Deduction"}
              {showExplanation ? <ChevronUp className="w-4 h-4 ml-2" /> : <ChevronDown className="w-4 h-4 ml-2" />}
            </Button>

            <AnimatePresence>
              {showExplanation && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                >
                  <Card className="bg-gray-800/80 border-gray-700">
                    <CardContent className="p-4">
                      <h4 className="text-amber-300 font-bold mb-3">Step-by-Step Deduction:</h4>
                      <div className="space-y-1 text-sm font-mono">
                        {selectedPuzzle.solutionExplanation.map((line, i) => (
                          <p key={i} className={line === "" ? "h-2" : "text-gray-300"}>
                            {line}
                          </p>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1 border-gray-600 text-gray-300"
                onClick={resetPuzzle}
                data-testid="button-try-again"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Try Again
              </Button>
              <Button
                className="flex-1 bg-amber-600 hover:bg-amber-700"
                onClick={backToMenu}
                data-testid="button-next-case"
              >
                Next Case
                <ArrowLeft className="w-4 h-4 ml-2 rotate-180" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

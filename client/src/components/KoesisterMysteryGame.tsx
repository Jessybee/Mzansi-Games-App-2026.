import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, HelpCircle } from "lucide-react";

interface KoesisterMysteryGameProps {
  onBack: () => void;
  onComplete: (puzzleId: string) => void;
  isCompleted: boolean;
}

interface Suspect {
  id: string;
  name: string;
  role: string;
  avatarStyle: string;
  statement: string;
}

const suspects: Suspect[] = [
  {
    id: "alie",
    name: "Uncle Alie",
    role: "The Elder",
    avatarStyle: "kofiya",
    statement: "Walla, it wasn't Esme. It was Bernie!"
  },
  {
    id: "bernie",
    name: "Uncle Bernie",
    role: "The Joker",
    avatarStyle: "flatcap",
    statement: "Don't look at me. It wasn't Cheslyn. And it wasn't Esme."
  },
  {
    id: "cheslyn",
    name: "Cheslyn",
    role: "The Nephew",
    avatarStyle: "young",
    statement: "I'm telling you, it was Esme. It definitely wasn't Uncle Alie."
  },
  {
    id: "donovan",
    name: "Uncle Donovan",
    role: "The Thinker",
    avatarStyle: "flatcap2",
    statement: "Jinne, it was Cheslyn. Or maybe it was Bernie."
  },
  {
    id: "esme",
    name: "Aunty Esme",
    role: "The Matriarch",
    avatarStyle: "scarf",
    statement: "You lot are mad. It was Donovan. It wasn't Alie."
  }
];

const CORRECT_ANSWER = "cheslyn";

export default function KoesisterMysteryGame({ onBack, onComplete, isCompleted }: KoesisterMysteryGameProps) {
  const [selectedSuspect, setSelectedSuspect] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const handleAccuse = (suspectId: string) => {
    setSelectedSuspect(suspectId);
    const correct = suspectId === CORRECT_ANSWER;
    setIsCorrect(correct);
    setShowResult(true);
    
    if (correct) {
      onComplete("koesister-mystery");
    }
  };

  const handleTryAgain = () => {
    setSelectedSuspect(null);
    setShowResult(false);
    setIsCorrect(false);
  };

  const renderAvatar = (style: string, isGuilty: boolean = false) => {
    const baseClasses = "w-16 h-16 rounded-full flex items-center justify-center text-2xl";
    
    switch (style) {
      case "kofiya":
        return (
          <div className={`${baseClasses} bg-amber-700`}>
            <svg viewBox="0 0 64 64" className="w-full h-full">
              <circle cx="32" cy="36" r="20" fill="#8B5A2B" />
              <ellipse cx="32" cy="24" rx="16" ry="8" fill="#F5F5DC" />
              <circle cx="26" cy="34" r="2" fill="#1a1a1a" />
              <circle cx="38" cy="34" r="2" fill="#1a1a1a" />
              <path d="M28 42 Q32 46 36 42" stroke="#1a1a1a" strokeWidth="2" fill="none" />
              <ellipse cx="32" cy="52" rx="8" ry="3" fill="#666" />
            </svg>
          </div>
        );
      case "flatcap":
        return (
          <div className={`${baseClasses} bg-stone-600`}>
            <svg viewBox="0 0 64 64" className="w-full h-full">
              <circle cx="32" cy="38" r="18" fill="#C4A484" />
              <ellipse cx="32" cy="22" rx="20" ry="6" fill="#4A4A4A" />
              <rect x="12" y="20" width="40" height="4" fill="#4A4A4A" rx="2" />
              <circle cx="26" cy="36" r="2" fill="#1a1a1a" />
              <circle cx="38" cy="36" r="2" fill="#1a1a1a" />
              <path d="M28 44 Q32 48 36 44" stroke="#1a1a1a" strokeWidth="2" fill="none" />
              <rect x="24" y="48" width="16" height="6" fill="#666" rx="2" />
            </svg>
          </div>
        );
      case "young":
        return (
          <div className={`${baseClasses} ${isGuilty ? 'bg-red-400' : 'bg-orange-400'}`}>
            <svg viewBox="0 0 64 64" className="w-full h-full">
              <circle cx="32" cy="36" r="20" fill="#D2691E" />
              <path d="M20 26 Q32 18 44 26" fill="#1a1a1a" />
              <circle cx="26" cy="34" r="2" fill="#1a1a1a" />
              <circle cx="38" cy="34" r="2" fill="#1a1a1a" />
              {isGuilty ? (
                <>
                  <path d="M26 44 Q32 48 38 44" stroke="#1a1a1a" strokeWidth="2" fill="none" />
                  <ellipse cx="24" cy="40" rx="4" ry="2" fill="#fff" opacity="0.6" />
                  <ellipse cx="40" cy="40" rx="4" ry="2" fill="#fff" opacity="0.6" />
                </>
              ) : (
                <path d="M28 44 Q32 48 36 44" stroke="#1a1a1a" strokeWidth="2" fill="none" />
              )}
            </svg>
          </div>
        );
      case "flatcap2":
        return (
          <div className={`${baseClasses} bg-emerald-700`}>
            <svg viewBox="0 0 64 64" className="w-full h-full">
              <circle cx="32" cy="38" r="18" fill="#A0522D" />
              <ellipse cx="32" cy="22" rx="18" ry="5" fill="#2F4F4F" />
              <rect x="14" y="20" width="36" height="3" fill="#2F4F4F" rx="1" />
              <circle cx="26" cy="36" r="2" fill="#1a1a1a" />
              <circle cx="38" cy="36" r="2" fill="#1a1a1a" />
              <path d="M28 44 Q32 48 36 44" stroke="#1a1a1a" strokeWidth="2" fill="none" />
              <rect x="26" y="48" width="12" height="5" fill="#555" rx="2" />
            </svg>
          </div>
        );
      case "scarf":
        return (
          <div className={`${baseClasses} bg-pink-400`}>
            <svg viewBox="0 0 64 64" className="w-full h-full">
              <circle cx="32" cy="38" r="18" fill="#DEB887" />
              <path d="M16 28 Q32 16 48 28 L48 22 Q32 14 16 22 Z" fill="#FF69B4" />
              <circle cx="26" cy="36" r="2" fill="#1a1a1a" />
              <circle cx="38" cy="36" r="2" fill="#1a1a1a" />
              <path d="M28 44 Q32 48 36 44" stroke="#C41E3A" strokeWidth="2" fill="none" />
              <circle cx="20" cy="24" r="3" fill="#FF1493" />
              <circle cx="44" cy="24" r="3" fill="#FF1493" />
            </svg>
          </div>
        );
      default:
        return (
          <div className={`${baseClasses} bg-gray-400`}>
            <span>?</span>
          </div>
        );
    }
  };

  const renderKoesister = () => (
    <svg viewBox="0 0 80 40" className="w-20 h-10">
      <defs>
        <linearGradient id="koesisterGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#D2691E" />
          <stop offset="50%" stopColor="#8B4513" />
          <stop offset="100%" stopColor="#A0522D" />
        </linearGradient>
      </defs>
      <path d="M10 20 Q10 5 25 5 Q40 5 40 20 Q40 35 55 35 Q70 35 70 20 Q70 5 55 5" 
            fill="url(#koesisterGrad)" stroke="#654321" strokeWidth="1" />
      <ellipse cx="20" cy="12" rx="3" ry="2" fill="#FFF8DC" opacity="0.8" />
      <ellipse cx="35" cy="18" rx="2" ry="1.5" fill="#FFF8DC" opacity="0.8" />
      <ellipse cx="50" cy="25" rx="3" ry="2" fill="#FFF8DC" opacity="0.8" />
      <ellipse cx="62" cy="15" rx="2" ry="1.5" fill="#FFF8DC" opacity="0.8" />
      <ellipse cx="28" cy="28" rx="2" ry="1" fill="#FFF8DC" opacity="0.6" />
      <ellipse cx="45" cy="10" rx="1.5" ry="1" fill="#FFF8DC" opacity="0.6" />
    </svg>
  );

  if (showResult && isCorrect) {
    return (
      <div className="min-h-screen p-4" style={{
        background: `
          repeating-linear-gradient(
            0deg,
            #fff5e6 0px,
            #fff5e6 20px,
            #ffe4cc 20px,
            #ffe4cc 40px
          ),
          repeating-linear-gradient(
            90deg,
            #fff5e6 0px,
            #fff5e6 20px,
            #ffe4cc 20px,
            #ffe4cc 40px
          )
        `,
        backgroundBlendMode: 'multiply'
      }}>
        <div className="max-w-2xl mx-auto">
          <Button
            variant="ghost"
            onClick={onBack}
            className="mb-4 text-amber-800 hover:text-amber-900 hover:bg-amber-100"
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Puzzles
          </Button>

          <Card className="p-8 bg-white/90 border-4 border-amber-600 text-center">
            <h2 className="text-3xl font-bold text-amber-800 mb-6" style={{ fontFamily: 'Fredoka, sans-serif' }}>
              Case Closed!
            </h2>
            
            <div className="mb-6 flex justify-center">
              <div className="relative">
                {renderAvatar("young", true)}
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-lg">!</span>
                </div>
              </div>
            </div>

            <div className="bg-amber-100 rounded-xl p-6 mb-6 border-2 border-amber-300">
              <p className="text-2xl font-bold text-amber-900 mb-2">
                "Jinne Cheslyn! You greedy boy!"
              </p>
              <p className="text-xl text-amber-800">
                Caught you!
              </p>
              <div className="mt-4 flex justify-center items-center gap-2">
                <span className="text-amber-700">Evidence:</span>
                {renderKoesister()}
                <span className="text-amber-700">+ coconut on face</span>
              </div>
            </div>

            <div className="bg-stone-100 rounded-lg p-4 text-left mb-6">
              <h3 className="font-bold text-stone-800 mb-2">The Solution:</h3>
              <p className="text-stone-700 text-sm mb-2">
                Remember: Each person tells one truth and one lie!
              </p>
              <ul className="text-stone-600 text-sm space-y-1">
                <li><strong>Uncle Alie:</strong> "Not Esme" = LIE (irrelevant), "It was Bernie" = LIE... wait, one must be true!</li>
                <li><strong>Uncle Bernie:</strong> "Not Cheslyn" = LIE, "Not Esme" = TRUTH</li>
                <li><strong>Cheslyn:</strong> "It was Esme" = LIE, "Not Uncle Alie" = TRUTH</li>
                <li><strong>Uncle Donovan:</strong> "It was Cheslyn" = TRUTH, "Maybe Bernie" = LIE</li>
                <li><strong>Aunty Esme:</strong> "It was Donovan" = LIE, "Not Alie" = TRUTH</li>
              </ul>
              <p className="text-stone-800 font-semibold mt-3">
                Only Cheslyn being guilty makes all statements have exactly one truth and one lie!
              </p>
            </div>

            <Button
              onClick={onBack}
              className="bg-amber-600 hover:bg-amber-700 text-white"
              data-testid="button-done"
            >
              Lekker! Back to Puzzles
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  if (showResult && !isCorrect) {
    return (
      <div className="min-h-screen p-4" style={{
        background: `
          repeating-linear-gradient(
            0deg,
            #fff5e6 0px,
            #fff5e6 20px,
            #ffe4cc 20px,
            #ffe4cc 40px
          ),
          repeating-linear-gradient(
            90deg,
            #fff5e6 0px,
            #fff5e6 20px,
            #ffe4cc 20px,
            #ffe4cc 40px
          )
        `,
        backgroundBlendMode: 'multiply'
      }}>
        <div className="max-w-2xl mx-auto">
          <Card className="p-8 bg-white/90 border-4 border-red-400 text-center">
            <h2 className="text-2xl font-bold text-red-700 mb-4" style={{ fontFamily: 'Fredoka, sans-serif' }}>
              Ag no man!
            </h2>
            
            <p className="text-xl text-stone-700 mb-6">
              Your logic is upside down. Try again, boet!
            </p>

            <div className="flex justify-center mb-6">
              {renderKoesister()}
            </div>

            <p className="text-stone-600 mb-6">
              Remember: Each person tells <strong>one truth</strong> and <strong>one lie</strong>.
            </p>

            <Button
              onClick={handleTryAgain}
              className="bg-amber-600 hover:bg-amber-700 text-white"
              data-testid="button-try-again"
            >
              Try Again
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4" style={{
      background: `
        repeating-linear-gradient(
          0deg,
          #fff5e6 0px,
          #fff5e6 20px,
          #ffe4cc 20px,
          #ffe4cc 40px
        ),
        repeating-linear-gradient(
          90deg,
          #fff5e6 0px,
          #fff5e6 20px,
          #ffe4cc 20px,
          #ffe4cc 40px
        )
      `,
      backgroundBlendMode: 'multiply'
    }}>
      <div className="max-w-4xl mx-auto">
        <Button
          variant="ghost"
          onClick={onBack}
          className="mb-4 text-amber-800 hover:text-amber-900 hover:bg-amber-100"
          data-testid="button-back"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Puzzles
        </Button>

        <Card className="p-6 bg-white/90 border-4 border-amber-600 mb-6">
          <div className="text-center mb-6">
            <div className="flex justify-center mb-4">
              {renderKoesister()}
            </div>
            <h1 className="text-3xl font-bold text-amber-800 mb-2" style={{ fontFamily: 'Fredoka, sans-serif' }}>
              The Case of the Missing Koesister
            </h1>
            <p className="text-amber-700 text-lg">
              Wie is die Skelm?
            </p>
            {isCompleted && (
              <div className="mt-2 inline-block bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold">
                Solved!
              </div>
            )}
          </div>

          <div className="bg-amber-50 rounded-xl p-4 mb-6 border-2 border-amber-200">
            <p className="text-stone-700 text-center">
              <strong>Sunday morning:</strong> Uncle Farouk went to brew a pot of Rooibos tea. 
              When he returned, the last sugary, coconut-covered Koesister was gone!
            </p>
          </div>

          <div className="bg-red-50 rounded-xl p-4 mb-6 border-2 border-red-200 flex items-start gap-3">
            <HelpCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-red-800 font-semibold">The Rule:</p>
              <p className="text-red-700">
                Uncle Farouk knows his family well. In every statement they make, 
                <strong> one part is the Truth, and one part is a Lie!</strong>
              </p>
            </div>
          </div>

          <h2 className="text-xl font-bold text-amber-800 mb-4 text-center" style={{ fontFamily: 'Fredoka, sans-serif' }}>
            The Suspects
          </h2>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-6">
            {suspects.map((suspect) => (
              <div
                key={suspect.id}
                className="bg-white rounded-xl p-4 border-2 border-amber-300 shadow-md"
              >
                <div className="flex items-center gap-3 mb-3">
                  {renderAvatar(suspect.avatarStyle)}
                  <div>
                    <h3 className="font-bold text-amber-900">{suspect.name}</h3>
                    <p className="text-xs text-amber-600">{suspect.role}</p>
                  </div>
                </div>
                
                <div className="relative bg-amber-50 rounded-lg p-3 border border-amber-200">
                  <div className="absolute -top-2 left-4 w-4 h-4 bg-amber-50 border-l border-t border-amber-200 transform rotate-45"></div>
                  <p className="text-stone-700 text-sm italic">
                    "{suspect.statement}"
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-stone-100 rounded-xl p-4 border-2 border-stone-300">
            <h3 className="text-lg font-bold text-stone-800 mb-4 text-center" style={{ fontFamily: 'Fredoka, sans-serif' }}>
              Who ate the Koesister? Click to accuse!
            </h3>
            
            <div className="flex flex-wrap justify-center gap-3">
              {suspects.map((suspect) => (
                <Button
                  key={suspect.id}
                  onClick={() => handleAccuse(suspect.id)}
                  className="bg-amber-600 hover:bg-amber-700 text-white px-6"
                  data-testid={`button-accuse-${suspect.id}`}
                >
                  {suspect.name}
                </Button>
              ))}
            </div>
          </div>

          <div className="mt-4 text-center">
            <Button
              variant="ghost"
              onClick={() => setShowHint(!showHint)}
              className="text-amber-600 hover:text-amber-800"
              data-testid="button-hint"
            >
              {showHint ? "Hide Hint" : "Need a hint?"}
            </Button>
            
            {showHint && (
              <div className="mt-3 bg-yellow-50 rounded-lg p-3 border border-yellow-300 text-sm text-yellow-800">
                <strong>Hint:</strong> Start with Uncle Donovan's statement. If one part must be true, 
                test who it could be. Then check if everyone else's statements work out!
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

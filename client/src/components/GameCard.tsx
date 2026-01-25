import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { 
  Cat,
  Tent,
  Shield,
  PawPrint,
  Beef,
  CarTaxiFront,
  Sandwich,
  Flame,
  Bird,
  Footprints,
  Coffee,
  Music,
  Sun,
  Mountain,
  Fish,
  TreePine,
  Sparkles,
  Gem
} from "lucide-react";

export type CardContent = string;

export interface Card {
  id: number;
  content: CardContent;
  imageUrl?: string;
  isFlipped: boolean;
  isMatched: boolean;
}

interface GameCardProps {
  card: Card;
  onClick: (card: Card) => void;
  disabled: boolean;
  cardBackImage?: string;
}

const ICONS: Record<string, React.ReactNode> = {
  lion: <Cat className="w-10 h-10 sm:w-12 sm:h-12 text-yellow-600" />,
  elephant: <Tent className="w-10 h-10 sm:w-12 sm:h-12 text-slate-600" />,
  rhino: <Shield className="w-10 h-10 sm:w-12 sm:h-12 text-stone-500" />,
  leopard: <PawPrint className="w-10 h-10 sm:w-12 sm:h-12 text-orange-500" />,
  buffalo: <Beef className="w-10 h-10 sm:w-12 sm:h-12 text-neutral-800" />,
  taxi: <CarTaxiFront className="w-10 h-10 sm:w-12 sm:h-12 text-yellow-500" />,
  kota: <Sandwich className="w-10 h-10 sm:w-12 sm:h-12 text-amber-700" />,
  braai: <Flame className="w-10 h-10 sm:w-12 sm:h-12 text-orange-600" />,
  hadeda: <Bird className="w-10 h-10 sm:w-12 sm:h-12 text-gray-600" />,
  chickenfeet: <Footprints className="w-10 h-10 sm:w-12 sm:h-12 text-amber-800" />,
  rooibos: <Coffee className="w-10 h-10 sm:w-12 sm:h-12 text-red-700" />,
  gumboot: <Music className="w-10 h-10 sm:w-12 sm:h-12 text-purple-600" />,
  tablerock: <Mountain className="w-10 h-10 sm:w-12 sm:h-12 text-blue-700" />,
  biltong: <Fish className="w-10 h-10 sm:w-12 sm:h-12 text-red-800" />,
  protea: <TreePine className="w-10 h-10 sm:w-12 sm:h-12 text-pink-600" />,
  springbok: <Sparkles className="w-10 h-10 sm:w-12 sm:h-12 text-green-600" />,
  krugerrand: <Gem className="w-10 h-10 sm:w-12 sm:h-12 text-yellow-500" />,
  mieliepap: <Sun className="w-10 h-10 sm:w-12 sm:h-12 text-yellow-400" />,
};

const LABELS: Record<string, string> = {
  lion: "Lion",
  elephant: "Elephant",
  rhino: "Rhino",
  leopard: "Leopard",
  buffalo: "Buffalo",
  taxi: "Taxi",
  kota: "Kota",
  braai: "Braai",
  hadeda: "Hadeda",
  chickenfeet: "Chicken Feet",
  rooibos: "Rooibos",
  gumboot: "Gumboot",
  tablerock: "Table Mountain",
  biltong: "Biltong",
  protea: "Protea",
  springbok: "Springbok",
  krugerrand: "Krugerrand",
  mieliepap: "Mielie Pap",
};

export function GameCard({ card, onClick, disabled, cardBackImage }: GameCardProps) {
  const handleClick = () => {
    if (!disabled && !card.isFlipped && !card.isMatched) {
      onClick(card);
    }
  };

  return (
    <div 
      className="relative w-full aspect-square perspective-1000 cursor-pointer group" 
      onClick={handleClick}
      data-testid={`card-${card.id}`}
    >
      <motion.div
        className="w-full h-full relative transform-style-3d transition-all duration-500"
        initial={false}
        animate={{ rotateY: card.isFlipped || card.isMatched ? 180 : 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        whileHover={!card.isFlipped && !card.isMatched && !disabled ? { scale: 1.05 } : {}}
      >
        {/* Card Back (Pattern) */}
        <div className={cn(
          "absolute inset-0 w-full h-full backface-hidden rounded-xl shadow-lg border-2 border-primary/20",
          "bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center",
          "overflow-hidden"
        )}>
          {cardBackImage ? (
            <img 
              src={cardBackImage} 
              alt="Card back" 
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <>
              <div className="absolute inset-0 opacity-20" 
                style={{ 
                  backgroundImage: 'radial-gradient(circle, #fff 2px, transparent 2.5px)', 
                  backgroundSize: '12px 12px' 
                }} 
              />
              <div className="w-12 h-12 rounded-full border-4 border-white/30 flex items-center justify-center">
                <div className="w-8 h-8 rounded-full bg-white/20" />
              </div>
            </>
          )}
        </div>

        {/* Card Front (Content) */}
        <div className={cn(
          "absolute inset-0 w-full h-full backface-hidden rounded-xl shadow-xl rotate-y-180",
          "bg-white border-4 flex flex-col items-center justify-center gap-1 p-1",
          card.isMatched ? "border-green-400 bg-green-50" : "border-secondary"
        )}>
          {card.imageUrl ? (
            <img 
              src={card.imageUrl} 
              alt={card.content} 
              className="w-full h-full object-contain p-2"
            />
          ) : (
            <>
              {ICONS[card.content] || <Sparkles className="w-10 h-10 sm:w-12 sm:h-12 text-primary" />}
              <span className="text-[10px] sm:text-xs font-bold font-display uppercase tracking-wider text-muted-foreground">
                {LABELS[card.content] || card.content}
              </span>
            </>
          )}
          
          {card.isMatched && (
            <motion.div 
              initial={{ scale: 0 }} 
              animate={{ scale: 1 }} 
              className="absolute top-1 right-1 text-green-500"
            >
              <div className="w-2 h-2 rounded-full bg-current" />
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

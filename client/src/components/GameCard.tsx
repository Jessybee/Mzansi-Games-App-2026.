import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { 
  Cat, Tent, Shield, PawPrint, Beef, CarTaxiFront, Sandwich, Flame,
  Bird, Footprints, Coffee, Music, Sun, Mountain, Fish, TreePine,
  Sparkles, Gem, MapPin, Building, Utensils, Store, Drum, Shirt,
  Home, Mic, Trophy, Crown, Flower2, Trees, Camera, Rabbit, Dog,
  Waves, Wine, Cookie, Soup, Beer, GlassWater, Cake, Pizza, IceCream,
  Landmark, Castle, Factory, Church, Flag, Globe
} from "lucide-react";
import type { CardData } from "@/data/cardData";

export interface Card {
  id: number;
  content: string;
  data: CardData;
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
  // Kasi
  taxi: <CarTaxiFront className="w-8 h-8 sm:w-10 sm:h-10 text-yellow-500" />,
  kota: <Sandwich className="w-8 h-8 sm:w-10 sm:h-10 text-amber-700" />,
  spaza: <Store className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600" />,
  gumboot: <Music className="w-8 h-8 sm:w-10 sm:h-10 text-purple-600" />,
  shisa_nyama: <Flame className="w-8 h-8 sm:w-10 sm:h-10 text-red-600" />,
  amapiano: <Drum className="w-8 h-8 sm:w-10 sm:h-10 text-pink-500" />,
  pantsula: <Music className="w-8 h-8 sm:w-10 sm:h-10 text-indigo-500" />,
  shweshwe: <Shirt className="w-8 h-8 sm:w-10 sm:h-10 text-blue-700" />,
  stoep: <Home className="w-8 h-8 sm:w-10 sm:h-10 text-amber-600" />,
  jozi: <Building className="w-8 h-8 sm:w-10 sm:h-10 text-gray-700" />,
  madiba_shirt: <Shirt className="w-8 h-8 sm:w-10 sm:h-10 text-teal-600" />,
  vuvuzela: <Mic className="w-8 h-8 sm:w-10 sm:h-10 text-yellow-600" />,
  makarapa: <Trophy className="w-8 h-8 sm:w-10 sm:h-10 text-green-600" />,
  sakkie_sakkie: <Music className="w-8 h-8 sm:w-10 sm:h-10 text-pink-600" />,
  township: <Home className="w-8 h-8 sm:w-10 sm:h-10 text-orange-600" />,
  chickenfeet: <Footprints className="w-8 h-8 sm:w-10 sm:h-10 text-amber-800" />,
  mshoza: <Music className="w-8 h-8 sm:w-10 sm:h-10 text-purple-500" />,
  boombox: <Music className="w-8 h-8 sm:w-10 sm:h-10 text-gray-800" />,
  
  // Safari
  lion: <Cat className="w-8 h-8 sm:w-10 sm:h-10 text-yellow-600" />,
  elephant: <Tent className="w-8 h-8 sm:w-10 sm:h-10 text-slate-600" />,
  rhino: <Shield className="w-8 h-8 sm:w-10 sm:h-10 text-stone-500" />,
  leopard: <PawPrint className="w-8 h-8 sm:w-10 sm:h-10 text-orange-500" />,
  buffalo: <Beef className="w-8 h-8 sm:w-10 sm:h-10 text-neutral-800" />,
  springbok: <Sparkles className="w-8 h-8 sm:w-10 sm:h-10 text-green-600" />,
  giraffe: <Crown className="w-8 h-8 sm:w-10 sm:h-10 text-amber-500" />,
  zebra: <PawPrint className="w-8 h-8 sm:w-10 sm:h-10 text-gray-800" />,
  hadeda: <Bird className="w-8 h-8 sm:w-10 sm:h-10 text-gray-600" />,
  hippo: <Beef className="w-8 h-8 sm:w-10 sm:h-10 text-gray-500" />,
  cheetah: <Cat className="w-8 h-8 sm:w-10 sm:h-10 text-orange-400" />,
  meerkat: <Rabbit className="w-8 h-8 sm:w-10 sm:h-10 text-amber-600" />,
  wild_dog: <Dog className="w-8 h-8 sm:w-10 sm:h-10 text-brown-600" />,
  protea: <Flower2 className="w-8 h-8 sm:w-10 sm:h-10 text-pink-600" />,
  baobab: <Trees className="w-8 h-8 sm:w-10 sm:h-10 text-amber-700" />,
  fynbos: <TreePine className="w-8 h-8 sm:w-10 sm:h-10 text-green-500" />,
  kruger: <Camera className="w-8 h-8 sm:w-10 sm:h-10 text-green-700" />,
  ostrich: <Bird className="w-8 h-8 sm:w-10 sm:h-10 text-gray-700" />,
  
  // Food
  braai: <Flame className="w-8 h-8 sm:w-10 sm:h-10 text-orange-600" />,
  biltong: <Fish className="w-8 h-8 sm:w-10 sm:h-10 text-red-800" />,
  bobotie: <Utensils className="w-8 h-8 sm:w-10 sm:h-10 text-yellow-700" />,
  bunny_chow: <Soup className="w-8 h-8 sm:w-10 sm:h-10 text-orange-700" />,
  rooibos: <Coffee className="w-8 h-8 sm:w-10 sm:h-10 text-red-700" />,
  koeksister: <Cookie className="w-8 h-8 sm:w-10 sm:h-10 text-amber-600" />,
  malva: <Cake className="w-8 h-8 sm:w-10 sm:h-10 text-orange-400" />,
  boerewors: <Pizza className="w-8 h-8 sm:w-10 sm:h-10 text-red-600" />,
  pap: <IceCream className="w-8 h-8 sm:w-10 sm:h-10 text-yellow-200" />,
  chakalaka: <Soup className="w-8 h-8 sm:w-10 sm:h-10 text-red-500" />,
  vetkoek: <Cookie className="w-8 h-8 sm:w-10 sm:h-10 text-amber-500" />,
  amarula: <Wine className="w-8 h-8 sm:w-10 sm:h-10 text-amber-600" />,
  melktert: <Cake className="w-8 h-8 sm:w-10 sm:h-10 text-yellow-300" />,
  gatsby: <Sandwich className="w-8 h-8 sm:w-10 sm:h-10 text-green-600" />,
  potjie: <Soup className="w-8 h-8 sm:w-10 sm:h-10 text-brown-600" />,
  samp: <GlassWater className="w-8 h-8 sm:w-10 sm:h-10 text-yellow-500" />,
  droewors: <Fish className="w-8 h-8 sm:w-10 sm:h-10 text-red-700" />,
  sosatie: <Utensils className="w-8 h-8 sm:w-10 sm:h-10 text-orange-600" />,
  
  // Landmarks
  table_mountain: <Mountain className="w-8 h-8 sm:w-10 sm:h-10 text-blue-700" />,
  robben_island: <Waves className="w-8 h-8 sm:w-10 sm:h-10 text-blue-500" />,
  cape_point: <MapPin className="w-8 h-8 sm:w-10 sm:h-10 text-teal-600" />,
  drakensberg: <Mountain className="w-8 h-8 sm:w-10 sm:h-10 text-purple-700" />,
  blyde_canyon: <Mountain className="w-8 h-8 sm:w-10 sm:h-10 text-green-600" />,
  sun_city: <Sun className="w-8 h-8 sm:w-10 sm:h-10 text-yellow-500" />,
  apartheid_museum: <Landmark className="w-8 h-8 sm:w-10 sm:h-10 text-gray-700" />,
  voortrekker: <Castle className="w-8 h-8 sm:w-10 sm:h-10 text-stone-600" />,
  cradle: <Globe className="w-8 h-8 sm:w-10 sm:h-10 text-amber-700" />,
  garden_route: <Trees className="w-8 h-8 sm:w-10 sm:h-10 text-green-500" />,
  bo_kaap: <Home className="w-8 h-8 sm:w-10 sm:h-10 text-pink-500" />,
  union_buildings: <Building className="w-8 h-8 sm:w-10 sm:h-10 text-amber-600" />,
  moses_mabhida: <Flag className="w-8 h-8 sm:w-10 sm:h-10 text-green-600" />,
  big_hole: <Factory className="w-8 h-8 sm:w-10 sm:h-10 text-gray-600" />,
  augrabies: <Waves className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600" />,
  soweto: <Home className="w-8 h-8 sm:w-10 sm:h-10 text-orange-500" />,
  sardine_run: <Fish className="w-8 h-8 sm:w-10 sm:h-10 text-blue-400" />,
  johannesburg_skyline: <Building className="w-8 h-8 sm:w-10 sm:h-10 text-gray-800" />,
};

export function GameCard({ card, onClick, disabled, cardBackImage }: GameCardProps) {
  const handleClick = () => {
    if (!disabled && !card.isFlipped && !card.isMatched) {
      onClick(card);
    }
  };

  const imagePath = `/images/cards/mixed/${card.data.imageFile}`;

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
        {/* Card Back (SA Flag) */}
        <div className={cn(
          "absolute inset-0 w-full h-full backface-hidden rounded-lg shadow-lg",
          "bg-gray-800 flex items-center justify-center overflow-hidden"
        )}>
          {cardBackImage ? (
            <img 
              src={cardBackImage} 
              alt="Card back" 
              className="absolute inset-0 w-full h-full object-cover rounded-lg"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-green-600 via-amber-400 to-red-500" />
          )}
        </div>

        {/* Card Front (Content) */}
        <div className={cn(
          "absolute inset-0 w-full h-full backface-hidden rounded-lg shadow-xl rotate-y-180",
          "bg-white border-2 flex flex-col overflow-hidden",
          card.isMatched ? "border-green-500" : "border-amber-400"
        )}>
          {/* Image fills most of the card */}
          <div className="flex-1 relative overflow-hidden">
            <img 
              src={imagePath} 
              alt={card.data.name}
              className="absolute inset-0 w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                e.currentTarget.nextElementSibling?.classList.remove('hidden');
              }}
            />
            <div className="hidden absolute inset-0 flex items-center justify-center bg-gradient-to-br from-amber-100 to-amber-50">
              {ICONS[card.data.id] || <Sparkles className="w-10 h-10 text-amber-500" />}
            </div>
          </div>
          
          {/* Name bar at bottom */}
          <div className={cn(
            "px-1 py-0.5 text-center",
            card.isMatched ? "bg-green-500" : "bg-amber-400"
          )}>
            <span className="block text-[8px] sm:text-[10px] font-bold font-display uppercase tracking-wider text-white truncate">
              {card.data.name}
            </span>
          </div>
          
          {/* Fun facts overlay - only show on match */}
          {card.isMatched && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center p-2 text-center"
            >
              <span className="text-white font-bold text-xs sm:text-sm mb-1">{card.data.name}</span>
              <span className="text-green-300 text-[9px] sm:text-xs leading-tight">{card.data.infoLine1}</span>
              <span className="text-green-300 text-[9px] sm:text-xs leading-tight">{card.data.infoLine2}</span>
              <div className="mt-2 w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
                <span className="text-white text-xs">✓</span>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

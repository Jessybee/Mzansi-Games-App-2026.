export interface QuizQuestion {
  id: number;
  level: "Easy" | "Medium" | "Hard";
  question: string;
  options: string[];
  answer: string;
  explanation: string;
}

export interface QuizTheme {
  id: string;
  name: string;
  icon: string;
  description: string;
  questions: QuizQuestion[];
}

export const historyQuestions: QuizQuestion[] = [
  {
    id: 1,
    level: "Easy",
    question: "Which global icon was released from Victor Verster Prison in 1990, presumably to the relief of the entire planet?",
    options: ["Thabo Mbeki", "Nelson Mandela", "Desmond Tutu", "Walter Sisulu"],
    answer: "Nelson Mandela",
    explanation: "After 27 years in prison, Mandela was released on February 11, 1990, kicking off the transition to democracy."
  },
  {
    id: 2,
    level: "Easy",
    question: "In 1994, South Africans of all races finally got to do what for the very first time?",
    options: ["Drive cars", "Vote in a general election", "Go to the beach", "Watch television"],
    answer: "Vote in a general election",
    explanation: "April 27, 1994, was the first democratic election. The queues were long, but the vibe was immaculate."
  },
  {
    id: 3,
    level: "Easy",
    question: "Which 2010 event made South Africa the center of the world and introduced the word 'Vuvuzela' to the dictionary?",
    options: ["The Olympic Games", "The Rugby World Cup", "The FIFA World Cup", "Miss Universe"],
    answer: "The FIFA World Cup",
    explanation: "South Africa hosted the 2010 FIFA World Cup. The soccer was great; the noise level was record-breaking."
  },
  {
    id: 4,
    level: "Easy",
    question: "Jan van Riebeeck landed at the Cape in 1652 primarily to build what?",
    options: ["A massive gold mine", "A holiday resort", "A vegetable garden", "A fortress for war"],
    answer: "A vegetable garden",
    explanation: "He wasn't sent to conquer; the Dutch East India Company just needed a 'refreshment station' to grow lettuce for sailors with scurvy."
  },
  {
    id: 5,
    level: "Easy",
    question: "Who was the legendary Zulu king known for revolutionizing warfare with the 'Buffalo Horns' formation?",
    options: ["Dingane", "Cetshwayo", "Shaka", "Moshoeshoe"],
    answer: "Shaka",
    explanation: "King Shaka Zulu turned a small clan into a mighty empire in the early 1800s using military genius and shorter spears."
  },
  {
    id: 6,
    level: "Easy",
    question: "What shiny yellow metal was found in 1886, turning a dusty farm into the city of Johannesburg?",
    options: ["Copper", "Gold", "Uranium", "Brass"],
    answer: "Gold",
    explanation: "The discovery of the main gold reef on the Witwatersrand sparked a massive gold rush. Johannesburg is essentially built on mine dumps."
  },
  {
    id: 7,
    level: "Easy",
    question: "Which Archbishop is famous for his laugh, his activism, and coining the term 'Rainbow Nation'?",
    options: ["Desmond Tutu", "Beyers Naudé", "Trevor Huddleston", "Allan Boesak"],
    answer: "Desmond Tutu",
    explanation: "The Arch won the Nobel Peace Prize in 1984 and was the moral compass of the anti-apartheid movement."
  },
  {
    id: 8,
    level: "Easy",
    question: "The 'San' people are famous for creating what kind of ancient art?",
    options: ["Oil paintings", "Rock art", "Marble statues", "Digital NFTs"],
    answer: "Rock art",
    explanation: "San rock paintings are found in caves all over SA, depicting spiritual trances and hunts, dating back thousands of years."
  },
  {
    id: 9,
    level: "Easy",
    question: "September 24th is Heritage Day, but many South Africans informally call it what?",
    options: ["Braai Day", "Beach Day", "Sports Day", "Nap Day"],
    answer: "Braai Day",
    explanation: "While it celebrates diverse cultures, the one thing that unites everyone is throwing chops on a fire."
  },
  {
    id: 10,
    level: "Easy",
    question: "What is the name of the oldest building in South Africa, which is surprisingly star-shaped?",
    options: ["The Union Buildings", "The Castle of Good Hope", "Groote Schuur", "The Voortrekker Monument"],
    answer: "The Castle of Good Hope",
    explanation: "Built by the Dutch in Cape Town between 1666 and 1679, it is a pentagonal fortress."
  },
  {
    id: 11,
    level: "Easy",
    question: "Before 1994, South Africa had a policy of 'Apartheid'. What does the word literally translate to?",
    options: ["Togetherness", "Apartness", "Strength", "White Rule"],
    answer: "Apartness",
    explanation: "It was an Afrikaans word meaning 'separation' or 'apartness', which sounds much gentler than the brutal reality was."
  },
  {
    id: 12,
    level: "Easy",
    question: "The Soweto Uprising of 1976 began as a student protest against being taught in which language?",
    options: ["English", "Zulu", "Afrikaans", "French"],
    answer: "Afrikaans",
    explanation: "Students rejected Afrikaans as a medium of instruction, leading to a tragic but pivotal moment in the liberation struggle."
  },
  {
    id: 13,
    level: "Easy",
    question: "Which South African national anthem is unique because it contains five different languages?",
    options: ["Nkosi Sikelel' iAfrika", "Die Stem", "Shosholoza", "Waka Waka"],
    answer: "Nkosi Sikelel' iAfrika",
    explanation: "The current anthem combines 'Nkosi Sikelel' iAfrika' and 'Die Stem', featuring Xhosa, Zulu, Sesotho, Afrikaans, and English."
  },
  {
    id: 14,
    level: "Easy",
    question: "Who was the last president of the Apartheid era who unbanned the ANC?",
    options: ["P.W. Botha", "F.W. de Klerk", "B.J. Vorster", "Jan Smuts"],
    answer: "F.W. de Klerk",
    explanation: "De Klerk shocked parliament in 1990 by unbanning liberation movements and releasing Mandela."
  },
  {
    id: 15,
    level: "Easy",
    question: "Where is the 'Cradle of Humankind' located?",
    options: ["Gauteng", "Western Cape", "KwaZulu-Natal", "Free State"],
    answer: "Gauteng",
    explanation: "Located near Johannesburg, it holds some of the world's most significant hominid fossils."
  },
  {
    id: 16,
    level: "Medium",
    question: "King Moshoeshoe I is famous for founding which nation through sheer diplomatic genius?",
    options: ["The Zulu Nation", "The Basotho Nation", "The Xhosa Nation", "The Swazi Nation"],
    answer: "The Basotho Nation",
    explanation: "Moshoeshoe I was a master diplomat who built the Basotho nation by welcoming refugees and strategically using mountain strongholds."
  },
  {
    id: 17,
    level: "Medium",
    question: "The Battle of Isandlwana in 1879 proved that the British Army was not invincible against whom?",
    options: ["The Boers", "The Zulu Impis", "The Xhosa", "The Pedi"],
    answer: "The Zulu Impis",
    explanation: "Armed mostly with spears and cowhide shields, the Zulus wiped out a modern British force. The British were... surprised."
  },
  {
    id: 18,
    level: "Medium",
    question: "Who was the Black Consciousness leader who famously said, 'The most potent weapon in the hands of the oppressor is the mind of the oppressed'?",
    options: ["Chris Hani", "Steve Biko", "Oliver Tambo", "Robert Sobukwe"],
    answer: "Steve Biko",
    explanation: "Biko encouraged black South Africans to take pride in their identity before he was killed in police custody in 1977."
  },
  {
    id: 19,
    level: "Medium",
    question: "The 'Vela Incident' in 1979 involved a mysterious double flash of light in the ocean. What was it likely?",
    options: ["A meteor", "A secret nuclear test", "A lighting storm", "Aliens"],
    answer: "A secret nuclear test",
    explanation: "It is widely believed to have been a joint nuclear weapon test by South Africa and Israel, though the government called it a 'glitch'."
  },
  {
    id: 20,
    level: "Medium",
    question: "Which ancient city in Limpopo traded gold and ivory with China while Europe was still in the Dark Ages?",
    options: ["Great Zimbabwe", "Mapungubwe", "Thulamela", "Khami"],
    answer: "Mapungubwe",
    explanation: "Flourishing between 1075 and 1220 AD, Mapungubwe was a sophisticated African state with global trade links."
  },
  {
    id: 21,
    level: "Medium",
    question: "The 'Great Trek' saw thousands of Boers leave the Cape Colony because they were unhappy with whose rule?",
    options: ["The Dutch", "The British", "The Portuguese", "The French"],
    answer: "The British",
    explanation: "They loaded up ox wagons and headed north to escape British laws, particularly the abolition of slavery."
  },
  {
    id: 22,
    level: "Medium",
    question: "What document was adopted in Kliptown in 1955, declaring that 'South Africa belongs to all who live in it'?",
    options: ["The Constitution", "The Freedom Charter", "The Bill of Rights", "The Union Act"],
    answer: "The Freedom Charter",
    explanation: "The police confiscated the document, suspecting treason, but it eventually became the foundation of the 1996 Constitution."
  },
  {
    id: 23,
    level: "Medium",
    question: "Which insect did the /Xam San people revere as a trickster god?",
    options: ["The Praying Mantis", "The Grasshopper", "The Butterfly", "The Spider"],
    answer: "The Praying Mantis",
    explanation: "Kaggen (the Mantis) was a shapeshifter and creator figure, not just a bug found in the garden."
  },
  {
    id: 24,
    level: "Medium",
    question: "The 'Sharpeville Massacre' of 1960 involved a protest against what specific law?",
    options: ["The Group Areas Act", "The Pass Laws", "The Immorality Act", "The Bantu Education Act"],
    answer: "The Pass Laws",
    explanation: "Protesters burned their 'dompas' (passbooks), which controlled where black people could live and work."
  },
  {
    id: 25,
    level: "Medium",
    question: "The 1856 'Cattle Killing' tragedy, driven by a prophecy, devastated which nation?",
    options: ["The Zulu", "The Xhosa", "The Venda", "The Tswana"],
    answer: "The Xhosa",
    explanation: "Prophetess Nongqawuse predicted that if the Xhosa killed their cattle, the British would be swept into the sea. Tragically, it led to famine."
  },
  {
    id: 26,
    level: "Medium",
    question: "In the Second Anglo-Boer War, the British used 'scorched earth' tactics. What did this involve?",
    options: ["Burning farms and crops", "Salting the earth", "Flooding the mines", "Blocking the sun"],
    answer: "Burning farms and crops",
    explanation: "To stop Boer guerillas from getting food, the British burned farms and interned women and children in concentration camps."
  },
  {
    id: 27,
    level: "Medium",
    question: "Who was the only South African Prime Minister to be assassinated inside Parliament?",
    options: ["Jan Smuts", "Hendrik Verwoerd", "D.F. Malan", "John Vorster"],
    answer: "Hendrik Verwoerd",
    explanation: "The 'Architect of Apartheid' was stabbed to death in 1966 by a parliamentary messenger, Dimitri Tsafendas."
  },
  {
    id: 28,
    level: "Medium",
    question: "The 'Rivonia Trial' sent Mandela to prison, but what was the charge?",
    options: ["Treason", "Sabotage", "Theft", "Public disturbance"],
    answer: "Sabotage",
    explanation: "Mandela admitted to sabotage (destroying power lines, etc.) but argued it was a necessary response to tyranny."
  },
  {
    id: 29,
    level: "Medium",
    question: "Cecil John Rhodes tried to build a railway line from Cape Town to where?",
    options: ["Cairo", "London", "Nairobi", "Lagos"],
    answer: "Cairo",
    explanation: "Rhodes had a massive ego and wanted a 'Cape to Cairo' railway connecting British colonies. It was never finished."
  },
  {
    id: 30,
    level: "Medium",
    question: "What is the name of the UNESCO World Heritage site that was once a prison for Nelson Mandela?",
    options: ["Alcatraz", "Robben Island", "Marion Island", "Constitution Hill"],
    answer: "Robben Island",
    explanation: "Situated in Table Bay, it has served as a leper colony, a mental hospital, and a political prison."
  },
  {
    id: 31,
    level: "Hard",
    question: "Who was the Pedi King who successfully fought off both the Boers and the British for years in the 1870s?",
    options: ["Sekhukhune", "Moshoeshoe", "Hintsa", "Mzilikazi"],
    answer: "Sekhukhune",
    explanation: "King Sekhukhune I fortified the Leolo Mountains and defeated the Boer republic's army before eventually falling to the British."
  },
  {
    id: 32,
    level: "Hard",
    question: "Which Khoi leader, known as 'Harry the Strandloper', was the first political prisoner to escape Robben Island?",
    options: ["Autshumato", "Doman", "Krotoa", "Klaas"],
    answer: "Autshumato",
    explanation: "He was banished to the island in 1658 but stole a rowing boat and paddled back to the mainland. A true legend."
  },
  {
    id: 33,
    level: "Hard",
    question: "The 'Jameson Raid' of 1895 was a disastrous attempt to do what?",
    options: ["Find gold in Natal", "Overthrow the Kruger government", "Capture the Zulu King", "Map the Limpopo River"],
    answer: "Overthrow the Kruger government",
    explanation: "Backed by Rhodes, it was a botched coup in the Transvaal. The raiders were captured so quickly it was embarrassing."
  },
  {
    id: 34,
    level: "Hard",
    question: "Who was the legendary 'Rain Queen' of the Balobedu people?",
    options: ["Queen Nzinga", "Queen Modjadji", "Queen Mantatisi", "Queen Nandi"],
    answer: "Queen Modjadji",
    explanation: "The Modjadji line is believed to have special powers to control clouds and rain. Even Shaka Zulu respected her enough to leave her people alone."
  },
  {
    id: 35,
    level: "Hard",
    question: "The 'Rand Rebellion' of 1922 saw white miners strike under which bizarrely ironic slogan?",
    options: ["Workers of the world, unite for a white South Africa!", "Gold for the people!", "Down with the King!", "No work, no pay!"],
    answer: "Workers of the world, unite for a white South Africa!",
    explanation: "They were socialists who wanted to overthrow capitalism, but also racists who didn't want black workers taking their jobs."
  },
  {
    id: 36,
    level: "Hard",
    question: "Makhanda (formerly Grahamstown) is named after a Xhosa warrior-prophet who led an attack on the British in 1819. What was his nickname?",
    options: ["Nxele (The Left-Handed)", "The Lion of the East", "The Black Napoleon", "The Spear"],
    answer: "Nxele (The Left-Handed)",
    explanation: "Makhanda led 10,000 warriors in the Battle of Grahamstown (Egazini). He eventually surrendered to ensure peace and died escaping Robben Island."
  },
  {
    id: 37,
    level: "Hard",
    question: "The 'Lydenburg Heads', discovered in 1957, are the earliest known examples of what in Iron Age South Africa?",
    options: ["Gold smelting", "African sculpture", "Written language", "Stone architecture"],
    answer: "African sculpture",
    explanation: "These seven terracotta heads date back to 500 AD and show that complex art existed in the region long before colonizers arrived."
  },
  {
    id: 38,
    level: "Hard",
    question: "Who was the first President of the SANNC (which became the ANC) in 1912?",
    options: ["Pixley ka Isaka Seme", "John Langalibalele Dube", "Sol Plaatje", "Albert Luthuli"],
    answer: "John Langalibalele Dube",
    explanation: "Dube was an educator and philosopher. He led the delegation to London to protest the Natives Land Act."
  },
  {
    id: 39,
    level: "Hard",
    question: "In 1906, the Bambatha Rebellion broke out in Natal. What was the spark?",
    options: ["A new poll tax", "The banning of traditional beer", "Confiscation of cattle", "Forced mining labor"],
    answer: "A new poll tax",
    explanation: "Chief Bambatha kaMancinza refused to pay a British poll tax designed to force Zulu men into the labor market."
  },
  {
    id: 40,
    level: "Hard",
    question: "What is the significance of the 77,000-year-old ochre engravings found at Blombos Cave?",
    options: ["They are a map to water", "They are the world's oldest abstract art", "They are a counting system", "They are dinosaur drawings"],
    answer: "They are the world's oldest abstract art",
    explanation: "The cross-hatch designs prove that humans in South Africa were thinking symbolically long before the cave painters of Europe."
  },
  {
    id: 41,
    level: "Hard",
    question: "The 'Totem 1' fossil found at Loaves of Bread Cave is scientifically famous for preserving what?",
    options: ["The first human shoe", "The oldest evidence of cancer in hominids", "A stone arrow tip", "DNA from a dinosaur"],
    answer: "The oldest evidence of cancer in hominids",
    explanation: "It's a 1.7-million-year-old foot bone with a malignant tumor, proving cancer isn't just a modern disease."
  },
  {
    id: 42,
    level: "Hard",
    question: "Who was Krotoa (Eva)?",
    options: ["A Khoi translator for the Dutch", "A Zulu queen", "A Xhosa prophetess", "A slave from Angola"],
    answer: "A Khoi translator for the Dutch",
    explanation: "She was the niece of Autshumato and served as the main interpreter for Jan van Riebeeck. She tragically died young and ostracized."
  },
  {
    id: 43,
    level: "Hard",
    question: "The 'Cottesloe Consultation' of 1960 caused a massive rift between the government and whom?",
    options: ["The Dutch Reformed Church", "The British Monarchy", "The United Nations", "The Mining Magnates"],
    answer: "The Dutch Reformed Church",
    explanation: "After Sharpeville, church leaders met and rejected the biblical justification for Apartheid. The Prime Minister was not amused."
  },
  {
    id: 44,
    level: "Hard",
    question: "Which Boer General, known as the 'Lion of the West', was accidentally shot by a policeman at a roadblock in 1914?",
    options: ["Koos de la Rey", "Christiaan de Wet", "Louis Botha", "Jan Smuts"],
    answer: "Koos de la Rey",
    explanation: "De la Rey was a revered figure. His accidental death (the police were looking for a criminal gang) almost caused a civil war."
  },
  {
    id: 45,
    level: "Hard",
    question: "The 'Mfecane' (or Difaqane) was a period of widespread chaos in the 1820s. What does the word roughly mean?",
    options: ["The Great Hunger", "The Crushing/Scattering", "The New Dawn", "The Long March"],
    answer: "The Crushing/Scattering",
    explanation: "It refers to the displacement and warfare among African ethnic groups, often linked to the rise of the Zulu Kingdom."
  }
];

export const quizThemes: QuizTheme[] = [
  {
    id: "history",
    name: "SA History",
    icon: "BookOpen",
    description: "Test your knowledge of South African history, from ancient times to democracy!",
    questions: historyQuestions
  },
  {
    id: "geography",
    name: "Geography",
    icon: "Map",
    description: "Coming soon! Explore the diverse landscapes of Mzansi.",
    questions: []
  },
  {
    id: "culture",
    name: "Culture & Slang",
    icon: "Music",
    description: "Coming soon! From amapiano to 'just now', how well do you know SA culture?",
    questions: []
  },
  {
    id: "sports",
    name: "Sports",
    icon: "Trophy",
    description: "Coming soon! Rugby, soccer, cricket and more!",
    questions: []
  },
  {
    id: "food",
    name: "Food & Drink",
    icon: "Utensils",
    description: "Coming soon! Bunny chow, biltong, and everything in between.",
    questions: []
  }
];

export const successMessages = [
  "Sharp Sharp!",
  "Aweh!",
  "Give that man a Bells!",
  "Lekker!",
  "100%!",
  "Eita!",
  "Now we're cooking with gas!",
  "Ja nee, that's right!",
  "Sho sho!",
  "You're on fire, my bru!"
];

export const failMessages = [
  "Eish...",
  "Haaibo!",
  "Dompas Denied.",
  "Hayi man!",
  "Ag no man!",
  "Yoh, not quite...",
  "Shame...",
  "Try again, my bru!",
  "That's not it, chief.",
  "Jislaaik, wrong one!"
];

export const getRank = (airtime: number): { rank: string; emoji: string } => {
  if (airtime >= 910) return { rank: "The Grootman / Gogo", emoji: "crown" };
  if (airtime >= 610) return { rank: "The Top Laanie", emoji: "star" };
  if (airtime >= 310) return { rank: "The Local", emoji: "home" };
  if (airtime >= 110) return { rank: "The Born Free", emoji: "flag" };
  return { rank: "The Tourist", emoji: "camera" };
};

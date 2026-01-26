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
  },
  {
    id: 46,
    level: "Easy",
    question: "What is the South African currency, the 'Rand', named after?",
    options: ["A politician", "The Witwatersrand (Ridge of White Waters)", "A type of fish", "The Reserve Bank"],
    answer: "The Witwatersrand (Ridge of White Waters)",
    explanation: "It's named after the gold-rich ridge in Gauteng where the money literally came from."
  },
  {
    id: 47,
    level: "Easy",
    question: "Which tragic event is remembered on June 16th (Youth Day)?",
    options: ["The Soweto Uprising", "The Battle of Blood River", "The end of WWII", "The Rugby World Cup"],
    answer: "The Soweto Uprising",
    explanation: "We honor the students of 1976 who stood up against the Apartheid education system."
  },
  {
    id: 48,
    level: "Easy",
    question: "Which city is the judicial capital of South Africa (where the highest courts are)?",
    options: ["Pretoria", "Cape Town", "Bloemfontein", "Durban"],
    answer: "Bloemfontein",
    explanation: "SA has three capitals. Pretoria (Administrative), Cape Town (Legislative), and Bloemfontein (Judicial). Confusing, but cool."
  },
  {
    id: 49,
    level: "Easy",
    question: "What does the acronym 'ANC' stand for?",
    options: ["African National Congress", "All Nations Council", "African Native Club", "Alliance of National Change"],
    answer: "African National Congress",
    explanation: "Founded in 1912, it is the party that has governed South Africa since the first democratic election."
  },
  {
    id: 50,
    level: "Easy",
    question: "The 'Union Buildings' in Pretoria are famous for being the workplace of whom?",
    options: ["The King", "The President", "The Chief Justice", "The Army General"],
    answer: "The President",
    explanation: "Sir Herbert Baker designed them. It's where the President sits (when he isn't in Cape Town)."
  },
  {
    id: 51,
    level: "Easy",
    question: "Which famous photograph from 1976 showed Mbuyisa Makhubu carrying a dying student?",
    options: ["Steve Biko", "Hector Pieterson", "Chris Hani", "Ashley Kriel"],
    answer: "Hector Pieterson",
    explanation: "Sam Nzima's photo of Hector Pieterson became the global symbol of the brutality of Apartheid."
  },
  {
    id: 52,
    level: "Easy",
    question: "In 1995, South Africa won the Rugby World Cup. Who presented the trophy to Francois Pienaar?",
    options: ["Thabo Mbeki", "Nelson Mandela", "F.W. de Klerk", "Queen Elizabeth"],
    answer: "Nelson Mandela",
    explanation: "Madiba wearing the No. 6 Springbok jersey is one of the most iconic moments in sports history."
  },
  {
    id: 53,
    level: "Easy",
    question: "What was the name of the forced removal area in Cape Town where 60,000 people were evicted in the 60s?",
    options: ["District Six", "Sophiatown", "Cato Manor", "Bo-Kaap"],
    answer: "District Six",
    explanation: "It was a vibrant, multicultural community until the bulldozers moved in. It remained a scar of bare land for decades."
  },
  {
    id: 54,
    level: "Easy",
    question: "Who was the founder of the Zulu Kingdom?",
    options: ["Shaka Zulu", "Mangosuthu Buthelezi", "King Zwelithini", "Jacob Zuma"],
    answer: "Shaka Zulu",
    explanation: "Shaka kaSenzangakhona founded the empire. He was a military genius, though not the easiest boss to work for."
  },
  {
    id: 55,
    level: "Easy",
    question: "Which European language is Afrikaans most closely related to?",
    options: ["German", "Dutch", "French", "Portuguese"],
    answer: "Dutch",
    explanation: "It evolved from 17th-century Dutch vernacular, mixed with Malay, Portuguese, and Khoi words."
  },
  {
    id: 56,
    level: "Easy",
    question: "On the South African flag, the 'Y' shape symbolizes what?",
    options: ["The split of the country", "Convergence and Unity", "A road intersection", "A river"],
    answer: "Convergence and Unity",
    explanation: "It symbolizes the coming together of diverse elements in South African society."
  },
  {
    id: 57,
    level: "Easy",
    question: "What is the 'Blue Train' famous for?",
    options: ["Being a fast commuter train", "Luxury travel between Pretoria and Cape Town", "Carrying goods", "Being a ghost train"],
    answer: "Luxury travel between Pretoria and Cape Town",
    explanation: "It's a hotel on wheels. If you have the money, it's the fanciest way to see the Karoo."
  },
  {
    id: 58,
    level: "Easy",
    question: "Which historic battle took place on 16 December 1838?",
    options: ["Battle of Blood River", "Battle of Isandlwana", "Battle of Majuba", "Battle of Paardeberg"],
    answer: "Battle of Blood River",
    explanation: "Fought between the Voortrekkers and the Zulus. It was historically commemorated as the Day of the Vow."
  },
  {
    id: 59,
    level: "Easy",
    question: "The 'Huguenots' who arrived in 1688 brought which industry to the Cape?",
    options: ["Wine making", "Gold mining", "Ship building", "Tea growing"],
    answer: "Wine making",
    explanation: "These French refugees settled in Franschhoek and dramatically improved the quality of Cape wine."
  },
  {
    id: 60,
    level: "Easy",
    question: "Who is the 'Father of the Nation' in South Africa?",
    options: ["Nelson Mandela", "Jan Smuts", "Oliver Tambo", "Paul Kruger"],
    answer: "Nelson Mandela",
    explanation: "Tata Madiba. The man who united the country when it was on the brink of civil war."
  },
  {
    id: 61,
    level: "Medium",
    question: "Who was the leader of the South African Communist Party (SACP) assassinated in 1993?",
    options: ["Joe Slovo", "Chris Hani", "Ruth First", "Bram Fischer"],
    answer: "Chris Hani",
    explanation: "His assassination nearly derailed the peace process, but Mandela appealed for calm on national TV."
  },
  {
    id: 62,
    level: "Medium",
    question: "What was the 'Truth and Reconciliation Commission' (TRC) designed to do?",
    options: ["Prosecute everyone", "Reveal the truth about past abuses in exchange for amnesty", "Rewrite history books", "Distribute land"],
    answer: "Reveal the truth about past abuses in exchange for amnesty",
    explanation: "Chaired by Desmond Tutu, it was a painful but necessary process to air the crimes of Apartheid."
  },
  {
    id: 63,
    level: "Medium",
    question: "The '1820 Settlers' were a large group of immigrants from which country?",
    options: ["Britain", "France", "Germany", "Netherlands"],
    answer: "Britain",
    explanation: "The British government sent them to the Eastern Cape to act as a buffer against the Xhosa. It... didn't go smoothly."
  },
  {
    id: 64,
    level: "Medium",
    question: "Which woman famously led the 1956 march of 20,000 women to the Union Buildings?",
    options: ["Winnie Mandela", "Lilian Ngoyi", "Albertina Sisulu", "Miriam Makeba"],
    answer: "Lilian Ngoyi",
    explanation: "Along with Helen Joseph, Rahima Moosa, and Sophia Williams-De Bruyn. 'Wathint' abafazi, wathint' imbokodo' (You strike a woman, you strike a rock)."
  },
  {
    id: 65,
    level: "Medium",
    question: "The 'Battle of Rorke's Drift' in 1879 is famous because...",
    options: ["The British lost", "A tiny British garrison held off 4,000 Zulu warriors", "Shaka Zulu was killed there", "It lasted 10 days"],
    answer: "A tiny British garrison held off 4,000 Zulu warriors",
    explanation: "11 Victoria Crosses were awarded. It happened immediately after the British disaster at Isandlwana."
  },
  {
    id: 66,
    level: "Medium",
    question: "Who was the founder of the Pan Africanist Congress (PAC) in 1959?",
    options: ["Robert Sobukwe", "Steve Biko", "Chris Hani", "Julius Malema"],
    answer: "Robert Sobukwe",
    explanation: "He broke away from the ANC to form the PAC. He was a brilliant academic kept in solitary confinement for years."
  },
  {
    id: 67,
    level: "Medium",
    question: "Which famous Boer General and statesman served as Prime Minister from 1919 to 1924 and 1939 to 1948?",
    options: ["Jan Smuts", "Louis Botha", "J.B.M. Hertzog", "D.F. Malan"],
    answer: "Jan Smuts",
    explanation: "Smuts was a philosopher-soldier who helped write the preamble to the United Nations Charter."
  },
  {
    id: 68,
    level: "Medium",
    question: "The 'Natives Land Act' of 1913 was devastating because it...",
    options: ["Banned native languages", "Restricted black land ownership to only 7% of the country", "Forced people to move to cities", "Stopped farming"],
    answer: "Restricted black land ownership to only 7% of the country",
    explanation: "Sol Plaatje wrote that the native South African woke up 'a pariah in the land of his birth'. It was the cornerstone of segregation."
  },
  {
    id: 69,
    level: "Medium",
    question: "Who was the 'Black Pimpernel'?",
    options: ["Nelson Mandela", "Walter Sisulu", "Oliver Tambo", "Govan Mbeki"],
    answer: "Nelson Mandela",
    explanation: "Before his capture, Mandela evaded police for ages, often wearing disguises (like a chauffeur or gardener)."
  },
  {
    id: 70,
    level: "Medium",
    question: "What happened to the SS Mendi in 1917?",
    options: ["It was torpedoed by a U-boat", "It collided with another ship in fog and sank", "It arrived safely in Cape Town", "It was captured by pirates"],
    answer: "It collided with another ship in fog and sank",
    explanation: "Over 600 men of the South African Native Labour Corps died in the English Channel. It is a major tragedy of WWI."
  },
  {
    id: 71,
    level: "Medium",
    question: "The 'Slachter's Nek Rebellion' of 1815 was a key event that fueled...",
    options: ["Boer resentment of British rule", "The Anglo-Zulu war", "The discovery of gold", "The end of slavery"],
    answer: "Boer resentment of British rule",
    explanation: "The British hanged five Boer rebels. The ropes broke on the first attempt, but they hanged them anyway. It caused lasting bitterness."
  },
  {
    id: 72,
    level: "Medium",
    question: "What was the 'UDF' formed in 1983?",
    options: ["United Democratic Front", "Union of Defence Forces", "Underground Democratic Faction", "United Doctors Foundation"],
    answer: "United Democratic Front",
    explanation: "It was a massive internal anti-apartheid coalition that mobilized 'The People' while the ANC was banned."
  },
  {
    id: 73,
    level: "Medium",
    question: "Saartjie Baartman was tragically exhibited in Europe under what name?",
    options: ["The Hottentot Venus", "The African Queen", "The Cape Lady", "The Mystery Woman"],
    answer: "The Hottentot Venus",
    explanation: "She was paraded as a freak show attraction. Her remains were finally returned to SA in 2002."
  },
  {
    id: 74,
    level: "Medium",
    question: "Who won the Nobel Peace Prize in 1960, the first South African to do so?",
    options: ["Nelson Mandela", "Albert Luthuli", "Desmond Tutu", "F.W. de Klerk"],
    answer: "Albert Luthuli",
    explanation: "He was the President of the ANC and a chief. He advocated for non-violent resistance."
  },
  {
    id: 75,
    level: "Medium",
    question: "The 'Purple Rain' protest of 1989 involved...",
    options: ["Police spraying protesters with purple dye", "A Prince concert", "A thunderstorm", "New currency"],
    answer: "Police spraying protesters with purple dye",
    explanation: "Police used a water cannon with dye to mark protesters for arrest. Instead, the protesters graffitied 'The Purple Shall Govern'."
  },
  {
    id: 76,
    level: "Hard",
    question: "The 'Battle of Majuba Hill' in 1881 was a decisive victory for whom?",
    options: ["The British", "The Boers (Transvaal Republic)", "The Zulus", "The Pedi"],
    answer: "The Boers (Transvaal Republic)",
    explanation: "It ended the First Anglo-Boer War. The British were humiliated by the Boers' superior marksmanship."
  },
  {
    id: 77,
    level: "Hard",
    question: "What was the name of the secret society of Afrikaner nationalists formed in 1918?",
    options: ["The Broederbond", "The Ossewabrandwag", "The Freemasons", "The Vryheidsfront"],
    answer: "The Broederbond",
    explanation: "For decades, this 'Band of Brothers' secretly pulled the strings of South African politics and business."
  },
  {
    id: 78,
    level: "Hard",
    question: "Who was the 'Groot Krokodil'?",
    options: ["P.W. Botha", "John Vorster", "Magnus Malan", "Pik Botha"],
    answer: "P.W. Botha",
    explanation: "The fearsome Prime Minister (and later President) known for his wagging finger and refusal to negotiate."
  },
  {
    id: 79,
    level: "Hard",
    question: "The golden rhino, a symbol of leadership, was found at which archaeological site?",
    options: ["Great Zimbabwe", "Mapungubwe", "Thulamela", "Sterkfontein"],
    answer: "Mapungubwe",
    explanation: "It dates back to the 13th century. It was hidden by the University of Pretoria for decades to avoid contradicting the narrative that civilization was brought by settlers."
  },
  {
    id: 80,
    level: "Hard",
    question: "What is the significance of 'Vlakplaas'?",
    options: ["It was a holiday farm", "It was the base for a police death squad", "It was a famous vineyard", "It was Mandela's birthplace"],
    answer: "It was the base for a police death squad",
    explanation: "Commanded by Eugene de Kock ('Prime Evil'), it was where anti-apartheid activists were tortured and killed."
  },
  {
    id: 81,
    level: "Hard",
    question: "The 'Delville Wood' battle in 1916 saw the South African Brigade almost wiped out in which country?",
    options: ["France", "Germany", "Italy", "Turkey"],
    answer: "France",
    explanation: "They were ordered to hold the wood 'at all costs'. Of the 3,000 men who went in, only 768 walked out."
  },
  {
    id: 82,
    level: "Hard",
    question: "Who was the first Secretary-General of the ANC and a famous writer?",
    options: ["Sol Plaatje", "John Dube", "Pixley ka Isaka Seme", "Walter Rubusana"],
    answer: "Sol Plaatje",
    explanation: "He was a brilliant intellectual who spoke multiple languages and translated Shakespeare into Tswana."
  },
  {
    id: 83,
    level: "Hard",
    question: "What were the 'Uitlanders'?",
    options: ["Foreign workers (mostly British) on the gold mines", "Farmers", "Dutch settlers", "Soldiers"],
    answer: "Foreign workers (mostly British) on the gold mines",
    explanation: "Paul Kruger refused to give them voting rights because they outnumbered the Boers. This tension led to the Boer War."
  },
  {
    id: 84,
    level: "Hard",
    question: "The 'Immorality Act' of 1927 (and later amended) prohibited what?",
    options: ["Gambling", "Alcohol on Sundays", "Sexual relations between different races", "Dancing"],
    answer: "Sexual relations between different races",
    explanation: "Police would go to extreme lengths, shining torches into cars and bedrooms, to enforce this invasive law."
  },
  {
    id: 85,
    level: "Hard",
    question: "Who founded the ANC Youth League in 1944?",
    options: ["Anton Lembede, Mandela, Tambo, and Sisulu", "Chris Hani and Joe Slovo", "Steve Biko", "Luthuli and Kotane"],
    answer: "Anton Lembede, Mandela, Tambo, and Sisulu",
    explanation: "They felt the older ANC leadership was too polite and passive. They introduced the 'Programme of Action'."
  },
  {
    id: 86,
    level: "Hard",
    question: "The 'Soweto Uprising' was sparked by the imposition of Afrikaans, but which specific subject was the tipping point?",
    options: ["Mathematics", "History", "Physical Science", "Geography"],
    answer: "Mathematics",
    explanation: "The decree stated that Maths and Social Studies had to be taught in Afrikaans. Students argued they couldn't learn complex subjects in a language they didn't speak."
  },
  {
    id: 87,
    level: "Hard",
    question: "What happened on 'Black Wednesday' (19 Oct 1977)?",
    options: ["The stock market crashed", "The Apartheid government banned multiple newspapers and black consciousness organizations", "A massacre occurred", "Electricity failed"],
    answer: "The Apartheid government banned multiple newspapers and black consciousness organizations",
    explanation: "The World and The Weekend World newspapers were shut down, and editors like Percy Qoboza were detained."
  },
  {
    id: 88,
    level: "Hard",
    question: "Who was the famous 'Flying Ace' of World War II known as 'Sailor'?",
    options: ["Sailor Malan", "Lucky Dube", "Koos de la Rey", "Jan Smuts"],
    answer: "Sailor Malan",
    explanation: "Adolph 'Sailor' Malan was a Battle of Britain hero who later returned to SA to fight against Apartheid (The Torch Commando)."
  },
  {
    id: 89,
    level: "Hard",
    question: "The 'Alexandra Bus Boycotts' of 1957 were caused by...",
    options: ["A 1-penny fare increase", "Segregated buses", "Bad drivers", "No buses arriving"],
    answer: "A 1-penny fare increase",
    explanation: "Thousands of people walked 30km a day from Alex to Joburg for months until the fare increase was cancelled. 'Azikhwelwa!' (We will not ride!)."
  },
  {
    id: 90,
    level: "Hard",
    question: "Which ancient hominid fossil was discovered by Ron Clarke in the Sterkfontein Caves?",
    options: ["Mrs Ples", "Little Foot", "Taung Child", "Lucy"],
    answer: "Little Foot",
    explanation: "It is an almost complete Australopithecus skeleton, 3.67 million years old. It took 20 years just to excavate it from the rock."
  }
];

export const natureQuestions: QuizQuestion[] = [
  {
    id: 200,
    level: "Easy",
    question: "What is South Africa's national animal?",
    options: ["The Lion", "The Springbok", "The Elephant", "The Leopard"],
    answer: "The Springbok",
    explanation: "These antelopes love to 'pronk' (jump) when excited. They are also the emblem of our rugby team."
  },
  {
    id: 201,
    level: "Easy",
    question: "Which flightless bird famously waddles around Boulders Beach in Cape Town?",
    options: ["Ostrich", "African Penguin", "Flamingo", "Dodo"],
    answer: "African Penguin",
    explanation: "They are adorable, they smell a bit fishy, and they are the only penguins found on the African continent."
  },
  {
    id: 202,
    level: "Easy",
    question: "The 'Big Five' includes the Lion, Leopard, Elephant, Buffalo, and...?",
    options: ["Giraffe", "Cheetah", "Rhino", "Hippo"],
    answer: "Rhino",
    explanation: "The term was originally coined by hunters for the five most dangerous animals to hunt on foot."
  },
  {
    id: 203,
    level: "Easy",
    question: "Which city is known as the 'Jacaranda City' due to its thousands of purple trees?",
    options: ["Johannesburg", "Pretoria", "Durban", "Bloemfontein"],
    answer: "Pretoria",
    explanation: "Legend says if a blossom falls on your head during exam time, you will pass."
  },
  {
    id: 204,
    level: "Easy",
    question: "What is the name of the famous tea that only grows in the Cederberg mountains?",
    options: ["Earl Grey", "Rooibos", "Green Tea", "Chamomile"],
    answer: "Rooibos",
    explanation: "It's red, caffeine-free, and we drink roughly 6 billion cups of it a day."
  },
  {
    id: 205,
    level: "Easy",
    question: "Which massive park is South Africa's largest game reserve?",
    options: ["Addo Elephant Park", "Kruger National Park", "Pilanesberg", "Table Mountain Park"],
    answer: "Kruger National Park",
    explanation: "It's roughly the size of Israel or Wales. You can drive for days and still not see a leopard."
  },
  {
    id: 206,
    level: "Easy",
    question: "Hermanus is famous for being the best land-based spot to watch what?",
    options: ["Lions", "Whales", "Birds", "Ships"],
    answer: "Whales",
    explanation: "Southern Right Whales come here to calve. The town has a 'Whale Crier' who blows a kelp horn when he spots them."
  },
  {
    id: 207,
    level: "Easy",
    question: "What kind of animal is a 'Shongololo'?",
    options: ["A snake", "A millipede", "A spider", "A beetle"],
    answer: "A millipede",
    explanation: "The name roughly translates to 'roll up'. Don't step on them, it's bad luck (and messy)."
  },
  {
    id: 208,
    level: "Easy",
    question: "Table Mountain is famous for its flat top, but what is the 'Tablecloth'?",
    options: ["Snow", "A cloud cover that pours over the edge", "A picnic blanket", "A type of flower"],
    answer: "A cloud cover that pours over the edge",
    explanation: "When the south-easter wind blows, the cloud tumbles down the mountain. It's majestic."
  },
  {
    id: 209,
    level: "Easy",
    question: "Which predator is known as the fastest land animal?",
    options: ["Lion", "Cheetah", "Leopard", "Springbok"],
    answer: "Cheetah",
    explanation: "They can go from 0 to 100km/h in 3 seconds. Basically a spotted Ferrari."
  },
  {
    id: 210,
    level: "Easy",
    question: "What is the largest bird in the world, found commonly in the Karoo?",
    options: ["Emu", "Ostrich", "Albatross", "Vulture"],
    answer: "Ostrich",
    explanation: "They can't fly, but they can kick like a mule. Oudtshoorn is the ostrich capital."
  },
  {
    id: 211,
    level: "Easy",
    question: "The 'Great White' is a type of...",
    options: ["Mountain", "Shark", "Cloud", "Flower"],
    answer: "Shark",
    explanation: "False Bay and Gansbaai are famous for them. You do not want to high-five this fish."
  },
  {
    id: 212,
    level: "Easy",
    question: "Which iconic tree looks like it was planted upside down with its roots in the air?",
    options: ["Oak", "Baobab", "Pine", "Willow"],
    answer: "Baobab",
    explanation: "They can live for thousands of years and are massive water reservoirs."
  },
  {
    id: 214,
    level: "Easy",
    question: "Which antelope is famous for its long, straight, spear-like horns and surviving in the Kalahari?",
    options: ["Kudu", "Gemsbok (Oryx)", "Impala", "Eland"],
    answer: "Gemsbok (Oryx)",
    explanation: "It's the desert warrior. Its striking black and white face mask is iconic."
  },
  {
    id: 215,
    level: "Easy",
    question: "The 'Knysna Forest' is famous for which elusive giant animal?",
    options: ["Knysna Elephant", "Knysna Lion", "Knysna Rhino", "Knysna Bear"],
    answer: "Knysna Elephant",
    explanation: "There is believed to be only one female left, known as 'The Matriarch'. They are true ghosts of the forest."
  },
  {
    id: 216,
    level: "Easy",
    question: "What is the longest river in South Africa?",
    options: ["The Vaal", "The Orange (Gariep)", "The Limpopo", "The Tugela"],
    answer: "The Orange (Gariep)",
    explanation: "It starts in Lesotho and flows all the way to the Atlantic Ocean."
  },
  {
    id: 217,
    level: "Easy",
    question: "Which insect is famous for rolling balls of poop?",
    options: ["Dung Beetle", "Ladybug", "Cricket", "Mosquito"],
    answer: "Dung Beetle",
    explanation: "They are the cleanup crew of the bush. They navigate using the Milky Way!"
  },
  {
    id: 218,
    level: "Easy",
    question: "The 'Strelitzia' flower is also known as the...",
    options: ["Bird of Paradise", "Rose of Sharon", "Lily of the Valley", "Sunflower"],
    answer: "Bird of Paradise",
    explanation: "It looks exactly like the head of a crane bird. It's featured on our 50 cent coin."
  },
  {
    id: 219,
    level: "Easy",
    question: "Which cute, bushy-tailed animal is famous for eating everything in your campsite?",
    options: ["Vervet Monkey", "Lion", "Hyena", "Giraffe"],
    answer: "Vervet Monkey",
    explanation: "With their blue faces (and other blue parts), they are adorable thieves. Close your windows!"
  },
  {
    id: 220,
    level: "Easy",
    question: "What colour are the 'White Lions' of Timbavati?",
    options: ["Pure White/Blonde", "Albino transparent", "Grey", "Orange"],
    answer: "Pure White/Blonde",
    explanation: "They aren't albinos; they have a genetic rarity (leucism). They are incredibly beautiful."
  },
  {
    id: 221,
    level: "Easy",
    question: "What is the 'Hole in the Wall'?",
    options: ["A donut shop", "A natural rock formation in the sea", "A tunnel", "A mine"],
    answer: "A natural rock formation in the sea",
    explanation: "Located on the Wild Coast, it's a massive cliff with a hole carved by waves over millions of years."
  },
  {
    id: 222,
    level: "Easy",
    question: "Which massive mountain range forms the border between South Africa and Lesotho?",
    options: ["The Drakensberg", "The Magaliesberg", "The Cederberg", "The Alps"],
    answer: "The Drakensberg",
    explanation: "In Zulu, it's called uKhahlamba ('Barrier of Spears'). It's our highest range."
  },
  {
    id: 223,
    level: "Easy",
    question: "The 'Meerkat' is famous for doing what?",
    options: ["Swimming", "Standing upright on guard duty", "Flying", "Singing"],
    answer: "Standing upright on guard duty",
    explanation: "Made famous by Timon (Lion King) and that insurance ad. They live in the Karoo and Kalahari."
  },
  {
    id: 224,
    level: "Easy",
    question: "Which province is known as the 'Land of the Rising Sun'?",
    options: ["Mpumalanga", "Gauteng", "Limpopo", "Free State"],
    answer: "Mpumalanga",
    explanation: "It is home to the Blyde River Canyon and the window to the Kruger Park."
  },
  {
    id: 225,
    level: "Easy",
    question: "What is the main danger of swimming in a river in Limpopo or KZN?",
    options: ["Hippos and Crocodiles", "Goldfish", "Dolphins", "Seals"],
    answer: "Hippos and Crocodiles",
    explanation: "Hippos kill more people in Africa than any other large animal. Don't swim there."
  },
  {
    id: 226,
    level: "Easy",
    question: "Which plant kingdom is unique to the Western Cape?",
    options: ["Fynbos", "Rainforest", "Tundra", "Savannah"],
    answer: "Fynbos",
    explanation: "It's the smallest but most diverse floral kingdom in the world. Table Mountain alone has more plant species than the UK."
  },
  {
    id: 227,
    level: "Easy",
    question: "The 'Secretary Bird' is famous for hunting what?",
    options: ["Snakes", "Fish", "Lions", "Fruit"],
    answer: "Snakes",
    explanation: "It stomps on them with powerful legs. It looks like it's wearing black cycling shorts."
  },
  {
    id: 228,
    level: "Easy",
    question: "What is the name of the cold ocean current flowing up the West Coast?",
    options: ["The Benguela", "The Agulhas", "The Gulf Stream", "The Titanic"],
    answer: "The Benguela",
    explanation: "It brings nutrient-rich water (and freezing temperatures) from Antarctica."
  },
  {
    id: 229,
    level: "Easy",
    question: "Which spotted cat is often confused with a Leopard but cannot retract its claws?",
    options: ["Cheetah", "Lion", "Tiger", "Jaguar"],
    answer: "Cheetah",
    explanation: "Cheetahs have tear marks on their faces and are built for speed. Leopards are built for power."
  },
  {
    id: 230,
    level: "Easy",
    question: "What is a 'Dassie' (Rock Hyrax) surprisingly related to?",
    options: ["The Elephant", "The Rat", "The Rabbit", "The Cat"],
    answer: "The Elephant",
    explanation: "Genetically, its closest living relative is the Elephant. Don't ask how that happened."
  },
  {
    id: 231,
    level: "Easy",
    question: "The 'Kgalagadi' Transfrontier Park is largely covered by...",
    options: ["Red sand dunes", "Forests", "Snow", "Swamps"],
    answer: "Red sand dunes",
    explanation: "A stunning desert landscape shared with Botswana. It's famous for black-maned lions."
  },
  {
    id: 232,
    level: "Easy",
    question: "Which common garden bird builds an intricate hanging nest woven from grass?",
    options: ["Weaver Bird", "Sparrow", "Pigeon", "Crow"],
    answer: "Weaver Bird",
    explanation: "The males build the nests to impress the females. If she doesn't like it, she destroys it. Tough crowd."
  },
  {
    id: 233,
    level: "Medium",
    question: "What is the 'Sardine Run'?",
    options: ["A marathon", "The largest biomass migration on earth", "A type of dance", "A fishing competition"],
    answer: "The largest biomass migration on earth",
    explanation: "Billions of sardines move up the east coast, followed by sharks, dolphins, whales, and birds. It's the 'Greatest Shoal on Earth'."
  },
  {
    id: 234,
    level: "Medium",
    question: "The 'Pangolin' is the world's only...",
    options: ["Flying mammal", "Scaly mammal", "Venomous mammal", "Immortal mammal"],
    answer: "Scaly mammal",
    explanation: "Tragically, they are also the most trafficked mammal. They roll into a ball when threatened."
  },
  {
    id: 235,
    level: "Medium",
    question: "Which tree is known as the 'Fever Tree' due to its greenish-yellow bark?",
    options: ["Acacia xanthophloea", "Oak", "Pine", "Gum"],
    answer: "Acacia xanthophloea",
    explanation: "Early travelers thought the tree caused malaria (fever), but it just grows in swamps where mosquitoes live."
  },
  {
    id: 236,
    level: "Medium",
    question: "The 'Augrabies Falls' name is derived from the Khoi word meaning...",
    options: ["Place of Great Noise", "Place of Gold", "Place of Quiet", "Place of Water"],
    answer: "Place of Great Noise",
    explanation: "When the Orange River floods, the sound is deafening as it crashes down the gorge."
  },
  {
    id: 237,
    level: "Medium",
    question: "Which antelope has a distinct white circle on its rump, supposedly for followers to see in the dark?",
    options: ["Waterbuck", "Kudu", "Springbok", "Impala"],
    answer: "Waterbuck",
    explanation: "The joke is that they sat on a freshly painted toilet seat."
  },
  {
    id: 238,
    level: "Medium",
    question: "The 'Spekboom' (Portulacaria afra) is a miracle plant because...",
    options: ["It absorbs massive amounts of carbon dioxide", "It grows gold", "It glows in the dark", "It kills mosquitoes"],
    answer: "It absorbs massive amounts of carbon dioxide",
    explanation: "It's a carbon sponge and is edible (tastes like sour apple). Everyone should plant one."
  },
  {
    id: 239,
    level: "Medium",
    question: "Where is the southernmost tip of Africa?",
    options: ["Cape Point", "Cape Agulhas", "Durban", "Robben Island"],
    answer: "Cape Agulhas",
    explanation: "Many think it's Cape Point, but Agulhas is the true tip where the Indian and Atlantic oceans meet."
  },
  {
    id: 240,
    level: "Medium",
    question: "The 'Blyde River Canyon' is unique because it is a...",
    options: ["Green Canyon (lush vegetation)", "Dry Canyon", "Ice Canyon", "Underwater Canyon"],
    answer: "Green Canyon (lush vegetation)",
    explanation: "It is the third largest canyon in the world and one of the only 'green' ones."
  },
  {
    id: 241,
    level: "Medium",
    question: "Which bird is South Africa's national bird?",
    options: ["Blue Crane", "Secretary Bird", "Fish Eagle", "Hadeda"],
    answer: "Blue Crane",
    explanation: "A graceful, tall bird often seen in the Overberg. It is vulnerable and culturally significant."
  },
  {
    id: 242,
    level: "Medium",
    question: "The 'Quiver Tree' (Kokerboom) got its name because...",
    options: ["The San people used its branches to make quivers for arrows", "It shakes in the wind", "It looks like a quiver", "It grows arrows"],
    answer: "The San people used its branches to make quivers for arrows",
    explanation: "The branches are hollow and tough, perfect for holding arrows."
  },
  {
    id: 243,
    level: "Medium",
    question: "What is the 'Ugly Five'?",
    options: ["Warthog, Hyena, Marabou Stork, Vulture, Wildebeest", "Lion, Leopard, Buffalo, Rhino, Elephant", "Rat, Bat, Snake, Spider, Toad", "None of the above"],
    answer: "Warthog, Hyena, Marabou Stork, Vulture, Wildebeest",
    explanation: "They might not be models, but they are full of character (and ecological importance)."
  },
  {
    id: 244,
    level: "Medium",
    question: "The 'Cango Caves' are located near which town?",
    options: ["Oudtshoorn", "George", "Knysna", "Cape Town"],
    answer: "Oudtshoorn",
    explanation: "They are massive limestone caverns. Don't get stuck in the 'Tunnel of Love' if you are claustrophobic."
  },
  {
    id: 245,
    level: "Medium",
    question: "Which snake is Africa's deadliest (causing the most deaths), although not the most venomous?",
    options: ["Puff Adder", "Black Mamba", "Boomslang", "Cobra"],
    answer: "Puff Adder",
    explanation: "It relies on camouflage and doesn't move when you approach, leading to people stepping on it."
  },
  {
    id: 246,
    level: "Medium",
    question: "The 'Knysna Loerie' (Turaco) is famous for what feature?",
    options: ["When it flies, it reveals brilliant red underwings", "It barks like a dog", "It has no feathers", "It is blue"],
    answer: "When it flies, it reveals brilliant red underwings",
    explanation: "It looks green while sitting, but is a flash of crimson in flight. The red pigment is unique to Turacos."
  },
  {
    id: 247,
    level: "Medium",
    question: "What is the 'Halfmens' (Half-human) plant?",
    options: ["A succulent found in the Richtersveld that looks like a person", "A type of cactus", "A flower", "A tree"],
    answer: "A succulent found in the Richtersveld that looks like a person",
    explanation: "Legend says they are the ancestors frozen in grief looking towards their homeland."
  },
  {
    id: 248,
    level: "Medium",
    question: "Which marine predator jumps out of the water (breaches) to catch seals in False Bay?",
    options: ["Great White Shark", "Orca", "Dolphin", "Barracuda"],
    answer: "Great White Shark",
    explanation: "The 'Air Jaws' phenomenon is spectacular and unique to this area due to the seal island geography."
  },
  {
    id: 249,
    level: "Medium",
    question: "The 'Little Five' includes the Ant Lion, Rhino Beetle, Buffalo Weaver, Leopard Tortoise, and...",
    options: ["Elephant Shrew", "Ant", "Mouse", "Lizard"],
    answer: "Elephant Shrew",
    explanation: "It's a clever play on the Big Five, highlighting the smaller wonders of the bush."
  },
  {
    id: 250,
    level: "Medium",
    question: "Which vast semi-desert region covers much of the Northern Cape?",
    options: ["The Karoo", "The Sahara", "The Gobi", "The Tundra"],
    answer: "The Karoo",
    explanation: "It's famous for sheep, windmills, silence, and incredible starry skies."
  },
  {
    id: 251,
    level: "Medium",
    question: "What is unique about the 'Bontebok' antelope?",
    options: ["It cannot jump", "It was saved from extinction by a farmer", "It has purple stripes", "It swims"],
    answer: "It was saved from extinction by a farmer",
    explanation: "They are endemic to the Western Cape. Alexander van der Byl fenced them in to save them."
  },
  {
    id: 252,
    level: "Medium",
    question: "The 'Wild Coast' is famous for its rolling hills and...",
    options: ["Cattle on the beach", "Snow", "Deserts", "Skyscrapers"],
    answer: "Cattle on the beach",
    explanation: "It's one of the few places in the world where Nguni cows regularly sunbathe on the sand."
  },
  {
    id: 253,
    level: "Medium",
    question: "Which tree produces a fruit that is used to make cream liqueur and makes elephants tipsy?",
    options: ["Marula", "Mopane", "Acacia", "Fig"],
    answer: "Marula",
    explanation: "The fruit ferments in the stomach. The Amarula liqueur is a national treasure."
  },
  {
    id: 254,
    level: "Medium",
    question: "The 'Tugela Falls' in the Drakensberg is...",
    options: ["The second highest waterfall in the world", "The widest waterfall", "A small stream", "Dried up"],
    answer: "The second highest waterfall in the world",
    explanation: "Some arguments suggest it might be the highest, beating Angel Falls, but it's officially #2."
  },
  {
    id: 255,
    level: "Medium",
    question: "What is 'Kelp'?",
    options: ["A massive underwater seaweed/algae", "A type of fish", "A rock", "A shell"],
    answer: "A massive underwater seaweed/algae",
    explanation: "The Great African Seaforest is essential for marine life and was featured in 'My Octopus Teacher'."
  },
  {
    id: 256,
    level: "Medium",
    question: "The 'Honey Badger' is famous for...",
    options: ["Being incredibly aggressive and fearless", "Making honey", "Being shy", "Sleeping"],
    answer: "Being incredibly aggressive and fearless",
    explanation: "It will fight lions, snakes, and bees. It essentially doesn't care."
  },
  {
    id: 258,
    level: "Medium",
    question: "The South African Coat of Arms prominently features which bird with uplifted wings?",
    options: ["Blue Crane", "Secretary Bird", "Fish Eagle", "Ostrich"],
    answer: "Secretary Bird",
    explanation: "It represents protection of the nation."
  },
  {
    id: 259,
    level: "Medium",
    question: "What is the 'King Protea's' scientific name?",
    options: ["Protea cynaroides", "Protea repens", "Protea neriifolia", "Protea magnifica"],
    answer: "Protea cynaroides",
    explanation: "It has the largest flower head in the genus."
  },
  {
    id: 260,
    level: "Medium",
    question: "Which lizard, found in the Karoo, curls up and bites its tail to protect its soft belly?",
    options: ["Armadillo Girdled Lizard", "Chameleon", "Gecko", "Monitor Lizard"],
    answer: "Armadillo Girdled Lizard",
    explanation: "It looks like a tiny dragon."
  },
  {
    id: 261,
    level: "Medium",
    question: "The 'Cape Doctor' is...",
    options: ["A famous surgeon", "The South-Easter wind", "A type of herbal tea", "A mountain"],
    answer: "The South-Easter wind",
    explanation: "It blows away pollution and clears the air, but it can blow your car door off if you aren't careful."
  },
  {
    id: 262,
    level: "Medium",
    question: "The 'Hadedas' are ibis birds known for having a fear of...",
    options: ["Heights", "Floating in the air (hence the screaming)", "Water", "Humans"],
    answer: "Floating in the air (hence the screaming)",
    explanation: "They scream as if they are terrified the ground is getting further away."
  },
  {
    id: 263,
    level: "Medium",
    question: "What is the 'Big Hole' in Kimberley?",
    options: ["A meteor crater", "The largest hand-dug excavation in the world", "A sinkhole", "A volcanic vent"],
    answer: "The largest hand-dug excavation in the world",
    explanation: "Miners dug it with picks and shovels looking for diamonds."
  },
  {
    id: 264,
    level: "Medium",
    question: "Which tree is South Africa's National Tree?",
    options: ["Real Yellowwood", "Baobab", "Marula", "Jacaranda"],
    answer: "Real Yellowwood",
    explanation: "Podocarpus latifolius. It grows slowly but can become a giant of the forest."
  },
  {
    id: 265,
    level: "Medium",
    question: "The 'Cape Cobra' varies in color from yellow to...",
    options: ["Black/Brown", "Pink", "Blue", "White"],
    answer: "Black/Brown",
    explanation: "It is highly venomous and often found in the Cape. It's often called a 'Koperkapel'."
  },
  {
    id: 266,
    level: "Hard",
    question: "The 'Coelacanth' is a fish that was thought to be extinct for 66 million years until it was found where?",
    options: ["East London, SA", "Sydney, Australia", "New York, USA", "Tokyo, Japan"],
    answer: "East London, SA",
    explanation: "Marjorie Courtenay-Latimer found it in a trawler's catch in 1938. It's a living fossil."
  },
  {
    id: 267,
    level: "Hard",
    question: "What is the 'Vredefort Dome'?",
    options: ["A stadium", "The world's largest verified meteor impact crater", "A mountain peak", "A volcanic pipe"],
    answer: "The world's largest verified meteor impact crater",
    explanation: "An asteroid 10-15km wide hit the Free State 2 billion years ago. Ouch."
  },
  {
    id: 268,
    level: "Hard",
    question: "The 'Riverine Rabbit' is famous for being...",
    options: ["The fastest rabbit", "Critically endangered and found only in the Karoo", "A swimming rabbit", "Blue in color"],
    answer: "Critically endangered and found only in the Karoo",
    explanation: "There are fewer than 250 left. It's one of the rarest mammals in the world."
  },
  {
    id: 269,
    level: "Hard",
    question: "What differentiates a Black Rhino from a White Rhino?",
    options: ["Color", "Lip shape", "Size of horn", "Tail length"],
    answer: "Lip shape",
    explanation: "White Rhinos have a wide (square) lip for grazing. Black Rhinos have a hooked lip for browsing bushes. Their color is actually similar."
  },
  {
    id: 270,
    level: "Hard",
    question: "The 'Modjadji Cycad' forest is unique because...",
    options: ["It is the largest concentration of a single cycad species in the world", "The trees are made of stone", "It grows underwater", "It glows"],
    answer: "It is the largest concentration of a single cycad species in the world",
    explanation: "These ancient plants date back to the dinosaur era and are protected by the Rain Queen."
  },
  {
    id: 271,
    level: "Hard",
    question: "What is 'Welwitschia mirabilis'?",
    options: ["A plant with only two leaves that lives for centuries", "A bird", "A frog", "A rock"],
    answer: "A plant with only two leaves that lives for centuries",
    explanation: "Found in the Namib desert (bordering SA). It looks like a pile of dead ribbons but is very much alive."
  }
];

export const cultureQuestions: QuizQuestion[] = [
  {
    id: 101,
    level: "Easy",
    question: "If a South African says they will do something 'now-now', when will it happen?",
    options: ["Immediately", "In a little while", "Never", "Yesterday"],
    answer: "In a little while",
    explanation: "South African time is relative. 'Now' is soon. 'Now-now' is sooner than 'just now', but later than 'now'."
  },
  {
    id: 102,
    level: "Easy",
    question: "What is the primary ingredient in the beloved South African snack 'Biltong'?",
    options: ["Dried Fruit", "Cured Meat", "Fried Dough", "Pickled Fish"],
    answer: "Cured Meat",
    explanation: "It's dried, cured meat. If you call it 'Jerky', please leave the country immediately."
  },
  {
    id: 103,
    level: "Easy",
    question: "A 'Bunny Chow' is a famous dish from Durban. What does it consist of?",
    options: ["A rabbit stew", "A hollowed-out loaf of bread filled with curry", "A vegetarian burger", "Fried dough balls"],
    answer: "A hollowed-out loaf of bread filled with curry",
    explanation: "No bunnies are harmed. It was created by Indian workers as a portable lunch container before Tupperware existed."
  },
  {
    id: 104,
    level: "Easy",
    question: "Which specific condiment is found in almost every South African fridge and is essential for bobotie?",
    options: ["Mrs. Ball's Chutney", "Tabasco Sauce", "Maple Syrup", "Soy Sauce"],
    answer: "Mrs. Ball's Chutney",
    explanation: "It's practically a food group. We put it on stews, cheese toasties, and basically everything."
  },
  {
    id: 105,
    level: "Easy",
    question: "If someone greets you with 'Aweh', what is the appropriate response?",
    options: ["Good day sir", "Aweh", "No thank you", "Run away"],
    answer: "Aweh",
    explanation: "'Aweh' is the universal word. It means hello, goodbye, yes, cool, and 'I agree'."
  },
  {
    id: 106,
    level: "Easy",
    question: "In South African taxi culture, what does pointing your index finger up in the air mean?",
    options: ["I am going to heaven", "Town / CBD", "Turn left", "Stop the taxi"],
    answer: "Town / CBD",
    explanation: "One finger up means you are heading to the city center. Get the hand signal wrong and you'll end up in the wrong suburb."
  },
  {
    id: 107,
    level: "Easy",
    question: "Which soapy has been running for decades and features the endless drama of the Moroka family?",
    options: ["7de Laan", "Generations", "Isidingo", "Egoli"],
    answer: "Generations",
    explanation: "Generations (and now The Legacy) is basically a national documentary on family feuds and advertising agencies."
  },
  {
    id: 108,
    level: "Easy",
    question: "What is a 'Vuvuzela' best known for?",
    options: ["Making a beautiful melody", "Being a quiet instrument", "Making a loud droning noise at soccer matches", "Calling cattle"],
    answer: "Making a loud droning noise at soccer matches",
    explanation: "The soundtrack of 2010. It sounds like an angry swarm of bees, but we love it."
  },
  {
    id: 109,
    level: "Easy",
    question: "If you are 'braaing', what are you doing?",
    options: ["Swimming", "Barbecuing meat on an open fire", "Fighting", "Dancing"],
    answer: "Barbecuing meat on an open fire",
    explanation: "Do not call it a BBQ. It is a spiritual experience involving wood, fire, and potato salad."
  },
  {
    id: 110,
    level: "Easy",
    question: "What is the name of the sweet, syrup-coated, plaited doughnut treat often enjoyed on Sundays?",
    options: ["Koeksister", "Vetkoek", "Melktert", "Rusks"],
    answer: "Koeksister",
    explanation: "Sticky, sweet, and crunchy. You will need to wash your hands for three days after eating one."
  },
  {
    id: 111,
    level: "Easy",
    question: "Which animal is NOT part of the 'Big Five'?",
    options: ["Lion", "Elephant", "Giraffe", "Buffalo"],
    answer: "Giraffe",
    explanation: "The Big Five are Lion, Leopard, Elephant, Rhino, and Buffalo. The Giraffe is just tall and friendly."
  },
  {
    id: 112,
    level: "Easy",
    question: "The 'Blue Bulls' rugby team hails from which city?",
    options: ["Cape Town", "Durban", "Pretoria", "Bloemfontein"],
    answer: "Pretoria",
    explanation: "Their fans are famous for wearing khaki and horns. They take their rugby very, very seriously."
  },
  {
    id: 113,
    level: "Easy",
    question: "What is 'Pap' made from?",
    options: ["Wheat flour", "Maize meal", "Rice", "Potatoes"],
    answer: "Maize meal",
    explanation: "The staple food of the nation. Whether it's crumbly (phutu) or stiff (stywe), you need it with your vleis."
  },
  {
    id: 114,
    level: "Easy",
    question: "Which South African comedian became the host of The Daily Show in the USA?",
    options: ["Leon Schuster", "Trevor Noah", "Barry Hilton", "Loyiso Gola"],
    answer: "Trevor Noah",
    explanation: "From Soweto to New York City. He put SA comedy on the map."
  },
  {
    id: 115,
    level: "Easy",
    question: "If something is 'lekker', it is...",
    options: ["Bad", "Nice / Good", "Expensive", "Far away"],
    answer: "Nice / Good",
    explanation: "Lekker is the most positive word in our vocabulary. A day, a car, or a person can be lekker."
  },
  {
    id: 116,
    level: "Easy",
    question: "What colour are the Springbok rugby jerseys?",
    options: ["Black and White", "Green and Gold", "Red and Blue", "Yellow and Black"],
    answer: "Green and Gold",
    explanation: "Green and Gold runs in our blood, especially when we beat the All Blacks."
  },
  {
    id: 117,
    level: "Easy",
    question: "Usually made by Ouma, what hard biscuit is designed to be dunked in coffee?",
    options: ["Rusk", "Scone", "Muffin", "Biscotti"],
    answer: "Rusk",
    explanation: "If you don't dunk a rusk, you risk breaking your teeth. It's a safety requirement."
  },
  {
    id: 118,
    level: "Easy",
    question: "What is the nickname for South Africa given by Desmond Tutu?",
    options: ["The Gold Nation", "The Rainbow Nation", "The Sunny Nation", "The Rugby Nation"],
    answer: "The Rainbow Nation",
    explanation: "Because we have so many different cultures, races, and languages living together."
  },
  {
    id: 119,
    level: "Easy",
    question: "Which huge mountain overlooks Cape Town?",
    options: ["Everest", "Table Mountain", "Kilimanjaro", "Drakensberg"],
    answer: "Table Mountain",
    explanation: "It's flat on top. If you see clouds coming over it, we say the 'tablecloth' is being laid."
  },
  {
    id: 120,
    level: "Easy",
    question: "Miriam Makeba was affectionately known as...",
    options: ["Mama Africa", "The Queen of Pop", "The Lady of Soul", "Sis Miriam"],
    answer: "Mama Africa",
    explanation: "A global icon of music and civil rights. 'Pata Pata' is still a banger."
  },
  {
    id: 121,
    level: "Easy",
    question: "What is a 'Gatsby'?",
    options: ["A book", "A giant sandwich filled with chips", "A type of dance", "A fancy hat"],
    answer: "A giant sandwich filled with chips",
    explanation: "A Cape Town legend. It's a foot-long roll filled with polony, steak, or masala, and lots of slap chips."
  },
  {
    id: 122,
    level: "Easy",
    question: "How many official languages does South Africa have?",
    options: ["2", "5", "11", "12"],
    answer: "12",
    explanation: "We had 11 for a long time, but Sign Language was officially added as the 12th!"
  },
  {
    id: 123,
    level: "Easy",
    question: "The 'Hadeda' bird is famous for...",
    options: ["Its beautiful feathers", "Its terrifyingly loud scream", "Being endangered", "Singing like a canary"],
    answer: "Its terrifyingly loud scream",
    explanation: "HAA-HAA-HAA! usually at 5am on a Sunday morning. The alarm clock of the suburbs."
  },
  {
    id: 124,
    level: "Easy",
    question: "Amarula Cream Liqueur is made from the fruit of which tree?",
    options: ["Marula", "Baobab", "Acacia", "Pine"],
    answer: "Marula",
    explanation: "Elephants reportedly get tipsy eating the fermented fruit. Humans put it in coffee or on ice cream."
  },
  {
    id: 125,
    level: "Easy",
    question: "What is the localized name for a traffic light?",
    options: ["Stop light", "Robot", "Beacon", "Signal"],
    answer: "Robot",
    explanation: "We are the only people who say 'Turn left at the robot' without expecting to see R2-D2."
  },
  {
    id: 126,
    level: "Easy",
    question: "If you drive a 'Bakkie', what are you driving?",
    options: ["A sedan", "A Pickup Truck", "A bus", "A bicycle"],
    answer: "A Pickup Truck",
    explanation: "Americans call it a pickup, Australians a ute. We call it a bakkie, and we load everything in it."
  },
  {
    id: 127,
    level: "Easy",
    question: "What is 'Chakalaka'?",
    options: ["A dance", "A spicy vegetable relish", "A type of beer", "A musical instrument"],
    answer: "A spicy vegetable relish",
    explanation: "Usually beans, carrots, peppers, and curry spices. It's the best friend of Pap."
  },
  {
    id: 128,
    level: "Easy",
    question: "If someone calls you a 'Mampara', they are saying...",
    options: ["You are smart", "You are an idiot / fool", "You are rich", "You are stylish"],
    answer: "You are an idiot / fool",
    explanation: "It's not a compliment. Don't be a mampara, study for the quiz."
  },
  {
    id: 129,
    level: "Easy",
    question: "What is the traditional beer brewed by the Xhosa and Zulu people called?",
    options: ["Umqombothi", "Castle Lager", "Black Label", "Amarula"],
    answer: "Umqombothi",
    explanation: "Made from maize, maize malt, sorghum malt, yeast, and water. It's thick, sour, and ceremonial."
  },
  {
    id: 130,
    level: "Easy",
    question: "Who is the puppet famous for being a political analyst and Chester Missing's partner?",
    options: ["Conrad Koch", "Casper de Vries", "Pieter-Dirk Uys", "Marc Lottering"],
    answer: "Conrad Koch",
    explanation: "Chester Missing (the puppet) gets away with saying things no human politician could survive."
  },
  {
    id: 131,
    level: "Easy",
    question: "What is the unique flavour of 'Stoney' cooldrink?",
    options: ["Orange", "Ginger", "Grape", "Cola"],
    answer: "Ginger",
    explanation: "The 'Kwere Kwere' extra strong ginger flavour burns the back of your throat, just right."
  },
  {
    id: 132,
    level: "Easy",
    question: "If you are 'swallowing a brick' (eating a 'kota'), what are you eating?",
    options: ["A quarter loaf of bread filled with chips, polony, cheese etc.", "A pizza", "A salad", "A burger"],
    answer: "A quarter loaf of bread filled with chips, polony, cheese etc.",
    explanation: "Common in Soweto. It's affordable, filling, and defies the laws of physics."
  },
  {
    id: 133,
    level: "Easy",
    question: "Which sport is Bafana Bafana associated with?",
    options: ["Rugby", "Cricket", "Soccer (Football)", "Netball"],
    answer: "Soccer (Football)",
    explanation: "The name means 'The Boys'. They break our hearts often, but we still support them."
  },
  {
    id: 134,
    level: "Medium",
    question: "If a person is 'sokkie' dancing, what kind of music is usually playing?",
    options: ["Jazz", "Afrikaans Pop / Boeremusiek", "Hip Hop", "Techno"],
    answer: "Afrikaans Pop / Boeremusiek",
    explanation: "It's a partner dance, usually in a hall or a dusty floor. Kurt Darren is likely singing."
  },
  {
    id: 135,
    level: "Medium",
    question: "Johnny Clegg was known as the 'White Zulu'. Which band did he front?",
    options: ["Ladysmith Black Mambazo", "Juluka / Savuka", "Mango Groove", "Stimela"],
    answer: "Juluka / Savuka",
    explanation: "He broke apartheid laws to perform with Sipho Mchunu. A true legend of crossover culture."
  },
  {
    id: 136,
    level: "Medium",
    question: "Brenda Fassie was the undisputed Queen of which music genre?",
    options: ["Kwaito", "Bubblegum Pop", "Jazz", "Opera"],
    answer: "Bubblegum Pop",
    explanation: "MaBrrr. Her song 'Weekend Special' is an eternal anthem."
  },
  {
    id: 137,
    level: "Medium",
    question: "The 'Kaapse Klopse' (Cape Minstrels) parade takes place on which date?",
    options: ["Christmas Day", "Tweede Nuwe Jaar (2nd Jan)", "Freedom Day", "Heritage Day"],
    answer: "Tweede Nuwe Jaar (2nd Jan)",
    explanation: "Historically, slaves were only given the day off on the 2nd of January. The celebration is colorful and loud."
  },
  {
    id: 138,
    level: "Medium",
    question: "Which local shoe brand is known as 'Vellies'?",
    options: ["Nike", "Veldskoen", "Bata", "Grasshoppers"],
    answer: "Veldskoen",
    explanation: "Made of leather and incredibly durable. Recently became trendy, but farmers have worn them for centuries."
  },
  {
    id: 139,
    level: "Medium",
    question: "In Kwaito culture, what is a 'Pantsula'?",
    options: ["A type of car", "A dancer/style icon with specific moves and dress code", "A type of food", "A politician"],
    answer: "A dancer/style icon with specific moves and dress code",
    explanation: "Pantsula is a lifestyle. Dickies, Converse, bucket hats, and incredibly fast footwork."
  },
  {
    id: 140,
    level: "Medium",
    question: "The artwork of Esther Mahlangu is famous for its geometric patterns. Which culture does it represent?",
    options: ["Ndebele", "Zulu", "Venda", "Tswana"],
    answer: "Ndebele",
    explanation: "She even painted a BMW art car. The Ndebele house painting style is iconic worldwide."
  },
  {
    id: 141,
    level: "Medium",
    question: "What is the Afrikaans word for a party or a good time, often involving dancing?",
    options: ["Jol", "Skollie", "Bakkie", "Stoep"],
    answer: "Jol",
    explanation: "'Are we going to a jol tonight?' works in English and Afrikaans."
  },
  {
    id: 142,
    level: "Medium",
    question: "Mandoza's hit song 'Nkalakatha' is famous because...",
    options: ["It is banned", "It is played at every wedding across all races", "It is a slow ballad", "It has no lyrics"],
    answer: "It is played at every wedding across all races",
    explanation: "When the bass line drops, everyone from Tannie Marie to Uncle Sipho runs to the dance floor."
  },
  {
    id: 143,
    level: "Medium",
    question: "What is 'Bobotie'?",
    options: ["A dessert", "A curried mince dish with an egg topping", "A type of bread", "A drink"],
    answer: "A curried mince dish with an egg topping",
    explanation: "A classic Cape Malay dish. The mix of savoury meat and sweet dried fruit is unique."
  },
  {
    id: 144,
    level: "Medium",
    question: "What does the slang word 'Eish' express?",
    options: ["Happiness", "Resignation, shock, or surprise", "Hunger", "Anger"],
    answer: "Resignation, shock, or surprise",
    explanation: "Dropped your phone? Eish. Price of petrol went up? Eish."
  },
  {
    id: 145,
    level: "Medium",
    question: "Zapiro is famous for his...",
    options: ["Cooking", "Satirical Cartoons", "Music", "Politics"],
    answer: "Satirical Cartoons",
    explanation: "His cartoons usually feature a showerhead or a sharp wit that annoys politicians."
  },
  {
    id: 146,
    level: "Medium",
    question: "Which city is known as 'Ethekwini'?",
    options: ["Johannesburg", "Durban", "Cape Town", "Polokwane"],
    answer: "Durban",
    explanation: "Home of the warm ocean, the Golden Mile, and the best curry."
  },
  {
    id: 147,
    level: "Medium",
    question: "What is a 'Shweshwe'?",
    options: ["A type of printed cotton fabric", "A traditional dance", "A musical instrument", "A spicy stew"],
    answer: "A type of printed cotton fabric",
    explanation: "Indigo-dyed geometric fabric, traditionally worn by Sotho women but now a high-fashion staple."
  },
  {
    id: 148,
    level: "Medium",
    question: "In the movie 'The Gods Must Be Crazy', who is the main character?",
    options: ["Nxau", "Shaka", "Leon", "Trevor"],
    answer: "Nxau",
    explanation: "A San bushman who encounters a Coke bottle dropped from the sky. It became a global hit in the 80s."
  },
  {
    id: 149,
    level: "Medium",
    question: "What is the name of the yellow rice often served with curry?",
    options: ["Basmati", "Geelrys", "Risotto", "Couscous"],
    answer: "Geelrys",
    explanation: "Rice cooked with turmeric and raisins. Sweet and savoury."
  },
  {
    id: 150,
    level: "Medium",
    question: "Ladysmith Black Mambazo is famous for which singing style?",
    options: ["Isicathamiya", "Opera", "Rap", "Country"],
    answer: "Isicathamiya",
    explanation: "A harmonious, a cappella style that originated with mine workers entertaining themselves."
  },
  {
    id: 151,
    level: "Medium",
    question: "What is 'Melktert'?",
    options: ["A meat pie", "A custard tart with cinnamon", "A fruit cake", "A smoothie"],
    answer: "A custard tart with cinnamon",
    explanation: "A tea time essential. If it doesn't have enough cinnamon on top, send it back."
  },
  {
    id: 152,
    level: "Medium",
    question: "Which SA artist created 'The Butcher Boys'?",
    options: ["William Kentridge", "Jane Alexander", "Irma Stern", "Gerard Sekoto"],
    answer: "Jane Alexander",
    explanation: "A powerful commentary on the dehumanizing effects of Apartheid, usually found in the National Gallery."
  },
  {
    id: 153,
    level: "Medium",
    question: "In Cape Town slang, what is a 'Salomie'?",
    options: ["A greeting", "A Roti Wrap (Curry rolled in roti)", "A type of fish", "A car"],
    answer: "A Roti Wrap (Curry rolled in roti)",
    explanation: "If you are in the Cape and you want lunch, a Salomie is pure comfort food."
  },
  {
    id: 154,
    level: "Medium",
    question: "Who is the Afrikaans rapper with the mustache and the 'Zef' style?",
    options: ["Jack Parow", "Die Antwoord", "Francois van Coke", "Karen Zoid"],
    answer: "Jack Parow",
    explanation: "He wears a long peak cap and raps about 'Cooler as Ekke'."
  },
  {
    id: 155,
    level: "Medium",
    question: "What is 'Hertzoggies'?",
    options: ["A rugby team", "Coconut and apricot jam tartlets", "A type of sausage", "A political party"],
    answer: "Coconut and apricot jam tartlets",
    explanation: "Named after Prime Minister J.B.M. Hertzog. Politics aside, the cookies are delicious."
  },
  {
    id: 156,
    level: "Medium",
    question: "Who created the comic strip 'Madam & Eve'?",
    options: ["Zapiro", "Francis, Dugmore & Rico", "Dav Pilkey", "Brett Murray"],
    answer: "Francis, Dugmore & Rico",
    explanation: "It perfectly captured the awkward transition of SA society through a domestic worker and her 'madam'."
  },
  {
    id: 157,
    level: "Medium",
    question: "The 'Venda' people are famous for the 'Domba' dance, which is also known as...",
    options: ["The Python Dance", "The Rain Dance", "The Reed Dance", "The Warrior Dance"],
    answer: "The Python Dance",
    explanation: "Young women form a long line that moves like a snake. It is a coming-of-age ceremony."
  },
  {
    id: 158,
    level: "Medium",
    question: "If you are eating 'Mogodu', what are you eating?",
    options: ["Tripe (Stomach lining)", "Chicken feet", "Spinach", "Pumpkin"],
    answer: "Tripe (Stomach lining)",
    explanation: "It needs to be cleaned very well and cooked slow. A delicacy in many cultures."
  },
  {
    id: 159,
    level: "Medium",
    question: "Who was the lead singer of the iconic 80s band 'Mango Groove'?",
    options: ["Claire Johnston", "PJ Powers", "Yvonne Chaka Chaka", "Lira"],
    answer: "Claire Johnston",
    explanation: "Their mix of pop and Marabi music gave us 'Special Star'."
  },
  {
    id: 160,
    level: "Medium",
    question: "The 'Reed Dance' (Umkhosi woMhlanga) is a massive annual ceremony for which nation?",
    options: ["Zulu", "Xhosa", "Sotho", "Tswana"],
    answer: "Zulu",
    explanation: "Thousands of maidens carry reeds to the King's palace. It celebrates purity and heritage."
  },
  {
    id: 161,
    level: "Medium",
    question: "What is 'Skop' or 'Smiley'?",
    options: ["A boiled sheep's head", "A happy person", "A type of beer", "A sweet pastry"],
    answer: "A boiled sheep's head",
    explanation: "It's called a smiley because when the lips retract during cooking, the sheep looks like it's grinning."
  },
  {
    id: 162,
    level: "Medium",
    question: "Hugh Masekela was a master of which instrument?",
    options: ["Guitar", "Trumpet/Flugelhorn", "Drums", "Piano"],
    answer: "Trumpet/Flugelhorn",
    explanation: "Bra Hugh gave us 'Grazing in the Grass'. He was an exile, an activist, and a jazz giant."
  },
  {
    id: 163,
    level: "Medium",
    question: "Which town is known for the 'Klein Karoo Nasionale Kunstefees' (KKNK)?",
    options: ["Oudtshoorn", "Stellenbosch", "Knysna", "George"],
    answer: "Oudtshoorn",
    explanation: "It's the biggest Afrikaans arts festival, held in the ostrich capital of the world."
  },
  {
    id: 164,
    level: "Medium",
    question: "What is the slang term for a R100 note?",
    options: ["A Clipper", "A Tiger", "A Brown", "A Mandela"],
    answer: "A Clipper",
    explanation: "R10 is a Tiger. R100 is a Clipper. Don't ask why, just pay the taxi driver."
  },
  {
    id: 165,
    level: "Medium",
    question: "Who wrote the play 'Master Harold...and the Boys'?",
    options: ["Athol Fugard", "John Kani", "Winston Ntshona", "Gibson Kente"],
    answer: "Athol Fugard",
    explanation: "Fugard is SA's most famous playwright. His work exposed the human tragedy of segregation."
  },
  {
    id: 166,
    level: "Medium",
    question: "The 'Cape Malay' community is descended largely from slaves brought from...",
    options: ["Indonesia / Malaysia", "West Africa", "Brazil", "India"],
    answer: "Indonesia / Malaysia",
    explanation: "They brought Islam and incredible spices, creating a unique culture in the Bo-Kaap."
  },
  {
    id: 167,
    level: "Hard",
    question: "The 'Gqom' music genre originated in which city?",
    options: ["Johannesburg", "Durban", "Cape Town", "Bloemfontein"],
    answer: "Durban",
    explanation: "Dark, minimalistic, bass-heavy house music that took the world by storm."
  },
  {
    id: 168,
    level: "Hard",
    question: "What is the 'Dop System' which historically affected the Coloured community in the Cape?",
    options: ["A payment system using alcohol", "A type of music", "A farming method", "A school system"],
    answer: "A payment system using alcohol",
    explanation: "Farm workers were paid in cheap wine ('dop') instead of cash, leading to generations of social issues."
  },
  {
    id: 169,
    level: "Hard",
    question: "In the game of 'Klawerjas', what is the highest trump card called?",
    options: ["The Pam", "The King", "The Ace", "The Joker"],
    answer: "The Pam",
    explanation: "Klawerjas is a serious card game in the Cape. If you don't know the rules, don't sit at the table."
  },
  {
    id: 170,
    level: "Hard",
    question: "Which flower is the National Flower of South Africa?",
    options: ["The King Protea", "The Aloe", "The Strelitzia", "The Cosmos"],
    answer: "The King Protea",
    explanation: "Protea Cynaroides. It's massive, prehistoric-looking, and very resilient."
  },
  {
    id: 171,
    level: "Hard",
    question: "What does 'Ubuntu' translate to?",
    options: ["I am because we are", "Freedom for all", "Power to the people", "Peace and Love"],
    answer: "I am because we are",
    explanation: "A philosophy of human connectedness. You cannot be human in isolation."
  },
  {
    id: 172,
    level: "Hard",
    question: "Who is the 'Ghoema' beat associated with?",
    options: ["Cape Town Minstrels", "Zulu War Dances", "Boeremusiek", "Jazz"],
    answer: "Cape Town Minstrels",
    explanation: "A rhythmic drum beat that underpins Cape Jazz and Minstrel music."
  },
  {
    id: 173,
    level: "Hard",
    question: "What is 'Mashonisa'?",
    options: ["A loan shark", "A teacher", "A priest", "A doctor"],
    answer: "A loan shark",
    explanation: "They lend money at crazy interest rates. Avoid the Mashonisa at all costs."
  },
  {
    id: 174,
    level: "Hard",
    question: "The 'Voortrekker Monument' frieze depicts which historical journey?",
    options: ["The Great Trek", "The Long Walk to Freedom", "The Mfecane", "The Gold Rush"],
    answer: "The Great Trek",
    explanation: "It's a massive marble frieze showing the Boers moving inland."
  },
  {
    id: 175,
    level: "Hard",
    question: "Which SA film won the Academy Award for Best Foreign Language Film in 2006?",
    options: ["Tsotsi", "Yesterday", "District 9", "Sarafina"],
    answer: "Tsotsi",
    explanation: "Directed by Gavin Hood. It told the gritty story of a township gangster finding redemption."
  },
  {
    id: 176,
    level: "Hard",
    question: "What is the 'Tokoloshe'?",
    options: ["A mischievous/evil dwarf spirit", "A type of antelope", "A river god", "A lucky charm"],
    answer: "A mischievous/evil dwarf spirit",
    explanation: "Many people raise their beds on bricks to stop the Tokoloshe from reaching them at night."
  },
  {
    id: 177,
    level: "Hard",
    question: "In the song 'Sister Bettina', usually called the alternate anthem, whose voice screams 'Magents!'?",
    options: ["Mgarimbe", "Mandoza", "Arthur Mafokate", "Zola 7"],
    answer: "Mgarimbe",
    explanation: "If 'Sister Bettina' plays, the party has officially peaked. No one knows the lyrics, just the vibe."
  },
  {
    id: 178,
    level: "Hard",
    question: "What is the specific name of the Sotho blanket worn by the King?",
    options: ["Seanamarena", "Khotso", "Pitseng", "Victoria"],
    answer: "Seanamarena",
    explanation: "It means 'To swear by the Chiefs'. These blankets are high status symbols."
  },
  {
    id: 179,
    level: "Hard",
    question: "Abdullah Ibrahim (Dollar Brand) wrote which jazz anthem of the struggle?",
    options: ["Mannenberg", "Meadowlands", "Soweto Blues", "Lakutshon'ilanga"],
    answer: "Mannenberg",
    explanation: "It has no words, but it became the soundtrack to the resistance in the Cape Flats."
  },
  {
    id: 180,
    level: "Hard",
    question: "The 'Nakon' (or Nakong) is a traditional instrument used by the Sotho people. What is it?",
    options: ["A cow horn trumpet", "A drum", "A string bow", "A whistle"],
    answer: "A cow horn trumpet",
    explanation: "It produces a deep, resonant sound similar to a ship's foghorn."
  },
  {
    id: 181,
    level: "Hard",
    question: "Who was the first black South African to feature on the cover of TIME magazine?",
    options: ["Miriam Makeba", "Steve Biko", "Nelson Mandela", "Brenda Fassie"],
    answer: "Miriam Makeba",
    explanation: "In 1960. She was banned from returning to SA shortly after."
  },
  {
    id: 182,
    level: "Hard",
    question: "In 'Fanagalo', a pidgin language used in mines, what languages are mixed?",
    options: ["Zulu, English, and Afrikaans", "Xhosa and French", "Sotho and Portuguese", "English and Latin"],
    answer: "Zulu, English, and Afrikaans",
    explanation: "It was created for command and control in the mines so workers from different regions could understand orders."
  },
  {
    id: 183,
    level: "Hard",
    question: "What is the name of the Indian sweetmeat made from chickpea flour, often shaped like diamonds?",
    options: ["Burfee", "Jalebi", "Ladoo", "Sooji"],
    answer: "Burfee",
    explanation: "Often covered in silver leaf (vark). It's incredibly sweet and milky."
  },
  {
    id: 184,
    level: "Hard",
    question: "The 'Uhadi' is a traditional Xhosa musical instrument. What type is it?",
    options: ["A musical bow", "A drum", "A flute", "A xylophone"],
    answer: "A musical bow",
    explanation: "It uses a calabash for resonance and is played by striking the string."
  },
  {
    id: 185,
    level: "Hard",
    question: "Gerard Sekoto is considered the father of...",
    options: ["Black South African Modernism", "Abstract Expressionism", "Sculpture", "Photography"],
    answer: "Black South African Modernism",
    explanation: "He recorded life in Sophiatown and District Six before going into exile in Paris."
  },
  {
    id: 186,
    level: "Hard",
    question: "Which specific spice mix is essential for a 'Durban Curry'?",
    options: ["Garam Masala", "Durban Masala (Red/Hot)", "Curry Powder", "Turmeric"],
    answer: "Durban Masala (Red/Hot)",
    explanation: "Durban curry is red and hot. It's distinct from Indian or Cape Malay curry."
  },
  {
    id: 187,
    level: "Hard",
    question: "The fictional character 'Van der Merwe' is the protagonist of what?",
    options: ["Thousands of Afrikaans jokes", "A horror movie", "A history book", "A cooking show"],
    answer: "Thousands of Afrikaans jokes",
    explanation: "Van der Merwe is always doing something silly. He is the 'Irishman' of SA jokes."
  },
  {
    id: 188,
    level: "Hard",
    question: "What is 'Isipakatshiyo' in Ndebele culture?",
    options: ["A beaded apron worn by women", "A hat", "A necklace", "A shield"],
    answer: "A beaded apron worn by women",
    explanation: "The stiff, rectangular apron is iconic to Ndebele dress."
  },
  {
    id: 190,
    level: "Hard",
    question: "Which South African actor is famous for playing 'The Mummy'?",
    options: ["Arnold Vosloo", "Sharlto Copley", "John Kani", "Adhir Kalyan"],
    answer: "Arnold Vosloo",
    explanation: "He is our very own Hollywood villain. He hates cats."
  },
  {
    id: 191,
    level: "Hard",
    question: "The 'Ama-kip-kip' snack is essentially what?",
    options: ["Coloured popcorn", "Dried fruit", "Chocolates", "Chips"],
    answer: "Coloured popcorn",
    explanation: "Sweet, colourful popcorn that stains your tongue and fingers. A childhood staple."
  },
  {
    id: 192,
    level: "Hard",
    question: "What is the 'Toyi-Toyi'?",
    options: ["A dance of protest", "A children's game", "A type of food", "A greeting"],
    answer: "A dance of protest",
    explanation: "A high-stepping movement used in political protests to intimidate the opposition."
  },
  {
    id: 193,
    level: "Hard",
    question: "Who is 'Sipho the Hotstix'?",
    options: ["Sipho Mabuse", "Sipho Sepamla", "Sipho Mchunu", "Sipho Pityana"],
    answer: "Sipho Mabuse",
    explanation: "His hit 'Burn Out' changed the game in the 80s."
  },
  {
    id: 194,
    level: "Hard",
    question: "What is the traditional Afrikaner sport of 'Jukskei' similar to?",
    options: ["Horseshoes", "Cricket", "Rugby", "Tennis"],
    answer: "Horseshoes",
    explanation: "It involves throwing a wooden pin (skei) at a peg in the ground. It originated from ox-wagon transport."
  },
  {
    id: 195,
    level: "Hard",
    question: "The 'Paternoster' fishing village is famous for which delicacy?",
    options: ["Crayfish (Kreef)", "Sushi", "Caviar", "Salmon"],
    answer: "Crayfish (Kreef)",
    explanation: "West Coast Rock Lobster. Best eaten with your hands while looking at the sea."
  },
  {
    id: 196,
    level: "Hard",
    question: "In SA Indian culture, what is a 'Thali'?",
    options: ["A metal platter with small bowls of various dishes", "A wedding dress", "A type of drum", "A prayer"],
    answer: "A metal platter with small bowls of various dishes",
    explanation: "It offers a balance of sweet, salt, bitter, sour, astringent, and spicy flavors."
  },
  {
    id: 197,
    level: "Hard",
    question: "Which famous artist lived in the 'Owl House' in Nieu-Bethesda?",
    options: ["Helen Martins", "Maggie Laubser", "Irma Stern", "Penny Siopis"],
    answer: "Helen Martins",
    explanation: "She transformed her house with crushed glass and cement sculptures. A beautiful but slightly creepy place."
  },
  {
    id: 198,
    level: "Hard",
    question: "What is the 'Comrades Marathon'?",
    options: ["An 89km Ultra Marathon", "A 10km Fun Run", "A 42km Marathon", "A cycling race"],
    answer: "An 89km Ultra Marathon",
    explanation: "The ultimate test of human endurance between Durban and Pietermaritzburg. You get a tiny medal and massive bragging rights."
  },
  {
    id: 199,
    level: "Hard",
    question: "What is the nickname for the South African cricket team?",
    options: ["The Proteas", "The Springboks", "The Lions", "The Zebras"],
    answer: "The Proteas",
    explanation: "Named after the national flower. They are world-class, except during World Cup semi-finals (too soon?)."
  }
];

export const geographyQuestions: QuizQuestion[] = [
  {
    id: 300,
    level: "Easy",
    question: "How many provinces does South Africa have?",
    options: ["4", "9", "11", "7"],
    answer: "9",
    explanation: "We used to have 4 huge ones, but now we have 9. The Northern Cape is the biggest but has the fewest people."
  },
  {
    id: 301,
    level: "Easy",
    question: "Which city is known as 'Egoli'?",
    options: ["Cape Town", "Durban", "Johannesburg", "Soweto"],
    answer: "Johannesburg",
    explanation: "It means 'Place of Gold' in Zulu. It is the economic heartbeat of the continent."
  },
  {
    id: 302,
    level: "Easy",
    question: "Which ocean lies to the east of South Africa?",
    options: ["Atlantic Ocean", "Indian Ocean", "Pacific Ocean", "Arctic Ocean"],
    answer: "Indian Ocean",
    explanation: "It's the warm one. The Atlantic on the west is the one that freezes your toes off."
  },
  {
    id: 303,
    level: "Easy",
    question: "What is the name of the national electricity utility that keeps us on our toes?",
    options: ["Telkom", "Eskom", "Transnet", "Sasol"],
    answer: "Eskom",
    explanation: "They are the sponsors of romantic candlelight dinners (whether you planned them or not)."
  },
  {
    id: 304,
    level: "Easy",
    question: "The 'Garden Route' stretches primarily between which two provinces?",
    options: ["Western Cape and Eastern Cape", "Gauteng and Limpopo", "KZN and Mpumalanga", "Free State and North West"],
    answer: "Western Cape and Eastern Cape",
    explanation: "A stunning stretch of coast from Mossel Bay to Storms River. A road tripper's dream."
  },
  {
    id: 305,
    level: "Easy",
    question: "What is a 'Spaza Shop'?",
    options: ["A large mall", "A small informal convenience store", "A car dealership", "A pharmacy"],
    answer: "A small informal convenience store",
    explanation: "Usually run from home, selling bread, milk, airtime, and chappies. The backbone of the township economy."
  },
  {
    id: 306,
    level: "Easy",
    question: "Which province is home to the Constitutional Court?",
    options: ["Western Cape", "Gauteng", "Free State", "KwaZulu-Natal"],
    answer: "Gauteng",
    explanation: "It sits on Constitution Hill in Johannesburg, built on the site of an old prison."
  },
  {
    id: 307,
    level: "Easy",
    question: "South Africa completely surrounds which independent kingdom?",
    options: ["Swaziland (Eswatini)", "Lesotho", "Mozambique", "Botswana"],
    answer: "Lesotho",
    explanation: "Lesotho is an enclave. It's the 'Kingdom in the Sky' because the whole country is high above sea level."
  },
  {
    id: 308,
    level: "Easy",
    question: "What is the busiest airport in Africa?",
    options: ["Cape Town International", "OR Tambo International", "King Shaka", "Lanseria"],
    answer: "OR Tambo International",
    explanation: "Located in Kempton Park, JHB. It handles millions of passengers who are usually rushing to buy tax-free perfume."
  },
  {
    id: 309,
    level: "Easy",
    question: "The 'JSE' stands for...",
    options: ["Johannesburg Stock Exchange", "Joburg Social Event", "Just Selling Everything", "Johannesburg Society of Engineers"],
    answer: "Johannesburg Stock Exchange",
    explanation: "It's located in Sandton and is the largest stock exchange in Africa."
  },
  {
    id: 310,
    level: "Easy",
    question: "Which fruit is South Africa NOT famous for exporting?",
    options: ["Grapes/Wine", "Citrus", "Apples", "Coconuts"],
    answer: "Coconuts",
    explanation: "We grow amazing oranges and grapes, but coconuts are more of a tropical island vibe."
  },
  {
    id: 311,
    level: "Easy",
    question: "What is a 'Stokvel'?",
    options: ["A type of dance", "A rotating savings club", "A farming tool", "A political party"],
    answer: "A rotating savings club",
    explanation: "A group of people contribute money to a central pot, and members take turns receiving the lump sum. It's built on trust."
  },
  {
    id: 312,
    level: "Easy",
    question: "Soweto is an acronym for...",
    options: ["South West Township", "South Western Town", "So Where To", "Southern West Total"],
    answer: "South West Township",
    explanation: "It was created in the 1930s. Today it's a massive, vibrant city within a city."
  },
  {
    id: 313,
    level: "Easy",
    question: "Which river forms the border between South Africa and Zimbabwe?",
    options: ["The Orange", "The Vaal", "The Limpopo", "The Tugela"],
    answer: "The Limpopo",
    explanation: "Rudyard Kipling called it the 'great grey-green, greasy Limpopo River'."
  },
  {
    id: 314,
    level: "Easy",
    question: "What is the main function of 'SARS'?",
    options: ["Treating diseases", "Collecting Taxes", "Building roads", "Arresting criminals"],
    answer: "Collecting Taxes",
    explanation: "The South African Revenue Service. The only people you really don't want to receive an SMS from."
  },
  {
    id: 315,
    level: "Easy",
    question: "The 'Gautrain' is a high-speed rail link connecting which areas?",
    options: ["Johannesburg, Pretoria, and the Airport", "Cape Town and Stellenbosch", "Durban and Pietermaritzburg", "Bloemfontein and Kimberley"],
    answer: "Johannesburg, Pretoria, and the Airport",
    explanation: "It's clean, fast, and surprisingly punctual. A rare gem in public transport."
  },
  {
    id: 316,
    level: "Easy",
    question: "Which city has the largest harbour in South Africa?",
    options: ["Cape Town", "Durban", "Port Elizabeth (Gqeberha)", "East London"],
    answer: "Durban",
    explanation: "It is the busiest port in sub-Saharan Africa. If you buy a car, it probably arrived here."
  },
  {
    id: 317,
    level: "Easy",
    question: "What precious stone was discovered in Kimberley?",
    options: ["Rubies", "Diamonds", "Emeralds", "Sapphires"],
    answer: "Diamonds",
    explanation: "The 'Diamond Rush' created the Big Hole and made Cecil John Rhodes very rich."
  },
  {
    id: 318,
    level: "Easy",
    question: "Which province is known for its sugar cane fields?",
    options: ["Gauteng", "KwaZulu-Natal", "Western Cape", "Free State"],
    answer: "KwaZulu-Natal",
    explanation: "Drive north or south of Durban and you will see endless green hills of cane."
  },
  {
    id: 319,
    level: "Easy",
    question: "What is an 'RDP House'?",
    options: ["A luxury villa", "Government-subsidized housing", "A hotel", "A houseboat"],
    answer: "Government-subsidized housing",
    explanation: "Reconstruction and Development Programme. Millions have been built since 1994."
  },
  {
    id: 320,
    level: "Easy",
    question: "Which South African company famously created fuel from coal?",
    options: ["Sasol", "Engen", "Shell", "BP"],
    answer: "Sasol",
    explanation: "Founded in the 1950s because SA had no oil but lots of coal. Secunda is basically a petrol factory."
  },
  {
    id: 321,
    level: "Easy",
    question: "The 'N1' highway connects which two major cities?",
    options: ["Cape Town and Johannesburg (and up to Zimbabwe)", "Durban and Joburg", "Cape Town and Port Elizabeth", "Upington and Bloemfontein"],
    answer: "Cape Town and Johannesburg (and up to Zimbabwe)",
    explanation: "It's the spine of the country. A long, long drive through the Karoo."
  },
  {
    id: 322,
    level: "Easy",
    question: "What is the 'Golden Mile'?",
    options: ["A stretch of beach front in Durban", "A gold mine", "A fancy street in Sandton", "An athletic race"],
    answer: "A stretch of beach front in Durban",
    explanation: "Hotels, piers, rickshaws, and warm water. It's a classic holiday spot."
  },
  {
    id: 323,
    level: "Easy",
    question: "Which demographic group makes up the majority of South Africa's population?",
    options: ["Black African", "White", "Coloured", "Indian/Asian"],
    answer: "Black African",
    explanation: "Roughly 81% of the population."
  },
  {
    id: 324,
    level: "Easy",
    question: "The 'V&A Waterfront' is a massive tourist hub in which city?",
    options: ["Cape Town", "Durban", "Knysna", "Port Elizabeth"],
    answer: "Cape Town",
    explanation: "Victoria & Alfred. It has expensive shops, seals, and expensive seagulls."
  },
  {
    id: 325,
    level: "Easy",
    question: "What is the 'Karoo' best known for farming?",
    options: ["Sheep (Lamb)", "Sugar Cane", "Bananas", "Pineapples"],
    answer: "Sheep (Lamb)",
    explanation: "Karoo Lamb is world-famous because the sheep eat aromatic bushes."
  },
  {
    id: 326,
    level: "Easy",
    question: "Which tech billionaire was born in Pretoria?",
    options: ["Mark Zuckerberg", "Elon Musk", "Jeff Bezos", "Bill Gates"],
    answer: "Elon Musk",
    explanation: "He went to Pretoria Boys High before heading off to build rockets and buy Twitter."
  },
  {
    id: 327,
    level: "Easy",
    question: "The 'Mother City' refers to...",
    options: ["Johannesburg", "Cape Town", "Bloemfontein", "Pretoria"],
    answer: "Cape Town",
    explanation: "Because it was the first city established by colonial settlers (and because it takes 9 months to get anything done there - joke!)."
  },
  {
    id: 328,
    level: "Easy",
    question: "Which bank uses the slogan 'Simpler. Better. Faster.'?",
    options: ["FNB", "Capitec", "Standard Bank", "Absa"],
    answer: "Capitec",
    explanation: "They disrupted the banking market with paperless banking and huge queues."
  },
  {
    id: 329,
    level: "Easy",
    question: "What is a 'Blue Flag' beach?",
    options: ["A beach with cold water", "A beach that meets high standards of safety and cleanliness", "A beach owned by the DA", "A beach for surfing"],
    answer: "A beach that meets high standards of safety and cleanliness",
    explanation: "It's an international award. SA has many of them."
  },
  {
    id: 330,
    level: "Easy",
    question: "Which mountains surrounds the winelands of Stellenbosch?",
    options: ["The Drakensberg", "The Hottentots Holland / Boland Mountains", "The Magaliesberg", "The Cederberg"],
    answer: "The Hottentots Holland / Boland Mountains",
    explanation: "Spectacular views best enjoyed with a glass of Pinotage."
  },
  {
    id: 331,
    level: "Easy",
    question: "What does 'SABC' stand for?",
    options: ["South African Broadcasting Corporation", "South African Beer Company", "South African Braai Committee", "South African Bus Company"],
    answer: "South African Broadcasting Corporation",
    explanation: "The state broadcaster. TV licenses are optional... just kidding, please pay your TV license."
  },
  {
    id: 332,
    level: "Easy",
    question: "Which major car manufacturer has a massive plant in Uitenhage (Kariega)?",
    options: ["Volkswagen (VW)", "Toyota", "BMW", "Ford"],
    answer: "Volkswagen (VW)",
    explanation: "VW Polos are practically the national car of South Africa."
  },
  {
    id: 333,
    level: "Medium",
    question: "Which province has the largest population?",
    options: ["KwaZulu-Natal", "Gauteng", "Western Cape", "Eastern Cape"],
    answer: "Gauteng",
    explanation: "Despite being the smallest province by land area, everyone moves there for the money."
  },
  {
    id: 334,
    level: "Medium",
    question: "What is the 'Gini Coefficient' and why is SA famous for it?",
    options: ["A measure of rainfall", "A measure of inequality (SA is the most unequal)", "A measure of gold purity", "A measure of cricket batting averages"],
    answer: "A measure of inequality (SA is the most unequal)",
    explanation: "Sadly, South Africa consistently ranks as the most unequal society in the world."
  },
  {
    id: 335,
    level: "Medium",
    question: "The 'Vaal Dam' primarily supplies water to which province?",
    options: ["Free State", "Gauteng", "North West", "Limpopo"],
    answer: "Gauteng",
    explanation: "It's the lifeblood of the industrial hub. When levels drop, Joburg panics."
  },
  {
    id: 336,
    level: "Medium",
    question: "Which town is known as the 'Ostrich Capital of the World'?",
    options: ["Oudtshoorn", "Graaff-Reinet", "Beaufort West", "Paarl"],
    answer: "Oudtshoorn",
    explanation: "In the late 1800s, ostrich feathers were worth more than their weight in gold."
  },
  {
    id: 337,
    level: "Medium",
    question: "Which sector is the largest employer in South Africa?",
    options: ["Mining", "Agriculture", "Government / Community Services", "Manufacturing"],
    answer: "Government / Community Services",
    explanation: "The state is the biggest boss."
  },
  {
    id: 338,
    level: "Medium",
    question: "What is 'Load Reduction' vs 'Load Shedding'?",
    options: ["They are the same thing", "Reduction is for rich areas, Shedding for poor", "Reduction prevents transformer explosions in specific areas, Shedding is national grid saving", "Reduction is voluntary"],
    answer: "Reduction prevents transformer explosions in specific areas, Shedding is national grid saving",
    explanation: "It's a subtle distinction, but the result is the same: You are sitting in the dark."
  },
  {
    id: 339,
    level: "Medium",
    question: "The 'Wild Coast' is in which province?",
    options: ["Western Cape", "Eastern Cape", "KwaZulu-Natal", "Northern Cape"],
    answer: "Eastern Cape",
    explanation: "It was formerly the Transkei. It's rugged, rural, and incredibly beautiful."
  },
  {
    id: 340,
    level: "Medium",
    question: "Which platinum-rich belt is found in the North West province?",
    options: ["The Bushveld Igneous Complex", "The Karoo Supergroup", "The Barberton Greenstone", "The Witwatersrand Basin"],
    answer: "The Bushveld Igneous Complex",
    explanation: "Rustenburg is the center of the world's platinum production."
  },
  {
    id: 341,
    level: "Medium",
    question: "What is the 'Square Kilometre Array' (SKA) in the Karoo?",
    options: ["A massive solar farm", "The world's largest radio telescope", "A missile testing site", "A giant art installation"],
    answer: "The world's largest radio telescope",
    explanation: "Scientists listen to the universe from Carnarvon because it's so quiet there (no radio interference)."
  },
  {
    id: 342,
    level: "Medium",
    question: "The 'N3' highway connects Johannesburg to...",
    options: ["Cape Town", "Durban", "Bloemfontein", "Polokwane"],
    answer: "Durban",
    explanation: "The holiday highway. Beware of trucks and Van Reenen's Pass."
  },
  {
    id: 343,
    level: "Medium",
    question: "Which city is colloquially known as 'Slaapstad'?",
    options: ["Pretoria", "Cape Town", "Durban", "Port Elizabeth"],
    answer: "Cape Town",
    explanation: "A play on 'Kaapstad' and 'Sleep'. It implies Capetonians are laid back (or lazy, depending on who you ask)."
  },
  {
    id: 344,
    level: "Medium",
    question: "What is the 'Black Tax'?",
    options: ["A tax on coal", "Financial support provided by black professionals to extended family", "A government levy", "A toll road fee"],
    answer: "Financial support provided by black professionals to extended family",
    explanation: "It's a social phenomenon where first-generation earners support parents and siblings, affecting their own wealth building."
  },
  {
    id: 345,
    level: "Medium",
    question: "Which town hosts the 'National Arts Festival' every year?",
    options: ["Grahamstown (Makhanda)", "Stellenbosch", "Clarens", "Hilton"],
    answer: "Grahamstown (Makhanda)",
    explanation: "It's the biggest arts fest in Africa. The whole town becomes a stage."
  },
  {
    id: 346,
    level: "Medium",
    question: "The 'Coega' IDZ (Industrial Development Zone) is located near...",
    options: ["Cape Town", "Port Elizabeth (Gqeberha)", "Richards Bay", "Saldanha"],
    answer: "Port Elizabeth (Gqeberha)",
    explanation: "It's a massive deepwater port and industrial complex."
  },
  {
    id: 347,
    level: "Medium",
    question: "Which language is the most widely spoken *home language* in South Africa?",
    options: ["English", "Zulu (isiZulu)", "Xhosa (isiXhosa)", "Afrikaans"],
    answer: "Zulu (isiZulu)",
    explanation: "English is the business language, but Zulu is the most common mother tongue (about 23%)."
  },
  {
    id: 348,
    level: "Medium",
    question: "What is 'Naspers' primarily famous for?",
    options: ["Mining", "Media and Technology investing", "Farming", "Construction"],
    answer: "Media and Technology investing",
    explanation: "They made a very, very lucky bet on Tencent (China) and became Africa's most valuable company."
  },
  {
    id: 349,
    level: "Medium",
    question: "Where is the legislative capital (Parliament) located?",
    options: ["Pretoria", "Cape Town", "Bloemfontein", "Midrand"],
    answer: "Cape Town",
    explanation: "MPs fly down to Cape Town to argue in the House."
  },
  {
    id: 350,
    level: "Medium",
    question: "The 'Drakensberg' acts as a watershed. Rivers flowing WEST go to the Atlantic, rivers flowing EAST go to...",
    options: ["The Indian Ocean", "The Mediterranean", "The Red Sea", "Nowhere"],
    answer: "The Indian Ocean",
    explanation: "The Tugela flows east (short and fast). The Orange flows west (long and slow)."
  },
  {
    id: 351,
    level: "Medium",
    question: "Which university is located in the Eastern Cape and produced leaders like Mandela and Mugabe?",
    options: ["UCT", "Fort Hare", "Wits", "Stellenbosch"],
    answer: "Fort Hare",
    explanation: "It was the intellectual hub of black leadership during the colonial/apartheid era."
  },
  {
    id: 352,
    level: "Medium",
    question: "What is the 'Cradle of Humankind' classified as?",
    options: ["A National Park", "A UNESCO World Heritage Site", "A Theme Park", "A Mine"],
    answer: "A UNESCO World Heritage Site",
    explanation: "It contains the richest evidence of human evolution."
  },
  {
    id: 353,
    level: "Medium",
    question: "Which industry created the town of Secunda?",
    options: ["Gold", "Diamonds", "Synthetic Fuel (Coal-to-Liquid)", "Cars"],
    answer: "Synthetic Fuel (Coal-to-Liquid)",
    explanation: "Built by Sasol. The chimneys are some of the tallest structures in the southern hemisphere."
  },
  {
    id: 354,
    level: "Medium",
    question: "The 'Swartland' region is famous for...",
    options: ["Wheat fields and vineyards", "Coal mines", "Forests", "Deserts"],
    answer: "Wheat fields and vineyards",
    explanation: "It's the breadbasket of the Cape. In summer, it's golden; in winter, green."
  },
  {
    id: 355,
    level: "Medium",
    question: "What is 'Discovery' famous for inventing in the insurance world?",
    options: ["Vitality (Behavioral Insurance)", "Car insurance", "Life cover", "Medical Aid"],
    answer: "Vitality (Behavioral Insurance)",
    explanation: "The idea of rewarding people for going to the gym and buying healthy food went global."
  },
  {
    id: 356,
    level: "Medium",
    question: "Which South African city has the largest Indian population outside of India?",
    options: ["Cape Town", "Johannesburg", "Durban", "Pretoria"],
    answer: "Durban",
    explanation: "Indentured labourers arrived in 1860. Their influence on the city's food and culture is massive."
  },
  {
    id: 357,
    level: "Medium",
    question: "What is 'Checkers Sixty60'?",
    options: ["A retirement plan", "A grocery delivery app", "A dance", "A lottery"],
    answer: "A grocery delivery app",
    explanation: "Those teal motorbikes took over the roads. It revolutionized shopping in SA."
  },
  {
    id: 358,
    level: "Medium",
    question: "The 'Maputo Corridor' connects Gauteng to...",
    options: ["Mozambique's port", "Zimbabwe", "Botswana", "Namibia"],
    answer: "Mozambique's port",
    explanation: "It's a vital trade route for exporting minerals."
  },
  {
    id: 359,
    level: "Medium",
    question: "Which town is famous for cherries and snow in winter?",
    options: ["Ficksburg", "Clarens", "Harrismith", "Bethlehem"],
    answer: "Ficksburg",
    explanation: "The Cherry Capital of the World (or at least SA). The Cherry Festival is huge."
  },
  {
    id: 360,
    level: "Medium",
    question: "What is the 'taxi industry's' famous hand signal for 'Fourways'?",
    options: ["Four fingers up", "Pointing down", "A fist", "Waving"],
    answer: "Four fingers up",
    explanation: "If you point down, you are going local. Four fingers gets you to Fourways. It's a complex sign language."
  },
  {
    id: 361,
    level: "Medium",
    question: "Where is the 'Silicon Valley' of South Africa considered to be?",
    options: ["Stellenbosch / Cape Town", "Durban", "Soweto", "Polokwane"],
    answer: "Stellenbosch / Cape Town",
    explanation: "Home to many tech startups, Amazon's dev center, and expensive coffee."
  },
  {
    id: 362,
    level: "Medium",
    question: "Which dam is the largest by volume in South Africa?",
    options: ["Vaal Dam", "Gariep Dam", "Sterkfontein Dam", "Pongolapoort Dam"],
    answer: "Gariep Dam",
    explanation: "It's a massive concrete wall on the Orange River."
  },
  {
    id: 363,
    level: "Medium",
    question: "What is 'tenderpreneurship'?",
    options: ["A legitimate business degree", "Businesspeople who rely exclusively on government contracts (tenders)", "Soft leadership", "Farming"],
    answer: "Businesspeople who rely exclusively on government contracts (tenders)",
    explanation: "A loaded term, often associated with inflated prices and political connections."
  },
  {
    id: 364,
    level: "Medium",
    question: "Which province is the only one with no coastline and no international borders?",
    options: ["Gauteng", "Free State", "North West", "Limpopo"],
    answer: "Gauteng",
    explanation: "Wait, Gauteng borders no other countries? Correct. Free State borders Lesotho. North West borders Botswana. Limpopo borders Zim/Bots/Moz."
  },
  {
    id: 365,
    level: "Medium",
    question: "The 'N2' highway runs along the coast from Cape Town to...",
    options: ["Ermelo (Mpumalanga)", "Johannesburg", "Bloemfontein", "Upington"],
    answer: "Ermelo (Mpumalanga)",
    explanation: "It goes all the way through the Garden Route, Wild Coast, KZN, and turns inland near Swaziland."
  },
  {
    id: 366,
    level: "Hard",
    question: "What is the 'Lesotho Highlands Water Project'?",
    options: ["A ski resort", "A massive system of dams and tunnels sending water to Gauteng", "A bridge", "A farming project"],
    answer: "A massive system of dams and tunnels sending water to Gauteng",
    explanation: "Gauteng drinks water that falls as snow in Lesotho. We pay royalties to Lesotho for it."
  },
  {
    id: 367,
    level: "Hard",
    question: "Which South African town is the coldest, often recording the lowest temperatures?",
    options: ["Sutherland", "Buffelsfontein", "Kimberley", "Upington"],
    answer: "Buffelsfontein",
    explanation: "Sutherland is famous for cold, but Buffelsfontein (near Molteno) holds the record (-20.1C)."
  },
  {
    id: 368,
    level: "Hard",
    question: "What is the 'Sishen-Saldanha' line?",
    options: ["A fashion line", "A heavy-haul railway line for iron ore", "A border", "A pipeline"],
    answer: "A heavy-haul railway line for iron ore",
    explanation: "It's an 861km railway moving iron ore from the Northern Cape to the ocean. The trains are kilometers long."
  },
  {
    id: 369,
    level: "Hard",
    question: "Richards Bay Coal Terminal (RBCT) is unique because...",
    options: ["It is the largest single coal export terminal in the world", "It is underground", "It exports diamonds", "It is closed"],
    answer: "It is the largest single coal export terminal in the world",
    explanation: "Millions of tons of black gold leave here for Asia and Europe."
  },
  {
    id: 370,
    level: "Hard",
    question: "Which 'Bantustan' (Homeland) was technically 'independent' and had its own casinos like Sun City?",
    options: ["Bophuthatswana", "Transkei", "Ciskei", "Venda"],
    answer: "Bophuthatswana",
    explanation: "Sol Kerzner built Sun City there because gambling was illegal in South Africa proper."
  },
  {
    id: 371,
    level: "Hard",
    question: "What is the 'Namaqualand' famous for in Spring?",
    options: ["Snow", "A massive explosion of wild flowers", "Floods", "Migration of wildebeest"],
    answer: "A massive explosion of wild flowers",
    explanation: "The dry dusty earth turns into a carpet of orange and purple daisies."
  },
  {
    id: 372,
    level: "Hard",
    question: "The 'Koeberg' power station near Cape Town is unique because...",
    options: ["It is the only nuclear power station in Africa", "It runs on solar", "It burns trash", "It is underwater"],
    answer: "It is the only nuclear power station in Africa",
    explanation: "It provides much of the Western Cape's power."
  },
  {
    id: 373,
    level: "Hard",
    question: "Where is the geographical center of South Africa roughly located?",
    options: ["Near Hanover / Colesberg", "Bloemfontein", "Kimberley", "Upington"],
    answer: "Near Hanover / Colesberg",
    explanation: "If you balance the map on a pin, it would sit somewhere in the Great Karoo."
  },
  {
    id: 374,
    level: "Hard",
    question: "Which language was recently (2023) signed into law as the 12th official language?",
    options: ["Khoi", "San", "South African Sign Language (SASL)", "Fanagalo"],
    answer: "South African Sign Language (SASL)",
    explanation: "A massive victory for the deaf community."
  },
  {
    id: 375,
    level: "Hard",
    question: "What is the 'Richtersveld' known for culturally?",
    options: ["It is owned and managed by the local Nama community", "It is a Zulu kingdom", "It is a British colony", "It is uninhabited"],
    answer: "It is owned and managed by the local Nama community",
    explanation: "A UNESCO site where traditional transhumance (moving livestock with seasons) still happens."
  },
  {
    id: 376,
    level: "Hard",
    question: "Which city has the highest altitude among the major metros?",
    options: ["Johannesburg", "Pretoria", "Bloemfontein", "Polokwane"],
    answer: "Johannesburg",
    explanation: "Joburg is about 1,753m above sea level. That's why coastal rugby teams struggle to breathe there."
  },
  {
    id: 377,
    level: "Hard",
    question: "The 'Merensky Reef' is famous for containing the world's largest deposits of...",
    options: ["Platinum Group Metals (PGMs)", "Gold", "Coal", "Uranium"],
    answer: "Platinum Group Metals (PGMs)",
    explanation: "Named after geologist Hans Merensky. It's the reason the North West province has an economy."
  },
  {
    id: 378,
    level: "Hard",
    question: "Which town is the capital of the Northern Cape?",
    options: ["Kimberley", "Upington", "Springbok", "De Aar"],
    answer: "Kimberley",
    explanation: "The diamond city is the administrative heart of the vast province."
  },
  {
    id: 379,
    level: "Hard",
    question: "What is the 'Gauteng-KZN Corridor' responsible for?",
    options: ["Moving 70% of SA's imports/exports", "Moving tourists", "Moving water", "Moving cattle"],
    answer: "Moving 70% of SA's imports/exports",
    explanation: "The N3 highway is the busiest trade artery in the country."
  },
  {
    id: 380,
    level: "Hard",
    question: "What is the 'Agulhas Bank'?",
    options: ["A financial institution", "A broad, shallow part of the ocean shelf", "A river bank", "A mountain"],
    answer: "A broad, shallow part of the ocean shelf",
    explanation: "It is a rich fishing ground and where the Atlantic and Indian oceans mix."
  },
  {
    id: 381,
    level: "Hard",
    question: "Which South African town has the only south-facing bay in the country?",
    options: ["Jeffreys Bay", "Mossel Bay", "Saldanha", "Gordon's Bay"],
    answer: "Jeffreys Bay",
    explanation: "This geography creates the perfect right-hand point break waves (Supertubes)."
  },
  {
    id: 382,
    level: "Hard",
    question: "The 'Khoisan' languages are linguistically unique because of their...",
    options: ["Click consonants", "Singing tone", "Lack of vowels", "Use of whistling"],
    answer: "Click consonants",
    explanation: "The clicks (!, //, #) were adopted into Nguni languages like Xhosa and Zulu."
  },
  {
    id: 383,
    level: "Hard",
    question: "What is 'Pelindaba' famous for?",
    options: ["SA's main nuclear research center", "A dance", "A prison", "A farm"],
    answer: "SA's main nuclear research center",
    explanation: "It's where SA developed (and later dismantled) its nuclear weapons."
  },
  {
    id: 384,
    level: "Hard",
    question: "Which town was renamed 'Makhanda'?",
    options: ["Grahamstown", "Port Elizabeth", "King William's Town", "East London"],
    answer: "Grahamstown",
    explanation: "Renamed in honor of the Xhosa warrior and prophet Makhanda Nxele."
  },
  {
    id: 385,
    level: "Hard",
    question: "The 'Chapman's Peak Drive' is an engineering marvel carved out of...",
    options: ["Granite and Sandstone", "Ice", "Mud", "Coral"],
    answer: "Granite and Sandstone",
    explanation: "It connects Hout Bay to Noordhoek. It falls down occasionally, but it's pretty."
  },
  {
    id: 386,
    level: "Hard",
    question: "What is the 'Caledon River' famous for defining?",
    options: ["The border between Free State and Lesotho", "The border of Namibia", "The Garden Route", "The Kruger Park"],
    answer: "The border between Free State and Lesotho",
    explanation: "It flows into the Orange River."
  },
  {
    id: 387,
    level: "Hard",
    question: "Which sector contributes the most to SA's GDP?",
    options: ["Finance, Real Estate, and Business Services", "Mining", "Agriculture", "Manufacturing"],
    answer: "Finance, Real Estate, and Business Services",
    explanation: "SA has a very sophisticated financial sector (banks, insurance) compared to the rest of the continent."
  },
  {
    id: 388,
    level: "Hard",
    question: "What is 'Orania'?",
    options: ["An Afrikaner-only town in the Northern Cape", "A type of orange", "A river", "A mine"],
    answer: "An Afrikaner-only town in the Northern Cape",
    explanation: "A controversial enclave that issues its own currency (the Ora)."
  },
  {
    id: 389,
    level: "Hard",
    question: "The 'Mpumalanga Highveld' is the center of which energy production?",
    options: ["Coal-fired power stations", "Hydroelectric", "Wind farms", "Nuclear"],
    answer: "Coal-fired power stations",
    explanation: "It has massive coal deposits, so most of Eskom's power stations are clustered there."
  },
  {
    id: 390,
    level: "Hard",
    question: "What is the 'Tugela-Vaal Transfer Scheme'?",
    options: ["Pumping water over the Drakensberg from KZN to Gauteng", "A road", "A train", "A money laundering scheme"],
    answer: "Pumping water over the Drakensberg from KZN to Gauteng",
    explanation: "An engineering feat. Water is pumped UP the mountains to feed the Sterkfontein Dam."
  },
  {
    id: 391,
    level: "Hard",
    question: "Which municipality includes Pretoria?",
    options: ["Tshwane", "Ekurhuleni", "eThekwini", "Mangaung"],
    answer: "Tshwane",
    explanation: "City of Tshwane Metropolitan Municipality. 'Pretoria' is effectively the CBD."
  },
  {
    id: 392,
    level: "Hard",
    question: "What is the 'Maloti-Drakensberg Park'?",
    options: ["A Transfrontier World Heritage Site", "A shopping mall", "A zoo", "A car park"],
    answer: "A Transfrontier World Heritage Site",
    explanation: "Shared between SA and Lesotho, protecting the mountains and rock art."
  },
  {
    id: 393,
    level: "Hard",
    question: "Which river mouth forms the border between SA and Namibia?",
    options: ["Orange River", "Kunene River", "Limpopo River", "Fish River"],
    answer: "Orange River",
    explanation: "The border is actually on the northern bank, or the middle? It's been a dispute, but generally the Orange River."
  },
  {
    id: 394,
    level: "Hard",
    question: "The 'Hartebeesthoek Radio Astronomy Observatory' (HartRAO) is located in...",
    options: ["Gauteng", "Northern Cape", "Western Cape", "KZN"],
    answer: "Gauteng",
    explanation: "Located in a valley to shield it from radio noise, near Krugersdorp. It was built by NASA originally."
  },
  {
    id: 395,
    level: "Hard",
    question: "What is 'Saldanha Bay' known for besides the port?",
    options: ["A Naval base and steel mill", "Gold mining", "Farming", "Tourism only"],
    answer: "A Naval base and steel mill",
    explanation: "It's the deepest natural harbour in the Southern Hemisphere."
  },
  {
    id: 396,
    level: "Hard",
    question: "The 'Wild Card' is a program used for...",
    options: ["Accessing National Parks (SANParks)", "Gambling", "Voting", "Banking"],
    answer: "Accessing National Parks (SANParks)",
    explanation: "It gives locals cheaper access to parks like Kruger and Addo."
  },
  {
    id: 397,
    level: "Hard",
    question: "Which small town is known as the 'Star of the Karoo'?",
    options: ["Graaff-Reinet", "Cradock", "Middelburg", "Hanover"],
    answer: "Graaff-Reinet",
    explanation: "It has over 200 national monuments and is surrounded by the Camdeboo National Park."
  },
  {
    id: 398,
    level: "Hard",
    question: "What is the 'B-BBEE' policy?",
    options: ["Broad-Based Black Economic Empowerment", "Big Business Banking Entry", "Black Building Better Economics", "Bureau of Business"],
    answer: "Broad-Based Black Economic Empowerment",
    explanation: "A policy to redress the inequalities of Apartheid by bringing black people into the economy."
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
    id: "nature",
    name: "Nature & Wildlife",
    icon: "Leaf",
    description: "From the Big Five to Fynbos - explore SA's natural wonders!",
    questions: natureQuestions
  },
  {
    id: "culture",
    name: "Culture & Slang",
    icon: "Music",
    description: "From amapiano to 'just now', how well do you know SA culture?",
    questions: cultureQuestions
  },
  {
    id: "geography",
    name: "Geography & Society",
    icon: "MapPin",
    description: "Provinces, cities, economy & infrastructure - know your Mzansi!",
    questions: geographyQuestions
  },
  {
    id: "mixed",
    name: "Mixed Masala",
    icon: "Shuffle",
    description: "A spicy mix of everything! All themes combined.",
    questions: [...historyQuestions, ...cultureQuestions, ...natureQuestions, ...geographyQuestions]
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
  if (airtime >= 160) return { rank: "The Grootman / Gogo", emoji: "crown" };
  if (airtime >= 120) return { rank: "The Top Laanie", emoji: "star" };
  if (airtime >= 80) return { rank: "The Local", emoji: "home" };
  if (airtime >= 40) return { rank: "The Born Free", emoji: "flag" };
  return { rank: "The Tourist", emoji: "camera" };
};

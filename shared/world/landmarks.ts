/**
 * Real-world landmarks: open-air universes that show up mixed into the endless world outside the
 * seed grid. Each one is drawn by a parametric monument sprite (`arch` + `p`) on a plaza; tourists
 * around it are generated on the client, so every visitor meets a different crowd.
 */

import { ROWS3, type LandmarkArch3 } from './landmarks2';
import { ROWS4, type LandmarkArch4 } from './rows4';

export type LandmarkArch =
  | 'pyramid' | 'sphinx' | 'sphinxAvenue' | 'gardens' | 'greekTemple' | 'statue' | 'lighthouse' | 'colosseum'
  | 'stepPyramid' | 'waterfall' | 'suspension' | 'cableStayed' | 'towerBridge' | 'coveredBridge' | 'archBridge'
  | 'gothic' | 'domeChurch' | 'onion' | 'sagrada' | 'hallgrim' | 'lasLajas' | 'stave' | 'sumela' | 'mosque' | 'kaaba'
  | 'skyscraper' | 'tower' | 'maidenTower' | 'lotus' | 'atomium' | 'vessel' | 'greatWall' | 'petra' | 'machuPicchu'
  | 'stadium' | 'heads' | 'moai' | 'merlion' | 'kelpies' | 'troy' | 'gobekli' | 'anitkabir' | 'stele' | 'pamukkale'
  | 'cappadocia' | 'cistern'
  | 'ruins' | 'theater' | 'facade' | 'castle' | 'japanCastle' | 'palace' | 'sails' | 'osloOpera' | 'twinTowers' | 'mbs'
  | 'guggenheim' | 'torus' | 'glassHall' | 'biomes' | 'supertrees' | 'bean' | 'louvre' | 'parasol' | 'cubes' | 'colorHouse'
  | 'tvTower' | 'town' | 'trulli' | 'rockTown' | 'fishPool' | 'canyon' | 'pillars' | 'saltFlat' | 'slotCanyon'
  | 'rainbowHills' | 'hexColumns' | 'geyser' | 'hills' | 'dragonTrees' | 'mountainGate' | 'riceTerraces' | 'meru'
  | 'angkor' | 'borobudur' | 'bagan' | 'kailasa' | 'whiteTemple' | 'meteora' | 'sigiriya' | 'underground' | 'lalibela'
  | 'mound' | 'hypostyle' | 'pylonTemple' | 'basaltRuins' | 'stepwell' | 'stoneHouses' | 'seljuk' | 'lionGate'
  | 'canalLocks' | 'airportAerial' | LandmarkArch3 | LandmarkArch4;

/** Ground the monument stands on. 'water' rooms are mostly water with a strip of shore in front. */
export type LandmarkGround = 'grass' | 'sand' | 'plaza' | 'stone' | 'dark' | 'river' | 'sea' | 'salt' | 'red';

export interface Landmark {
  key: string;
  tr: string;
  en: string;
  /** English Wikipedia page title, used for the popup photo. */
  wiki: string;
  /** Google Maps search text. */
  maps: string;
  arch: LandmarkArch;
  ground: LandmarkGround;
  p: Record<string, string | number | boolean>;
}

type Row = [string, string, string, string, string, LandmarkArch, LandmarkGround, Landmark['p']?];

const ROWS: Row[] = [
  // ---- ancient wonders
  ['gizaPyramid', 'Keops (Giza) Piramidi', 'Great Pyramid of Giza', 'Great_Pyramid_of_Giza', 'Great Pyramid of Giza, Egypt', 'pyramid', 'sand', { n: 3 }],
  ['hangingGardens', 'Babil’in Asma Bahçeleri', 'Hanging Gardens of Babylon', 'Hanging_Gardens_of_Babylon', 'Babylon, Hillah, Iraq', 'gardens', 'sand'],
  ['artemis', 'Artemis Tapınağı', 'Temple of Artemis', 'Temple_of_Artemis', 'Temple of Artemis, Selçuk, Turkey', 'greekTemple', 'grass', { c: '#efe6d2' }],
  ['zeus', 'Zeus Heykeli', 'Statue of Zeus at Olympia', 'Statue_of_Zeus_at_Olympia', 'Olympia, Greece', 'statue', 'plaza', { pose: 'seated', c: '#e8c66a', c2: '#f3e7d3', h: 70 }],
  ['rhodes', 'Rodos Heykeli', 'Colossus of Rhodes', 'Colossus_of_Rhodes', 'Rhodes harbour, Greece', 'statue', 'sea', { pose: 'torch', c: '#c98a4b', h: 120 }],
  ['alexandria', 'İskenderiye Feneri', 'Lighthouse of Alexandria', 'Lighthouse_of_Alexandria', 'Citadel of Qaitbay, Alexandria, Egypt', 'lighthouse', 'sea'],
  ['colosseum', 'Kolezyum', 'Colosseum', 'Colosseum', 'Colosseum, Rome, Italy', 'colosseum', 'plaza'],
  ['chichenItza', 'Chichén Itzá', 'Chichén Itzá', 'Chichen_Itza', 'Chichén Itzá, Yucatán, Mexico', 'stepPyramid', 'grass'],
  ['petra', 'Petra Antik Kenti', 'Petra', 'Petra', 'Petra, Jordan', 'petra', 'sand'],
  ['machuPicchu', 'Machu Picchu', 'Machu Picchu', 'Machu_Picchu', 'Machu Picchu, Peru', 'machuPicchu', 'grass'],
  ['tajMahal', 'Tac Mahal', 'Taj Mahal', 'Taj_Mahal', 'Taj Mahal, Agra, India', 'mosque', 'plaza', { minarets: 4, c: '#f4f1ea', dome: '#f4f1ea', pool: true, tall: true }],
  ['greatWall', 'Çin Seddi', 'Great Wall of China', 'Great_Wall_of_China', 'Mutianyu Great Wall, Beijing, China', 'greatWall', 'grass'],
  ['sphinx', 'Büyük Gize Sfenksi', 'Great Sphinx of Giza', 'Great_Sphinx_of_Giza', 'Great Sphinx of Giza, Egypt', 'sphinx', 'sand'],
  ['sphinxAvenue', 'Sfenksler Yolu', 'Avenue of Sphinxes', 'Avenue_of_Sphinxes', 'Avenue of Sphinxes, Luxor, Egypt', 'sphinxAvenue', 'sand'],
  ['icelandFalls', 'İzlanda Şelaleleri (Skógafoss)', 'Skógafoss, Iceland', 'Skógafoss', 'Skógafoss, Iceland', 'waterfall', 'grass'],
  // ---- statues
  ['christRedeemer', 'Kurtarıcı İsa Heykeli', 'Christ the Redeemer', 'Christ_the_Redeemer_(statue)', 'Christ the Redeemer, Rio de Janeiro, Brazil', 'statue', 'stone', { pose: 'arms', c: '#e6e2d8', h: 110, hill: true }],
  ['statueOfUnity', 'Statue of Unity', 'Statue of Unity', 'Statue_of_Unity', 'Statue of Unity, Gujarat, India', 'statue', 'grass', { pose: 'stand', c: '#8a6d4b', h: 150, cloak: true }],
  ['springTemple', 'Spring Temple Buddha', 'Spring Temple Buddha', 'Spring_Temple_Buddha', 'Spring Temple Buddha, Henan, China', 'statue', 'plaza', { pose: 'buddhaStand', c: '#d9a93a', h: 140, lotus: true }],
  ['motherland', 'Ana Yurt Çağırıyor', 'The Motherland Calls', 'The_Motherland_Calls', 'The Motherland Calls, Volgograd, Russia', 'statue', 'grass', { pose: 'sword', c: '#c9c5bb', h: 140 }],
  ['liberty', 'Özgürlük Heykeli', 'Statue of Liberty', 'Statue_of_Liberty', 'Statue of Liberty, New York, USA', 'statue', 'sea', { pose: 'torch', c: '#6fb3a0', h: 120, pedestal: true }],
  ['greatBuddha', 'Büyük Buda', 'Tian Tan Buddha', 'Tian_Tan_Buddha', 'Tian Tan Buddha, Lantau Island, Hong Kong', 'statue', 'plaza', { pose: 'seated', c: '#5f7f6a', h: 90, stairs: true }],
  ['ushiku', 'Ushiku Daibutsu', 'Ushiku Daibutsu', 'Ushiku_Daibutsu', 'Ushiku Daibutsu, Ibaraki, Japan', 'statue', 'grass', { pose: 'buddhaStand', c: '#9aa3a0', h: 150 }],
  ['leshan', 'Leshan Dev Buda', 'Leshan Giant Buddha', 'Leshan_Giant_Buddha', 'Leshan Giant Buddha, Sichuan, China', 'statue', 'river', { pose: 'seated', c: '#a5735a', h: 110, cliff: true }],
  ['david', 'Davut Heykeli', 'David by Michelangelo', 'David_(Michelangelo)', 'Piazza della Signoria, Florence, Italy', 'statue', 'plaza', { pose: 'stand', c: '#f1eee6', h: 70, pedestal: true }],
  ['thinker', 'Düşünen Adam', 'The Thinker', 'The_Thinker', 'Musée Rodin, Paris, France', 'statue', 'grass', { pose: 'thinker', c: '#4b4f45', h: 50, pedestal: true }],
  ['moai', 'Moai Heykelleri', 'Moai of Easter Island', 'Moai', 'Ahu Tongariki, Easter Island, Chile', 'moai', 'grass'],
  ['nemrut', 'Nemrut Dağı Heykelleri', 'Mount Nemrut', 'Mount_Nemrut', 'Mount Nemrut, Adıyaman, Turkey', 'heads', 'stone'],
  ['merlion', 'Merlion', 'Merlion', 'Merlion', 'Merlion Park, Singapore', 'merlion', 'sea'],
  ['kelpies', 'The Kelpies', 'The Kelpies', 'The_Kelpies', 'The Kelpies, Falkirk, Scotland', 'kelpies', 'grass'],
  ['tonyukuk', 'Tonyukuk Anıtı', 'Tonyukuk inscriptions', 'Bain_Tsokto_inscriptions', 'Tonyukuk inscriptions, Nalaikh, Mongolia', 'stele', 'grass'],
  // ---- bridges
  ['goldenGate', 'Golden Gate Köprüsü', 'Golden Gate Bridge', 'Golden_Gate_Bridge', 'Golden Gate Bridge, San Francisco, USA', 'suspension', 'river', { c: '#c0392b' }],
  ['millau', 'Millau Viyadüğü', 'Millau Viaduct', 'Millau_Viaduct', 'Millau Viaduct, France', 'cableStayed', 'river', { c: '#f1f2f6', n: 3 }],
  ['towerBridge', 'Tower Bridge', 'Tower Bridge', 'Tower_Bridge', 'Tower Bridge, London, UK', 'towerBridge', 'river'],
  ['beipanjiang', 'Beipanjiang Köprüsü', 'Beipanjiang Bridge', 'Duge_Bridge', 'Duge Bridge, Guizhou, China', 'cableStayed', 'river', { c: '#dfe4ea', n: 2, gorge: true }],
  ['chengyang', 'Chengyang Köprüsü', 'Chengyang Bridge', 'Chengyang_Bridge', 'Chengyang Wind and Rain Bridge, Guangxi, China', 'coveredBridge', 'river'],
  ['ponteVecchio', 'Ponte Vecchio', 'Ponte Vecchio', 'Ponte_Vecchio', 'Ponte Vecchio, Florence, Italy', 'archBridge', 'river', { shops: true }],
  ['akashi', 'Akashi Kaikyo Köprüsü', 'Akashi Kaikyō Bridge', 'Akashi_Kaikyō_Bridge', 'Akashi Kaikyō Bridge, Kobe, Japan', 'suspension', 'river', { c: '#dfe6e9' }],
  ['mostar', 'Mostar Köprüsü', 'Stari Most', 'Stari_Most', 'Stari Most, Mostar, Bosnia and Herzegovina', 'archBridge', 'river', { c: '#d8cfbd' }],
  ['bosphorus', 'Boğaz Köprüsü', 'Bosphorus Bridge', '15_July_Martyrs_Bridge', '15 Temmuz Şehitler Köprüsü, İstanbul', 'suspension', 'river', { c: '#dfe4ea' }],
  // ---- modern
  ['burjKhalifa', 'Burj Khalifa', 'Burj Khalifa', 'Burj_Khalifa', 'Burj Khalifa, Dubai, UAE', 'skyscraper', 'plaza'],
  ['lotus', 'Lotus Tapınağı', 'Lotus Temple', 'Lotus_Temple', 'Lotus Temple, New Delhi, India', 'lotus', 'grass'],
  ['atomium', 'Atomium', 'Atomium', 'Atomium', 'Atomium, Brussels, Belgium', 'atomium', 'plaza'],
  ['vessel', 'The Vessel', 'The Vessel', 'Vessel_(structure)', 'Vessel, Hudson Yards, New York, USA', 'vessel', 'plaza'],
  // ---- stadiums
  ['bernabeu', 'Santiago Bernabéu', 'Santiago Bernabéu Stadium', 'Santiago_Bernabéu_Stadium', 'Santiago Bernabéu Stadium, Madrid, Spain', 'stadium', 'plaza', { kit: '#f5f6fa,#f5f6fa,#f5f6fa,solid', away: '#a50044,#004d98,#004d98,stripes', c: '#cfd6dc', seat: '#f5f6fa', seat2: '#2f3542', roof: true }],
  ['campNou', 'Camp Nou', 'Camp Nou', 'Camp_Nou', 'Spotify Camp Nou, Barcelona, Spain', 'stadium', 'plaza', { kit: '#a50044,#004d98,#004d98,stripes', away: '#f5f6fa,#f5f6fa,#f5f6fa,solid', c: '#dfe4ea', seat: '#1e3799', seat2: '#a5243d' }],
  ['wembley', 'Wembley Stadyumu', 'Wembley Stadium', 'Wembley_Stadium', 'Wembley Stadium, London, UK', 'stadium', 'plaza', { kit: '#f5f6fa,#f5f6fa,#1e2a5a,solid', away: '#1f4fa3,#1f4fa3,#f5f6fa,solid', c: '#dfe6e9', seat: '#c0392b', seat2: '#e74c3c', bow: true, roof: true }],
  ['allianz', 'Allianz Arena', 'Allianz Arena', 'Allianz_Arena', 'Allianz Arena, Munich, Germany', 'stadium', 'plaza', { kit: '#dc052d,#dc052d,#dc052d,solid', away: '#f5f6fa,#f5f6fa,#2d3436,solid', c: '#d63031', seat: '#c0392b', seat2: '#2d3436', puffy: true, roof: true }],
  ['lusail', 'Lusail Stadyumu', 'Lusail Stadium', 'Lusail_Stadium', 'Lusail Stadium, Qatar', 'stadium', 'sand', { kit: '#8a1538,#8a1538,#8a1538,solid', away: '#f5f6fa,#f5f6fa,#f5f6fa,solid', c: '#d4a63a', seat: '#8e2d2d', seat2: '#f1c40f', roof: true }],
  ['ramsPark', 'RAMS Park', 'RAMS Park', 'Rams_Park', 'RAMS Park, İstanbul', 'stadium', 'plaza', { kit: '#fdb912,#a90432,#a90432,halves', away: '#ffed00,#002d72,#f5f6fa,stripes', c: '#f1c40f', seat: '#c0392b', seat2: '#f39c12', roof: true }],
  ['tupras', 'Tüpraş Stadyumu', 'Tüpraş Stadium', 'Tüpraş_Stadium', 'Tüpraş Stadyumu, Beşiktaş, İstanbul', 'stadium', 'plaza', { kit: '#1d1d1d,#f5f6fa,#1d1d1d,stripes', away: '#fdb912,#a90432,#a90432,halves', c: '#2d3436', seat: '#2d3436', seat2: '#f5f6fa', roof: true }],
  ['singaporeNational', 'Singapur Ulusal Stadyumu', 'Singapore National Stadium', 'National_Stadium,_Singapore', 'National Stadium, Singapore', 'stadium', 'plaza', { kit: '#d52b1e,#d52b1e,#d52b1e,solid', away: '#f5f6fa,#f5f6fa,#1e3799,solid', c: '#dfe6e9', seat: '#c0392b', seat2: '#f5f6fa', dome: true }],
  ['ataturkOlympic', 'Atatürk Olimpiyat Stadı', 'Atatürk Olympic Stadium', 'Atatürk_Olympic_Stadium', 'Atatürk Olimpiyat Stadı, İstanbul', 'stadium', 'plaza', { kit: '#e30a17,#e30a17,#f5f6fa,solid', away: '#f5f6fa,#f5f6fa,#1e3799,solid', c: '#dfe6e9', seat: '#e17055', seat2: '#0984e3', crescent: true, track: true }],
  ['sukruSaracoglu', 'Şükrü Saracoğlu Stadyumu', 'Şükrü Saracoğlu Stadium', 'Şükrü_Saracoğlu_Stadium', 'Şükrü Saracoğlu Stadyumu, Kadıköy, İstanbul', 'stadium', 'plaza', { kit: '#ffed00,#002d72,#f5f6fa,stripes', away: '#fdb912,#a90432,#a90432,halves', c: '#1e3799', seat: '#f1c40f', seat2: '#1e3799', roof: true }],
  ['fnb', 'FNB Stadyumu', 'FNB Stadium', 'FNB_Stadium', 'FNB Stadium, Johannesburg, South Africa', 'stadium', 'grass', { kit: '#fdb913,#fdb913,#007a4d,solid', away: '#f5f6fa,#f5f6fa,#2d3436,solid', c: '#c56a2d', seat: '#e17055', seat2: '#d35400', roof: true }],
  // ---- mosques
  ['hagiaSophia', 'Ayasofya', 'Hagia Sophia', 'Hagia_Sophia', 'Ayasofya, Fatih, İstanbul', 'mosque', 'plaza', { minarets: 4, c: '#d9a48a', dome: '#7f8fa6', wide: true }],
  ['blueMosque', 'Sultanahmet Camii', 'Blue Mosque', 'Sultan_Ahmed_Mosque', 'Sultanahmet Camii, Fatih, İstanbul', 'mosque', 'plaza', { minarets: 6, c: '#c8c3b8', dome: '#7f93a8' }],
  ['camlica', 'Büyük Çamlıca Camii', 'Grand Çamlıca Mosque', 'Çamlıca_Mosque', 'Büyük Çamlıca Camii, Üsküdar, İstanbul', 'mosque', 'grass', { minarets: 6, c: '#eceae4', dome: '#8395a7', tall: true }],
  ['ortakoy', 'Ortaköy Camii', 'Ortaköy Mosque', 'Ortaköy_Mosque', 'Ortaköy Camii, Beşiktaş, İstanbul', 'mosque', 'sea', { minarets: 2, c: '#f1ece2', dome: '#8395a7' }],
  ['sheikhZayed', 'Şeyh Zayed Ulu Camii', 'Sheikh Zayed Grand Mosque', 'Sheikh_Zayed_Grand_Mosque', 'Sheikh Zayed Grand Mosque, Abu Dhabi, UAE', 'mosque', 'plaza', { minarets: 4, c: '#fbfbf8', dome: '#fbfbf8', many: true, gold: true }],
  ['masjidHaram', 'Mescid-i Haram', 'Masjid al-Haram', 'Masjid_al-Haram', 'Masjid al-Haram, Mecca, Saudi Arabia', 'kaaba', 'plaza'],
  ['putra', 'Putra Camii', 'Putra Mosque', 'Putra_Mosque', 'Putra Mosque, Putrajaya, Malaysia', 'mosque', 'sea', { minarets: 1, c: '#e8c7b8', dome: '#d98c8c' }],
  ['algiers', 'Cezayir Büyük Camii', 'Great Mosque of Algiers', 'Djamaa_el_Djazaïr', 'Djamaa el Djazaïr, Algiers, Algeria', 'mosque', 'plaza', { minarets: 1, c: '#f5f3ee', dome: '#7aa6c2', square: true }],
  ['crystal', 'Kristal Camii', 'Crystal Mosque', 'Crystal_Mosque', 'Crystal Mosque, Kuala Terengganu, Malaysia', 'mosque', 'sea', { minarets: 4, c: '#9fd3e6', dome: '#74b9ff', glass: true }],
  // ---- churches and cathedrals
  ['stPeters', 'Aziz Petrus Bazilikası', 'St. Peter’s Basilica', "St._Peter's_Basilica", "St. Peter's Basilica, Vatican City", 'domeChurch', 'plaza', { c: '#e6dccb', dome: '#8fa3b0', colonnade: true }],
  ['notreDame', 'Notre-Dame Katedrali', 'Notre-Dame de Paris', 'Notre-Dame_de_Paris', 'Notre-Dame de Paris, France', 'gothic', 'plaza', { c: '#cfc6b4', towers: 'flat' }],
  ['sagrada', 'Sagrada Família', 'Sagrada Família', 'Sagrada_Família', 'Sagrada Família, Barcelona, Spain', 'sagrada', 'plaza'],
  ['cologne', 'Köln Katedrali', 'Cologne Cathedral', 'Cologne_Cathedral', 'Cologne Cathedral, Germany', 'gothic', 'plaza', { c: '#6d6a64', towers: 'spires' }],
  ['milan', 'Milano Duomo Katedrali', 'Milan Cathedral', 'Milan_Cathedral', 'Duomo di Milano, Italy', 'gothic', 'plaza', { c: '#f0ebe0', towers: 'many' }],
  ['florence', 'Floransa Katedrali', 'Florence Cathedral', 'Florence_Cathedral', 'Cattedrale di Santa Maria del Fiore, Florence, Italy', 'domeChurch', 'plaza', { c: '#ecebe4', dome: '#b85c38', campanile: true }],
  ['stBasil', 'Aziz Vasil Katedrali', 'Saint Basil’s Cathedral', "Saint_Basil's_Cathedral", "Saint Basil's Cathedral, Moscow, Russia", 'onion', 'plaza', { c: '#b5473a', colorful: true }],
  ['westminster', 'Westminster Abbey', 'Westminster Abbey', 'Westminster_Abbey', 'Westminster Abbey, London, UK', 'gothic', 'grass', { c: '#c9b99a', towers: 'flat' }],
  ['spilledBlood', 'Kanlı Kilise', 'Church of the Savior on Blood', 'Church_of_the_Savior_on_Blood', 'Church of the Savior on Spilled Blood, Saint Petersburg, Russia', 'onion', 'river', { c: '#c8b07a', colorful: true }],
  ['lasLajas', 'Las Lajas Bazilikası', 'Las Lajas Sanctuary', 'Las_Lajas_Sanctuary', 'Las Lajas Sanctuary, Ipiales, Colombia', 'lasLajas', 'river'],
  ['aparecida', 'Aparecida Bazilikası', 'Basilica of Aparecida', 'Basilica_of_the_National_Shrine_of_Our_Lady_of_Aparecida', 'Basílica de Aparecida, São Paulo, Brazil', 'domeChurch', 'plaza', { c: '#a0522d', dome: '#5d6d7e', campanile: true }],
  ['hallgrim', 'Hallgrímskirkja', 'Hallgrímskirkja', 'Hallgrímskirkja', 'Hallgrímskirkja, Reykjavík, Iceland', 'hallgrim', 'plaza'],
  ['stMichael', 'Aziz Mihail Altın Kubbeli Manastırı', 'St. Michael’s Golden-Domed Monastery', "St._Michael's_Golden-Domed_Monastery", "St. Michael's Golden-Domed Monastery, Kyiv, Ukraine", 'onion', 'plaza', { c: '#7fb3d5', gold: true }],
  ['borgund', 'Borgund Ahşap Kilisesi', 'Borgund Stave Church', 'Borgund_Stave_Church', 'Borgund Stave Church, Norway', 'stave', 'grass'],
  ['sumela', 'Sümela Manastırı', 'Sümela Monastery', 'Sümela_Monastery', 'Sümela Manastırı, Maçka, Trabzon', 'sumela', 'grass'],
  // ---- Türkiye
  ['galataTower', 'Galata Kulesi', 'Galata Tower', 'Galata_Tower', 'Galata Kulesi, Beyoğlu, İstanbul', 'tower', 'plaza'],
  ['maidenTower', 'Kız Kulesi', 'Maiden’s Tower', "Maiden's_Tower", 'Kız Kulesi, Üsküdar, İstanbul', 'maidenTower', 'sea'],
  ['yerebatan', 'Yerebatan Sarnıcı', 'Basilica Cistern', 'Basilica_Cistern', 'Yerebatan Sarnıcı, Fatih, İstanbul', 'cistern', 'dark'],
  ['anitkabir', 'Anıtkabir', 'Anıtkabir', 'Anıtkabir', 'Anıtkabir, Çankaya, Ankara', 'anitkabir', 'stone'],
  ['troy', 'Truva', 'Troy', 'Troy', 'Truva Antik Kenti, Çanakkale', 'troy', 'grass'],
  ['gobeklitepe', 'Göbeklitepe', 'Göbekli Tepe', 'Göbekli_Tepe', 'Göbeklitepe, Şanlıurfa', 'gobekli', 'sand'],
  ['cappadocia', 'Kapadokya', 'Cappadocia', 'Cappadocia', 'Göreme, Nevşehir', 'cappadocia', 'sand'],
  ['pamukkale', 'Pamukkale Travertenleri', 'Pamukkale', 'Pamukkale', 'Pamukkale Travertenleri, Denizli', 'pamukkale', 'grass'],
  // ---- ancient cities
  ['ephesus', 'Efes Antik Kenti', 'Ephesus', 'Ephesus', 'Efes Antik Kenti, Selçuk, İzmir', 'facade', 'stone', { c: '#e6dccb' }],
  ['pompeii', 'Pompeii', 'Pompeii', 'Pompeii', 'Pompeii Archaeological Park, Italy', 'ruins', 'stone', { volcano: true, c: '#cdb896' }],
  ['hattusa', 'Hattuşa', 'Hattusa', 'Hattusa', 'Hattuşa, Boğazkale, Çorum', 'lionGate', 'grass'],
  ['persepolis', 'Persepolis', 'Persepolis', 'Persepolis', 'Persepolis, Fars, Iran', 'ruins', 'sand', { terrace: true, tall: true, c: '#c9b48a' }],
  ['teotihuacan', 'Teotihuacán', 'Teotihuacan', 'Teotihuacan', 'Teotihuacán, Mexico', 'stepPyramid', 'grass', { c: '#9c8f7a', flat: true }],
  ['palmyra', 'Palmira', 'Palmyra', 'Palmyra', 'Palmyra, Syria', 'ruins', 'sand', { gate: true, c: '#d9b98a' }],
  // ---- castles and palaces
  ['edinburgh', 'Edinburgh Kalesi', 'Edinburgh Castle', 'Edinburgh_Castle', 'Edinburgh Castle, Scotland', 'castle', 'grass', { rock: true, c: '#8a8478', roof: '#5d6d7e' }],
  ['versailles', 'Versailles Sarayı', 'Palace of Versailles', 'Palace_of_Versailles', 'Palace of Versailles, France', 'palace', 'plaza', { style: 'baroque', c: '#e8dcc4', roof: '#4b5563', garden: true }],
  ['topkapi', 'Topkapı Sarayı', 'Topkapı Palace', 'Topkapı_Palace', 'Topkapı Sarayı, Fatih, İstanbul', 'palace', 'grass', { style: 'ottoman', c: '#efe8d8', roof: '#7f8c8d', tower: true }],
  ['matsumoto', 'Matsumoto Kalesi', 'Matsumoto Castle', 'Matsumoto_Castle', 'Matsumoto Castle, Nagano, Japan', 'japanCastle', 'grass', { c: '#2d3436', moat: true }],
  ['himeji', 'Himeji Kalesi', 'Himeji Castle', 'Himeji_Castle', 'Himeji Castle, Hyōgo, Japan', 'japanCastle', 'grass', { c: '#f5f6fa', sakura: true }],
  ['neuschwanstein', 'Neuschwanstein Şatosu', 'Neuschwanstein Castle', 'Neuschwanstein_Castle', 'Neuschwanstein Castle, Bavaria, Germany', 'castle', 'grass', { fairy: true, c: '#ece6da', roof: '#3e5f8a', mountain: true }],
  ['montStMichel', 'Mont Saint-Michel', 'Mont-Saint-Michel', 'Mont-Saint-Michel', 'Mont-Saint-Michel, France', 'castle', 'sea', { abbey: true, c: '#a8a196', roof: '#5d6d7e' }],
  ['alhambra', 'Elhamra Sarayı', 'Alhambra', 'Alhambra', 'Alhambra, Granada, Spain', 'palace', 'grass', { style: 'moorish', c: '#d9a77a', roof: '#a0522d', court: true }],
  ['ishakPasa', 'İshak Paşa Sarayı', 'Ishak Pasha Palace', 'Ishak_Pasha_Palace', 'İshak Paşa Sarayı, Doğubayazıt, Ağrı', 'palace', 'stone', { style: 'ishak', c: '#d9b98a', roof: '#a08060', mountain: true }],
  // ---- modern and futuristic architecture
  ['sydneyOpera', 'Sydney Opera Binası', 'Sydney Opera House', 'Sydney_Opera_House', 'Sydney Opera House, Australia', 'sails', 'sea'],
  ['taipei101', 'Taipei 101', 'Taipei 101', 'Taipei_101', 'Taipei 101, Taiwan', 'skyscraper', 'plaza', { style: 'pagoda' }],
  ['marinaBay', 'Marina Bay Sands', 'Marina Bay Sands', 'Marina_Bay_Sands', 'Marina Bay Sands, Singapore', 'mbs', 'sea'],
  ['petronas', 'Petronas İkiz Kuleleri', 'Petronas Towers', 'Petronas_Towers', 'Petronas Twin Towers, Kuala Lumpur, Malaysia', 'twinTowers', 'plaza'],
  ['guggenheim', 'Guggenheim Bilbao', 'Guggenheim Museum Bilbao', 'Guggenheim_Museum_Bilbao', 'Guggenheim Museum Bilbao, Spain', 'guggenheim', 'river'],
  ['louvre', 'Louvre Piramidi', 'Louvre Pyramid', 'Louvre_Pyramid', 'Louvre Pyramid, Paris, France', 'louvre', 'plaza'],
  ['uffizi', 'Floransa Uffizi', 'Uffizi Gallery', 'Uffizi', 'Uffizi Gallery, Florence, Italy', 'palace', 'plaza', { style: 'uffizi', c: '#d8c8a8', roof: '#b5532f' }],
  ['osloOpera', 'Oslo Opera Binası', 'Oslo Opera House', 'Oslo_Opera_House', 'Oslo Opera House, Norway', 'osloOpera', 'sea'],
  ['cloudGate', 'Cloud Gate (The Bean)', 'Cloud Gate', 'Cloud_Gate', 'Cloud Gate, Chicago, USA', 'bean', 'plaza'],
  ['gardensBay', 'Gardens by the Bay', 'Gardens by the Bay', 'Gardens_by_the_Bay', 'Gardens by the Bay, Singapore', 'supertrees', 'grass'],
  ['futureMuseum', 'Museum of the Future', 'Museum of the Future', 'Museum_of_the_Future', 'Museum of the Future, Dubai, UAE', 'torus', 'plaza'],
  ['harpa', 'Harpa Konser Salonu', 'Harpa Concert Hall', 'Harpa_(concert_hall)', 'Harpa, Reykjavík, Iceland', 'glassHall', 'sea'],
  ['eden', 'Eden Project', 'Eden Project', 'Eden_Project', 'Eden Project, Cornwall, UK', 'biomes', 'grass'],
  ['camlicaTower', 'Çamlıca Kulesi', 'Çamlıca Tower', 'Çamlıca_Tower', 'Çamlıca Kulesi, Üsküdar, İstanbul', 'tvTower', 'grass'],
  ['metropolParasol', 'Metropol Parasol', 'Metropol Parasol', 'Metropol_Parasol', 'Metropol Parasol, Seville, Spain', 'parasol', 'plaza'],
  ['habitat67', 'Habitat 67', 'Habitat 67', 'Habitat_67', 'Habitat 67, Montreal, Canada', 'cubes', 'grass'],
  ['hundertwasser', 'Hundertwasserhaus', 'Hundertwasserhaus', 'Hundertwasserhaus', 'Hundertwasserhaus, Vienna, Austria', 'colorHouse', 'plaza'],
  // ---- historic towns
  ['venice', 'Venedik Kanalları', 'Canals of Venice', 'Grand_Canal_(Venice)', 'Grand Canal, Venice, Italy', 'town', 'river', { style: 'venice' }],
  ['dubrovnik', 'Dubrovnik Eski Şehir', 'Dubrovnik Old Town', 'Dubrovnik', 'Dubrovnik Old Town, Croatia', 'town', 'stone', { style: 'walled' }],
  ['prague', 'Prag Eski Şehir Meydanı', 'Old Town Square, Prague', 'Old_Town_Square', 'Old Town Square, Prague, Czechia', 'town', 'plaza', { style: 'prague' }],
  ['sirince', 'Şirince', 'Şirince', 'Şirince', 'Şirince, Selçuk, İzmir', 'town', 'grass', { style: 'sirince' }],
  ['safranbolu', 'Safranbolu', 'Safranbolu', 'Safranbolu', 'Safranbolu, Karabük', 'town', 'stone', { style: 'ottoman' }],
  ['chefchaouen', 'Chefchaouen', 'Chefchaouen', 'Chefchaouen', 'Chefchaouen, Morocco', 'town', 'stone', { style: 'blue' }],
  ['colmar', 'Colmar', 'Colmar', 'Colmar', 'Petite Venise, Colmar, France', 'town', 'river', { style: 'colmar' }],
  ['hallstatt', 'Hallstatt', 'Hallstatt', 'Hallstatt', 'Hallstatt, Austria', 'town', 'grass', { style: 'hallstatt' }],
  ['alberobello', 'Alberobello', 'Alberobello', 'Alberobello', 'Alberobello, Puglia, Italy', 'trulli', 'stone'],
  ['setenil', 'Setenil de las Bodegas', 'Setenil de las Bodegas', 'Setenil_de_las_Bodegas', 'Setenil de las Bodegas, Cádiz, Spain', 'rockTown', 'stone'],
  // ---- Türkiye
  ['divrigi', 'Divriği Ulu Camii', 'Divriği Great Mosque', 'Great_Mosque_and_Hospital_of_Divriği', 'Divriği Ulu Camii, Sivas', 'seljuk', 'stone'],
  ['aspendos', 'Aspendos', 'Aspendos', 'Aspendos', 'Aspendos Antik Tiyatrosu, Serik, Antalya', 'theater', 'grass'],
  ['pergamon', 'Bergama Akropolü', 'Pergamon Acropolis', 'Pergamon', 'Bergama Akropol, İzmir', 'theater', 'grass', { hill: true }],
  ['balikligol', 'Balıklıgöl', 'Pool of Abraham', 'Balıklıgöl', 'Balıklıgöl, Şanlıurfa', 'fishPool', 'stone'],
  ['hasankeyf', 'Hasankeyf', 'Hasankeyf', 'Hasankeyf', 'Hasankeyf, Batman', 'ruins', 'river', { cliff: true, minaret: true, c: '#c9b48a' }],
  ['derinkuyu', 'Derinkuyu Yeraltı Şehri', 'Derinkuyu Underground City', 'Derinkuyu_underground_city', 'Derinkuyu Yeraltı Şehri, Nevşehir', 'underground', 'sand'],
  // ---- temples and sacred sites
  ['angkor', 'Angkor Wat', 'Angkor Wat', 'Angkor_Wat', 'Angkor Wat, Siem Reap, Cambodia', 'angkor', 'grass'],
  ['borobudur', 'Borobudur Tapınağı', 'Borobudur', 'Borobudur', 'Borobudur, Central Java, Indonesia', 'borobudur', 'grass'],
  ['meteora', 'Meteora Manastırları', 'Meteora', 'Meteora', 'Meteora, Kalambaka, Greece', 'meteora', 'grass'],
  ['whiteTemple', 'Wat Rong Khun (Beyaz Tapınak)', 'Wat Rong Khun (White Temple)', 'Wat_Rong_Khun', 'Wat Rong Khun, Chiang Rai, Thailand', 'whiteTemple', 'plaza'],
  ['kailasa', 'Kailasa Tapınağı', 'Kailasa Temple', 'Kailasa_temple,_Ellora', 'Kailasa Temple, Ellora, India', 'kailasa', 'stone'],
  ['hangingTemple', 'Asma Manastır (Xuankong Si)', 'Hanging Temple', 'Hanging_Temple', 'Hanging Temple, Datong, Shanxi, China', 'sumela', 'grass', { style: 'chinese' }],
  ['sigiriya', 'Sigiriya Kaya Kalesi', 'Sigiriya', 'Sigiriya', 'Sigiriya, Sri Lanka', 'sigiriya', 'grass'],
  ['lalibela', 'Lalibela Kaya Kiliseleri', 'Rock-Hewn Churches of Lalibela', 'Church_of_Saint_George,_Lalibela', 'Church of Saint George, Lalibela, Ethiopia', 'lalibela', 'red'],
  ['newgrange', 'Newgrange', 'Newgrange', 'Newgrange', 'Newgrange, County Meath, Ireland', 'mound', 'grass'],
  ['karnak', 'Karnak Tapınağı', 'Karnak Temple', 'Karnak', 'Karnak Temple Complex, Luxor, Egypt', 'hypostyle', 'sand'],
  ['edfu', 'Edfu Tapınağı', 'Temple of Edfu', 'Temple_of_Edfu', 'Temple of Edfu, Egypt', 'edfuTemple', 'sand'],
  ['tikal', 'Tikal', 'Tikal', 'Tikal', 'Tikal, Guatemala', 'stepPyramid', 'grass', { c: '#a9a28e', steep: true, jungle: true }],
  ['nanMadol', 'Nan Madol', 'Nan Madol', 'Nan_Madol', 'Nan Madol, Pohnpei, Micronesia', 'basaltRuins', 'sea'],
  ['raniKiVav', 'Rani ki Vav', 'Rani ki Vav', 'Rani_ki_vav', 'Rani ki Vav, Patan, Gujarat, India', 'stepwell', 'sand', { style: 'rani' }],
  ['chandBaori', 'Chand Baori', 'Chand Baori', 'Chand_Baori', 'Chand Baori, Abhaneri, Rajasthan, India', 'stepwell', 'sand', { style: 'chand' }],
  ['bagan', 'Bagan Tapınakları', 'Temples of Bagan', 'Bagan', 'Bagan, Myanmar', 'bagan', 'sand'],
  ['skaraBrae', 'Skara Brae', 'Skara Brae', 'Skara_Brae', 'Skara Brae, Orkney, Scotland', 'stoneHouses', 'grass'],
  ['ulunDanu', 'Pura Ulun Danu Bratan', 'Pura Ulun Danu Bratan', 'Pura_Ulun_Danu_Bratan', 'Pura Ulun Danu Bratan, Bali, Indonesia', 'meru', 'sea'],
  // ---- nature
  ['grandCanyon', 'Büyük Kanyon', 'Grand Canyon', 'Grand_Canyon', 'Grand Canyon, Arizona, USA', 'canyon', 'red'],
  ['zhangjiajie', 'Zhangjiajie', 'Zhangjiajie National Forest Park', 'Zhangjiajie_National_Forest_Park', 'Zhangjiajie National Forest Park, Hunan, China', 'pillars', 'grass'],
  ['iguazu', 'Iguazú Şelaleleri', 'Iguazu Falls', 'Iguazu_Falls', 'Iguazu Falls, Argentina', 'waterfall', 'grass', { wide: true, jungle: true, rainbow: true }],
  ['uyuni', 'Salar de Uyuni', 'Salar de Uyuni', 'Salar_de_Uyuni', 'Salar de Uyuni, Bolivia', 'saltFlat', 'salt'],
  ['antelope', 'Antilop Kanyonu', 'Antelope Canyon', 'Antelope_Canyon', 'Antelope Canyon, Page, Arizona, USA', 'slotCanyon', 'red'],
  ['danxia', 'Zhangye Danxia', 'Zhangye Danxia', 'Zhangye_National_Geopark', 'Zhangye Danxia National Geopark, Gansu, China', 'rainbowHills', 'sand'],
  ['causeway', 'Giant’s Causeway', 'Giant’s Causeway', "Giant's_Causeway", "Giant's Causeway, Northern Ireland", 'hexColumns', 'sea'],
  ['flyGeyser', 'Fly Geyser', 'Fly Geyser', 'Fly_Geyser', 'Fly Geyser, Nevada, USA', 'geyser', 'sand'],
  ['chocolateHills', 'Chocolate Hills', 'Chocolate Hills', 'Chocolate_Hills', 'Chocolate Hills, Bohol, Philippines', 'hills', 'grass'],
  ['dettifoss', 'Dettifoss', 'Dettifoss', 'Dettifoss', 'Dettifoss, Iceland', 'waterfall', 'stone', { wide: true, grey: true }],
  ['victoria', 'Victoria Şelaleleri', 'Victoria Falls', 'Victoria_Falls', 'Victoria Falls, Zambia/Zimbabwe', 'waterfall', 'grass', { wide: true, jungle: true, rainbow: true, tall: true }],
  ['niagara', 'Niagara Şelalesi', 'Niagara Falls', 'Niagara_Falls', 'Niagara Falls, Ontario, Canada', 'waterfall', 'grass', { wide: true, rainbow: true, boat: true }],
  ['socotra', 'Sokotra Ejder Kanı Ağaçları', 'Socotra Dragon Blood Trees', 'Dracaena_cinnabari', 'Dixam Plateau, Socotra, Yemen', 'dragonTrees', 'sand'],
  ['tianmen', 'Tianmen Dağı', 'Tianmen Mountain', 'Tianmen_Mountain', 'Tianmen Mountain, Zhangjiajie, China', 'mountainGate', 'grass'],
  ['banaue', 'Banaue Pirinç Terasları', 'Banaue Rice Terraces', 'Banaue_Rice_Terraces', 'Banaue Rice Terraces, Ifugao, Philippines', 'riceTerraces', 'grass'],
  // ---- transport and engineering
  ['panamaCanal', 'Panama Kanalı', 'Panama Canal', 'Panama_Canal', 'Miraflores Locks, Panama', 'canalLocks', 'grass'],
  ['istanbulAirport', 'İstanbul Havalimanı (üstten)', 'Istanbul Airport (from above)', 'Istanbul_Airport', 'İstanbul Havalimanı, Arnavutköy, İstanbul', 'airportAerial', 'grass'],
];

export const LANDMARKS: Landmark[] = [...ROWS, ...ROWS3, ...ROWS4].map(([key, tr, en, wiki, maps, arch, ground, p]) => ({ key, tr, en, wiki, maps, arch, ground, p: p ?? {} }));

const BY_KEY = new Map(LANDMARKS.map((l) => [l.key, l]));
export const landmarkByKey = (key: string | undefined) => (key ? BY_KEY.get(key) : undefined);

/**
 * Seed-grid universes that stand for a real place too: they keep their own kit but get the
 * same info card (photo + map) as the landmarks. Keyed by concept key (the cell's templateId).
 */
const SEED_PLACES: Record<string, Landmark> = {
  balloonTour: {
    key: 'urgupBalloons', tr: 'Balon Turu – Ürgüp, Kapadokya', en: 'Balloon Tour – Ürgüp, Cappadocia',
    wiki: 'Ürgüp', maps: 'Ürgüp, Nevşehir', arch: 'cappadocia', ground: 'sand', p: {},
  },
};
/** The real place a cell shows, if any: a landmark, or a seed universe tied to a place. */
export const placeOf = (cell: { landmark?: string; templateId: string } | undefined) =>
  cell ? landmarkByKey(cell.landmark) ?? SEED_PLACES[cell.templateId] : undefined;

export const mapsUrl = (l: Landmark) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(l.maps)}`;

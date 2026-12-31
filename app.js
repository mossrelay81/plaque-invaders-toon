'use strict';
const $ = (id) => document.getElementById(id);
const app = $('cabinet');
const FREE_SHIP='eight-bit-starship';
const ships = [
 {id:'comet',name:'Comet Mk I',label:'Scarlet patrol',paint:'#eb574d',cost:0,frame:'comet',wing:9,muzzle:68},
 {id:FREE_SHIP,name:'8 Bit Starship',label:'Free arcade starfighter, rebuilt in painted metal',paint:'#5debd9',cost:0,frame:'8bit',redeem:true,wing:36,muzzle:53},
 {id:'mint',name:'Mint Vector',label:'Glacier squad',paint:'#4dcbbc',cost:25,frame:'mint',wing:35,muzzle:60},
 {id:'sun',name:'Sunflare',label:'Solar rescue',paint:'#ffbc45',cost:55,frame:'sun',wing:26,muzzle:66},
 {id:'violet',name:'Violet Ghost',label:'Night division paint',paint:'#a585ee',cost:90,frame:'violet',wing:29,muzzle:61},
 {id:'razor',name:'Razorwing',label:'Interceptor with swept wings',paint:'#78ebff',cost:110,frame:'razor',wing:42,muzzle:53},
 {id:'atlas',name:'Atlas Heavy',label:'Armoured twin-engine gunship',paint:'#ff9559',cost:165,frame:'atlas',wing:22,muzzle:59},
 {id:'eclipse',name:'Eclipse Zero',label:'Stealth wing with luminous edges',paint:'#ff93f3',cost:230,frame:'eclipse',wing:38,muzzle:58},
 {"id":"pip","name":"Pip Scout","label":"Lime microfighter with twin outriggers","paint":"#b4ff9b","cost":20,"frame":"pip","wing":29,muzzle:59},
 {"id":"luna","name":"Luna Moth","label":"Lavender crescent wing with a split tail","paint":"#a4adff","cost":38,"frame":"luna","wing":27,muzzle:54},
 {"id":"coral","name":"Coral Cutter","label":"Coral sea-green hooks and twin fins","paint":"#ff8389","cost":65,"frame":"coral","wing":24,muzzle:38},
 {"id":"mirror","name":"Mirror Kite","label":"Ice-blue diamond wing","paint":"#a3f8ff","cost":92,"frame":"mirror","wing":31,muzzle:58},
 {"id":"nightjar","name":"Nightjar","label":"Violet twin-boom night courier","paint":"#a299fd","cost":125,"frame":"nightjar","wing":37,muzzle:31},
 {"id":"needlewing","name":"Needlewing","label":"Gold forward-swept racer with a long nose","paint":"#ffdb7e","cost":215,"frame":"needlewing","wing":33,muzzle:47},
 {"id":"halo","name":"Halo Ark","label":"An ivory ring around a blue command pod","paint":"#f8e7c1","cost":390,"frame":"halo","wing":32,muzzle:21},
 {"id":"cathedral","name":"Crystal Cathedral","label":"Mint crystal prow and forked rose wings","paint":"#b0fff0","cost":950,"frame":"cathedral","wing":36,muzzle:43},
 {"id":"blockdrift","name":"Creeper Digger","label":"Minecraft · green alloy armour and a Creeper face","paint":"#87aa5c","cost":128,"frame":"blockdrift","wing":31,"muzzle":58,"crossover":true},
 {"id":"zipcritter","name":"Pikachu Starship","label":"Pokémon · bright yellow, black ear tips and red cheeks","paint":"#f8cd46","cost":232,"frame":"zipcritter","wing":16,"muzzle":73,"crossover":true},
 {"id":"gyrobreak","name":"Beyblade X Battle Top","label":"Beyblade X · silver blade ring, blue core and red accent","paint":"#a8b8c9","cost":480,"frame":"gyrobreak","wing":18,"muzzle":69,"crossover":true},
 {"id":"x-wing","name":"X-wing","label":"Star Wars · four split wings, long cannon tips and red stripes","paint":"#e9e1ce","cost":420,"frame":"x-wing","wing":20,"muzzle":21,"crossover":true},
 {"id":"millennium-falcon","name":"Millennium Falcon","label":"Star Wars · twin mandibles, round hull and offset cockpit","paint":"#c8c2ad","cost":650,"frame":"millennium-falcon","wing":45,"muzzle":46,"crossover":true},
 {"id":"enterprise","name":"USS Enterprise","label":"Star Trek · bright saucer, slender neck and two glowing warp nacelles","paint":"#e0e4df","cost":620,"frame":"enterprise","wing":31,"muzzle":34,"crossover":true},
 {"id":"bird-prey","name":"Klingon Bird-of-Prey","label":"Star Trek · green swept wings with a long neck and red panels","paint":"#9aa479","cost":460,"frame":"bird-prey","wing":11,"muzzle":90,"crossover":true},
 {"id":"blackbird-cartoon","name":"X-Men Blackbird","label":"X-Men cartoon · spaceflight refit, swept wings and twin jets","paint":"#41455d","cost":775,"frame":"blackbird-cartoon","wing":25,"muzzle":73,"crossover":true},
 {"id":"gunstar","name":"Gunstar","label":"The Last Starfighter · broad silver strike wings and four engine pods","paint":"#bfc4ca","cost":925,"frame":"gunstar","wing":29,"muzzle":48,"crossover":true},
 {"id":"thunderbird-3","name":"Thunderbird 3","label":"Thunderbirds · red rescue rocket with three outriggers","paint":"#df553a","cost":510,"frame":"thunderbird-3","wing":31,"muzzle":62,"crossover":true},
 {"id":"tie-fighter","name":"TIE Fighter","label":"Star Wars · round cockpit between iconic hexagonal solar panels","paint":"#a9b6ce","cost":390,"frame":"tie-fighter","wing":46,"muzzle":36,"crossover":true},
 {"id":"tie-interceptor","name":"TIE Interceptor","label":"Star Wars · pointed wing tips and a steel-grey cockpit","paint":"#8e9db9","cost":560,"frame":"tie-interceptor","wing":42,"muzzle":5,"crossover":true}
];
const armoury=[
 {id:'pulse',name:'Pulse Cannons',label:'Twin laser bolts',cost:0,icon:'Ⅱ',paint:'#ff8b70',damage:1,rate:1,speed:690,count:2},
 {id:'ion',name:'Ion Repeater',label:'Faster cyan fire; harder hits',cost:20,icon:'ϟ',paint:'#65faff',damage:1.3,rate:.76,speed:760,count:2},
 {id:'triad',name:'Triad Blaster',label:'Three violet bolts per volley',cost:45,icon:'Ⅲ',paint:'#d38aff',damage:1.6,rate:.74,speed:790,count:3},
 {id:'nova',name:'Nova Lance',label:'Giant gold plasma bolts',cost:75,icon:'✦',paint:'#ffc758',damage:3,rate:.69,speed:840,count:2},
 {id:'photon',name:'Photon Torpedoes',label:'Twin guided shots with a blast radius',cost:120,icon:'◈',paint:'#77eaff',damage:4.5,rate:.67,speed:660,count:2,missile:true,radius:40},
 {id:'spread',name:'FULL SPREAD',label:'Seven missiles, repeatedly, in a 90° forward fan',cost:180,icon:'✺',paint:'#ff8797',damage:5.5,rate:.58,speed:720,count:7,missile:true,radius:29,spread:true},
 {"id":"needle","name":"Needle Ray","label":"Quick, precise single shots","paint":"#7affc8","cost":18,"icon":"│","damage":1.45,"rate":0.62,"speed":940,"count":1,"fx":"ion","weight":3.4},
 {"id":"ripple","name":"Ripple Triad","label":"Three bolts aimed across a wide area","paint":"#ff91d9","cost":48,"icon":"≋","damage":1.55,"rate":0.77,"speed":745,"count":3,"fan":37,"fx":"triad"},
 {"id":"sundrop","name":"Sundrop Bomb","label":"One slow shot with a wide blast","paint":"#ffb561","cost":85,"icon":"●","damage":4.25,"rate":1.05,"speed":445,"count":1,"missile":true,"radius":62,"fx":"photon"},
 {"id":"boreal","name":"Boreal Stinger","label":"Fast twin seekers with tight blasts","paint":"#95afff","cost":135,"icon":"◇","damage":4,"rate":0.66,"speed":770,"count":2,"missile":true,"radius":16,"homing":true,"fx":"photon"},
 {"id":"starbloom","name":"Starbloom","label":"Five pink plasma bolts in a narrow fan","paint":"#ff7fbd","cost":260,"icon":"❋","damage":3.6,"rate":0.72,"speed":760,"count":5,"spread":true,"arc":24,"fx":"nova","weight":6.5},
 {"id":"sunhammer","name":"Sunhammer","label":"A slow, heavy gold shot for the mothership","paint":"#ffe38c","cost":540,"icon":"✦","damage":14,"rate":1.31,"speed":585,"count":1,"fx":"nova","weight":15,"beam":2.4}
];
const gear=[
 {id:'cadet',name:'Cadet',label:'Original flight gear',cost:0,icon:'◉',paint:'#9de9f2'},
 {id:'rescue',name:'Solar Rescue',label:'Gold visor + amber squad patch',cost:20,icon:'☀',paint:'#ffce72'},
 {id:'glacier',name:'Glacier Ace',label:'Ice-blue visor + diamond patch',cost:40,icon:'◆',paint:'#83ecff'},
 {id:'phantom',name:'Night Phantom',label:'Violet visor + neon crescent patch',cost:75,icon:'☾',paint:'#c9a2ff'},
 {id:'dragon',name:'Crimson Dragon',label:'Red visor + animated flame patch',cost:110,icon:'♨',paint:'#ff8574'},
 {id:'star',name:'Star Commander',label:'Prismatic visor + animated wings badge',cost:160,icon:'✶',paint:'#fff2ad'},
 {"id":"bubble","name":"Bubble Dome","label":"Aqua bubble visor and round badge","paint":"#a5f9fa","cost":12,"icon":"◌"},
 {"id":"rosy","name":"Rose Comms","label":"Pink angled visor and signal badge","paint":"#ffaacb","cost":28,"icon":"⌁"},
 {"id":"moth","name":"Moon Moth","label":"Lavender twin-lens visor and crescent badge","paint":"#bcabff","cost":48,"icon":"☽"},
 {"id":"sunny","name":"Sunbird","label":"Amber swept visor and sunrise badge","paint":"#ffa763","cost":72,"icon":"☀"},
 {"id":"hydra","name":"Hydra Pilot","label":"Lime diamond visor and three-point badge","paint":"#a8fa6f","cost":125,"icon":"♆"},
 {"id":"void","name":"Void Marshal","label":"Ice-white slit visor and eclipse badge","paint":"#e7e9ff","cost":240,"icon":"◑"},
 {"id":"supernova","name":"Supernova Crown","label":"Prismatic star visor and starburst badge","paint":"#ffeb9e","cost":675,"icon":"✺"},
 {"id":"quarry-crew","name":"Quarry Crew","label":"Minecraft set · square green visor","cost":64,"icon":"▦","paint":"#b7df91"},
 {"id":"spark-scout","name":"Spark Scout","label":"Pokémon set · amber visor and bolt badge","cost":105,"icon":"ϟ","paint":"#ffdb6d"},
 {"id":"arena-ace","name":"Arena Ace","label":"Beyblade X set · violet visor and gyro badge","cost":160,"icon":"✣","paint":"#d997ff"}
];
const trails=[
 {id:'standard',name:'Standard Ion',label:'Original engine wake',cost:0,icon:'≋',paint:'#83eadd'},
 {id:'ember',name:'Solar Flare',label:'Hot orange exhaust',cost:25,icon:'♨',paint:'#ff9a5c'},
 {id:'ice',name:'Comet Ice',label:'Electric blue exhaust',cost:50,icon:'❄',paint:'#83c8ff'},
 {id:'aurora',name:'Aurora Wake',label:'Shifting emerald and violet',cost:95,icon:'◒',paint:'#9cecc1'},
 {id:'prism',name:'Prism Drive',label:'Animated rainbow exhaust',cost:145,icon:'✧',paint:'#ff9be8'},
 {"id":"mintwake","name":"Mint Vapour","label":"Short turquoise exhaust","paint":"#79eac8","cost":15,"icon":"≋"},
 {"id":"bubblegum","name":"Bubblegum Burn","label":"Pink exhaust with a pale core","paint":"#ff8ed1","cost":30,"icon":"○"},
 {"id":"sunmist","name":"Sunmist","label":"Soft gold exhaust with a long tail","paint":"#ffc75c","cost":48,"icon":"✧"},
 {"id":"violetcomet","name":"Amethyst Wake","label":"Violet flame with a bright lavender core","paint":"#bb89ff","cost":74,"icon":"◇"},
 {"id":"redshift","name":"Redshift","label":"Long crimson afterburn","paint":"#ff8379","cost":130,"icon":"»"},
 {"id":"ghostwake","name":"Ghost Wake","label":"Faint ice-blue flames with white centres","paint":"#b6c8ff","cost":240,"icon":"☁"},
 {"id":"blackstar","name":"Blackstar Afterburn","label":"Long deep-violet flames with white-hot cores","paint":"#b450ff","cost":790,"icon":"✴"},
 {"id":"dust-cubes","name":"Dust Cubes","label":"Minecraft set · chunky amber exhaust","cost":80,"icon":"▩","paint":"#d5a365"},
 {"id":"static-sprites","name":"Static Sprites","label":"Pokémon set · short crackling yellow trails","cost":125,"icon":"ϟ","paint":"#ffdb53"},
 {"id":"gyro-sparks","name":"Gyro Sparks","label":"Beyblade X set · ringed coral spirals","cost":260,"icon":"◎","paint":"#ff947f"}
];
const classicPixelFrame={"id":"pixel-stock","name":"Original 8-bit frame","label":"The frame that came with 8 Bit Starship","paint":"#e0d6f5","cost":0,"stock":true,"hull":"M13 0H19V2H21V7H23V10H26V12H30V15H32V21H27V19H25V22H22V24H18V21H14V24H10V22H7V19H5V21H0V15H2V12H6V10H9V7H11V2H13Z","trim":"M3 15H9V17H3ZM23 15H29V17H23ZM14 14H18V16H14Z"};
const retiredSkinCosts=new Map(Object.entries({"byte-dart":48,"twin-boot":75,"dpad":110,"pixel-crab":158,"pixel-manta":218,"cassette":295,"vhs-ghost":390,"ring-console":535,"cartridge":695,"final-form":950}));
const paintKits=[{"id":"paint-stock","name":"Factory colours","label":"Restore the selected ship’s original colours","cost":0,"stock":true,"paint":"#c4c3f0","trim":"#f36ead","glass":"#50ebd9"},{"id":"acid-lime","name":"Acid Lime","cost":28,"label":"Lime hull, violet decals and gold glass","paint":"#a6f567","trim":"#7a67fa","glass":"#ffda73"},{"id":"soft-serve","name":"Soft Serve","cost":42,"label":"Ice-cream pink, cream and mint","paint":"#faafd7","trim":"#ffe7aa","glass":"#53f8d8"},{"id":"deep-sea","name":"Deep Sea","cost":58,"label":"Cobalt hull, mint lines and pale blue glass","paint":"#577bfd","trim":"#54e6c4","glass":"#b5f8ff"},{"id":"redline","name":"Redline","cost":72,"label":"Scarlet panels and white racing stripes","paint":"#ee425e","trim":"#fff0d6","glass":"#a9eaff"},{"id":"night-arcade","name":"Night Arcade","cost":88,"label":"Purple body with neon magenta and cyan","paint":"#8c68da","trim":"#ff70cb","glass":"#65f2ff"},{"id":"forest-fade","name":"Forest Fade","cost":115,"label":"Evergreen body, peach pinstripes and honey glass","paint":"#349b74","trim":"#ff946f","glass":"#ffe681"},{"id":"space-milk","name":"Space Milk","cost":138,"label":"Pale silver, blue-grey and cherry glass","paint":"#e6edff","trim":"#7f92c8","glass":"#ff7990"},{"id":"sunset-drive","name":"Sunset Drive","cost":165,"label":"Burnt orange with lilac and hot pink","paint":"#ff9954","trim":"#af8afa","glass":"#ff74bd"},{"id":"glitch-gold","name":"Glitch Gold","cost":205,"label":"Gold panels, hot pink flashes and ultraviolet glass","paint":"#f0c44d","trim":"#ff77d2","glass":"#b8a5ff"},{"id":"mint-condition","name":"Mint Condition","cost":250,"label":"Bright jade, frosted silver and lavender","paint":"#67e9a6","trim":"#e7fffb","glass":"#d4aaff"},{"id":"moon-metal","name":"Moon Metal","cost":325,"label":"Graphite body, orange striping and frost-blue glass","paint":"#8694b1","trim":"#ff925f","glass":"#bde9ff"},{"id":"ultraviolet","name":"Ultraviolet","cost":420,"label":"Electric violet, vivid peach and lime glass","paint":"#a270fc","trim":"#ff995e","glass":"#c3fa75"},{"id":"quarry-colours","name":"Moss & Copper","cost":130,"label":"Minecraft set · moss-green plates with copper trim","paint":"#75ad62","trim":"#db9a58","glass":"#bfec93"},{"id":"pocket-colours","name":"Thunder Pop","cost":190,"label":"Pokémon set · yellow fins with bright teal trim","paint":"#ffd54e","trim":"#267c96","glass":"#8af0ed"},{"id":"arena-colours","name":"Spin Circuit","cost":350,"label":"Beyblade X set · graphite with lilac and peach","paint":"#8487b5","trim":"#caa5fc","glass":"#ffac82"},{"id":"rebel-scarlet","name":"Squadron Scarlet","cost":225,"label":"Star Wars · cream plates, red panels and cool glass","paint":"#ece4d3","trim":"#e84d60","glass":"#96e0fd"},{"id":"warp-pearl","name":"Warp Pearl","cost":315,"label":"Star Trek · silver and blue with pale nacelle glass","paint":"#e1e8f6","trim":"#6794ef","glass":"#ebfbff"},{"id":"midnight-jet","name":"Midnight Jet","cost":385,"label":"X-Men · deep slate, violet trim and cyan glass","paint":"#525d84","trim":"#a78cff","glass":"#86e7ff"},{"id":"star-league","name":"Star League","cost":475,"label":"The Last Starfighter · silver plates and amber engine highlights","paint":"#b8c1ce","trim":"#eab081","glass":"#65ddff"},{"id":"colour-lab","name":"Custom Colour Lab","label":"Buy once, then mix your own hull, trim and cockpit colours","cost":750,"lab":true,"paint":"#70e6dd","trim":"#f777ba","glass":"#fdcc73"}];
const kits=window.ToothrushKits;
const rankEngine=window.PlaqueRanks;
const hangarCatalog={weapons:armoury,ships,pilot:gear,trails,paint:paintKits,...kits.catalogue};
const paintSvgTemplates={"stock":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 240 160\" preserveAspectRatio=\"none\"><path fill=\"#0b1125\" stroke=\"#05091a\" stroke-width=\"6\" stroke-linejoin=\"round\" d=\"M120 7 139 60 221 110 235 142 156 125 134 144 106 144 84 125 5 142 19 110 101 60Z\"/><path fill=\"__BODY__\" d=\"m120 12 15 54 81 48 13 22-80-18-29 20-29-20-80 18 13-22 81-48Z\"/><path fill=\"__SHADE__\" d=\"m12 136 81-18 11 10 16 10 16-10 13-10 80 18-13-22-66-18-30 22-30-22-66 18Z\"/><path fill=\"__TRIM__\" d=\"m120 12 12 43-12-6-12 6Zm-95 103 55-28 12 9-68 27Zm190 0-55-28-12 9 68 27ZM110 122h20v16h-20Z\"/><path fill=\"#1e3855\" stroke=\"#0b1125\" stroke-width=\"4\" d=\"m120 53 17 32-17 19-17-19Z\"/><path fill=\"__GLASS__\" d=\"m120 58 11 23-11 9-11-9Z\"/><path stroke=\"#65354e\" stroke-width=\"2\" d=\"m64 108-19 9m131-9 19 9\"/></svg>","pip":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 70\" preserveAspectRatio=\"none\"><defs><linearGradient id=\"body\" x2=\"0.9\" y2=\"1\"><stop stop-color=\"__LIGHT__\"/><stop offset=\".42\" stop-color=\"__BODY__\"/><stop offset=\"1\" stop-color=\"__TRIM__\"/></linearGradient></defs><path d=\"M50 3 59 11 66 36 73 42 78 25 86 24 87 38 97 54 84 58 64 53 60 63 40 63 36 53 16 58 3 54 13 38 14 24 22 25 27 42 34 36 41 11Z\" fill=\"url(#body)\" fill-rule=\"evenodd\" stroke=\"#101529\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M15 48 22 39 29 45 34 39 39 45 32 51 16 55Zm70 0-7-9-7 6-5-6-5 6 7 6 16 4Z\" fill=\"__TRIM__\" stroke=\"#18203b\" stroke-width=\"1\" stroke-linejoin=\"round\"/><path fill=\"#354567\" d=\"M29 49h10v12H29zm32 0h10v12H61z\"/><path fill=\"#262f4e\" d=\"M50 15 61 35 56 45H44l-5-10Z\"/><path fill=\"__GLASS__\" d=\"m50 20 7 15-3 5h-8l-3-5Z\"/><path fill=\"#e9fffb\" d=\"m50 22 2 6-4 5-2-1Z\"/></svg>","luna":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 70\" preserveAspectRatio=\"none\"><defs><linearGradient id=\"body\" x2=\"0.9\" y2=\"1\"><stop stop-color=\"__LIGHT__\"/><stop offset=\".42\" stop-color=\"__BODY__\"/><stop offset=\"1\" stop-color=\"__TRIM__\"/></linearGradient></defs><path d=\"M50 6Q59 13 63 27 82 23 96 8L99 40 85 61 66 63 57 54 50 65 43 54 34 63 15 61 1 40 4 8Q18 23 37 27 41 13 50 6Z\" fill=\"url(#body)\" fill-rule=\"evenodd\" stroke=\"#101529\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M7 20 22 34 37 37 36 43 17 42 9 35Zm86 0-15 14-15 3 1 6 19-1 8-7Z\" fill=\"__TRIM__\" stroke=\"#18203b\" stroke-width=\"1\" stroke-linejoin=\"round\"/><path fill=\"#354567\" d=\"M29 49h10v12H29zm32 0h10v12H61z\"/><path fill=\"#262f4e\" d=\"M50 15 61 35 56 45H44l-5-10Z\"/><path fill=\"__GLASS__\" d=\"m50 20 7 15-3 5h-8l-3-5Z\"/><path fill=\"#e9fffb\" d=\"m50 22 2 6-4 5-2-1Z\"/></svg>","coral":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 70\" preserveAspectRatio=\"none\"><defs><linearGradient id=\"body\" x2=\"0.9\" y2=\"1\"><stop stop-color=\"__LIGHT__\"/><stop offset=\".42\" stop-color=\"__BODY__\"/><stop offset=\"1\" stop-color=\"__TRIM__\"/></linearGradient></defs><path d=\"M50 3 64 24 71 33 82 22 97 18 86 35 97 56 75 54 67 47 62 65 54 58 46 58 38 65 33 47 25 54 3 56 14 35 3 18 18 22 29 33 36 24Z\" fill=\"url(#body)\" fill-rule=\"evenodd\" stroke=\"#101529\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M6 50 19 36 29 37 39 46 27 48 23 46Zm88 0-13-14-10 1-10 9 12 2 4-2Z\" fill=\"__TRIM__\" stroke=\"#18203b\" stroke-width=\"1\" stroke-linejoin=\"round\"/><path fill=\"#354567\" d=\"M29 49h10v12H29zm32 0h10v12H61z\"/><path fill=\"#262f4e\" d=\"M50 15 61 35 56 45H44l-5-10Z\"/><path fill=\"__GLASS__\" d=\"m50 20 7 15-3 5h-8l-3-5Z\"/><path fill=\"#e9fffb\" d=\"m50 22 2 6-4 5-2-1Z\"/></svg>","mirror":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 70\" preserveAspectRatio=\"none\"><defs><linearGradient id=\"body\" x2=\"0.9\" y2=\"1\"><stop stop-color=\"__LIGHT__\"/><stop offset=\".42\" stop-color=\"__BODY__\"/><stop offset=\"1\" stop-color=\"__TRIM__\"/></linearGradient></defs><path d=\"M50 2 66 22 98 47 71 55 59 57 50 67 41 57 29 55 2 47 34 22Z\" fill=\"url(#body)\" fill-rule=\"evenodd\" stroke=\"#101529\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M11 45 39 20 34 37 45 39 31 50Zm78 0L61 20l5 17-11 2 14 11Z\" fill=\"__TRIM__\" stroke=\"#18203b\" stroke-width=\"1\" stroke-linejoin=\"round\"/><path fill=\"#354567\" d=\"M29 49h10v12H29zm32 0h10v12H61z\"/><path fill=\"#262f4e\" d=\"M50 15 61 35 56 45H44l-5-10Z\"/><path fill=\"__GLASS__\" d=\"m50 20 7 15-3 5h-8l-3-5Z\"/><path fill=\"#e9fffb\" d=\"m50 22 2 6-4 5-2-1Z\"/></svg>","nightjar":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 70\" preserveAspectRatio=\"none\"><defs><linearGradient id=\"body\" x2=\"0.9\" y2=\"1\"><stop stop-color=\"__LIGHT__\"/><stop offset=\".42\" stop-color=\"__BODY__\"/><stop offset=\"1\" stop-color=\"__TRIM__\"/></linearGradient></defs><path d=\"M50 5 62 14 63 35 74 38 77 10 85 12 92 48 88 63 73 66 66 56 60 69 40 69 34 56 27 66 12 63 8 48 15 12 23 10 26 38 37 35 38 14Z\" fill=\"url(#body)\" fill-rule=\"evenodd\" stroke=\"#101529\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M15 48 18 18 21 18 24 51 36 44 35 50 20 58Zm70 0-3-30h-3l-3 33-12-7 1 6 15 8Z\" fill=\"__TRIM__\" stroke=\"#18203b\" stroke-width=\"1\" stroke-linejoin=\"round\"/><path fill=\"#354567\" d=\"M29 49h10v12H29zm32 0h10v12H61z\"/><path fill=\"#262f4e\" d=\"M50 15 61 35 56 45H44l-5-10Z\"/><path fill=\"__GLASS__\" d=\"m50 20 7 15-3 5h-8l-3-5Z\"/><path fill=\"#e9fffb\" d=\"m50 22 2 6-4 5-2-1Z\"/></svg>","needlewing":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 70\" preserveAspectRatio=\"none\"><defs><linearGradient id=\"body\" x2=\"0.9\" y2=\"1\"><stop stop-color=\"__LIGHT__\"/><stop offset=\".42\" stop-color=\"__BODY__\"/><stop offset=\"1\" stop-color=\"__TRIM__\"/></linearGradient></defs><path d=\"M50 1 56 8 61 40 78 26 91 22 98 49 76 54 68 49 58 62 42 62 32 49 24 54 2 49 9 22 22 26 39 40 44 8Z\" fill=\"url(#body)\" fill-rule=\"evenodd\" stroke=\"#101529\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M10 28 32 42 33 47 20 50 8 45Zm80 0L68 42l-1 5 13 3 12-5Z\" fill=\"__TRIM__\" stroke=\"#18203b\" stroke-width=\"1\" stroke-linejoin=\"round\"/><path fill=\"#354567\" d=\"M29 49h10v12H29zm32 0h10v12H61z\"/><path fill=\"#262f4e\" d=\"M50 15 61 35 56 45H44l-5-10Z\"/><path fill=\"__GLASS__\" d=\"m50 20 7 15-3 5h-8l-3-5Z\"/><path fill=\"#e9fffb\" d=\"m50 22 2 6-4 5-2-1Z\"/></svg>","halo":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 70\" preserveAspectRatio=\"none\"><defs><linearGradient id=\"body\" x2=\"0.9\" y2=\"1\"><stop stop-color=\"__LIGHT__\"/><stop offset=\".42\" stop-color=\"__BODY__\"/><stop offset=\"1\" stop-color=\"__TRIM__\"/></linearGradient></defs><path d=\"M50 3 66 15 79 19 96 33 98 50 83 62 63 65 50 58 37 65 17 62 2 50 4 33 21 19 34 15Z M50 18 40 28 25 30 18 39 19 46 31 51 43 45 50 43 57 45 69 51 81 46 82 39 75 30 60 28Z\" fill=\"url(#body)\" fill-rule=\"evenodd\" stroke=\"#101529\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M8 36 20 29 17 38 19 48 33 55 31 59 17 57 8 49Zm84 0-12-7 3 9-2 10-14 7 2 4 14-2 9-8Z\" fill=\"__TRIM__\" stroke=\"#18203b\" stroke-width=\"1\" stroke-linejoin=\"round\"/><path fill=\"#1d314d\" stroke=\"#10182b\" stroke-width=\"2.5\" d=\"m50 15 9 13 2 21-11 9-11-9 2-21Z\"/><path fill=\"#5d6e8e\" d=\"M27 48h10v10H27zm36 0h10v10H63z\"/><path fill=\"#262f4e\" d=\"M50 15 61 35 56 45H44l-5-10Z\"/><path fill=\"__GLASS__\" d=\"m50 20 7 15-3 5h-8l-3-5Z\"/><path fill=\"#e9fffb\" d=\"m50 22 2 6-4 5-2-1Z\"/></svg>","cathedral":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 70\" preserveAspectRatio=\"none\"><defs><linearGradient id=\"body\" x2=\"0.9\" y2=\"1\"><stop stop-color=\"__LIGHT__\"/><stop offset=\".42\" stop-color=\"__BODY__\"/><stop offset=\"1\" stop-color=\"__TRIM__\"/></linearGradient></defs><path d=\"M50 1 61 13 67 35 72 41 87 13 97 22 91 46 98 54 91 66 76 61 63 65 57 58 50 68 43 58 37 65 24 61 9 66 2 54 9 46 3 22 13 13 28 41 33 35 39 13Z\" fill=\"url(#body)\" fill-rule=\"evenodd\" stroke=\"#101529\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M10 25 24 51 31 46 37 48 21 58 11 61 7 54 15 48Zm80 0L76 51l-7-5-6 2 16 10 10 3 4-7-8-6Z\" fill=\"__TRIM__\" stroke=\"#18203b\" stroke-width=\"1\" stroke-linejoin=\"round\"/><path fill=\"#354567\" d=\"M29 49h10v12H29zm32 0h10v12H61z\"/><path fill=\"#262f4e\" d=\"M50 15 61 35 56 45H44l-5-10Z\"/><path fill=\"__GLASS__\" d=\"m50 20 7 15-3 5h-8l-3-5Z\"/><path fill=\"#e9fffb\" d=\"m50 22 2 6-4 5-2-1Z\"/></svg>","blockdrift":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 70\" preserveAspectRatio=\"none\"><defs><linearGradient id=\"h\" x1=\".12\" y1=\"0\" x2=\".92\" y2=\"1\"><stop stop-color=\"__LIGHT__\"/><stop offset=\".22\" stop-color=\"__BODY__\"/><stop offset=\".7\" stop-color=\"__BODY__\"/><stop offset=\"1\" stop-color=\"#26304c\"/></linearGradient></defs><path d=\"M45 3H55V11H65V20H74V15H88V21H95V30H98V53H88V61H74V56H65V64H35V56H26V61H12V53H2V30H5V21H12V15H26V20H35V11H45Z\" fill=\"url(#h)\" fill-rule=\"evenodd\" stroke=\"#0d1426\" stroke-width=\"2.6\" stroke-linejoin=\"round\"/><path d=\"M15 22h8v8h-8zm62 0h8v8h-8zM6 36h19v9H6zm69 0h19v9H75zM31 48h9v9h-9zm29 0h9v9h-9z\" fill=\"__TRIM__\" stroke=\"#394057\" stroke-width=\".8\" stroke-linejoin=\"round\"/><path fill=\"#22332d\" d=\"M34 24h12v11H34zm20 0h12v11H54zm-8 11h8v5h9v13h-8v-6H45v6h-8V40h9z\"/><path stroke=\"#d5a35d\" stroke-width=\"2\" d=\"M13 42h15m44 0h15\"/><path fill=\"#acd079\" d=\"M40 14h8v5h-8zm13 5h11v4H53zM13 48h8v7h-8zm69 0h7v7h-7z\"/></svg>","zipcritter":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 70\" preserveAspectRatio=\"none\"><defs><linearGradient id=\"h\" x1=\".12\" y1=\"0\" x2=\".92\" y2=\"1\"><stop stop-color=\"__LIGHT__\"/><stop offset=\".22\" stop-color=\"__BODY__\"/><stop offset=\".7\" stop-color=\"__BODY__\"/><stop offset=\"1\" stop-color=\"#26304c\"/></linearGradient></defs><path d=\"M40 8 45 15H55L60 8Q65 3 70 4L78 23 76 32 91 27 85 39 99 48 85 52 90 60 72 56 64 50 58 65H42L36 50 28 56 10 60 15 52 1 48 15 39 9 27 24 32 22 23 30 4Q35 3 40 8Z\" fill=\"url(#h)\" fill-rule=\"evenodd\" stroke=\"#0d1426\" stroke-width=\"2.6\" stroke-linejoin=\"round\"/><path d=\"M30 4 34 5 38 11 28 14 26 10ZM70 4 66 5 62 11 72 14 74 10ZM11 47 24 38 30 40 23 46 31 48 13 53 16 49ZM89 47 76 38 70 40 77 46 69 48 87 53 84 49Z\" fill=\"__TRIM__\" stroke=\"#394057\" stroke-width=\".8\" stroke-linejoin=\"round\"/><path fill=\"#23314b\" d=\"M32 4l6 7-10 3-2-4zm36 0-6 7 10 3 2-4z\"/><ellipse cx=\"50\" cy=\"31\" rx=\"13\" ry=\"10\" fill=\"#2c4257\" stroke=\"#f8e291\"/><ellipse cx=\"50\" cy=\"29\" rx=\"7\" ry=\"5\" fill=\"__GLASS__\"/><circle cx=\"29\" cy=\"38\" r=\"6\" fill=\"__GLASS__\"/><circle cx=\"71\" cy=\"38\" r=\"6\" fill=\"__GLASS__\"/><path d=\"M41 50h18m-14 5h10\" stroke=\"#fff2a2\"/></svg>","gyrobreak":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 70\" preserveAspectRatio=\"none\"><defs><linearGradient id=\"h\" x1=\".12\" y1=\"0\" x2=\".92\" y2=\"1\"><stop stop-color=\"__LIGHT__\"/><stop offset=\".22\" stop-color=\"__BODY__\"/><stop offset=\".7\" stop-color=\"__BODY__\"/><stop offset=\"1\" stop-color=\"#26304c\"/></linearGradient></defs><path d=\"M50 1 64 6 71 3 86 13 90 23 98 28 96 44 89 52 88 60 73 65 62 63 51 69 38 65 27 67 13 60 11 51 3 44 2 29 10 23 15 13 27 8 37 7Z\" fill=\"url(#h)\" fill-rule=\"evenodd\" stroke=\"#0d1426\" stroke-width=\"2.6\" stroke-linejoin=\"round\"/><path d=\"M50 6 62 9 71 7 83 16 84 26 93 30 92 41 84 49 82 57 72 60 61 58 50 64 39 60 26 62 18 55 16 48 8 42 7 31 15 26 19 16 31 13 41 12Z\" fill=\"__TRIM__\" stroke=\"#394057\" stroke-width=\".8\" stroke-linejoin=\"round\"/><path d=\"M12 31 25 19 39 16l-9 8-6 13zm61-14 11 11 5 12-10-5-13-13zm5 39-17 2-10 5-10-3 10-7 17-5z\" fill=\"#cddce8\"/><circle cx=\"50\" cy=\"35\" r=\"19\" fill=\"#283954\" stroke=\"#bfc6da\" stroke-width=\"2\"/><path d=\"M35 26q16-14 28 1l-7 3q-9-3-14 2zm-1 15 9-5q13 11 22 1-1 11-15 13-11 0-16-9Z\" fill=\"#e76c6c\"/><path stroke=\"__GLASS__\" stroke-width=\"3\" d=\"M41 44l18-18m-18 0 18 18\"/></svg>"};
const paintedShipIds=new Set(["x-wing","millennium-falcon","tie-fighter","tie-interceptor","enterprise","bird-prey","blackbird-cartoon","gunstar","thunderbird-3","blockdrift","zipcritter","gyrobreak","comet","eight-bit-starship","mint","sun","violet","razor","atlas","eclipse","pip","luna","coral","mirror","nightjar","needlewing","halo","cathedral"]);
const factoryHulls=new Set(['x-wing','millennium-falcon','tie-fighter','tie-interceptor','enterprise','bird-prey','blackbird-cartoon','gunstar','thunderbird-3']);
const visualCategories=new Set(['paint','pilot','trails']);
const equippedKey={weapons:'weapon',ships:'craft',pilot:'gear',trails:'trail',paint:'palette',...kits.keys};
const upgradeCats=new Set(['reactors','deflectors','salvage']);
let hangarTab='weapons',hangarFilter='all',shipPage='kids';
const cues = ['Your top left','Your top right','Your bottom right','Your bottom left'];
const surfaces = ['Outside surfaces','Inside surfaces','Chewing surfaces'];
const brushHints = ['Brush the outside to charge your shield.','Brush the inside to hold the shield.','Brush the chewing surfaces to power the counterattack.'];
const LAUNCH_MS=5000, MISSION_MS=120000, SECTION_MS=24000, BOSS_PHASE=4, CARD_MS=3800;
const frontHints=['Gently brush across the top front teeth, then behind them.','Gently brush across the bottom front teeth, then behind them.'];
// Keep the original keys for the original pilot. Switching never copies or
// clears that pilot's balance, cargo, purchases or brushing record.
const LAST_PROFILE_KEY='plaque-active-pilot-v1';
const pilotKeys={
 cadet:{save:'plaque-toon-v1',slots:'plaque-brush-slots-v1'},
 ben:{save:'plaque-toon-v1-ben',slots:'plaque-brush-slots-v1-ben'},
 driver:{save:'plaque-toon-v1-driver',slots:'plaque-brush-slots-v1-driver'}
};
let activePilot='cadet';
try{const pilot=localStorage.getItem(LAST_PROFILE_KEY);if(Object.hasOwn(pilotKeys,pilot))activePilot=pilot;}catch{}
let {save:KEY,slots:SLOT_KEY}=pilotKeys[activePilot];
const slotMemories={cadet:Object.create(null),ben:Object.create(null),driver:Object.create(null)};
const slotMemory=()=>slotMemories[activePilot];
const isEmily=()=>activePilot==='driver';
const isAdult=()=>activePilot!=='cadet';
const pilotName=()=>isEmily()?'Road Pilot':activePilot==='ben'?'Ben':$('pilot-cadet-name').textContent;
const UK_CLOCK=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
const HOUR=3600000,MORNING_START=7*HOUR,MORNING_END=8*HOUR,EVENING_START=17*HOUR,EVENING_END=20*HOUR;
const FREE_MORNING_END=12*HOUR,FREE_EVENING_END=23*HOUR;
const HOLIDAY_RANGES=window.PlaqueBrushHolidays||[];
function isWeekend(day){
 const weekday=new Date(day+'T00:00:00Z').getUTCDay();
 return weekday===0||weekday===6;
}
// Budget the interval hand-off as well as the uninterrupted five-second reel and two-minute brush.
const MIN_LAUNCH_REMAIN=LAUNCH_MS+MISSION_MS+250;
function isBrushHoliday(day){return HOLIDAY_RANGES.some(([first,last])=>day>=first&&day<=last);}
function brushWindowEnd(day,bit){
 const holiday=isBrushHoliday(day),relaxed=isWeekend(day)||holiday;
 return bit===2?(holiday?FREE_EVENING_END:EVENING_END):(relaxed?FREE_MORNING_END:MORNING_END);
}
function brushSlot(now=new Date()){
 const p=Object.fromEntries(UK_CLOCK.formatToParts(now).map(({type,value})=>[type,value]));
 const day=p.year+'-'+p.month+'-'+p.day;
 const time=((+p.hour*60+ +p.minute)*60+ +p.second)*1000+now.getUTCMilliseconds();
 const evening=time>=EVENING_START,weekend=isWeekend(day);
 const holiday=isBrushHoliday(day),relaxed=weekend||holiday;
 const end=brushWindowEnd(day,evening?2:1);
 const cutoffLabel=evening?(end===EVENING_END?'8:00 pm':'11:00 pm'):(relaxed?'noon':'8:00 am');
 const showCutoff=!relaxed||(weekend&&!holiday&&evening);
 return {day,cutoffLabel,showCutoff,bit:evening?2:1,available:time>=(evening?EVENING_START:MORNING_START)&&time<end,time,end,remaining:Math.max(0,end-time),light:evening?'night':'day'};
}
// Oscar's timer starts on first entry to his profile, not when an adult opens the app.
 const gameWindowMinutes=()=>5;
 const gameWindowBudget=()=>5*60*1000;
 const openedAt=Number.isFinite(window.PlaqueOpenedAt)?window.PlaqueOpenedAt:Date.now();
 let cadetOpenedAt=isAdult()?null:openedAt;
 let catchUp=null;
 const activeCatchUp=()=>!isAdult()&&catchUp&&catchUp.until>Date.now()&&catchUp.day===brushSlot().day?catchUp:null;
 const openingSlot=()=>brushSlot(new Date(cadetOpenedAt??Date.now()));
 const cutoffAt=()=>{const slot=openingSlot();return slot.available?(cadetOpenedAt??Date.now())+slot.remaining:Infinity;};
 const gameWindowEnds=()=>catchUp?.until??Math.min((cadetOpenedAt??Date.now())+gameWindowBudget(),cutoffAt());
 const gameEndsAtCutoff=()=>!catchUp&&cutoffAt()===gameWindowEnds();
 let gameWindowLocked=false;
 const isParentAccess=()=>window.NightShift?.parentAccess?.()===true;
 const gameWindowRemaining=()=>isAdult()?Infinity:Math.max(0,gameWindowEnds()-Date.now());
 function visibleStreak(slot,mask,ledger){
 const index=slotIndex(slot);
 return streakThrough((slot.available||slot.time<MORNING_START)?index-(mask&slot.bit?0:1):index,ledger);
}
function cutoffText(slot){
 const seconds=Math.ceil(slot.remaining/1000);
 return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')+' until '+slot.cutoffLabel+' UK';
}
function launchSlot(){
 const slot=brushSlot(),pass=activeCatchUp();
 return pass?{...slot,day:pass.day,bit:pass.bit,available:true,remaining:pass.until-Date.now(),showCutoff:false,catchUp:true}:slot;
}
function validRunSlot(slot){
 if(isAdult())return slot?.unrestricted===true;
 const current=launchSlot();
 return current.available&&!!current.catchUp===!!slot.catchUp&&current.day===slot.day&&current.bit===slot.bit;
}
function realSlotLedger(){
 let disk={};try{const parsed=JSON.parse(localStorage.getItem(SLOT_KEY)||'{}');if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed))disk=parsed;}catch{}
 const result=Object.create(null);
 for(const source of [disk,slotMemory()])for(const [day,mask] of Object.entries(source)){
  if(/^\d{4}-\d{2}-\d{2}$/.test(day)&&Number.isInteger(mask)&&mask>0&&mask<=3)result[day]=(result[day]||0)|mask;
 }
 return result;
}
function validDay(day){
 if(typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day))return false;
 const value=Date.parse(day+'T00:00:00Z');
 return Number.isFinite(value)&&new Date(value).toISOString().slice(0,10)===day;
}
function normaliseMasks(raw){
 const result=Object.create(null);
 if(raw&&typeof raw==='object'&&!Array.isArray(raw))for(const [day,mask] of Object.entries(raw)){
  if(validDay(day)&&Number.isInteger(mask)&&mask>0&&mask<=3)result[day]=mask;
 }
 return result;
}
function slotLedger(state=save){
 const result=realSlotLedger();
 for(const [day,mask] of Object.entries(state.excusedSlots||{}))result[day]=(result[day]||0)|mask;
 return result;
}
// Use local calendar labels for the AM/PM slots, then UTC day numbers for DST-safe adjacency.
function slotIndex(slot){
 return Date.parse(slot.day+'T00:00:00Z')/86400000*2+(slot.bit===2?1:0);
}
function streakThrough(index,ledger,state=save){
 let count=0,best=0;
 while(Number.isSafeInteger(index)){
  const day=new Date(Math.floor(index/2)*86400000).toISOString().slice(0,10);
  const bit=index%2===0?1:2;
  if(!((ledger[day]||0)&bit))break;
  // A checkpoint preserves long streaks beyond the trimmed slot history.
  // Keep walking: a later parent correction may now connect an earlier chain.
  const old=Math.max(state.brushChain?.index===index?state.brushChain.count:0,state.brushChainHistory?.[index]||0);
  best=Math.max(best,count+old);
  count++;index--;
 }
 return Math.max(count,best);
}
function normaliseChainHistory(raw,chain){
 const history=Object.create(null);
 if(raw&&typeof raw==='object'&&!Array.isArray(raw))for(const [key,count] of Object.entries(raw)){
  const index=Number(key);
  if(String(index)===key&&Number.isSafeInteger(index)&&index>=0&&Number.isSafeInteger(count)&&count>0)history[key]=count;
 }
 if(chain)history[chain.index]=Math.max(history[chain.index]||0,chain.count);
 return Object.fromEntries(Object.entries(history).sort((a,b)=>Number(b[0])-Number(a[0])).slice(0,64));
}
function rememberChain(state,index,count){
 state.brushChainHistory=normaliseChainHistory(state.brushChainHistory,{index,count});
}
function slotIsDone(slot){return !!((slotLedger()[slot.day]||0)&slot.bit);}
function finishSlot(slot){
 const ledger=realSlotLedger();
 if(((ledger[slot.day]||0)|(save.excusedSlots[slot.day]||0))&slot.bit)return false;
 ledger[slot.day]=(ledger[slot.day]||0)|slot.bit;
 slotMemory()[slot.day]=ledger[slot.day];
 const recent=Object.keys(ledger).sort().slice(-16);
 if(!recent.includes(slot.day))recent.push(slot.day);
 try{localStorage.setItem(SLOT_KEY,JSON.stringify(Object.fromEntries(recent.map(day=>[day,ledger[day]]))));}
 catch{$('notice').textContent='Brushing slots can only be remembered while this page stays open.';}
 return true;
}
let localSaveRevision=null;
function readPilotSave(){
 let parsed;
 localSaveRevision=null;
 try{localSaveRevision=localStorage.getItem(KEY);parsed=JSON.parse(localSaveRevision||'{}');}catch{}
 return parsed&&typeof parsed==='object'&&!Array.isArray(parsed)?parsed:{};
}
const raw=readPilotSave();
const safeHex=(value,fallback)=>typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value)?value:fallback;
const initialMix=['#70e6dd','#f777ba','#fdcc73'];
const safeInt = (n) => Number.isSafeInteger(n) && n >= 0 ? n : 0;
// Use the same validation and migration rules at startup and when resuming an open tab.
function normaliseSave(raw){
 // Credit owners once. The catalogue filter removes the retired entry before saving.
 const retiredStationRefund=Array.isArray(raw.inventory?.pixel)&&raw.inventory.pixel.includes('thunderbird-5')?630:0;
 const migratedCraft=Array.isArray(raw.inventory?.pixel)?raw.inventory.pixel.filter(id=>ships.some(p=>p.id===id&&p.crossover)):[];
 const retiredPixelRefund=Array.isArray(raw.inventory?.pixel)?[...new Set(raw.inventory.pixel)].reduce((n,id)=>n+(retiredSkinCosts.get(id)||0),0):0;
 const save = {gems:Math.min(Number.MAX_SAFE_INTEGER,safeInt(raw.gems)+retiredStationRefund+retiredPixelRefund),total:Math.max(safeInt(raw.total),safeInt(raw.streak)),
  owned:['comet',...(Array.isArray(raw.owned)?raw.owned.filter(id=>id!=='comet'&&ships.some(p=>p.id===id)):[]),...migratedCraft],
  craft:raw.craft===FREE_SHIP&&migratedCraft.includes(raw.skin)?raw.skin:raw.craft,weapon:raw.weapon,gear:raw.gear,trail:raw.trail,palette:raw.palette,customPaint:initialMix.map((c,i)=>safeHex(raw.customPaint?.[i],c)),shipPaints:Object.create(null),shipMixes:Object.create(null),
  reactor:raw.reactor,deflector:raw.deflector,salvage:raw.salvage,finisher:raw.finisher,
  rank:raw.rank?rankEngine.normalize(raw.rank):null,
  rankNotice:raw.rankNotice&&safeInt(raw.rankNotice.crystals)>0?{crystals:safeInt(raw.rankNotice.crystals),count:Math.max(1,safeInt(raw.rankNotice.count))}:null,
  inventory:{weapons:[],pilot:[],trails:[],paint:[]}, paidPrices:{}, sound:raw.audioSet===true?raw.sound!==false:true, music:raw.audioSet===true?raw.music!==false:true, audioSet:true, muted:raw.muted===true, motion:raw.motion===true,
  brushChain:Number.isSafeInteger(raw.brushChain?.index)&&safeInt(raw.brushChain?.count)>0?{index:raw.brushChain.index,count:raw.brushChain.count}:null,
  brushChainHistory:normaliseChainHistory(raw.brushChainHistory,Number.isSafeInteger(raw.brushChain?.index)&&safeInt(raw.brushChain?.count)>0?raw.brushChain:null),
  emilyCampReady:raw.emilyCampReady===true,emilyPasses:safeInt(raw.emilyPasses),
  excusedSlots:normaliseMasks(raw.excusedSlots),
  menagerieClearedDay:typeof raw.menagerieClearedDay==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(raw.menagerieClearedDay)&&raw.menagerieClearedDay>='2026-12-24'?raw.menagerieClearedDay:'',
  menagerieTapCount:safeInt(raw.menagerieTapCount),menagerieRemoved:safeInt(raw.menagerieRemoved),
  menagerieSeed:safeInt(raw.menagerieSeed)>>>0,
  christmasRewards:Array.isArray(raw.christmasRewards)?[...new Set(raw.christmasRewards.filter(x=>['2026-12-24','2026-12-25'].includes(x)))]:[],
  cargo:raw.cargo&&safeInt(raw.cargo.amount)>0?{amount:safeInt(raw.cargo.amount),bonus:raw.cargo.bonus===true,chain:safeInt(raw.cargo.chain),salvaged:Math.min(15,safeInt(raw.cargo.salvaged))}:null};
 for(const [cat,items] of Object.entries(hangarCatalog)){
  const prior=cat==='ships'?save.owned:raw.inventory?.[cat];
  const owned=[...new Set([items[0].id,...(Array.isArray(prior)?prior:[]).filter(id=>items.some(p=>p.id===id))])];
  if(cat==='ships')save.owned=owned;else save.inventory[cat]=owned;
  if(!owned.includes(save[equippedKey[cat]]))save[equippedKey[cat]]=owned[0];
  for(const id of owned){
   const key=cat+':'+id,price=raw.paidPrices?.[key];
   if(Number.isSafeInteger(price)&&price>0)save.paidPrices[key]=price;
  }
 }
 for(const p of ships){
  if(p.id===FREE_SHIP||factoryHulls.has(p.id))continue;
  const palette=raw.shipPaints?.[p.id];
  if(save.inventory.paint.includes(palette)&&palette!=='paint-stock')save.shipPaints[p.id]=palette;
  const mix=raw.shipMixes?.[p.id];
  if(Array.isArray(mix))save.shipMixes[p.id]=initialMix.map((c,i)=>safeHex(mix[i],c));
 }
 return save;
}
let save=normaliseSave(raw);
const factoryLocked=craft=>factoryHulls.has(craft.id);
const currentCraft=()=>ships.find(p=>p.id===save.craft);
const paintKey=craft=>factoryLocked(craft)?'paint-stock':craft.id===FREE_SHIP?save.palette:save.shipPaints[craft.id]??'paint-stock';
const gearKey=craft=>factoryLocked(craft)?gear[0].id:save.gear;
const trailKey=craft=>factoryLocked(craft)?trails[0].id:save.trail;
const mixFor=craft=>craft.id===FREE_SHIP?save.customPaint:save.shipMixes[craft.id]??initialMix;
const pickedPalette=craft=>paintKits.find(p=>p.id===paintKey(craft))||paintKits[0];
const equippedFor=(cat,craft=currentCraft())=>cat==='paint'?paintKey(craft):cat==='pilot'?gearKey(craft):cat==='trails'?trailKey(craft):save[equippedKey[cat]];
function fitPaint(craft,id){
 if(factoryLocked(craft)||!save.inventory.paint.includes(id))return;
 if(craft.id===FREE_SHIP)save.palette=id;
 else if(id==='paint-stock')delete save.shipPaints[craft.id];
 else save.shipPaints[craft.id]=id;
}
const tintShift=(hex,amount)=>'#'+[1,3,5].map(i=>{const n=parseInt(hex.slice(i,i+2),16);return Math.round(amount>0?n+(255-n)*amount:n*(1+amount)).toString(16).padStart(2,'0');}).join('');
const fleetPaintCache=new Map();
function renderShipPaint(el,craft,palette=pickedPalette(craft),custom=mixFor(craft),skin=currentSkin()){
 el.dataset.repaint='false';
 const painted=paintedShipIds.has(craft.id);
 el.dataset.painted=String(painted);
 if(craft.id===FREE_SHIP&&!painted){setPixelSprite(el,skin,palette,custom);return;}
 if(factoryLocked(craft)||palette.stock)return;
 const [body,trim,glass]=palette.lab?custom:[palette.paint,palette.trim,palette.glass];
 if(painted){
  el.dataset.repaint='cel';
  el.style.setProperty('--cel-hull-colour',body);
  el.style.setProperty('--cel-trim-colour',trim);
  el.style.setProperty('--cel-glass-colour',glass);
  return;
 }
 const frame=craft.frame||'stock', tpl=paintSvgTemplates[frame];
 if(!tpl){
   el.dataset.repaint='masked';
   el.style.setProperty('--fleet-fill','linear-gradient(108deg,'+tintShift(body,-.48)+' 8%,'+body+' 30%,'+trim+' 41%,'+tintShift(body,.36)+' 49%,'+trim+' 62%,'+body+' 72%,'+tintShift(body,-.45)+' 96%)');
   el.style.setProperty('--fleet-glass',glass);
   return;
 }
 const key=[frame,body,trim,glass].join(':');
 let image=fleetPaintCache.get(key);
 if(!image){
  const markup=tpl.replaceAll('__BODY__',body).replaceAll('__TRIM__',trim).replaceAll('__GLASS__',glass).replaceAll('__LIGHT__',tintShift(body,.48)).replaceAll('__SHADE__',tintShift(body,-.36));
  image='url("data:image/svg+xml,'+encodeURIComponent(markup)+'")';
  if(fleetPaintCache.size>160)fleetPaintCache.clear();
  fleetPaintCache.set(key,image);
 }
 el.style.setProperty('--fleet-sprite',image);
 el.dataset.repaint='svg';
}
const persist = () => {try { const stored=JSON.stringify(save);localStorage.setItem(KEY,stored);localSaveRevision=stored;window.PlaqueFamilySync?.changed(); } catch { $('notice').textContent='Progress can only be kept while this page is open.'; }};
if(Array.isArray(raw.inventory?.pixel))persist();
const BASE_CRYSTALS=8;
const flatBrushReward=()=>activePilot==='ben';
function renderLegendaryLook(){
 const arc=rankEngine.legendaryArc(Date.now());
 if(flatBrushReward()){
  const changed=app.dataset.legendaryWeek!==String(arc.week);
  app.dataset.legendaryWeek=String(arc.week);
  app.dataset.legendaryLook=String(Math.min(4,arc.chapter));
  app.dataset.legendaryAccent=String(arc.week);
  app.style?.setProperty('--legendary-accent-hue',String(arc.hue));
  if(changed&&typeof CustomEvent==='function')$('legendary-scene')?.dispatchEvent?.(new CustomEvent('legendary-week',{detail:arc}));
 }else{
  delete app.dataset.legendaryWeek;delete app.dataset.legendaryLook;delete app.dataset.legendaryAccent;
 }
 const schedule=$('rank-schedule');
 if(schedule)schedule.textContent=flatBrushReward()?(arc.week===arc.total?'Legendary arc complete · Weekly rank rewards continue':'Legendary look '+arc.week+' of '+arc.total+' · Saturdays at 7 am UK'):'Rank-up bundles every Saturday at 7 am UK';
}
const activeKit=()=>kits.loadout(save,armoury.find(p=>p.id===save.weapon)||armoury[0]);
function rankView(){
 renderLegendaryLook();
 const rank=rankEngine.rankInfo(save.rank?.level??1),label=rank.badge+' '+rank.label;
 for(const id of ['pilot-rank','mission-rank','hangar-rank']){
  const el=$(id);
  if(el&&el.textContent!==label)el.textContent=label;
 }
 const region=$('rank-prize');
 if(region){
  region.hidden=!save.rankNotice;
  if(save.rankNotice){
   const notice=save.rankNotice,text=flatBrushReward()?('Legendary rank-up · '+rankEngine.legendaryArc(Date.now()).title):(notice.count>1?notice.count+' rank-up bundles':'Rank-up bundle')+': +'+notice.crystals+' ◆ · '+rank.badge+' rank insignia';
   if($('rank-prize-text').textContent!==text)$('rank-prize-text').textContent=text;
  }
 }
}
function applyWeeklyRank(now=Date.now()){
 if(window.PlaqueFamilySync?.shouldDeferRank?.())return;
 if(isParentAccess()||isEmily())return;
 // Use the latest saved revision, and commit the rank and its crystal grant together.
 const first=!save.rank, before=save.rank, {state,prizes}=rankEngine.advance(before,now);
 if(!first&&!prizes.length){rankView();return;}
 let disk;
 try{ disk=localStorage.getItem(KEY); }catch{return;}
 if(disk!==localSaveRevision){refreshSavedDeck();return;}
 save.rank=state;
 if(prizes.length){
  const crystals=prizes.reduce((sum,x)=>sum+x.crystals,0), old=save.rankNotice;
  const actual=flatBrushReward()?0:Math.max(0,Math.min(crystals,Number.MAX_SAFE_INTEGER-save.gems));
  save.gems+=actual;
  save.rankNotice={count:Math.min(Number.MAX_SAFE_INTEGER,(old?.count||0)+prizes.length),
   crystals:Math.min(Number.MAX_SAFE_INTEGER,(old?.crystals||0)+actual)};
 }
 persist();
 rankView();renderCrystalBalance();updateBrushDeck();
}
$('rank-prize-dismiss')?.addEventListener('click',()=>{if(refreshSavedDeck())return;save.rankNotice=null;persist();rankView();});
function renderMissionMods(calibrated,cleared=0){
 const {reactor,deflector,salvager}=calibrated;
 const fields=[
  ['mission-reactor',reactor.cost>0,reactor.name],
  ['mission-deflector',deflector.cost>0,deflector.name+' · '+(deflector.charges||0)+' left'],
  ['mission-salvage',!flatBrushReward()&&salvager.cost>0,'Salvage +'+kits.salvageAt(salvager,cleared)+' ◆']
 ];
 $('mission-mods').hidden=!fields.some(x=>x[1]);
 for(const [id,on,copy] of fields){const el=$(id);el.hidden=!on;el.textContent=copy;}
}
let expiredNoticeUntil=0;
function updateBrushDeck(){
 const slot=launchSlot(),ledger=slotLedger(),mask=ledger[slot.day]||0,done=!!(mask&slot.bit);
 const button=$('launch'),label=$('brush-slots'),timer=$('brush-window-countdown'),chain=visibleStreak(slot,mask,ledger);
 const canFit=gameWindowRemaining()>=MIN_LAUNCH_REMAIN;
 const ready=isAdult()||slot.available&&slot.remaining>=MIN_LAUNCH_REMAIN&&canFit&&!done;
 const locked=!save.cargo&&!ready;
 const next=slot.time<MORNING_START?'today at 7:00 am':slot.time<EVENING_START&&!(mask&2)?'today at 5:00 pm':'tomorrow at 7:00 am';
 app.dataset.brushLight=slot.light;
 $('streak').textContent=flatBrushReward()?'':chain;
 if($('streak').parentElement)$('streak').parentElement.hidden=flatBrushReward();
 button.disabled=isParentAccess();
 button.textContent=isParentAccess()?'Brushing unavailable in parent access':save.cargo?'Open mission cargo':ready?(isAdult()?'Launch mission':slot.catchUp?'Launch catch-up brush':slot.bit===1?'Launch morning mission':'Launch evening mission'):slot.available&&done?(save.excusedSlots[slot.day]&slot.bit?'Brushing slot excused':'Brushing slot complete'):'Brush launch closed';
 button.setAttribute('aria-disabled',String(locked));
 const tooLateHere=slot.available&&!done&&!canFit&&slot.remaining>=MIN_LAUNCH_REMAIN;
 const salvageBonus=kits.salvageAt(activeKit().salvager,5);
 const message=ready?(flatBrushReward()?'Next brush reward: 100 ◆':'Next brush reward: '+(BASE_CRYSTALS+chain+salvageBonus)+' ◆'+(salvageBonus?' ('+salvageBonus+' salvage)':'')):save.cargo?'Your earned cargo is ready.':tooLateHere?'Not enough time for a full brush. Reopen the game to try again.':(slot.available&&!done?'Not enough time for a full brush. ':'')+'Next brush window: '+next+' UK.';
 const status=(performance.now()<expiredNoticeUntil?'Brush window ended. ':'')+message;
 const visibleStatus=isEmily()?(save.emilyCampReady?'The campsite owner is waiting.':ready?'Two-minute coastal run. Dodge the animals, then face the campsite owner.':message):status;
 if(isEmily()&&!isParentAccess()) {if(save.emilyCampReady||ready)button.setAttribute('aria-disabled','false');button.textContent=save.emilyCampReady?'Return to the campsite':ready?'Start Emily':'Drive unavailable';}
 if(label.textContent!==visibleStatus)label.textContent=visibleStatus;
 timer.hidden=isAdult()||!slot.available||!slot.showCutoff;
 timer.textContent=timer.hidden?'':cutoffText(slot);
}
const currentSkin=()=>classicPixelFrame;
const currentPalette=()=>paintKits.find(p=>p.id===save.palette)||paintKits[0];
const pixelCache=new Map();
function pixelSprite(skin,palette,custom=save.customPaint){
 if(skin.stock&&palette.stock)return '';
 const inks=palette.lab?custom:palette.stock&&skin.factory?skin.factory:[palette.paint,palette.trim,palette.glass];
 const key=skin.id+':'+inks.join('|');
 if(pixelCache.has(key))return pixelCache.get(key);
 const [body,accent,glass]=inks;
 const [gx,gy]=skin.canopy??[14,7];
 const stamps={
  creeper:'<path fill="#19312d" d="M12 9h2v2h-2zm6 0h2v2h-2zm-4 2h4v2h2v3h-2v-1h-4v1h-2v-3h2Z"/>',
  pikachu:'<path fill="#222238" d="M11 2h3v3h-3zm7 0h3v3h-3Z"/><path fill="#e94e55" d="M10 11h3v2h-3zm9 0h3v2h-3Z"/>',
  blade:'<path fill="#e1f0fc" d="M9 10h2v2H9zm12 2h2v2h-2zm-4 7h2v2h-2Z"/><path fill="#fb5d78" d="M14 9h4v1h-4Z"/>'
 };
 const skinCanopy=skin.face==='creeper'?'':('<path fill="#152b4b" d="M'+(gx-1)+' '+gy+'h6v5h-6Z"/><path fill="'+glass+'" d="M'+gx+' '+(gy+1)+'h4v3h-4Z"/><path fill="#f4ffff" opacity=".72" d="M'+gx+' '+(gy+1)+'h1v2h-1Z"/>');
 const detail=skin.id==='cassette'?'<path fill="#1e273e" d="M7 13h2v2h-2zm16 0h2v2h-2Z"/>':skin.id==='millennium-falcon'?'<path fill="#71dffd" d="M8 21h15v1H8Z"/>':skin.id==='enterprise'?'<path fill="#ef736d" d="M4 10h3v1H4Zm21 0h3v1h-3Z"/>':'';
 const sprite='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 24" preserveAspectRatio="none" shape-rendering="crispEdges"><path d="'+skin.hull+'" fill="'+body+'" fill-rule="evenodd" stroke="#0b102a" stroke-width="1.45"/><path fill="'+accent+'" d="'+skin.trim+'"/><path fill="#353957" d="M9 19h4v3H9zm10 0h4v3h-4Z"/><path fill="'+glass+'" d="M10 20h2v1h-2zm10 0h2v1h-2Z"/>'+skinCanopy+(stamps[skin.face]||'')+detail+'</svg>';
 const url='url("data:image/svg+xml,'+encodeURIComponent(sprite)+'")';
 if(pixelCache.size>=180)pixelCache.clear();
 pixelCache.set(key,url);
 return url;
}
function setPixelSprite(el,skin=currentSkin(),palette=currentPalette(),custom=save.customPaint){
 const art=pixelSprite(skin,palette,custom);
 if(art)el.style.setProperty('--pixel-art',art);else el.style.removeProperty?.('--pixel-art');
}
function renderCrystalBalance(){
 const balance=String(save.gems);
 for(const id of ['gems','hangar-gems']){
  const counter=$(id);
  if(counter&&counter.textContent!==balance)counter.textContent=balance;
 }
}
const deck = () => {
 renderCrystalBalance();
 refreshStoryReplay();
 $('total').textContent=save.total;
 updateBrushDeck();
 const defined=ships.find(p=>p.id===save.craft);
 app.style.setProperty('--paint',defined.paint);
 app.dataset.craft=defined.id;
 app.dataset.hull=defined.frame||'stock';
 renderShipPaint(app,defined);
 app.dataset.wing=String(defined.wing??'');
 app.dataset.muzzle=String(defined.muzzle??'');
 app.dataset.engine=trailKey(defined);
 app.dataset.gear=gearKey(defined);
 const kit=gear.find(p=>p.id===app.dataset.gear),wake=trails.find(p=>p.id===app.dataset.engine);
 app.style.setProperty('--pilot-colour',kit.paint);
 app.style.setProperty('--engine-colour',wake.paint);
 $('pilot-insignia').textContent=kit.icon;
 $('pilot-insignia').title=kit.name;
 $('active-loadout').textContent=defined.name+' · '+armoury.find(p=>p.id===save.weapon).name;
 const load=activeKit();
 $('active-upgrades').textContent=[load.reactor,load.deflector,load.salvager].filter(x=>x.cost).map(x=>x.name).join(' · ')||'Standard systems fitted';
 rankView();
 $('active-cosmetics').textContent=factoryLocked(defined)?'Factory look locked · classic spacecraft':kit.name+' · '+wake.name+(defined.id===FREE_SHIP?' · '+currentPalette().name:' · '+pickedPalette(defined).name);
};
let openingStarted=false, openingPaused=false, waitingForMorningTap=false;
const asleep=()=>window.NightShift?.closed()===true;
const runOpening=()=>{
 const home=$('home');home.classList.remove?.('feature-reel');void home.offsetWidth;home.classList.add('feature-reel');
};
const go = (view, focus) => {
 if(!isAdult()&&!isParentAccess()&&gameWindowLocked&&view!=='sortie-lock')return;
 const previous=app.dataset.view;
 if(previous==='story-film'&&view!=='story-film')window.PlaqueStory?.stop();
 for (const section of document.querySelectorAll('.screen')) section.hidden=section.id!==view;
 app.dataset.view=view;
 if(isEmily()&&!['mission','emily-camp'].includes(view))window.EmilyChase?.stop();
 if(view==='home'){refreshSavedDeck();applyWeeklyRank();runOpening();if(previous!=='intro')startOpening();setOpeningState();}
 if(focus) $(focus).focus({preventScroll:true});
};
const mission=$('mission');
const score=window.PlaqueScore?.(status=>{
 app.dataset.audio=status;
 setOpeningState();
});
const playFx=(kind)=>{if(asleep())return;window.PlaqueHaptics?.cue(kind);if(kind==='explosion')score?.climax();score?.fx(kind);};
const syncAudio=()=>{
 if($('music'))$('music').checked=save.music;
 if($('sound'))$('sound').checked=save.sound;
 if($('sound-toggle')){
  const audible=!save.muted&&(save.music||save.sound);
  $('sound-toggle').setAttribute('aria-label',audible?'Mute game audio':'Unmute game audio');
  $('sound-toggle').setAttribute('aria-pressed',String(!audible));
 }
 score?.configure(!asleep()&&save.music&&!save.muted,!asleep()&&save.sound&&!save.muted);
};
const unlock=()=>{if(!asleep()&&!save.muted&&(save.sound||save.music))score?.unlock();};
$('hangar')?.addEventListener('fluffy-chirp',event=>{
 const kind=event.detail;
 if(asleep()||save.muted||!save.sound||document.hidden||$('hangar').hidden||!['alienA','alienB','alienC'].includes(kind))return;
 score?.fx(kind);
});
$('legendary-scene')?.addEventListener('jennifer-cue',event=>{
 const kind=event.detail;
 if(asleep()||save.muted||!save.sound||document.hidden||$('legendary-scene').hidden||!['roboCatPurr','roboCatPounce'].includes(kind))return;
 score?.fx(kind);
});


const intro=$('title-play'), episodeAudio=$('episode-audio');
const musicAllowed=()=>save.music&&!save.muted;
const openingPlaying=()=>musicAllowed()&&openingStarted&&app.dataset.audio==='running'&&!document.hidden;
function setOpeningState(){
 const playing=openingPlaying();
 intro.setAttribute('aria-pressed',String(playing));
 intro.textContent=playing?'Pause opening':'♪ Tap for sound';
 episodeAudio.textContent=playing?'Ⅱ  Pause opening music':musicAllowed()?'♪ Tap for opening music':'♪ Enable opening music';
 episodeAudio.dataset.playing=String(playing);
}
function startOpening(reanimate=false){
 if((!isAdult()&&gameWindowLocked)||asleep()||waitingForMorningTap||openingPaused||!musicAllowed()||document.hidden){setOpeningState();return;}
 openingStarted=true;
 score?.title(); // Idempotent while the title is playing; recovers a gesture-blocked start.
 setOpeningState();
 if(reanimate&&app.dataset.view==='home')runOpening();
}
function toggleOpening(){
 if(asleep())return;
 waitingForMorningTap=false;
 if(openingPlaying()){
  openingPaused=true;openingStarted=false;score?.pause();setOpeningState();return;
 }
 if(!musicAllowed()){save.music=true;save.muted=false;syncAudio();persist();}
 openingPaused=false;startOpening(true);
}
intro.onclick=toggleOpening;
episodeAudio.onclick=toggleOpening;
let pendingOpeningGesture=true;
const firstTap=e=>{
 if(asleep())return;
 waitingForMorningTap=false;
 if(app.dataset.view==='intro'){
  if(!e.target?.closest?.('#episode-audio,#episode-skip')&&!openingPlaying())startOpening();
  return;
 }
 if(!pendingOpeningGesture||app.dataset.view!=='home'||e.target?.closest?.('#title-play,#settings-open,#sound-toggle,.home-control-dock'))return;
 pendingOpeningGesture=false;
 if(!openingPlaying())startOpening(true);
};
document.addEventListener('click',firstTap,true);
document.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')firstTap(e);},true);
// The prologue is a screen, not a game state. It never reads or writes progress.
const episode=$('episode-intro'), episodeSkip=$('episode-skip'),
 episodeRead=$('episode-static'), episodeMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
function staticEpisode(focusText=false){
 episode.dataset.static='';
 episodeRead.hidden=true;
 episodeSkip.textContent='Continue to flight deck';
 if(focusText)$('episode-title').focus({preventScroll:true});
}
function finishEpisode(fromGesture=false){
 if(asleep()||app.dataset.view!=='intro')return;
 const focus=fromGesture||episode.contains(document.activeElement);
 updateBrushDeck();go('home',focus?'launch':null);
 if(fromGesture){
  pendingOpeningGesture=false;
  if(!openingPlaying())startOpening();
 }
}
episodeRead.onclick=()=>staticEpisode(true);
episodeSkip.onclick=()=>finishEpisode(true);
episode.querySelector('.episode-copy').addEventListener('animationend',e=>{
 if(e.animationName==='episode-crawl'&&!('static' in episode.dataset))finishEpisode();
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&app.dataset.view==='intro'){e.preventDefault();finishEpisode(true);}
});
if(save.motion||episodeMotion?.matches)staticEpisode();
const episodeMotionChange=e=>{if(e.matches&&app.dataset.view==='intro')staticEpisode(episode.contains(document.activeElement));};
if(episodeMotion?.addEventListener)episodeMotion.addEventListener('change',episodeMotionChange);
else episodeMotion?.addListener?.(episodeMotionChange);
function suspendEpisode(){
 episode.toggleAttribute('data-suspended',document.hidden||asleep());
}
suspendEpisode();
document.addEventListener('visibilitychange',suspendEpisode);
const flight=window.PlaqueFlight?.($('flight-canvas'),mission,app,playFx);
const setMouth=(zone,front=-1)=>{
 $('mouth')?.querySelectorAll?.('[data-mouth]').forEach((el,index)=>{el.classList.toggle('lit',index===zone);el.classList.toggle('finished',index<zone);});
 $('mouth')?.querySelectorAll?.('[data-front-mouth]').forEach((el,index)=>{el.classList.toggle('lit',zone===BOSS_PHASE&&index===front);});
};
const chapterTwo=(slot=run?.slot)=>((slot?.day||brushSlot().day)>='2027-01-01');
function phaseCard(q,lower=false){
 const card=$('phase-card');
 $('phase-index').textContent=q===BOSS_PHASE?(run?.christmas?'FINAL PHASE · GIANT TURKEY':(chapterTwo()?'FINAL PHASE · CHRONOSTAR DREADNOUGHT':'FINAL PHASE · MOTHERSHIP')):'BRUSHING ZONE '+(q+1)+' OF 4';
 $('phase-title').textContent=q===BOSS_PHASE?(lower?'BOTTOM FRONT':'FRONT TEETH'):cues[q].toUpperCase();
 $('phase-instruction').textContent=q===BOSS_PHASE?(lower?'Brush the front and behind':'TOP FRONT, THEN BOTTOM FRONT'):'Switch to this part of your mouth';
 card.hidden=false;card.classList.remove?.('arrive');void card.offsetWidth;card.classList.add('arrive');
}
let run=null, tickId=null, filmFrame=0;
const film=$('launch-film'), filmRig=$('film-rig'), filmVideo=$('comet-film');
if(filmVideo){filmVideo.muted=true;filmVideo.playsInline=true;}
const resetClock=()=>{clearInterval(tickId);tickId=null;};
const endCels=()=>{if(filmFrame)cancelAnimationFrame(filmFrame);filmFrame=0;filmVideo?.pause?.();};
function filmBeat(remaining,calm){
 const t=Math.max(0,LAUNCH_MS-remaining),i=t<960?0:t<2600?1:t<3320?2:3;
 $('film-shot-label').textContent=calm?'GET READY':['LOCK IN','BAY RELEASE','IGNITION','FLIGHT VECTOR'][i];
 if(!calm&&run&&run.filmBeat!==i){run.filmBeat=i;playFx(['filmLock','filmRelease','filmIgnition','filmRush'][i]);}
}
function paintFilm(remaining){
 const t=Math.max(0,Math.min(1,1-remaining/LAUNCH_MS));
 const calm=save.motion||episodeMotion?.matches;
 let shot='bay',x=51,y=60,scale=.91,tilt=0,wake=.44,step=0;
 if(!calm){
  if(t<.32){
   step=t/.32;const smooth=step*step*(3-2*step);
   x=50+3*smooth;y=67-9*smooth;scale=1.10-.29*smooth;tilt=3-8*smooth;
   wake=.45+.63*smooth;
  }else if(t<.70){
   shot='drop';step=(t-.32)/.38;
   const glide=step*step*(3-2*step);
   x=25+53*glide;y=27+40*glide;scale=.40+.87*glide;tilt=-25+44*glide;wake=.84+1.25*Math.sin(Math.PI*step);
  }else{
   shot='vector';step=(t-.70)/.30;
   const glide=1-(1-step)**2;
   x=59-9*glide;y=75-38*glide;scale=1.14-.87*glide;tilt=8-8*glide;wake=1.53-.88*glide;
  }
 }
 film.dataset.shot=shot;filmBeat(remaining,calm);
 film.dataset.calm=String(!!calm);
 const value=(key,value)=>film.style.setProperty(key,value);
 value('--film-door',(step*56).toFixed(2)+'%');value('--film-step',step.toFixed(4));
 value('--film-cloud-shift',(-step*27).toFixed(2)+'%');value('--film-streak-shift',(-step*22).toFixed(2)+'%');
 filmRig.style.transform='translate(-50%,-50%) rotate('+tilt.toFixed(2)+'deg) scale('+scale.toFixed(3)+')';
 filmRig.style.left=x.toFixed(2)+'%';filmRig.style.top=y.toFixed(2)+'%';
 $('film-starship').style.setProperty('--thrust',wake.toFixed(2));
}
function startCels(){
 endCels();
 const animate=now=>{
  if(!run||run.mode!=='count'||run.paused){filmFrame=0;return;}
  paintFilm(run.until-now);filmFrame=requestAnimationFrame(animate);
 };
 const remain=run.until-performance.now(),calm=save.motion||episodeMotion?.matches;
 paintFilm(remain);
 if(calm)return;
 if(filmVideo?.play&&!run?.liveFilm){
  const align=()=>{if(run?.mode==='count'&&!run.paused){const seek=(LAUNCH_MS-(run.until-performance.now()))/1000;if(Math.abs(filmVideo.currentTime-seek)>.18&&seek>=0&&seek<5)try{filmVideo.currentTime=seek;}catch{}}};
  try{
   if(Number.isFinite(filmVideo.duration))filmVideo.currentTime=Math.max(0,(LAUNCH_MS-remain)/1000);
   const playing=filmVideo.play();
   if(playing?.then)playing.then(()=>{if(run?.mode==='count'&&!run.paused){align();film.dataset.movie='true';}else filmVideo.pause();}).catch(()=>{});
  }catch{}
 }
 filmFrame=requestAnimationFrame(animate);
}
function installFlightRig(run){
 const craft=currentCraft(),pilot=gear.find(p=>p.id===gearKey(craft))||gear[0],trail=trails.find(p=>p.id===trailKey(craft))||trails[0];
 const fitted=window.PlaqueFlightHardware?.(craft.frame||'comet',run.loadout,pilot,trail);
 if(fitted&&!run.christmas){
  run.loadout.rig=fitted;
  for(const ship of [mission.querySelector('.player'),$('film-starship')]){
   const layer=ship?.querySelector('.flight-fittings');
   if(layer){layer.innerHTML=fitted.markup;ship.dataset.fitted='true';ship.style.setProperty('--damage-x',(fitted.engine[0]/540*100).toFixed(2)+'%');ship.style.setProperty('--damage-y',(fitted.engine[1]/348*100).toFixed(2)+'%');}
  }
 }else for(const ship of [mission.querySelector('.player'),$('film-starship')])if(ship)delete ship.dataset.fitted;
 // The pre-rendered film features the stock Comet. A fitted ship uses the
 // existing moving cinematic rig so the craft never changes out from under Oscar.
 run.liveFilm=craft.id!=='comet'||!pickedPalette(craft).stock||pilot.cost>0||trail.cost>0||run.loadout.weapon.cost>0||run.loadout.reactor.cost>0||run.loadout.deflector.cost>0||run.loadout.salvager.cost>0||run.loadout.finisher.cost>0||run.christmas;
}
function launch() {
 if(isParentAccess()||asleep()||checkGameWindow()||run)return;
 refreshSavedDeck();applyWeeklyRank();
 if(isEmily()&&save.emilyCampReady){openEmilyCamp();return;}
 if(save.cargo){score?.pause();debrief(false);return;}
 const slot=isAdult()?{...brushSlot(),unrestricted:true}:launchSlot();
 if(!isAdult()&&(!slot.available||Math.min(slot.remaining,gameWindowRemaining())<MIN_LAUNCH_REMAIN||slotIsDone(slot))){updateBrushDeck();return;}
 if(isEmily()){startEmily(slot);return;}
 mission.dataset.brushLight=film.dataset.brushLight=slot.light;
 unlock();if(!openingStarted)score?.pause();
 run={slot,mode:'count',until:performance.now()+LAUNCH_MS,remain:0,paused:false,q:-1,surface:-1,digit:-1,front:false,loadout:activeKit(),christmas:!isEmily()&&slot.day==='2026-12-25'};
 run.loadout.chapter=chapterTwo(run.slot)?2:1;
 installFlightRig(run);
 film.toggleAttribute('data-christmas-flight',run.christmas);
 $('mission-serial').textContent=run.christmas?'SANTA · CHRISTMAS DELIVERY':chapterTwo()?'FIRST LIGHT 2027':app.dataset.plaqueNewYear==='eve'?'MIDNIGHT MISSION':'TOOTHRUSH';
 renderMissionMods(run.loadout);
 delete mission.dataset.quarter;delete mission.dataset.final;delete mission.dataset.front;delete mission.dataset.finale;delete mission.dataset.frontRow;delete mission.dataset.surface;
 mission.dataset.held='true';
 $('film-pause').textContent='Pause launch';$('film-pause').setAttribute('aria-pressed','false');film.dataset.paused='false';film.dataset.movie='false';if(filmVideo&&Number.isFinite(filmVideo.duration))try{filmVideo.currentTime=0;}catch{}
 $('film-starship').dataset.ordnance=String(!!(armoury.find(p=>p.id===save.weapon).count%2));
 $('pause').disabled=false;$('abort').disabled=false;
 $('pause').textContent='Pause';$('pause').setAttribute('aria-pressed','false');
 $('timer').textContent='2:00';
 $('brush-charge').firstElementChild?.style.setProperty('width','0%');
 $('call-sign').textContent='GROUND CONTROL';$('cue').textContent='Get your brush ready';setMouth(-1);$('cue-detail').textContent='Launch in five seconds.';
 for(const el of $('quarters').children) el.className='';$('phase-card').hidden=true;
 go('launch-film','film-pause');
 startCels();
 resetClock();tickId=setInterval(tick,90);tick();
}
const emilyRoad=window.EmilyRoad;
let emilyHits=0,emilyFrame=0,emilySplatTimer=0;
const EMILY_HITS=8;
const emilyMusic=()=>save.music&&!save.muted&&!document.hidden;
const emilyEffects=()=>save.sound&&!save.muted&&!document.hidden;
function startEmily(slot){
 score?.pause();unlock();
 run={slot,mode:'brush',until:performance.now()+MISSION_MS,remain:0,paused:false,lane:null,lastText:''};
 mission.dataset.held='false';$('phase-card').hidden=true;$('mission-cutoff').hidden=true;
 $('pause').disabled=false;$('abort').disabled=false;$('pause').textContent='Pause';$('pause').setAttribute('aria-pressed','false');
 go('mission','emily-left');window.EmilyChase?.start('road',emilyMusic());resetClock();tickId=setInterval(tick,90);tick();
 if(emilyFrame)cancelAnimationFrame(emilyFrame);
 emilyFrame=requestAnimationFrame(drawEmily);
}
function drawEmily(stamp){
 if(!isEmily()||!run||app.dataset.view!=='mission'){emilyFrame=0;return;}
 emilyFrame=requestAnimationFrame(drawEmily);
 if(document.hidden||run.paused||stamp-(run.lastFrame??-100)<32)return;
 run.lastFrame=stamp;
 paintEmily(Math.max(0,MISSION_MS-(run.until-performance.now())));
}
function tickEmily(){
 if(!validRunSlot(run.slot)){endExpiredBrush();return;}
 if(run.paused)return;
 const left=Math.max(0,run.until-performance.now()),ms=MISSION_MS-left;
 if(left<=0){
  save.total++;save.emilyCampReady=true;persist();resetClock();run=null;
  openEmilyCamp();return;
 }
 const zone=emilyRoad?.segment(ms), hazard=emilyRoad?.hazardAt(ms);
 const stage=String(Math.min(5,1+Math.floor(ms/24000)));
 const status=zone?stage+' / 5 · '+zone.place+' · '+zone.weather:'South West coastal route';
 const obstacle=hazard?.depth>.48&&hazard.depth<.76;
 const blocking=obstacle&&hazard.lane===(run.lane??0);
 const said=emilyRoad?.dialogue?.(ms,hazard,blocking)??{voice:'hollie',text:zone?.line??'Come on, Emily!'};
 if($('emily-region').textContent!==status)$('emily-region').textContent=status;
 if(run.lastText!==said.text||run.lastVoice!==said.voice){
  run.lastText=said.text;run.lastVoice=said.voice;
  const caption=$('emily-dialogue'),icon=$('emily-speaker-icon');
  const portrait='./pilot-face-cel-pair.png?v=1';
  if(icon.getAttribute('src')!==portrait)icon.src=portrait;
  caption.dataset.voice=said.voice;
  $('emily-speaker').textContent=said.voice==='ben'?'Ben':'Hollie';
  $('emily-line').textContent=said.text;
  caption.classList.remove('speaking');void caption.offsetWidth;caption.classList.add('speaking');
 }
 if(run.q!==stage){run.q=stage;[...$('emily-route-pips').children].forEach((el,i)=>el.className=(i+1<=Number(stage)?'on':''));}
 if(!window.EmilyCinema)paintEmily(ms);
}
function paintEmily(ms){
 const cvs=$('emily-canvas'),ctx=cvs.getContext?.('2d');
 if(!ctx)return;
 const w=Math.max(240,Math.min(1280,cvs.clientWidth||360)),h=Math.max(200,Math.min(1100,cvs.clientHeight||820));
 const dpr=Math.min(1.65,Math.max(1,window.devicePixelRatio||1));
 const px=Math.round(w*dpr),py=Math.round(h*dpr);
 if(cvs.width!==px||cvs.height!==py){cvs.width=px;cvs.height=py;}
 ctx.setTransform?.(dpr,0,0,dpr,0,0);
 const hazard=emilyRoad?.hazardAt(ms),wanted=run.lane??0;
 const braking=hazard?.depth>.48&&hazard.depth<.76&&hazard.lane===wanted;
 const calm=save.motion||episodeMotion?.matches;
 const delta=Math.max(0,Math.min(80,ms-(run.lastSceneTime??ms)));
 run.lastSceneTime=ms;run.travelTime=(run.travelTime??0)+delta*(braking?.24:1);
 run.position=calm?wanted:(run.position??0)*.79+wanted*.21;
 (window.EmilyCinema??emilyRoad)?.paint(ctx,w,h,ms,run.position,$('emily-registration').textContent,calm,{braking,travelTime:run.travelTime});
}
function openEmilyCamp(){
 emilyHits=0;clearTimeout(emilySplatTimer);const owner=$('emily-owner');owner.classList.remove('splat','messy','runaway');$('emily-apron').textContent='';
 $('emily-camp-copy').textContent='“You lot again? That’ll be double for the pitch!”';
 $('emily-chuck').disabled=false;$('emily-chuck').textContent='Chuck Food!';
 $('emily-hit-meter').value=0;$('emily-hit-meter').hidden=false;$('emily-prize').hidden=true;
 $('emily-food-arc').classList.remove('fly');
 go('emily-camp','emily-chuck');window.EmilyChase?.start('camp',emilyMusic());
}
function emilyToss(){
 if(!isEmily()||asleep()||isParentAccess()||checkGameWindow()||app.dataset.view!=='emily-camp'||!save.emilyCampReady)return;
 emilyHits++;
 const food=['🫘','🌭','🥫'],pick=food[(emilyHits-1)%food.length];
 const owner=$('emily-owner'),arc=$('emily-food-arc');
 arc.textContent=pick;arc.classList.remove('fly');void arc.offsetWidth;arc.classList.add('fly');
 clearTimeout(emilySplatTimer);owner.classList.remove('splat');void owner.offsetWidth;owner.classList.add('messy','splat');
 emilySplatTimer=setTimeout(()=>owner.classList.remove('splat'),360);
 $('emily-apron').textContent=Array.from({length:Math.min(emilyHits,6)},(_,i)=>food[i%3]).join(' ');
 $('emily-hit-meter').value=emilyHits;
 if(emilyHits<EMILY_HITS){
  window.EmilyChase?.splat(emilyEffects());
  if(emilyHits===3)$('emily-camp-copy').textContent='“My clean apron!”';
  if(emilyHits===6)$('emily-camp-copy').textContent='“Those aren’t even real sausages!”';
  return;
 }
 save.emilyPasses++;save.emilyCampReady=false;persist();
 clearTimeout(emilySplatTimer);owner.classList.remove('splat');owner.classList.add('runaway');$('emily-chuck').disabled=true;$('emily-hit-meter').hidden=true;
 $('emily-camp-copy').textContent='Covered in supper, he bursts into tears and legs it.';
 $('emily-prize').hidden=false;$('emily-pass-count').textContent=String(save.emilyPasses);
 window.EmilyChase?.fanfare(emilyMusic()||emilyEffects());
 $('emily-back').focus({preventScroll:true});
}
$('emily-chuck').onclick=emilyToss;
function emilySteer(dir){
 if(isEmily()&&run?.mode==='brush'&&!run.paused&&!asleep()&&!checkGameWindow())run.lane=Math.max(-1,Math.min(1,(run.lane??0)+dir));
}
$('emily-left').onclick=()=>emilySteer(-1);
$('emily-right').onclick=()=>emilySteer(1);
document.addEventListener('keydown',e=>{
 if(app.dataset.view!=='mission'||!isEmily()||!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();emilySteer(e.key==='ArrowLeft'?-1:1);
});
function tick() {
 if(asleep()||checkGameWindow())return;
 if(!run||run.mode==='finale')return;
 if(isEmily()){tickEmily();return;}
 if(!validRunSlot(run.slot)){endExpiredBrush();return;}
 const wall=launchSlot();
 const cutoff=$('mission-cutoff');cutoff.hidden=isAdult()||!wall.showCutoff;cutoff.textContent=cutoff.hidden?'':cutoffText(wall);
 if(run.paused)return;
 const now=performance.now();
 let left=run.until-now;
 if(run.mode==='count'){
   if(left>0){const n=Math.ceil(left/1000);if(n!==run.digit){run.digit=n;$('count').textContent=n;playFx('count');}return;}
   // A hard cut puts the deck and game renderer on-screen only at zero.
   endCels();
   const focus=film.contains(document.activeElement);
   run.mode='brush';run.until=now+MISSION_MS;left=MISSION_MS;
   mission.dataset.held='false';go('mission',focus?'pause':null);
   flight?.start(run.loadout.weapon,run.christmas?{...run.loadout,christmas:true}:run.loadout);score?.begin();playFx('launch');
 }
 if(left<=0){
   if(!validRunSlot(run.slot)){endExpiredBrush();return;}
   resetClock();run.mode='finale';$('phase-card').hidden=true;recordBrush();
   if(!flatBrushReward()&&run.loadout.salvager.cost>0)$('mission-salvage').textContent='Salvage +'+kits.salvageAt(run.loadout.salvager,5)+' ◆ secured';
   cutoff.textContent=!isAdult()&&wall.showCutoff?'Brush window met':'';mission.dataset.held='false';delete mission.dataset.front;
   $('timer').textContent='0:00';$('cue').textContent='Brushing complete!';$('cue-detail').textContent=run.christmas?'Watch the elf’s spectacular peppermint finale!':'Watch the Mega Ultra Phaser fire.';$('call-sign').textContent='ALL FIVE PHASES COMPLETE';setMouth(5);
   for(const item of $('quarters').children)item.className='done';
   $('pause').disabled=true;$('abort').disabled=true;score?.pressure(1);
   let concluded=false;
   const finishingRun=run;
   const done=()=>{if(concluded||run!==finishingRun||asleep())return;concluded=true;clearTimeout(finishingRun.backstop);complete();};
   const legacyFallback=()=>{
     if(concluded||run!==finishingRun||asleep())return;
     if(mission.dataset.finale==='detonated'){done();return;}
     flight?.stop();
     mission.style?.setProperty('--blast-x','50%');mission.style?.setProperty('--blast-y','39%');
     mission.dataset.finale='detonated';
     $('scene-caption').textContent=finishingRun.christmas?'TURKEY SENT BACK TO THE NORTH POLE!':(chapterTwo()?'CHRONOSTAR DREADNOUGHT DEFEATED!':app.dataset.plaqueNewYear==='eve'?'MOTHERSHIP DESTROYED FOR THE FINAL TIME!':'MOTHERSHIP DESTROYED');
     playFx('explosion');finishingRun.backstop=setTimeout(done,1450);
   };
   if(flight){finishingRun.backstop=setTimeout(legacyFallback,run.christmas?15500:app.dataset.plaqueNewYear==='eve'?6900:4000);flight.finish(done);}
   else if(typeof setTimeout==='function')legacyFallback();
   else complete();
   return;
 }
 const seconds=Math.ceil(left/1000);
 $('timer').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
 mission.dataset.final=String(seconds<=10);
 const ms=MISSION_MS-left;
 const q=Math.min(BOSS_PHASE,Math.floor(ms/SECTION_MS));
 const sectionMs=ms-q*SECTION_MS;
 const front=q===BOSS_PHASE;
 const surface=front?Math.min(1,Math.floor(sectionMs/(SECTION_MS/2))):Math.min(2,Math.floor(sectionMs/(SECTION_MS/3)));
 $('brush-charge').firstElementChild?.style.setProperty('width',String(100*sectionMs/SECTION_MS)+'%');
 if(front)score?.pressure(sectionMs/SECTION_MS);
 if(q!==run.q){
   if(!flatBrushReward()&&run.loadout.salvager.cost>0)$('mission-salvage').textContent='Salvage +'+kits.salvageAt(run.loadout.salvager,q)+' ◆';
   run.q=q;run.surface=-1;mission.dataset.quarter=String(q);mission.dataset.front=String(front);score?.setPhase(q);
   [...$('quarters').children].forEach((el,i)=>{el.className=i<q?'done':i===q?'active':'';});
   $('quarters').setAttribute('aria-label',front?'Phase 5 of 5: front teeth':'Phase '+(q+1)+' of 5: '+cues[q]);
   run.cardUntil=ms+CARD_MS;phaseCard(q);playFx(front?'bossCue':'cue');
 }else if(ms>=run.cardUntil){$('phase-card').hidden=true;}
 if(surface!==run.surface){
   run.surface=surface;
   mission.dataset.surface=String(surface);
   mission.dataset.frontRow=front?(surface===0?'top':'bottom'):'';
   setMouth(q,front?surface:-1);
   $('call-sign').textContent=front?(run.christmas?'GIANT TURKEY · FRONT TEETH':(chapterTwo()?'CHRONOSTAR · FRONT TEETH':'MOTHERSHIP · FRONT TEETH')):'ZONE '+(q+1)+' OF 4 · '+surfaces[surface].toUpperCase();
   $('cue').textContent=front?(surface===0?'Brush your top front teeth':'Brush your bottom front teeth'):'Brush '+cues[q].charAt(0).toLowerCase()+cues[q].slice(1);
   $('cue-detail').textContent=front?frontHints[surface]:brushHints[surface];
   if(front&&surface===1){run.cardUntil=ms+CARD_MS;phaseCard(q,true);playFx('front');}
 }
 flight?.setProgress(ms);

}
function endExpiredBrush(){
 resetClock();endCels();run=null;flight?.stop();score?.pause();
 mission.dataset.held='true';$('phase-card').hidden=true;
 deck();go('home','launch');
 expiredNoticeUntil=performance.now()+10000;updateBrushDeck();
}
function pause(force) {
 if(asleep()||checkGameWindow()||!run || run.mode==='finale')return;
 if(!validRunSlot(run.slot)){endExpiredBrush();return;}
 if(force&&run.paused)return;
 if(!run.paused) {const now=performance.now();if(run.mode==='brush'&&now>=run.until){tick();return;}run.remain=Math.max(0,run.until-now);run.paused=true;}
 else {unlock();run.until=performance.now()+run.remain;run.paused=false;delete run.visibilityPaused;}
 $('pause').textContent=run.paused?'Resume':'Pause';
 $('pause').setAttribute('aria-pressed',String(run.paused));
 mission.dataset.held=String(run.paused||run.mode==='count');
 if(run.mode==='count'){
  film.dataset.paused=String(run.paused);
  $('film-pause').textContent=run.paused?'Resume launch':'Pause launch';
  $('film-pause').setAttribute('aria-pressed',String(run.paused));
  if(run.paused){endCels();paintFilm(run.remain);}else startCels();
 }
 if(run.paused){window.PlaqueHaptics?.stop();score?.pause();}else if(run.mode==='brush'||run.mode==='count'&&openingStarted)score?.resume();
 if(isEmily()){score?.pause();if(run.paused)window.EmilyChase?.stop();else window.EmilyChase?.start('road',emilyMusic());}
 if(!run.paused)tick();
}
// Save when the timer finishes, not when the animation or reward is opened.
function recordBrush() {
 if(!run?.slot||(!isAdult()&&(gameWindowLocked||gameWindowRemaining()<=0))){deck();return;}
 if(flatBrushReward()&&run.slot.unrestricted){save.total++;save.cargo={amount:100,chain:0,salvaged:0};persist();deck();return;}
 const index=slotIndex(run.slot),chain=1+streakThrough(index-1,slotLedger());
 if(!finishSlot(run.slot)){deck();return;}
 save.total++;
 if(save.brushChain)rememberChain(save,save.brushChain.index,save.brushChain.count);
 save.brushChain={index,count:chain};
 rememberChain(save,index,chain);
 const salvaged=flatBrushReward()?0:kits.salvageAt(run.loadout?.salvager,5);
 save.cargo=flatBrushReward()?{amount:100,chain:0,salvaged:0}:{amount:BASE_CRYSTALS+chain-1+salvaged,chain,salvaged};
 persist();deck();
}
function complete() {
 const finished=run?.slot,rig=run?.loadout?.rig;
 resetClock();run=null;flight?.stop();score?.pause();
 playFx('win');
 const reward=()=>{if(save.cargo)debrief(false);else go('home','launch');};
 if(!isAdult()&&!isEmily()&&finished&&(realSlotLedger()[finished.day]&finished.bit)&&window.PlaqueStory?.forSlot(finished)&&window.PlaqueStory?.autoStory(finished,realSlotLedger())){
  if(openStory(finished,reward,rig))return;
 }
 reward();
}
// Story viewing is deliberately read-only: no call to recordBrush(), finishSlot(),
// claim(), persist() or rank logic. The already-saved brush owns any cargo reward.
function storySlot(){
 if(isAdult()||isEmily()||!window.PlaqueStory)return null;
 return window.PlaqueStory.replaySlot(brushSlot().day,realSlotLedger());
}
function refreshStoryReplay(){
 const available=!!storySlot();
 const home=$('story-replay'),debriefButton=$('story-replay-debrief');
 if(home)home.hidden=!available;
 if(debriefButton)debriefButton.hidden=!available;
 const archive=$('story-replay-chapter-one');
 if(archive)archive.hidden=!available||!window.PlaqueStory?.chapterOneArchive?.(brushSlot().day)||storySlot()?.day<'2027-01-01';

}
function openStory(slot,onDone,rig=null){
 if(!window.PlaqueStory?.forSlot(slot)||asleep()||gameWindowLocked||isParentAccess())return false;
 if(!rig){
  const craft=currentCraft(),pilot=gear.find(p=>p.id===gearKey(craft))||gear[0],trail=trails.find(p=>p.id===trailKey(craft))||trails[0];
  rig=window.PlaqueFlightHardware?.(craft.frame||'comet',activeKit(),pilot,trail);
 }
 score?.pause();
 go('story-film','story-title');
 window.PlaqueStory.play(slot,{rig,calm:!!save.motion,onDone,fx:playFx});
 return true;
}
function replayStory(){
 const slot=storySlot();if(!slot||run||!checkStoryTime())return;
 const previous=app.dataset.view;
 openStory(slot,()=>previous==='debrief'?debrief(!save.cargo):go('home','launch'));
}
function checkStoryTime(){return !asleep()&&!checkGameWindow();}
$('story-replay').onclick=replayStory;
$('story-replay-debrief').onclick=replayStory;
$('story-replay-chapter-one').onclick=()=>{
 const slot=window.PlaqueStory?.chapterOneArchive?.(brushSlot().day);
 if(slot&&!run&&checkStoryTime())openStory(slot,()=>go('home','launch'));
};
function debrief(opened) {
 refreshStoryReplay();
 const summary=$('debrief').querySelector?.('.paper > p');if(summary)summary.textContent=chapterTwo()?'Two full minutes. The Chronostar Dreadnought never stood a chance.':'Two full minutes. That mothership never stood a chance.';
 $('debrief').classList.toggle('cargo-opened',opened);
 $('claim').hidden=opened;
 $('chest-art').disabled=opened;
 $('chest-art').setAttribute('aria-label',opened?'Open chest full of crystals':'Open crystal chest');
 $('debrief-home').hidden=!opened;
 if(!opened){$('reward-text').textContent='Cargo secured';$('reward-detail').textContent='Tap to open your crystal cargo.';}
 go('debrief',opened?'debrief-home':'claim');
}
function claim() {
 if(isParentAccess()||asleep()||!save.cargo)return;
 const {amount,bonus,chain,salvaged}=save.cargo;
 save.gems+=amount;save.cargo=null;persist();deck();
 $('reward-text').textContent='+'+amount+' crystals';
 $('reward-detail').textContent=flatBrushReward()?'Brush complete. Spend your crystals in the hangar.':chain>1?'Streak: '+chain+' brushes · +'+(chain-1)+' bonus crystals':chain===1?'Streak started! Keep it going to earn more next time.':bonus?'Includes your original seven-brush bonus.':'Spend crystals on weapons and custom gear in the hangar.';
 if(salvaged&&!flatBrushReward())$('reward-detail').textContent+=' · Salvage +'+salvaged+' ◆';
 unlock();playFx('cargo');debrief(true);
}
const fitting=$('kit-preview');
let previewKit=null, labDraft=null, demoFrame=0, demoUntil=0, demoNext=0, demoShots=[], demoFlash=0;
const stopDemo=()=>{if(demoFrame)cancelAnimationFrame(demoFrame);demoFrame=0;demoUntil=0;demoNext=0;demoShots=[];demoFlash=0;};
const ownedFor=cat=>cat==='ships'?save.owned:save.inventory[cat];
const actionText=(cat,p)=>equippedFor(cat)===p.id?'Equipped':ownedFor(cat).includes(p.id)?'Equip':p.redeem?'Redeem free':'Buy · '+p.cost+' ◆';
function openPreview(cat,p,from){
 const craft=cat==='ships'?p:currentCraft();
 const locked=factoryLocked(craft)&&visualCategories.has(cat);
 const owned=ownedFor(cat).includes(p.id),equipped=equippedFor(cat,craft)===p.id;
 previewKit={cat,p,from,craft:craft.id};
 $('preview-name').textContent=p.name;
 $('preview-detail').textContent=p.label;
 const effect=$('preview-effect'),finish=$('preview-finish');
 effect.hidden=!upgradeCats.has(cat)&&cat!=='finishers';
 effect.textContent=upgradeCats.has(cat)?'Toothrush upgrade · takes effect on your next launch.':cat==='finishers'?'Cosmetic only · same damage and brushing time.':'';
 finish.hidden=cat!=='finishers';
 if(cat==='finishers')for(const key of ['inner','main','outer'])finish.style.setProperty('--finish-'+key,p.finish[key]);
 $('preview-balance').textContent=save.gems+' crystals available';
 const buy=$('preview-buy');
 buy.textContent=locked?'Factory locked':actionText(cat,p);
 buy.disabled=locked||equipped||(!owned&&!p.redeem&&save.gems<p.cost);
 $('preview-note').textContent=equipped?'Already in your loadout.':p.redeem?(owned?'Equip it any time for free.':'Ready to redeem. No brushing mission or crystals needed.'):!owned&&save.gems<p.cost?'Earn '+(p.cost-save.gems)+' more crystals to unlock.':'Previewing won’t spend crystals.';
 const bay=$('preview-bay');bay.dataset.category=cat;bay.dataset.ordnance=String(cat==='weapons'&&p.count%2===1);
 const pilot=cat==='pilot'&&!locked?p:gear.find(x=>x.id===gearKey(craft));
 const engine=cat==='trails'&&!locked?p:trails.find(x=>x.id===trailKey(craft));
 bay.dataset.craft=craft.id;bay.dataset.hull=craft.frame||'stock';
 renderShipPaint(bay,craft,cat==='paint'&&!locked?p:pickedPalette(craft),mixFor(craft));
 const mini=$('mini-flight-render');
 if(mini&&window.HangarFront){
  const applicable=locked?'ships':cat;
  mini.innerHTML=window.HangarFront(craft,p,applicable,cat==='paint'&&!locked?p:pickedPalette(craft),mixFor(craft));
  bay.dataset.fittingDemo='true';
 }

 const canMix=cat==='paint'&&p.lab&&owned&&!locked;
 $('paint-lab').hidden=!canMix;labDraft=canMix?[...mixFor(craft)]:null;
 if(locked)$('preview-note').textContent=craft.name+' keeps its factory look. Select a different ship to customise it.';
 else if(canMix){['lab-body','lab-trim','lab-glass'].forEach((id,i)=>{$(id).value=labDraft[i];});$('preview-note').textContent='Mix your own colours. Apply saves them on '+craft.name+'.';}
 else if(cat==='paint')$('preview-note').textContent+=' Paint for '+craft.name+'.';
 bay.dataset.gear=pilot.id;bay.dataset.engine=engine.id;
 for(const [prop,val] of [['--paint',craft.paint],['--pilot-colour',pilot.paint],['--engine-colour',engine.paint]])bay.style.setProperty(prop,val);
 $('preview-badge').textContent=pilot.icon;$('test-fire').hidden=cat!=='weapons';
 stopDemo();fitting.showModal();paintDemo(performance.now());
}
function paintDemo(now){
 const canvas=$('preview-canvas'),ctx=canvas.getContext?.('2d');
 if(!ctx||!previewKit||previewKit.cat!=='weapons')return;
 const W=canvas.width,H=canvas.height,kit=previewKit.p,base=canvas.getBoundingClientRect();
 const targets=kit.spread?[[70,95],[135,65],[200,50],[265,65],[330,95]]:[[200,63]];
 ctx.clearRect(0,0,W,H);
 for(const [x,y] of targets){
   const glow=now<demoFlash;
   ctx.beginPath();ctx.moveTo(x,y-9);ctx.lineTo(x+15,y);ctx.lineTo(x,y+9);ctx.lineTo(x-15,y);ctx.closePath();
   ctx.fillStyle=glow?kit.paint:'#492852';ctx.strokeStyle=glow?'#fff8d2':'#f5acd4';ctx.lineWidth=2;ctx.fill();ctx.stroke();
 }
 if(now<demoUntil&&now>=demoNext){
   demoNext=now+420*kit.rate;
   for(let i=0;i<kit.count;i++){
     const mix=kit.count===1?0:2*i/(kit.count-1)-1;
     const gun=$(mix<0?'preview-port':mix>0?'preview-starboard':'preview-centre').getBoundingClientRect();
     const x=(gun.left+gun.width/2-base.left)/Math.max(1,base.width)*W;
     const y0=(gun.top-base.top)/Math.max(1,base.height)*H;
     const angle=kit.spread?mix*(kit.arc??45)*Math.PI/180:Math.atan2(W*.50+mix*(kit.fan??(kit.id==='triad'?20:3))-x,y0-63);
     demoShots.push({x,y0,at:now,angle,hit:false,mix});
   }
   playFx(kit.fx??(kit.id==='pulse'?'player':kit.id));
 }
 const speed=kit.speed*.46;
 demoShots=demoShots.filter(b=>{
   const distance=(now-b.at)*speed/1000,dx=Math.sin(b.angle),dy=-Math.cos(b.angle);
   const x=b.x+dx*distance,y=b.y0+dy*distance;
   if(x<0||x>W||y<0)return false;
   if(!b.hit&&targets.some(([tx,ty])=>Math.hypot(tx-x,ty-y)<(kit.missile?22:13))){
     b.hit=true;demoFlash=now+(kit.missile?130:65);
     if(!kit.spread)return false;
   }
   const length=kit.missile?19:kit.beam?12*kit.beam:kit.id==='nova'?28:12;
   const stroke=(colour,width,len)=>{
     const tail=Math.min(distance,len);ctx.beginPath();ctx.moveTo(x-dx*tail,y-dy*tail);ctx.lineTo(x,y);
     ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.lineCap='round';ctx.stroke();
   };
   stroke(kit.paint,kit.missile?7:kit.weight??(kit.id==='nova'?10:5),length);
   stroke('#fff7dc',2,kit.missile?6:length);
   return true;
 });
 if(now<demoUntil||demoShots.length)demoFrame=requestAnimationFrame(paintDemo);else demoFrame=0;
}
$('test-fire').onclick=()=>{
 if(!previewKit||previewKit.cat!=='weapons')return;
 unlock();stopDemo();const now=performance.now();demoUntil=now+1450;paintDemo(now);
};
$('preview-back').onclick=()=>fitting.close();
fitting.addEventListener('close',()=>{
 const previous=previewKit;previewKit=null;labDraft=null;stopDemo();
 if($('mini-flight-render'))$('mini-flight-render').innerHTML='';
 delete $('preview-bay').dataset.fittingDemo;

 if(previous)$(previous.from)?.focus({preventScroll:true});
});
['lab-body','lab-trim','lab-glass'].forEach((id,i)=>$(id).oninput=ev=>{
 if(!labDraft||previewKit?.cat!=='paint'||!previewKit.p.lab||!ownedFor('paint').includes(previewKit.p.id))return;
 labDraft[i]=safeHex(ev.currentTarget.value,labDraft[i]);
 const craft=ships.find(p=>p.id===previewKit.craft);
 if(!craft||factoryLocked(craft))return;
 renderShipPaint($('preview-bay'),craft,previewKit.p,labDraft);
 const mini=$('mini-flight-render');
 if(mini&&window.HangarFront)mini.innerHTML=window.HangarFront(craft,previewKit.p,'paint',previewKit.p,labDraft);

});
$('apply-lab').onclick=()=>{
 if(!labDraft||previewKit?.cat!=='paint'||!previewKit.p.lab||!ownedFor('paint').includes(previewKit.p.id))return;
 const from=previewKit.from,craft=ships.find(p=>p.id===previewKit.craft);
 if(!craft||factoryLocked(craft))return;
 if(craft.id===FREE_SHIP)save.customPaint=[...labDraft];else save.shipMixes[craft.id]=[...labDraft];
 fitPaint(craft,previewKit.p.id);persist();deck();$('notice').textContent='Custom colours applied to '+craft.name+'.';
 fitting.close();hangar(from);
};
const purchaseDialog=$('purchase-confirm'),purchaseButton=$('purchase-buy');
let pendingPurchase=null,purchaseArm=0;
const crystalText=n=>n+(n===1?' crystal':' crystals');
function dismissPurchase(){
 pendingPurchase=null;
 clearTimeout(purchaseArm);purchaseArm=0;purchaseButton.disabled=true;
 if(purchaseDialog.open)purchaseDialog.close();
}
function eligiblePreview(kit){
 if(!kit||!fitting.open||kit!==previewKit)return null;
 const {cat,p}=kit,craft=currentCraft(),list=ownedFor(cat),owned=list.includes(p.id);
 if((factoryLocked(craft)&&visualCategories.has(cat))||equippedFor(cat,craft)===p.id)return null;
 const cost=owned||p.redeem?0:p.cost;
 if(!Number.isSafeInteger(cost)||cost<0||save.gems<cost)return null;
 return {craft,list,owned,cost};
}
function equipPreview(kit,offer){
 const {cat,p,from}=kit,{craft,list,owned}=offer;
 if(!owned)list.push(p.id);
 if(cat==='paint')fitPaint(craft,p.id);else save[equippedKey[cat]]=p.id;
 persist();deck();unlock();playFx('cargo');
 $('notice').textContent=p.name+(p.redeem&&!owned?' redeemed and equipped':!owned&&offer.cost>0?' purchased and equipped':' equipped');
 fitting.close();hangar(from);
}
$('preview-buy').onclick=()=>{
 if(purchaseDialog.open)return;
 const kit=previewKit,offer=eligiblePreview(kit);
 if(!offer)return;
 if(!offer.cost){equipPreview(kit,offer);return;}
 pendingPurchase={kit,cost:offer.cost};
 const {p}=kit;
 $('purchase-title').textContent='Buy '+p.name+'?';
 $('purchase-summary').textContent='Cost: '+crystalText(offer.cost);
 $('purchase-balance').textContent='Balance after purchase: '+crystalText(save.gems-offer.cost);
 purchaseButton.disabled=true;
 purchaseDialog.showModal();
 // A double tap on Buy cannot also press Confirm when this opens over it.
 purchaseArm=setTimeout(()=>{if(purchaseDialog.open&&pendingPurchase)purchaseButton.disabled=false;},300);
};
$('purchase-cancel').onclick=dismissPurchase;
purchaseDialog.addEventListener('cancel',e=>{e.preventDefault();dismissPurchase();});
purchaseDialog.addEventListener('close',()=>{if(!purchaseDialog.open)dismissPurchase();});
fitting.addEventListener('close',()=>{if(!fitting.open)dismissPurchase();});
purchaseButton.onclick=()=>{
 if(!purchaseDialog.open||purchaseButton.disabled||!pendingPurchase)return;
 const {kit,cost}=pendingPurchase,offer=eligiblePreview(kit);
 dismissPurchase();
 if(!offer||offer.owned||!cost||offer.cost!==cost)return;
 save.gems-=cost;
 save.paidPrices[kit.cat+':'+kit.p.id]=cost;
 equipPreview(kit,offer);
};
function hangar(keepFocus) {
 refreshSavedDeck();applyWeeklyRank();
 renderCrystalBalance();
 const fleet=$('fleet'),cat=hangarTab,craft=currentCraft();
 const onShips=cat==='ships';
 fleet.dataset.category=cat;
 const items=onShips?ships.filter(p=>factoryLocked(p)===(shipPage==='dad')):hangarCatalog[cat];
 $('ship-pages').hidden=!onShips;
 $('ship-page-detail').textContent=shipPage==='dad'?'Page 2 of 2 · Factory finishes':'Page 1 of 2 · Customisable ships';
 for(const tab of document.querySelectorAll('[data-ship-page]'))tab.setAttribute('aria-pressed',String(tab.dataset.shipPage===shipPage));
 const locked=factoryLocked(craft)&&visualCategories.has(cat);
 $('hangar-ship-note').hidden=!locked&&cat!=='paint';
 const upgradeNote=$('hangar-upgrade-note');
 upgradeNote.hidden=!upgradeCats.has(cat)&&cat!=='finishers';
 upgradeNote.textContent=cat==='finishers'?'Cosmetic: changes the final phaser and shockwave, not the outcome.':'Gameplay: one equipped per category. Fits every ship, including factory ships.';
 $('hangar-ship-note').textContent=locked?craft.name+' keeps its factory look. Choose another ship to customise it.':'Paint for '+craft.name+' · Each ship remembers its own colours.';
 const ownedList=ownedFor(cat);
 const shown=(locked?[]:items).filter(p=>hangarFilter==='all'||(hangarFilter==='owned'?ownedList.includes(p.id):!ownedList.includes(p.id)&&(p.redeem||p.cost<=save.gems))).sort((a,b)=>a.cost-b.cost);
 fleet.replaceChildren();
 $('hangar-count').textContent=locked?'':shown.length+' of '+items.length+' items';
 $('hangar-empty').hidden=locked||shown.length!==0;
 $('hangar-empty').textContent=hangarFilter==='owned'?'Nothing owned in this category yet.':'Nothing else is affordable in this category yet.';
 for(const tab of document.querySelectorAll('[data-hangar]'))tab.setAttribute('aria-pressed',String(tab.dataset.hangar===hangarTab));
 for(const tab of document.querySelectorAll('[data-hangar-filter]'))tab.setAttribute('aria-pressed',String(tab.dataset.hangarFilter===hangarFilter));
 for(const p of shown) {
   const owned=ownedList.includes(p.id),equipped=equippedFor(cat,craft)===p.id;
   const row=document.createElement('div');row.className='kit-card';row.dataset.equipped=String(equipped);
   row.dataset.rarity=p.cost>=140?'elite':p.cost>=75?'rare':'standard';
   row.style.setProperty('--kit',p.paint);
   const icon=document.createElement('span');icon.className='kit-icon';icon.setAttribute('aria-hidden','true');
   icon.textContent=p.icon||'';
   if(cat==='ships'){icon.classList.add('ship-mini');icon.dataset.hull=p.frame||'stock';renderShipPaint(icon,p);}
   if(cat==='pilot')icon.classList.add('visor-mini');
   if(cat==='paint'){icon.classList.add('ship-mini');icon.dataset.hull=craft.frame||'stock';renderShipPaint(icon,craft,p);}
   const data=document.createElement('div'),name=document.createElement('strong'),label=document.createElement('small');
   name.textContent=p.name;label.textContent=p.redeem&&!owned?'Pixel-built arcade fighter · Ready to redeem':p.label;data.append(name,label);
   const button=document.createElement('button');button.id='kit-'+p.id;button.className='kit-hit';
   button.setAttribute('aria-label','Preview '+p.name);
   button.addEventListener('click',()=>openPreview(cat,p,button.id));
   const price=document.createElement('span');price.className='kit-price';
   price.id='kit-price-'+p.id;label.id='kit-detail-'+p.id;
 button.setAttribute('aria-describedby',label.id+' '+price.id);
 price.textContent=equipped?'Equipped':owned?'Owned':p.redeem?'Free':p.cost+' ◆';
   if(window.HangarFront){
     const stage=document.createElement('span');stage.className='fighter-stage';stage.setAttribute('aria-hidden','true');
     const model=onShips?p:craft;
     stage.innerHTML=window.HangarFront(model,p,cat,cat==='paint'?p:pickedPalette(model),mixFor(model));
     data.className='fighter-placard';
     data.append(price);button.append(stage,data);
   }else button.append(icon,data,price);
   row.append(button);fleet.append(row);
 }
 go('hangar',keepFocus&&$(keepFocus)?keepFocus:'hangar-'+hangarTab);
}
for(const tab of document.querySelectorAll('[data-hangar]'))tab.onclick=()=>{if(tab.dataset.hangar==='ships'&&hangarTab!=='ships')shipPage='kids';hangarTab=tab.dataset.hangar;hangar(tab.id);};
for(const tab of document.querySelectorAll('[data-ship-page]'))tab.onclick=()=>{shipPage=tab.dataset.shipPage;hangar(tab.id);};
for(const tab of document.querySelectorAll('[data-hangar-filter]'))tab.onclick=()=>{hangarFilter=tab.dataset.hangarFilter;hangar(tab.id);};
$('launch').onclick=launch;
$('pause').onclick=()=>pause(false);
$('film-pause').onclick=()=>pause(false);
let resumeAfterDialog=false;
const requestCancel=()=>{if(!run)return;resumeAfterDialog=!run.paused;pause(true);if(!run||run.mode==='finale'){resumeAfterDialog=false;return;}$('confirm').returnValue='cancel';$('confirm').showModal();};
function returnToDeck(){
 if(asleep()||(!isAdult()&&!isParentAccess()&&checkGameWindow()))return false;
 if(run){
  if(!isEmily()){requestCancel();return false;}
  if(run.backstop)clearTimeout(run.backstop);
  resetClock();endCels();
  if(emilyFrame)cancelAnimationFrame(emilyFrame);emilyFrame=0;
  run=null;resumeAfterDialog=false;flight?.stop();
  mission.dataset.held='true';
 }
 // Change screens before refreshing peripheral UI. In particular, a finished
 // campsite keeps its prize, and a pending one stays ready to resume.
 go('home','launch');
 window.scrollTo?.(0,0);
 updateBrushDeck();
 return true;
}
$('abort').onclick=()=>isEmily()?returnToDeck():requestCancel();
$('film-cancel').onclick=requestCancel;
$('confirm').addEventListener('close',()=>{if($('confirm').returnValue==='end'){resetClock();endCels();run=null;flight?.stop();score?.pause();deck();go('home','launch');}else if(resumeAfterDialog && !document.hidden){pause(false);}else{resumeVisibleRun();}resumeAfterDialog=false;});
$('claim').onclick=claim;
$('chest-art').onclick=claim;
$('debrief-home').onclick=returnToDeck;
$('hangar-open').onclick=()=>{score?.pause();if(isEmily()){go('emily-garage','emily-garage-back');return;}shipPage='kids';hangarTab='ships';hangar();};
for(const el of document.querySelectorAll('[data-home]'))el.onclick=returnToDeck;
// Bind the three fixed Emily controls explicitly too, so layout or animated
// layers never change which navigation action they perform.
$('emily-garage-back').onclick=returnToDeck;
$('emily-back').onclick=returnToDeck;
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||!isEmily()||!['mission','emily-garage','emily-camp','settings'].includes(app.dataset.view)||document.querySelector('dialog[open]'))return;
 e.preventDefault();returnToDeck();
});
$('settings-open').onclick=()=>{score?.pause();go('settings','music');};
syncAudio();
$('music').onchange=e=>{save.music=e.currentTarget.checked;if(save.music)save.muted=false;syncAudio();persist();unlock();};
$('sound').onchange=e=>{save.sound=e.currentTarget.checked;if(save.sound)save.muted=false;syncAudio();persist();unlock();if(save.sound)playFx('cue');};
$('sound-toggle').onclick=()=>{
 if(!save.music&&!save.sound){save.music=true;save.sound=true;save.muted=false;}else save.muted=!save.muted;
 syncAudio();persist();unlock();
};
$('motion').checked=save.motion;
$('motion').onchange=e=>{save.motion=e.currentTarget.checked;persist();app.classList.toggle('reduced',save.motion);};
app.classList.toggle('reduced',save.motion);
const profileDialog=$('pilot-profiles'),profileOpen=$('pilot-profile-open');
const switchDialog=$('pilot-switch-lock'),switchForm=$('pilot-switch-form'),switchCode=$('pilot-switch-code'),switchStatus=$('pilot-switch-status'),switchSubmit=$('pilot-switch-submit');
const approvedProfileSwitch=Symbol('parent approved profile switch');
let pendingProfileSwitch=null;
function canSelectPilot(id,fromLock){
 return !run&&Object.hasOwn(pilotKeys,id)&&(fromLock?id!=='cadet':profileDialog.open&&!asleep()&&app.dataset.view==='home');
}
function requestPilot(id,fromLock=false){
 if(!canSelectPilot(id,fromLock))return;
 if(isAdult()||id==='cadet'){selectPilot(id,fromLock);return;}
 if(switchDialog.open||asleep())return;
 pendingProfileSwitch={id,fromLock};
 switchCode.value='';switchSubmit.disabled=false;
 switchStatus.textContent=verifyExistingPasscode?'':'Parent passcode verification is unavailable. Reopen the game online.';
 switchDialog.showModal();
 switchCode.focus();
}
$('pilot-switch-cancel').onclick=()=>switchDialog.close();
document.addEventListener('visibilitychange',()=>{if(document.hidden&&switchDialog.open)switchDialog.close();});
switchDialog.addEventListener('close',()=>{
 if(switchDialog.open)return;
 pendingProfileSwitch=null;switchCode.value='';switchStatus.textContent='';
});
switchForm.addEventListener('submit',async e=>{
 e.preventDefault();
 const choice=pendingProfileSwitch;
 if(!choice||!switchDialog.open||switchSubmit.disabled||document.hidden||!verifyExistingPasscode)return;
 const code=switchCode.value;
 switchCode.value='';switchSubmit.disabled=true;switchStatus.textContent='Checking passcode…';
 try{
  const result=await verifyExistingPasscode(code);
  if(pendingProfileSwitch!==choice||!switchDialog.open||document.hidden||asleep())return;
  if(result!==true){switchStatus.textContent=String(result);switchCode.focus();return;}
  switchDialog.close();
  selectPilot(choice.id,choice.fromLock,approvedProfileSwitch);
 }catch{
  if(pendingProfileSwitch===choice&&switchDialog.open)switchStatus.textContent='Could not verify the parent passcode.';
 }finally{
  if(pendingProfileSwitch===choice&&switchDialog.open)switchSubmit.disabled=false;
 }
});
function renderPilotProfile(){
 const name=pilotName();
 app.dataset.pilotProfile=activePilot;
 renderLegendaryLook();
 const legendary=activePilot==='ben';
 $('legendary-edition').hidden=!legendary;
 $('legendary-scene').hidden=!legendary;
 document.title=isEmily()?'Plaque Invaders: Emily’s Coastal Run':legendary?'Plaque Invaders: Legendary Edition':'Plaque Invaders';
 $('emily-road').hidden=!isEmily();
 const guide=$('home-instructions');
 if(guide)guide.textContent=isEmily()?'Steer Emily left and right to dodge animals.':'Brush for two minutes. We’ll fly the ship.';
 mission.setAttribute('aria-label',isEmily()?'Emily’s driving run':'Brushing mission');
 $('hangar-open').textContent=isEmily()?'Emily’s garage':'Hangar';
 $('settings-progress-info').textContent=isEmily()?'coastal runs completed. Progress stays on this device until family sync is linked.':'missions completed. The game doesn’t detect or record brushing. Progress stays on this device until family sync is linked.';
 $('mission-serial').textContent=isEmily()?'EMILY • COASTAL RUN':'TOOTHRUSH';
 $('abort').textContent=isEmily()?'← Back to Emily':'End mission';
 $('main-mast').hidden=isEmily(); $('emily-mast').hidden=!isEmily();
 if(isEmily())$('emily-pass-count').textContent=String(save.emilyPasses);
 $('pilot-active').textContent=name;
 $('hangar-pilot').textContent=name;
 $('parents-active-pilot').textContent='Managing '+name+'’s save on this device (shared when linked).';
 for(const choice of profileDialog.querySelectorAll('[data-profile-choice]')){
  choice.setAttribute('aria-pressed',String(choice.dataset.profileChoice===activePilot));
 }
}
function selectPilot(id,fromLock=false,approval){
 if(!canSelectPilot(id,fromLock)||(!isAdult()&&id!=='cadet'&&approval!==approvedProfileSwitch))return;
 if(id!==activePilot){
  activePilot=id;
  if(!isAdult()&&cadetOpenedAt===null)cadetOpenedAt=Date.now();
  ({save:KEY,slots:SLOT_KEY}=pilotKeys[id]);
  save=normaliseSave(readPilotSave());
  if(isAdult()&&isParentAccess())window.NightShift?.endParent?.();
  try{localStorage.setItem(LAST_PROFILE_KEY,id);}catch{}
  hangarTab='weapons';hangarFilter='all';shipPage='kids';
  renderPilotProfile();
  applyWeeklyRank();deck();syncAudio();
  $('motion').checked=save.motion;
  app.classList.toggle('reduced',save.motion);
  startOpening();setOpeningState();
  $('notice').textContent=pilotName()+' is now the active pilot.';
 }
 if(profileDialog.open)profileDialog.close();
 window.NightShift?.check?.();
 if(fromLock&&isAdult()){waitingForMorningTap=false;go('home','launch');}
 if(!isAdult()&&gameWindowLocked&&!isParentAccess())go('sortie-lock',asleep()?null:'sortie-title');
 checkGameWindow();
}
profileOpen.onclick=()=>{
 if(!asleep()&&!run&&app.dataset.view==='home'&&!profileDialog.open){
  profileDialog.showModal();
  profileDialog.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
 }
};
$('pilot-profile-close').onclick=()=>profileDialog.close();
profileDialog.addEventListener('close',()=>{
 if(!asleep()&&app.dataset.view==='home')profileOpen.focus({preventScroll:true});
});
for(const choice of profileDialog.querySelectorAll('[data-profile-choice]'))choice.onclick=()=>requestPilot(choice.dataset.profileChoice);
renderPilotProfile();
window.PlaqueHaptics?.install();
function refreshSavedDeck(){
 // Read the current revision, not a queued StorageEvent's potentially older value.
 // Rehydrating is read-only: nothing here rewrites the save or slot ledger.
 let stored, parsed;
 try{
  stored=localStorage.getItem(KEY);
  if(stored===null||stored===localSaveRevision)return false;
  parsed=JSON.parse(stored);
 }catch{return false;}
 if(!parsed||typeof parsed!=='object'||Array.isArray(parsed)||
    !Number.isSafeInteger(parsed.gems)||parsed.gems<0)return false;
 save=normaliseSave(parsed);
 localSaveRevision=stored;
 deck();
 syncAudio();
 $('motion').checked=save.motion;
 app.classList.toggle('reduced',save.motion);
 if(purchaseDialog.open)dismissPurchase();
 return true;
}
function refreshFlightDeck(){
 if(!refreshSavedDeck())updateBrushDeck();
 if(!run&&!purchaseDialog.open&&!fitting.open&&app.dataset.view!=='sortie-lock'&&!asleep())applyWeeklyRank();
}
// iOS can briefly hide a Home Screen app during a mission. Only an automatic
// suspension resumes on return; a deliberate Pause or open dialog still holds.
function suspendActiveRun(){
 const active=run;
 if(!active||active.paused||active.mode==='finale')return;
 pause(true);
 if(!isEmily()&&run===active&&active.paused)active.visibilityPaused=true;
}
function resumeVisibleRun(){
 if(document.hidden||!run?.visibilityPaused||$('confirm').open)return;
 const active=run;
 if(active.paused)pause(false);
 if(run===active&&!active.paused)delete active.visibilityPaused;
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){if(isEmily())window.EmilyChase?.stop();if(run)suspendActiveRun();else score?.pause();setOpeningState();}
 else {
  resumeVisibleRun();
  refreshFlightDeck();
  if(!run&&['intro','home'].includes(app.dataset.view))startOpening();
 }
});
window.addEventListener('pagehide',()=>{if(catchUp)catchUp.until=0;suspendActiveRun();});
for(const event of ['focus','pageshow'])window.addEventListener(event,()=>{
 resumeVisibleRun();refreshFlightDeck();
});
window.addEventListener('storage',e=>{
 if(e.key===KEY)refreshSavedDeck();
 else if(e.key===SLOT_KEY){updateBrushDeck();refreshStoryReplay();}
});
function closeGameWindow(){
 if(gameWindowLocked)return;
 gameWindowLocked=true;
 const interrupted=run&&run.mode!=='finale';
 if(run?.backstop)clearTimeout(run.backstop);
 resetClock();endCels();run=null;flight?.stop();stopDemo();
 window.PlaqueHaptics?.stop();score?.pause();
 openingStarted=false;waitingForMorningTap=true;setOpeningState();
 resumeAfterDialog=false;
 for(const dialog of document.querySelectorAll('dialog[open]:not(#night-shift)'))dialog.close('mission-window-ended');
 $('phase-card').hidden=true;
 mission.dataset.held='true';delete mission.dataset.finale;
 $('sortie-clock').hidden=true;app.dataset.sortie='ended';
 $('sortie-title').textContent=gameEndsAtCutoff()?'Brush window closed':interrupted?'Mission timed out':'Mission window closed';
 $('sortie-lock-detail').textContent=gameEndsAtCutoff()?'The scheduled brushing window has ended.':`Your ${gameWindowMinutes()} minutes are up. The hangar is sealed for this opening.`;
 const current=brushSlot();
 const canRetry=current.available&&current.remaining>=MIN_LAUNCH_REMAIN&&!slotIsDone(current);
 $('sortie-lock-next').textContent=canRetry?'Reload the page or fully close and reopen the game for another go.':'Come back in your next brushing window.';
 go('sortie-lock',asleep()?null:'sortie-title');
}
function checkGameWindow(){
 const clock=$('sortie-clock');
 clock.hidden=isAdult()||gameWindowLocked||isParentAccess();
 if(isAdult()||isParentAccess()){
  for(const label of document.querySelectorAll('.sortie-dialog-clock'))label.remove();
  app.dataset.sortie=isAdult()?'unlimited':'active';
  return false;
 }
 if(gameWindowLocked){app.dataset.sortie='ended';return true;}
 app.dataset.sortie='active';
 const remaining=gameWindowRemaining();
 if(remaining<=0){closeGameWindow();return true;}
 const seconds=Math.ceil(remaining/1000);
 const readout=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
 const time=$('sortie-time');
 if(time.textContent!==readout)time.textContent=readout;
 clock.dataset.urgent=String(seconds<=45);
 clock.style.setProperty('--sortie-fill',String(100*remaining/gameWindowBudget())+'%');
 if(gameEndsAtCutoff()){
  const end=openingSlot().cutoffLabel.replace(':00','').toUpperCase();
  const caption='LOCKS AT '+end;
  if($('sortie-caption').textContent!==caption)$('sortie-caption').textContent=caption;
 }else {
  $('sortie-caption').textContent=isEmily()?'TIME BEFORE GARAGE CLOSE':'ENEMIES INCOMING';
 }
 for(const popup of document.querySelectorAll('dialog[open]:not(#night-shift)')){
  let label=popup.querySelector('.sortie-dialog-clock');
  if(!label){
   label=document.createElement('p');label.className='sortie-dialog-clock';
   label.setAttribute('role','timer');popup.prepend(label);
  }
  const detail='Game locks in '+readout;
  if(label.textContent!==detail)label.textContent=detail;
 }
 return false;
}
for(const event of ['pointerdown','click','keydown','touchstart'])window.addEventListener(event,e=>{
 if(e.target?.closest?.('[data-adult-entry]')||asleep()||!checkGameWindow())return;
 // No edit or purchase can slip through a throttled background interval.
 if(e.type==='keydown'&&!['Enter',' '].includes(e.key))return;
 if(e.cancelable)e.preventDefault();e.stopImmediatePropagation();
},{capture:true,passive:false});
for(const event of ['focus','pageshow'])window.addEventListener(event,checkGameWindow);
document.addEventListener('visibilitychange',checkGameWindow);
const gameWindowTick=setInterval(()=>{
 if(checkGameWindow())return;
 if(!document.hidden&&app.dataset.view==='home')updateBrushDeck();
},200);
checkGameWindow();
deck();
const celAssetUrls={};
function loadCelAssets(){
 const celArt=window.PLAQUE_ART || {};
 for(const [id,prop] of Object.entries({launch:'--cel-launch',asteroid:'--cel-asteroid',hyper:'--cel-hyper',cargo:'--cel-cargo',robot:'--cel-robot',mothership:'--cel-mothership',hangar:'--cel-hangar',hero:'--cel-hero',hangarShip:'--cel-hangar-ship',expressions:'--cel-expressions',scout:'--cel-scout',bossSprite:'--cel-boss-sprite'})){
  const src=id==='launch'?'./pilot-cover.webp?v=helmet-poster1':celArt[id];
  if(!src||celAssetUrls[id]===src)continue;
  celAssetUrls[id]=src;
  const img=new Image();
  img.onload=()=>{app.style.setProperty(prop, 'url("' + img.src + '")');app.classList.add('art-'+id);};
  if(id==='launch')img.onerror=()=>{if(window.PLAQUE_ART?.launch){img.onerror=null;img.src=window.PLAQUE_ART.launch;}else delete celAssetUrls[id];};
  img.src=src;
 }
}
loadCelAssets();
$('cel-art-source')?.addEventListener('load',loadCelAssets,{once:true});
if('serviceWorker' in navigator&&location.protocol!=='file:')window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));





// Parent corrections are saved atomically with crystals, separate from the real mission ledger.
const EXCUSE_LOOKBACK_DAYS=15;
function oldestExcuseDay(today){
 return new Date(Date.parse(today+'T00:00:00Z')-EXCUSE_LOOKBACK_DAYS*86400000).toISOString().slice(0,10);
}
function closedMask(day,now){
 if(day<now.day)return 3;
 if(day!==now.day)return 0;
 return (now.time>=brushWindowEnd(day,1)?1:0)|(now.time>=brushWindowEnd(day,2)?2:0);
}
function excuseDayStatus(day){
 const now=brushSlot(),ledger=realSlotLedger();
 if(!validDay(day)||day<oldestExcuseDay(now.day)||day>now.day)return null;
 return {day,closed:closedMask(day,now),done:ledger[day]||0,excused:save.excusedSlots[day]||0};
}
function previewExcuse(day,requested){
 if(flatBrushReward())return {error:'This pilot receives crystals for completed brushes only.'};
 const current=brushSlot(),status=excuseDayStatus(day);
 if(!status||![1,2,3].includes(requested))return {error:'Choose a date in the last 16 days and a brushing window.'};
 if((status.closed&requested)!==requested)return {error:'Only brushing windows that have already ended can be excused.'};
 const mask=requested&~(status.done|status.excused);
 if(!mask)return {error:'That window is already completed or excused.'};
 const before=slotLedger(),after=Object.assign(Object.create(null),before);
 after[day]=(after[day]||0)|mask;
 let missed=0,restored=0;
 for(const bit of [1,2])if(mask&bit){
  missed+=BASE_CRYSTALS+streakThrough(slotIndex({day,bit}),after)-1;
 }
 // Restore streak bonuses on later windows already completed or excused, without
 // reissuing their base rewards, salvage or pending mission cargo.
 const first=slotIndex({day,bit:mask&1?1:2});
 for(const [date,bits] of Object.entries(before))for(const bit of [1,2])if(bits&bit){
  const index=slotIndex({day:date,bit});
  if(index>first)restored+=Math.max(0,streakThrough(index,after)-streakThrough(index,before));
 }
 const credit=missed+restored;
 if(!Number.isSafeInteger(credit)||credit<=0||!Number.isSafeInteger(save.gems+credit))return {error:'The resulting crystal total is too large.'};
 const priorStreak=visibleStreak(current,before[current.day]||0,before);
 const streak=visibleStreak(current,after[current.day]||0,after);
 return {day,requested,mask,credit,missed,restored,priorStreak,streak,balance:save.gems,after};
}

let verifyExistingPasscode;
if(window.PlaqueParentControls){
 const paidOwned=()=>{
  const result=[];
  for(const [cat,items] of Object.entries(hangarCatalog))for(const p of items){
   if(p.cost>0&&!p.redeem&&ownedFor(cat).includes(p.id))result.push({cat,id:p.id,name:p.name,cost:save.paidPrices[cat+':'+p.id]??p.cost});
  }
  return result.sort((a,b)=>a.name.localeCompare(b.name,'en-GB'));
 };
 function previewCatchUp(){
  if(isAdult())return {error:'Switch to the cadet profile first.'};
  if(activeCatchUp())return {error:'A catch-up window is already open.'};
  const now=brushSlot();
  if(now.available&&now.remaining>=MIN_LAUNCH_REMAIN&&!slotIsDone(now)&&gameWindowRemaining()>=MIN_LAUNCH_REMAIN&&!gameWindowLocked&&!isParentAccess())return {error:'The cadet can use his normal brushing window now.'};
  const missing=closedMask(now.day,now)&~(slotLedger()[now.day]||0);
  const shortCurrent=now.available&&!slotIsDone(now)&&(now.remaining<MIN_LAUNCH_REMAIN||gameWindowRemaining()<MIN_LAUNCH_REMAIN||gameWindowLocked||isParentAccess());
  const bit=shortCurrent?now.bit:missing&2?2:missing&1?1:0;
  return bit?{day:now.day,bit}:{error:'There’s no missed brushing window left today.'};
 }
 // Only Ben still has extra daily creatures. Oscar's historical counters stay archived in his save.
 const spaceMenagerie=(pilot='cadet')=>{
  try{
   if(pilot!=='ben')return {count:0,error:'Oscar’s Hangar has only the original four pets.'};
   const revision=localStorage.getItem(pilotKeys[pilot].save);
   const data=activePilot===pilot?save:JSON.parse(revision||'{}');
   if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Invalid save');
   const current=window.PlaqueMenagerie?.state(brushSlot().day,data.menagerieClearedDay,data.menagerieTapCount,data.menagerieRemoved);
   if(!current)return {error:'Alien controls are still loading. Reopen the dashboard.'};
   return {data,revision,count:current.count};
  }catch{return {error:'The selected pilot’s save could not be read. Reopen the dashboard.'};}
 };
 const snapshot=()=>{
  refreshSavedDeck();
  const slot=brushSlot(),ledger=slotLedger(),mask=ledger[slot.day]||0,aliens=spaceMenagerie('cadet'),benAliens=spaceMenagerie('ben');
  return {balance:save.gems,total:save.total,dayMask:mask,slot,
   excusedMask:save.excusedSlots[slot.day]||0,oldestDay:oldestExcuseDay(slot.day),
   streak:visibleStreak(slot,mask,ledger),flatBrushReward:flatBrushReward(),items:paidOwned(),catchUp:previewCatchUp(),menagerieCount:aliens.count||0,menagerieRevision:aliens.revision,menagerieError:aliens.error,menageriePilots:{cadet:{count:aliens.count||0,revision:aliens.revision,error:aliens.error},ben:{count:benAliens.count||0,revision:benAliens.revision,error:benAliens.error}}};
 };
 function parentApply(change){
  if(asleep()||run||document.hidden)return {error:'The dashboard is locked.'};
  if(change.kind==='catch-up'){
   refreshSavedDeck();
   const preview=previewCatchUp();
   if(preview.error)return preview;
   if(change.day!==preview.day||change.bit!==preview.bit)return {error:'The brushing window changed. Review it again.'};
   catchUp={...preview,until:Date.now()+gameWindowBudget()};
   gameWindowLocked=false;waitingForMorningTap=false;setOpeningState();
   window.NightShift?.endParent?.();
   deck();go('home','launch');checkGameWindow();
   $('notice').textContent='The five-minute catch-up window is open.';
   return {openedCatchUp:true};
  }
  const next=JSON.parse(JSON.stringify(save));
  let message;
  if(change.kind==='balance'){
   if(!Number.isSafeInteger(change.amount)||change.amount<0||save.gems!==change.before)return {error:'The balance changed. Review it again.'};
   next.gems=change.amount;message='Crystal balance updated.';
  }else if(change.kind==='menagerie'){
   const pilot=change.pilot??'cadet';
   const current=spaceMenagerie(pilot);
   if(current.error||current.revision!==change.revision||current.count!==change.before||!Number.isSafeInteger(change.amount)||change.amount<1||change.amount>current.count)return {error:current.error||'The Hangar changed. Review the creature count again.'};
   const removed=safeInt(current.data.menagerieRemoved)+change.amount;
   if(!Number.isSafeInteger(removed))return {error:'The creature count is too large.'};
   message=change.amount+' extra alien'+(change.amount===1?'':'s')+' removed. Original four and crystals unchanged.';
   if(activePilot!==pilot){
    try{
     if(localStorage.getItem(pilotKeys[pilot].save)!==current.revision)return {error:'The selected save changed. Review the count again.'};
     localStorage.setItem(pilotKeys[pilot].save,JSON.stringify({...current.data,menagerieRemoved:removed}));window.PlaqueFamilySync?.changed();
    }catch{return {error:'The device could not save that change. Nothing was changed.'};}
    return {message};
   }
   next.menagerieRemoved=removed;
  }else if(change.kind==='return'){
   const item=paidOwned().find(x=>x.cat===change.item.cat&&x.id===change.item.id);
   if(!item||item.cost!==change.item.cost||save.gems!==change.before)return {error:'The item or balance changed. Review it again.'};
   if(!Number.isSafeInteger(save.gems+item.cost))return {error:'Reduce the balance before issuing this refund.'};
   const list=item.cat==='ships'?next.owned:next.inventory[item.cat],key=equippedKey[item.cat];
   list.splice(list.indexOf(item.id),1);
   next.gems+=item.cost;
   delete next.paidPrices[item.cat+':'+item.id];
   if(next[key]===item.id)next[key]=hangarCatalog[item.cat][0].id;
   if(item.cat==='paint')for(const [id,paint] of Object.entries(next.shipPaints)){
    if(paint===item.id)delete next.shipPaints[id];
   }
   message=item.name+' returned. '+item.cost+' crystals refunded.';
  }else if(change.kind==='excuse'){
   const preview=previewExcuse(change.day,change.requested);
   if(preview.error)return preview;
   if(['mask','credit','balance','priorStreak','streak'].some(key=>preview[key]!==change[key]))return {error:'Progress changed. Review the exception again.'};
   next.excusedSlots[change.day]=(next.excusedSlots[change.day]||0)|preview.mask;
   next.gems+=preview.credit;
   // Update retained checkpoints so a correction remains valid after old slots age out.
   for(const [key,count] of Object.entries(next.brushChainHistory)){
    const index=Number(key);
    next.brushChainHistory[key]=Math.max(count,streakThrough(index,preview.after));
   }
   if(next.brushChain)next.brushChain.count=Math.max(next.brushChain.count,streakThrough(next.brushChain.index,preview.after));
   message='Brushing window'+(preview.mask===3?'s':'')+' excused. '+preview.credit+' crystals added. Streak: '+preview.streak+'.';
  }else return {error:'Unknown change.'};
  try{
   if(localStorage.getItem(KEY)!==localSaveRevision)return {error:'Your save changed in another tab. Reload the game before editing.'};
   const stored=JSON.stringify(next);localStorage.setItem(KEY,stored);localSaveRevision=stored;window.PlaqueFamilySync?.changed();
  }catch{return {error:'The device could not save that change. Nothing was changed.'};}
  next.shipPaints=Object.assign(Object.create(null),next.shipPaints);
  next.shipMixes=Object.assign(Object.create(null),next.shipMixes);
  save=next;deck();
  return {message};
 }
 verifyExistingPasscode=window.PlaqueParentControls.mount({snapshot,apply:parentApply,saveKey:()=>KEY,excuseDayStatus,previewExcuse});
 delete window.PlaqueParentControls;
}

const adultEntries=[{id:'ben',label:'Open Ben’s profile'},{id:'driver',label:'Open '+$('emily-profile-name').textContent+'’s profile'}];
for(const entry of $('sortie-lock').querySelectorAll('[data-adult-entry]'))entry.onclick=()=>requestPilot(entry.dataset.adultEntry,true);
window.NightShift?.install({
 theme:'plaque',
 isExempt:()=>isAdult()||!!activeCatchUp(),
 alternateProfiles:adultEntries,
 requireParentForAlternateProfile:true,
 onAlternateProfile:id=>selectPilot(id,true,approvedProfileSwitch),
 verifyParent:verifyExistingPasscode,
 onParentEnter(){go('home','hangar-open');updateBrushDeck();},
 onParentExit(){
  if(gameWindowRemaining()<=0){if(gameWindowLocked)go('sortie-lock','sortie-title');else closeGameWindow();}
  else updateBrushDeck();
 },
 title:'Squadron lights out',
 text:'The squadron are fast asleep. Park your toothbrush and go to bed too!',
 image:'sleep-plaque.webp',
 onLock(){
  window.PlaqueHaptics?.stop();
  waitingForMorningTap=true;openingStarted=false;pendingOpeningGesture=true;
  score?.pause();syncAudio();setOpeningState();suspendEpisode();
  const running=run;
  resumeAfterDialog=false;
  for(const modal of document.querySelectorAll('dialog[open]'))modal.close('bedtime');
  if(running){
   if(running.backstop)clearTimeout(running.backstop);
   resetClock();endCels();run=null;flight?.stop();
   mission.dataset.held='true';delete mission.dataset.finale;
   // Only a brush already recorded before closing has cargo; the callback
   // never marks an interrupted brush complete or touches the slot ledger.
   if(save.cargo)debrief(false);else{deck();go('home');}
  }
  stopDemo();
 },
 onUnlock(){
  refreshSavedDeck();applyWeeklyRank();
  syncAudio();updateBrushDeck();suspendEpisode();
 }
});
if(verifyExistingPasscode){
 const entry=document.createElement('button');entry.type='button';entry.className='secondary';entry.textContent='Parent access';
 entry.addEventListener('click',()=>window.NightShift?.requestParent?.());
 $('sortie-lock-next').after(entry);
}
if(!asleep())applyWeeklyRank();
if(isEmily())finishEpisode();
startOpening();

// Christmas 2026: gifts never modify mission totals, the brush ledger, or other pilots.
(() => {
 if(!document.body?.append)return;
 const gifts={"2026-12-24":{amount:100,title:"Christmas Eve Bonus Box",line:"Make sure you get to sleep early tonight ",sub:"A little Christmas Eve delivery just for you!"},"2026-12-25":{amount:1000,title:"Christmas Day MEGA Bonus Box",line:"Merry Christmas, ",sub:"A massive delivery from the North Pole!"}};
 const shownGifts=new Set();
 const dialog=document.createElement("dialog");dialog.className="christmas-gift-2026";dialog.setAttribute("aria-label","Father Christmas gift");
 dialog.innerHTML=`<style>.christmas-gift-2026{width:min(91vw,430px);max-height:91vh;overflow:auto;border:3px solid #ffde9c;border-radius:24px;padding:14px;color:#fff7df;background:linear-gradient(155deg,#172e5a,#0a152e 65%,#301c3f);box-shadow:0 0 32px #ffd88a55;text-align:center}.christmas-gift-2026::backdrop{background:#090e21e8}.christmas-gift-2026 svg{width:min(100%,320px);height:auto;max-height:32vh;margin:auto;display:block}.christmas-gift-2026 h2{color:#ffe0a0;font-size:clamp(20px,5vw,30px);margin:5px 0}.christmas-gift-2026 .santa-line{margin:7px 0;color:#fff;font-size:clamp(17px,4.5vw,22px);font-weight:bold}.christmas-gift-2026 .santa-sub{color:#c9dffb;margin:7px 0}.christmas-gift-2026 .gift-icon{font-size:46px;line-height:1.2;margin:4px}.christmas-gift-2026 button{font:inherit;font-size:16px;font-weight:bold;border:2px solid #ffdd9c;border-radius:12px;background:#bf3149;color:white;padding:11px 20px;cursor:pointer;margin:4px}.christmas-gift-2026 button:last-child{background:#183255}.christmas-gift-2026 [data-result]{color:#9bffc2;font-weight:bold;margin:5px 0}.christmas-gift-2026[data-mega="yes"] .gift-icon{font-size:62px;filter:drop-shadow(0 0 14px #ffd97b)}@media(prefers-reduced-motion:no-preference){.christmas-gift-2026[open]{animation:santa-enter .35s ease-out both}@keyframes santa-enter{from{opacity:0;transform:scale(.93)}to{opacity:1;transform:scale(1)}}}</style><svg viewBox="0 0 480 390" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Jolly Father Christmas, vintage cel anime portrait"><defs><linearGradient id="santaNight" x2="0" y2="1"><stop stop-color="#081634"/><stop offset="1" stop-color="#32538a"/></linearGradient><radialGradient id="santaGlow"><stop stop-color="#fee3ab" stop-opacity=".75"/><stop offset="1" stop-color="#fecb90" stop-opacity="0"/></radialGradient></defs><rect width="480" height="390" rx="20" fill="url(#santaNight)"/><circle cx="240" cy="180" r="175" fill="url(#santaGlow)"/><g fill="#ffe9ba"><circle cx="42" cy="46" r="3"/><circle cx="411" cy="77" r="2"/><circle cx="376" cy="25" r="3"/><circle cx="82" cy="117" r="2"/><path d="M421 142l4 12 12 4-12 4-4 12-4-12-12-4 12-4zM60 210l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/></g><g stroke="#221e35" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path fill="#b1193c" d="M73 387q6-71 62-108l79-37 81 3 84 43q44 34 47 99z"/><path fill="#ed3c53" d="M81 383q20-51 65-80l48-19-36 99zM326 283q58 24 86 100h-88l-26-95z" stroke="none"/><path fill="#f8e6cf" d="M142 275l62-38 82 0 60 39-28 35-45-17-20 89h-53l-20-91-38 19-28-23z"/><path fill="#d6b8b0" d="M145 285l48-25 19 38-13 16-16-21-42 21zM282 255l48 29-14 22-43-19-15 27-12-11z" stroke="none"/><path fill="#df3447" d="M135 145q-16-69 28-112 42-39 93-12 53-12 87 28 30 36 24 83l-32 35z"/><path fill="#9f1d38" d="M256 21q75 29 67 93l40 13q3-53-31-81-33-28-76-25z" stroke="none"/><path fill="#ff6570" d="M157 75q28-40 65-42 22 0 40 13-49-4-80 42z" stroke="none"/><circle fill="#fff4dc" cx="361" cy="84" r="23"/><path fill="#d5bdba" stroke="none" d="M343 89q13 17 33 5-10 15-27 7z"/><path fill="#fff3de" d="M125 126q8-35 38-24 79-30 149 2 29-8 42 27l-11 26q-91-27-210 0z"/><path fill="#d7bec0" stroke="none" d="M129 141q118-35 214 3l-2 13q-104-26-205 0z"/><path fill="#ffc69f" d="M141 153q-20-12-29 6-9 23 14 37l22 6 17 42 72 51 77-49 18-45 22-10q18-13 11-32-9-16-28-8l-14-3-24-8-124 2z"/><path fill="#df826d" stroke="none" d="M129 160q-13 3-7 15 5 9 19 10zM351 159q15 2 4 17l-16 6z"/><path fill="#fff4dc" d="M139 174l10 27 11-13q-7-34 0-47l-19 8zM339 173l-12 32-12-15q6-32-1-48l23 9z"/><path fill="none" d="M169 167q18-16 41-2M273 165q21-15 41 3" stroke-width="8" stroke="#fff4dc"/><path fill="none" d="M178 180q15-14 27 0M280 180q14-14 28-1" stroke-width="4"/><ellipse cx="180" cy="205" rx="24" ry="12" fill="#f48080" stroke="none"/><ellipse cx="302" cy="205" rx="24" ry="12" fill="#f48080" stroke="none"/><path fill="#f99981" d="M216 207q2-18 22-19 24-2 31 15 8 14-7 22-25 13-43-1-6-7-3-17z"/><path fill="#fff6df" d="M142 199q-26 4-20 33-15 24 6 43-2 32 38 40 14 31 44 22l30 33 31-31q34 8 48-22 42-10 40-40 22-25 5-49 3-27-25-34l-33 21-28-3-37 16-37-17-27 3z"/><g fill="#d8c1c7" stroke="none"><path d="M128 230q11 29 48 31-19 21-41 10l11 25q15 13 38 6 5 23 21 27l-17-49-31-30z"/><path d="M353 231q-16 25-43 30 25 17 40 0l-7 28q-19 18-35 14-9 23-22 31l12-48 25-38z"/><path d="M210 312l30 45 31-39-32 15z"/></g><path fill="#4c1b31" d="M204 240q37 18 74-1-6 39-36 39-32-1-38-38z"/><path fill="#f695a2" stroke="none" d="M223 265q19-10 37 0-8 11-19 11-12 0-18-11z"/><path stroke="#fff6df" stroke-width="3" d="M210 244q33 15 61 1"/><path fill="#fff6df" d="M238 220q-16-19-38-11-25 11-41 3 4 29 28 29 23 11 51-8 27 20 53 9 24-1 30-29-20 9-42-3-22-9-41 10z"/><path fill="none" stroke="#c8afb9" stroke-width="3" d="M191 225q20 8 37-2M251 223q20 11 38 3M197 304l10 11M285 304l-10 11"/><path fill="#f6e8d2" d="M199 383h54l11-38-26 20-24-19z"/><path fill="#ec3a51" stroke="#221e35" d="M369 302q-19-10-18-40l-6-50q-2-15 10-17 11-2 16 16l4 23-2-44q0-16 10-16 11 1 13 17l3 43 5-34q3-14 13-12 9 2 7 18l-3 37 9-18q7-10 15-6 11 6 4 20l-18 44q-12 26-38 29z"/><path fill="#fdf0d8" d="M366 304l64-15 9 27-65 21z"/><path fill="none" stroke="#a52341" stroke-width="3" d="M377 255q8 14 28 21"/></g></svg><h2>HO HO HO!</h2><p class="santa-line"></p><p class="santa-sub"></p><div class="gift-icon" aria-hidden="true">🎁</div><h2 class="santa-title"></h2><p data-result role="status"></p><button type="button" data-open>Open bonus box!</button><button type="button" data-later>Later</button>`;
 document.body.append(dialog);
 const q=s=>dialog.querySelector(s), open=q("[data-open]"),later=q("[data-later]");
 const currentGift=()=>{const day=brushSlot().day;return {day,gift:gifts[day]}};
 // A Christmas gift is not a brush mission: it remains claimable when the
 // normal five-minute play window is closed, without granting extra playtime.
 const eligible=()=>!isEmily()&&!asleep()&&!document.hidden&&["intro","home","sortie-lock"].includes(app.dataset.view);
 const buttons=[$("christmas-bonus-home"),$("christmas-bonus-locked")].filter(Boolean);
 function showButtons(){
  const {day,gift}=currentGift(), available=!!gift&&!isEmily()&&!save.christmasRewards?.includes(day);
  for(const button of buttons){button.hidden=!available;button.textContent=day==="2026-12-25"?"🎁 Open Christmas MEGA bonus box":"🎁 Open Christmas Eve bonus box";}
 }
 for(const button of buttons)button.addEventListener("click",()=>offer(true));
 function offer(manual=false){refreshSavedDeck();showButtons();if(!eligible()||dialog.open||document.querySelector("dialog[open]"))return;const {day,gift}=currentGift();if(!gift||save.christmasRewards?.includes(day)||(!manual&&shownGifts.has(KEY+":"+day)))return;shownGifts.add(KEY+":"+day);dialog.dataset.pilot=activePilot;dialog.dataset.day=day;dialog.dataset.mega=day.endsWith("25")?"yes":"no";const name=pilotName()||"Cadet";q(".santa-line").textContent=gift.line+name+"!";q(".santa-sub").textContent=gift.sub;q(".santa-title").textContent=gift.title;q("[data-result]").textContent="";open.hidden=false;open.disabled=false;open.textContent="Open bonus box!";later.textContent="Later";dialog.showModal();}
 function claim(){const {day,gift}=currentGift();if(!gift||day!==dialog.dataset.day||dialog.dataset.pilot!==activePilot||!eligible()){dialog.close();return;}refreshSavedDeck();if(save.christmasRewards?.includes(day)){dialog.close();return;}const amount=Math.min(gift.amount,Number.MAX_SAFE_INTEGER-save.gems);const next={...save,gems:save.gems+amount,christmasRewards:[...(save.christmasRewards||[]),day]};try{const stored=JSON.stringify(next);localStorage.setItem(KEY,stored);localSaveRevision=stored;window.PlaqueFamilySync?.changed();}catch{q("[data-result]").textContent="Could not save your gift. Please try again.";open.disabled=false;return;}save=next;deck();showButtons();q("[data-result]").textContent="+"+amount.toLocaleString("en-GB")+" crystals delivered!";open.hidden=true;later.textContent="Continue";}
 open.addEventListener("click",()=>{open.disabled=true;if(navigator.locks?.request)navigator.locks.request("plaque-christmas-gift-2026-"+KEY,claim).catch(()=>{open.disabled=false;});else claim();});
 later.addEventListener("click",()=>dialog.close());
 dialog.addEventListener("close",showButtons);
 dialog.addEventListener("cancel",()=>{shownGifts.add(KEY+":"+dialog.dataset.day);});
 for(const e of ["pageshow","focus"])window.addEventListener(e,()=>setTimeout(offer,100));
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)setTimeout(offer,100);});
 new MutationObserver(()=>setTimeout(offer,100)).observe(app,{attributes:true,attributeFilter:["data-view","data-pilot-profile"]});
 setTimeout(offer,250);
})();

// Daily alien pets: one clear per UK calendar month, only on intentional confirmation.
window.PlaqueMenagerieSave={
 read(){
  if(activePilot==='ben'){
   refreshSavedDeck();
   if(!save.menagerieSeed){
    const seed=Math.floor(Math.random()*4294967295)+1;
    const next={...save,menagerieSeed:seed};
    try{const stored=JSON.stringify(next);localStorage.setItem(KEY,stored);localSaveRevision=stored;window.PlaqueFamilySync?.changed();save=next;}catch{}
   }
  }
  return {cadet:activePilot==='ben',pilot:activePilot,gems:save.gems,cleared:save.menagerieClearedDay||'',taps:save.menagerieTapCount||0,removed:save.menagerieRemoved||0,seed:save.menagerieSeed||1};
 },
 // Compatibility for cached older clients. Playing no longer adds pets.
 // Keep menagerieTapCount in the saved totals: previously earned pets are never lost.
 async add(){return {ok:false,error:'Tap to play! New aliens arrive once each day.'};},
 async clear(){
  const pilot=activePilot;
  const clearNow=()=>{
   if(activePilot!==pilot||pilot!=='ben'||asleep()||run||app.dataset.view!=='hangar')return {error:'Extra alien controls are only available in Ben’s Hangar.'};
   refreshSavedDeck();const day=brushSlot().day,plan=window.PlaqueMenagerie?.state(day,save.menagerieClearedDay,save.menagerieTapCount,save.menagerieRemoved);
   if(!plan?.due)return {error:'Pest control is not due yet.'};
   if(save.gems!==undefined&&save.gems<50)return {error:'You need 50 crystals. The aliens can wait.'};
   const next={...save,gems:save.gems-50,menagerieClearedDay:day,menagerieTapCount:0,menagerieRemoved:0};
   try{const stored=JSON.stringify(next);localStorage.setItem(KEY,stored);localSaveRevision=stored;window.PlaqueFamilySync?.changed();}catch{return {error:'Could not save. No crystals deducted.'};}
   save=next;deck();return {ok:true};
  };
  if(navigator.locks?.request)return navigator.locks.request('plaque-menagerie-'+KEY,clearNow);
  return clearNow();
 }
};


// Optional encrypted family save transport; all device-only behaviour remains unchanged when unlinked.
window.PlaqueFamilySync?.start({
 canApply(pilot){return pilot!==activePilot||(!run&&!purchaseDialog.open&&!fitting.open&&$('parents-review')?.hidden!==false);},
 applied(pilot){
  slotMemories[pilot]=Object.create(null);
  if(pilot===activePilot){
   save=normaliseSave(readPilotSave());deck();syncAudio();
   $('motion').checked=save.motion;app.classList.toggle('reduced',save.motion);
   updateBrushDeck();rankView();
  }
  if(typeof CustomEvent==='function')window.dispatchEvent?.(new CustomEvent('plaque-family-save-applied'));
 },
 synced(){if(!run&&!purchaseDialog.open&&!fitting.open&&!asleep()&&!isParentAccess())applyWeeklyRank();}
});

// Refresh current data without reloading or interrupting a mission.
window.PlaquePullRefresh?.install({
 safe:()=>!run&&!purchaseDialog.open&&!fitting.open&&!asleep()&&!gameWindowLocked,
 async refresh(){
  refreshFlightDeck();
  const result=await window.PlaqueFamilySync?.refresh?.();
  if(!run&&!purchaseDialog.open&&!fitting.open&&!asleep()&&!gameWindowLocked)refreshFlightDeck();
  // Check for a newer app version without forcing a reload, which can discard unsaved progress.
  if(navigator.serviceWorker?.getRegistration)void navigator.serviceWorker.getRegistration().then(reg=>reg?.update()).catch(()=>{});
  return result||'Device refreshed';
 }
});

// Real 360° films of real places. Each line: YouTube id, place, channel.
// The first place listed for a state is the one its pages open with.
const LIST = `
UP
Bx2S7JpdOp4 Taj Mahal, Agra | AirPano VR
8HV1JVgqPM0 Taj Mahal gardens, Agra | Odyssey Visual Media
JuCcugJEMEg Inside the Taj Mahal, Agra | Virtual India 360
_KCb-SrQ2NQ Ganga aarti, Varanasi | VR Devotee
6gDBq8M_JOg The Ganga at Varanasi | Odyssey Visual Media
4hVUcJuAsH0 Agra Fort | Virtual India 360
pob_gcqxCXA Buland Darwaza, Fatehpur Sikri | Virtual India 360
PB
Nv9srXm2_C8 Golden Temple, Amritsar | PTC VR Channel
ARdNJKnLA9M Golden Temple at night, Amritsar | PTC VR Channel
JmFXNJ1cT_0 Wagah border ceremony | The Quint
DL
44VsFaMg8bo Qutub Minar | Tripomatic
ms0FYivXyBQ Red Fort | Virtual India 360
LHrzjxbX0pg Humayun’s Tomb | WalkGuru
WpoD2TMEqiM India Gate | Visionarch
mEHhKH5VH0o Lotus Temple | WalkGuru
KA
XKQB23UBN5k Vitthala Temple, Hampi | Katulo
h6YRhPL2NL8 Coracle ride, Hampi | Katulo
F-HnBj5SJ2w Mysore Palace | YAAYAAYA
nwznojsFsFw Inside Mysore Palace | pandorama360
f3pNbiV4lL0 Jog Falls | YAAYAAYA
-YZNOPddfow Bangalore Palace | Xplore 360 VR
RJ
uVEQFCLOIgI Amber Fort, Jaipur | Travrse Media
XvG6V27G6OE Hawa Mahal, Jaipur | Virtual India 360
xsxMB9O9a6Y Jaisalmer Fort | Virtual India 360
SOK69SDiRvY Lake Pichola, Udaipur | pandorama360
70KXla1qypA Camel ride in the Thar | India Through My Eyes
MH
4O_ZY661eXU Kailasa Temple, Ellora | Ancient 360°
wQXJyuYEJ2k Ajanta Caves | Virtual India 360
42RJqZtHhgA Gateway of India, Mumbai | pandorama360
6_smhGUZlpo Colaba streets, Mumbai | TellMe360
GJ
djLFolqarE4 Statue of Unity | Mahesh Patel
fm1e8SThsR0 Rani ki Vav, Patan | Gujarat Tourism
OOgt5yUkBnw Rann of Kutch | Harish Bali Travels
i1m3lVRc5WU Somnath Temple | Zogyy
MP
N87raB2XxJ8 Kandariya Mahadeva Temple, Khajuraho | TMVR
nTxqY0J_38A Great Stupa, Sanchi | TellMe360
2OHOYaeLR5o Orchha town and fort | HenkWalks
oeEHH2dF-sU Jeep safari, Kanha | 360 Buddy
OR
Ng8mnxU_CDw Sun Temple, Konark | Life in 360°
MXMF_QiVpbM Rath Yatra, Puri | dip.360vr
ymcM58WWpfA Around Jagannath Temple, Puri | Life in 360°
5btf9iGGbwI Lingaraj Temple, Bhubaneswar | Bhagva Official
TN
pP8ZMtvajAU Brihadisvara Temple, Thanjavur | Emusic Abirami
9C08J3JiOgw Mahabalipuram | Nextwave 360
KDwLgSMId7w Madurai, around Meenakshi Temple | HenkWalks
k--D8MCGAIc Rameswaram | Enchanting Tamilnadu 360
UT
OYiHRowaw2U Kedarnath after the first snow | Bisht UK
eLvm6Peei9I Evening aarti, Kedarnath | Sabeel Rahman
VDNIuBQBSmk Badrinath Temple | Zogyy
DJtFTbJJxWo Rishikesh | YAAYAAYA
WB
tyG9nn1ZS2E Howrah Bridge, Kolkata | 2 Explorers
qWxNPs5TL8A Victoria Memorial, Kolkata | Visionarch
5gpggWv5BuA Durga Puja, Kolkata | maadurgaVR
MWlz_wfmH5k Steam train, Darjeeling | Ghumte raho
KL
fjcC2TP1iOE Backwaters by houseboat | V M
MyjXF9jLEyk Punnamada Lake, Alappuzha | Selanmon C
JEKGO5mFQ_w Top Station, Munnar | Explore In 360
VsOh2OuRYZQ Theyyam, Kannur | Screamed Out
HP
iZ9BuaDfCF8 Spiti Valley | Elysian Studios
CcgxUhXvfZw The Ridge, Shimla | Shrey Tyagi
qVamF-Rkek4 Paragliding, Manali | MukuBom
JK
pUdjtNGDquc Floating market, Dal Lake | Trippy Blob
CWDNF_Enk5M Lakeside walk, Srinagar | HenkWalks
n8j_hkBU2_U Sonamarg | Akshaay Aman Vidhate
TG
qctv8iV7PeE Charminar, Hyderabad | Triune Pixels
qfB19Xmmlts Golconda Fort, Hyderabad | Triune Pixels
AP
p_3DzhAJh1g The way up to Tirumala, Tirupati | Xplore 360 VR
AyYgIDbXHPY Visakhapatnam | Localwire
GA
8Qt0LK7sXPY Old Goa church | Ajit Sawant
wqFnejjXpfM Over the churches of Old Goa | Goa Tourism
60DfzHVFXh4 Baga Beach | YAAYAAYA
LcAPBd5fO0Y Parasailing, Colva Beach | Goa Tourism
BR
MDUHxo0GDbs Bodh Gaya | Elysian Studios
RUh6RjgAFic Nalanda | WalkGuru
AS
JymYeFtlLp8 Jeep safari, Kaziranga | Pragyan Bezbaruah
DZ7icT2bscA Kaziranga in 40 seconds | Intellimedia VR
9gkAl1RH9ow Kamakhya Temple, Guwahati | Travel & Events
ML
VJrKnk5XkO8 Walk to a living root bridge | Travel & Events
GFq3qRVst4c Nohkalikai Falls, Cherrapunji | Travel & Events
f-fDOU1BR7w Umngot river, Dawki | Travel & Events
MN
-AwHZ4vSGEc Loktak Lake | Pothasang
wI1mDSBZ3Vo Pakhangba temple, Kangla Fort | subhas aribam
O-q1zypXlAw Shirui Hills | Mainak Pal
NL
wVC7DLuxcCg Hornbill Festival, Kisama | Marrtini Take Creation
xFILHzgGDGU Dzükou Valley | Adventurer’s Abode
MZ
eYYq7OSUKCo Aizawl | IKP Vlogs
74J8B-JPtNo Reiek | IKP Vlogs
TR
S6FeX5jCCII Unakoti | Surajit Guha
2WVGoAHVLa4 Melaghar town | Fyenix 360
SK
jADO0ucGHcA Gurudongmar Lake | 360 Nomad
1-WSVBAdp4c Gonjang Monastery, Gangtok | 360 Nomad
3KDydXzkcC0 Gangtok ropeway | Kavi Raj Saini
AR
A9aFReiq568 Tawang Monastery | Soul with Wings
VvdIOFSFw7g Tawang | Arunachal Tourism
HR
UqxUwIbh-Dk Brahma Sarovar at dusk, Kurukshetra | Metaverse Studios
SA1hNQhfGOw Kurukshetra | Metaverse Studios
HRVwrAnXwkE Cyber Hub, Gurugram | India Through My Eyes
JH
TdQbPOa4h5A Dassam Falls, Ranchi | Destination Diaries
VdSxpn__6bQ Baidyanath Temple, Deoghar | Travel & Events
CT
sudMIz4Cyrc Chitrakote Falls, Bastar | VR Wedding
E435c6oqXSI Tirathgarh Falls, Bastar | Prabir Biswas
CH
NLZ8f1i32T4 Capitol Complex | pandorama360
-GsGAjjCzxY Rock Garden | pandorama360
zrw3lcDu_7I Sukhna Lake | Budget Traveller
PY
wAhK0aStRV8 Matrimandir, Auroville | YAAYAAYA
TyCZ8FiAfvY Promenade Beach | pandorama360
pKfFwmU9pOc White Town in the morning | Hidden Tamil Trails
DD
4jBkgn_QLso Diu Fort | Zogyy
MuLv0Ezru2s Cathedral of Bom Jesus, Daman | Zogyy
DN
hL450ZovNHc Silvassa, Daman and Diu | UT Department of IT
LA
sLwxI9TzYt8 Pangong Lake, Ladakh | Ladakh Sarai
YvI3Liqg2zw Thiksey Monastery, Ladakh | Jack Hardy
LD
0_dIutJdBwQ Bangaram island | dhanish karun
pOvmy7d3hHI Agatti island | dhanish karun
zt27_dPTvQQ Under water, Lakshadweep | Ravi Talele
AN
SHeT8NnJEwQ Cellular Jail, Port Blair | aroundme
mlcX2pVVJlY Havelock Island by boat | Poonam Sharma
8NAQ3reERiA Mangroves, Baratang | Poonam Sharma
`;

export const AROUND = {};
export const VIEWS = {}; // by video id
let code;
for (const line of LIST.trim().split('\n')) {
  if (/^[A-Z]{2}$/.test(line)) AROUND[(code = line)] = [];
  else {
    const [left, by] = line.split(' | ');
    const view = { id: left.slice(0, 11), place: left.slice(12), by, code };
    AROUND[code].push(view);
    VIEWS[view.id] = view;
  }
}

// The places most people ask for first.
export const FAMOUS = ['Bx2S7JpdOp4', 'Nv9srXm2_C8', '_KCb-SrQ2NQ', 'XKQB23UBN5k', 'uVEQFCLOIgI', '44VsFaMg8bo', 'Ng8mnxU_CDw', '4O_ZY661eXU', 'qctv8iV7PeE', 'N87raB2XxJ8', 'OYiHRowaw2U', 'pP8ZMtvajAU'].map((id) => VIEWS[id]);

// One real recording for each state. They stream from where they are kept, so nothing is copied here.
// `file` is a path on archive.org unless it is a full address. `from` skips tuning, talk and silence, in seconds.
const ncaa = (id, side = '') => `dni.ncaa.${id}/${id}${side}.mp3`;
const NCAA = 'National Cultural Audiovisual Archives';
const NC = 'CC BY-NC 4.0';
const PD = 'public domain';

export const SOUNDS = {
  AN: { title: 'Vande Mataram', note: 'Prisoners in the Cellular Jail at Port Blair shouted these words in defiance of their guards. Chandrashekhar Vaze sings the full version for All India Radio.', file: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/d/da/Vande_Mataram_by_Pt._Chandrashekhar_Vaze.ogg/Vande_Mataram_by_Pt._Chandrashekhar_Vaze.ogg.mp3', page: 'https://commons.wikimedia.org/wiki/File:Vande_Mataram_by_Pt._Chandrashekhar_Vaze.ogg', by: 'Wikimedia Commons', licence: 'CC0', from: 10 },
  AP: { title: 'Harikatha in Telugu', note: 'One performer tells a story of Krishna in song, speech and dance. Veeragandham Venkata Subba Rao performs.', file: ncaa('ICCR-1623-AC', '_SIDE_A'), by: NCAA, from: 640 },
  AR: { title: 'Dance music of the hills', note: 'From a field tape of January 1978 that covers Arunachal Pradesh and Meghalaya.', file: ncaa('CCRT-215-SP'), by: NCAA, from: 640 },
  AS: { title: 'Sattriya', note: 'The dance music of Assam’s monasteries, begun by the saint Sankardev in the 15th century.', file: ncaa('CCRT-984-SP'), by: NCAA, from: 40 },
  BR: { title: 'Folk songs of Bihar', note: 'Vindhyavasini Devi, who carried Bihar’s village songs to the radio, recorded in Delhi in September 1979.', file: ncaa('CCRT-254-SP'), by: NCAA, from: 10 },
  CH: { title: 'Bhangra', note: 'Dance music of Punjab, the state Chandigarh was built to be the capital of.', file: ncaa('CCRT-214-SP'), by: NCAA, from: 50 },
  CT: { title: 'Teejan Bai sings Pandavani', note: 'The Mahabharata as it is told in Chhattisgarh, by its most famous singer, in November 1990.', file: ncaa('CCRT-753-SP'), by: NCAA, from: 10 },
  DD: { title: 'Fado, live', note: 'Portugal held Daman and Diu until 1961, and its songs stayed on this coast. Sonia Shirsat sings in Goa in January 2020.', file: 'SoniaShirsatSI/001SoniaAtSI-2.mp3', by: 'Frederick Noronha', licence: 'CC BY-SA 4.0', from: 112 },
  DL: { title: 'Qawwali', note: 'The form grew up around Delhi’s Sufi shrines. Ghulam Hussain Niazi and his group sing words that include Amir Khusrau’s.', file: ncaa('ICCR-414-AC', '_SIDE_A'), by: NCAA, from: 800 },
  DN: { title: 'Songs of Warli and Kokna women', note: 'Recorded in May 1993 in Dahanu, just across the border. The same peoples live on both sides.', file: ncaa('IGRMS-A_189-AC', '_SIDE_A'), by: NCAA, from: 925 },
  GA: { title: 'Mando', note: 'Goa’s slow Konkani song-dance, half village and half ballroom. The people of Saligão sing in November 2019.', file: 'MandoSI/mando.mp3', by: 'Frederick Noronha', licence: 'CC BY-SA 4.0', from: 10 },
  GJ: { title: 'Songs of the Banni grasslands', note: 'Music of the herding communities of Kutch, recorded there in 1991.', file: ncaa('IGRMS-A_90-AC', '_SIDE_A'), by: NCAA, from: 890 },
  HP: { title: 'Folk songs of Himachal', note: 'Mountain songs recorded in 1998 and 1999.', file: ncaa('IGRMS-DA_1-DAT'), by: NCAA, licence: NC, from: 400 },
  HR: { title: 'A song in Haryanvi', note: 'From a studio tape of regional songs made in March 1985.', file: ncaa('CCRT-519-SP'), by: NCAA, from: 724 },
  JH: { title: 'Songs of the Santhal', note: 'The people who rose against the East India Company in 1855. Recorded at Dumka in 1996.', file: ncaa('IGRMS-A_606-AC', '_SIDE_A'), by: NCAA, licence: NC, from: 20 },
  JK: { title: 'Chhakri', note: 'Kashmir’s folk song, with rabab, sarangi and a clay pot for a drum.', file: ncaa('CCRT-493-SP'), by: NCAA, from: 40 },
  KA: { title: 'Karadi majalu', note: 'Folk music built on the karadi drum, played at Karnataka’s festivals and processions.', file: ncaa('CCRT-369-SP'), by: NCAA, from: 155 },
  KL: { title: 'Panchavadyam', note: 'Five instruments of the Kerala temple: timila, maddalam, idakka, cymbals and the curved horn.', file: ncaa('ICCR-988-AC', '_SIDE_A'), by: NCAA, from: 15 },
  LA: { title: 'Prayers at Spituk monastery', note: 'A ceremony in the monastery above Leh’s airfield, recorded by J. F. Cavro. Horns, drums and chant.', file: 'aporee_55781_63752/Spitukh.mp3', by: 'J. F. Cavro, radio aporee', licence: PD, from: 20 },
  LD: { title: 'A Mappila song', note: 'Arabic and Malayalam mixed, as they are in the islands and on the Malabar coast. A 28-second clip.', file: 'mappilasong1/mappila1.mp3', by: 'Internet Archive', licence: PD, from: 0 },
  MH: { title: 'Powada', note: 'Ballads of battle, sung since the time of Shivaji.', file: ncaa('CCRT-489-SP'), by: NCAA, from: 60 },
  ML: { title: 'Dance music of the hills', note: 'From a field tape of January 1978 that covers Meghalaya and Arunachal Pradesh.', file: ncaa('CCRT-215-SP'), by: NCAA, from: 5 },
  MN: { title: 'Raas sankirtan', note: 'Drums, cymbals and voices for Radha and Krishna, recorded in Manipur on 6 May 1984 by Komal Kothari.', file: ncaa('RS-413-AC', '_SIDE_A'), by: NCAA, licence: NC, from: 20 },
  MP: { title: 'Songs of the Baiga', note: 'A forest people of Mandla, recorded in Bhopal in February 1996.', file: ncaa('IGRMS-A_476-AC', '_SIDE_A'), by: NCAA, licence: NC, from: 600 },
  MZ: { title: 'Folk dance and music of Mizoram', note: 'From a field tape that moves from Punjab to Mizoram and on to Nagaland.', file: ncaa('CCRT-214-SP'), by: NCAA, from: 890 },
  NL: { title: 'Dance and music of Nagaland', note: 'The last part of a field tape that also visits Punjab and Mizoram.', file: ncaa('CCRT-214-SP'), by: NCAA, from: 1785 },
  OR: { title: 'Asuchanti Brajabasi, 1906', note: 'Seikh Khan Mohamed sings in Odia on a 78 rpm disc cut in Calcutta, among the first recordings made in India.', file: 'asuchantibrajabasisei/Asuchanti Brajabasi - Seikh Khan Mohamed (1906)_01.mp3', by: 'Internet Archive', licence: PD, from: 0 },
  PB: { title: 'Asa Singh Mastana', note: 'One of the great voices of Punjabi folk song, in concert on 8 April 1988.', file: ncaa('ICCR-324-AC', '_SIDE_A'), by: NCAA, from: 150 },
  PY: { title: 'The seafront on Bastille Day', note: 'Waves and workmen on the promenade, 14 July 2007. France left in 1954 and the day is still kept.', file: 'aporee_59972_68876/POndi14072007.mp3', by: 'J. F. Cavro, radio aporee', licence: PD, from: 10 },
  RJ: { title: 'The Langa singers', note: 'Hereditary musicians of the Thar desert, recorded by Komal Kothari’s Rupayan Sansthan on 10 March 1974.', file: ncaa('RS-36-AC', '_SIDE_A'), by: NCAA, licence: NC, from: 330 },
  SK: { title: 'Morning chant at Yuksom', note: 'Yuksom is where Sikkim’s first king was crowned in 1642. Buddhist prayers carry over the village, with birds and roosters.', file: 'aporee_22936_26637/YuksomEarlymorningbuddhistchantingbroadcast.mp3', by: 'radio aporee', licence: PD, from: 105 },
  TG: { title: 'The Warsi Brothers', note: 'Hyderabad’s family of qawwals, heirs to singers of the Nizam’s court, at a dargah in the city in June 1994.', file: 'dni.ncaa.CVI-SUR_R_4215-UMHB/CVI-SUR_R_4215-UMHB.mp4', by: NCAA, from: 15 },
  TN: { title: 'Nadaswaram', note: 'The long temple pipe of Tamil Nadu. Sheik Mahaboob Subhani and Kalee Shabi Mahaboob play.', file: ncaa('ICCR-1168-AC', '_SIDE_A'), by: NCAA, from: 160 },
  TR: { title: 'Garia dance', note: 'Music for the spring festival of the god Garia, recorded in Tripura on 22 January 1987.', file: ncaa('CCRT-635-SP'), by: NCAA, from: 10 },
  UP: { title: 'Bismillah Khan plays a Banarasi dhun', note: 'The shehnai master of Varanasi, who played at the Red Fort as India became free.', file: ncaa('SNA-20-ACD', '_TRACK_2'), by: NCAA, licence: NC, from: 30 },
  UT: { title: 'Jusiya Damai of Kumaon', note: 'A hereditary bard of the hill kingdoms, recorded in January 1997.', file: ncaa('IGRMS-A_633-AC', '_SIDE_A'), by: NCAA, licence: NC, from: 290 },
  WB: { title: 'Baul songs', note: 'Wandering mystics of Bengal, whose songs shaped Tagore’s. Recorded in April 1982.', file: ncaa('CCRT-337-SP', '_SIDE_A'), by: NCAA, from: 40 },
};

for (const s of Object.values(SOUNDS)) {
  if (s.page) continue;
  s.page = `https://archive.org/details/${s.file.split('/')[0]}`;
  s.file = `https://archive.org/download/${encodeURI(s.file)}`;
}

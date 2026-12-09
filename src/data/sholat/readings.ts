import type { Reading } from "./types";

/**
 * Bacaan-bacaan umum yang dipakai berulang di berbagai sholat.
 * Setiap prayer file me-reference reading ini via helper `r()`.
 */
export const COMMON_READINGS = {
  takbir: {
    id: "takbir",
    name: "Takbir",
    arabic: "اللَّهُ أَكْبَرُ",
    latin: "Allaahu Akbar",
    translation: "Allah Maha Besar",
  },

  iftitah: {
    id: "iftitah",
    name: "Doa Iftitah",
    arabic:
      "اللَّهُ أَكْبَرُ كَبِيرًا وَالْحَمْدُ لِلَّهِ كَثِيرًا وَسُبْحَانَ اللَّهِ بُكْرَةً وَأَصِيلًا. إِنِّي وَجَّهْتُ وَجْهِيَ لِلَّذِي فَطَرَ السَّمَوَاتِ وَالْأَرْضَ حَنِيفًا مُسْلِمًا وَمَا أَنَا مِنَ الْمُشْرِكِينَ. إِنَّ صَلَاتِي وَنُسُكِي وَمَحْيَايَ وَمَمَاتِي لِلَّهِ رَبِّ الْعَالَمِينَ. لَا شَرِيكَ لَهُ وَبِذَلِكَ أُمِرْتُ وَأَنَا مِنَ الْمُسْلِمِينَ",
    latin:
      "Allaahu akbar kabiiraa wal hamdu lillaahi katsiiraa wa subhaanallaahi bukratan wa ashiilaa. Innii wajjahtu wajhiya lilladzii fatharas samaawaati wal ardha haniifan musliman wa maa ana minal musyrikiin. Inna shalaatii wa nusukii wa mahyaaya wa mamaatii lillaahi rabbil 'aalamiin. Laa syariika lahu wa bidzaalika umirtu wa ana minal muslimiin",
    translation:
      "Allah Maha Besar dengan sebesar-besarnya, segala puji bagi Allah dengan sebanyak-banyaknya, Maha Suci Allah pada pagi dan petang hari. Sungguh aku hadapkan wajahku kepada Tuhan yang menciptakan langit dan bumi dengan penuh kelurusan dan kepasrahan, dan aku bukanlah termasuk orang-orang musyrik. Sesungguhnya sholatku, ibadahku, hidupku dan matiku hanyalah untuk Allah Tuhan semesta alam. Tidak ada sekutu bagi-Nya dan demikianlah yang diperintahkan kepadaku, dan aku termasuk orang-orang muslim.",
  },

  fatihah: {
    id: "fatihah",
    name: "Al-Fatihah",
    arabic:
      "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ ﴿١﴾ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ ﴿٢﴾ الرَّحْمَنِ الرَّحِيمِ ﴿٣﴾ مَالِكِ يَوْمِ الدِّينِ ﴿٤﴾ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ ﴿٥﴾ اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ ﴿٦﴾ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ ﴿٧﴾",
    latin:
      "Bismillaahir rahmaanir rahiim. Al hamdu lillaahi rabbil 'aalamiin. Ar rahmaanir rahiim. Maaliki yaumid diin. Iyyaaka na'budu wa iyyaaka nasta'iin. Ihdinash shiraathal mustaqiim. Shiraathal ladziina an'amta 'alaihim ghairil maghduubi 'alaihim wa ladh dhaalliin",
    translation:
      "Dengan nama Allah Yang Maha Pengasih lagi Maha Penyayang. Segala puji bagi Allah Tuhan semesta alam. Yang Maha Pengasih lagi Maha Penyayang. Pemilik hari pembalasan. Hanya kepada-Mu kami menyembah dan hanya kepada-Mu kami memohon pertolongan. Tunjukilah kami jalan yang lurus. Yaitu jalan orang-orang yang telah Engkau beri nikmat, bukan jalan mereka yang dimurkai dan bukan pula jalan mereka yang sesat.",
    note: "Setelah selesai Al-Fatihah, ucapkan 'Aamiin'",
  },

  rukuk: {
    id: "rukuk",
    name: "Bacaan Rukuk",
    arabic: "سُبْحَانَ رَبِّيَ الْعَظِيمِ وَبِحَمْدِهِ",
    latin: "Subhaana rabbiyal 'azhiimi wa bihamdih",
    translation:
      "Maha Suci Tuhanku Yang Maha Agung dan dengan memuji-Nya",
    note: "Dibaca 3 kali",
  },

  itidal: {
    id: "itidal",
    name: "Bacaan I'tidal",
    arabic: "سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ",
    latin: "Sami'allaahu liman hamidah",
    translation: "Allah mendengar orang yang memuji-Nya",
  },

  itidalBerdiri: {
    id: "itidal-2",
    name: "Setelah berdiri tegak",
    arabic:
      "رَبَّنَا وَلَكَ الْحَمْدُ مِلْءَ السَّمَوَاتِ وَمِلْءَ الْأَرْضِ وَمِلْءَ مَا شِئْتَ مِنْ شَيْءٍ بَعْدُ",
    latin:
      "Rabbanaa wa lakal hamdu mil-as samaawaati wa mil-al ardhi wa mil-a maa syi'ta min syai'in ba'du",
    translation:
      "Ya Tuhan kami, bagi-Mu segala puji, sepenuh langit dan bumi dan sepenuh apa yang Engkau kehendaki sesudah itu",
  },

  itidalSingkat: {
    id: "itidal",
    name: "Bacaan I'tidal",
    arabic:
      "سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ رَبَّنَا وَلَكَ الْحَمْدُ",
    latin: "Sami'allaahu liman hamidah, Rabbanaa wa lakal hamd",
    translation:
      "Allah mendengar orang yang memuji-Nya. Ya Tuhan kami, bagi-Mu segala puji.",
  },

  sujud: {
    id: "sujud",
    name: "Bacaan Sujud",
    arabic: "سُبْحَانَ رَبِّيَ الْأَعْلَى وَبِحَمْدِهِ",
    latin: "Subhaana rabbiyal a'laa wa bihamdih",
    translation:
      "Maha Suci Tuhanku Yang Maha Tinggi dan dengan memuji-Nya",
    note: "Dibaca 3 kali",
  },

  dudukSujud: {
    id: "duduk-sujud",
    name: "Doa duduk antara dua sujud",
    arabic:
      "رَبِّ اغْفِرْ لِي وَارْحَمْنِي وَاجْبُرْنِي وَارْفَعْنِي وَارْزُقْنِي وَاهْدِنِي وَعَافِنِي وَاعْفُ عَنِّي",
    latin:
      "Rabbighfir lii warhamnii wajburnii warfa'nii warzuqnii wahdinii wa 'aafinii wa'fu 'annii",
    translation:
      "Ya Tuhanku, ampunilah aku, rahmatilah aku, cukupilah aku, angkatlah derajatku, berilah aku rezeki, berilah aku petunjuk, berilah aku kesehatan, dan maafkanlah aku",
  },

  tasyahhudAwal: {
    id: "tasyahhud-awal",
    name: "Tasyahhud Awal",
    arabic:
      "التَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلَّهِ السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ",
    latin:
      "At-tahiyyaatul mubaarakaatush shalawaatuth thayyibaatu lillaah. As-salaamu 'alaika ayyuhan nabiyyu wa rahmatullaahi wa barakaatuh. As-salaamu 'alainaa wa 'alaa 'ibaadillaahish shaalihiin. Asyhadu an laa ilaaha illallaah, wa asyhadu anna Muhammadan rasuulullaah. Allaahumma shalli 'alaa Muhammad",
    translation:
      "Segala penghormatan, keberkahan, shalawat dan kebaikan hanya bagi Allah. Semoga keselamatan terlimpah kepadamu wahai Nabi, beserta rahmat Allah dan berkah-Nya. Semoga keselamatan terlimpah kepada kami dan kepada hamba-hamba Allah yang shalih. Aku bersaksi bahwa tiada Tuhan selain Allah, dan aku bersaksi bahwa Muhammad adalah utusan Allah. Ya Allah, limpahkanlah shalawat atas Muhammad.",
    note: "Tasyahhud awal cukup sampai shalawat singkat, tanpa shalawat Ibrahimiyyah lengkap",
  },

  tasyahhudAkhir: {
    id: "tasyahhud-akhir",
    name: "Tasyahhud Akhir",
    arabic:
      "التَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلَّهِ السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ",
    latin:
      "At-tahiyyaatul mubaarakaatush shalawaatuth thayyibaatu lillaah. As-salaamu 'alaika ayyuhan nabiyyu wa rahmatullaahi wa barakaatuh. As-salaamu 'alainaa wa 'alaa 'ibaadillaahish shaalihiin. Asyhadu an laa ilaaha illallaah, wa asyhadu anna Muhammadan rasuulullaah",
    translation:
      "Segala penghormatan, keberkahan, shalawat dan kebaikan hanya bagi Allah. Semoga keselamatan terlimpah kepadamu wahai Nabi, beserta rahmat Allah dan berkah-Nya. Semoga keselamatan terlimpah kepada kami dan kepada hamba-hamba Allah yang shalih. Aku bersaksi bahwa tiada Tuhan selain Allah, dan aku bersaksi bahwa Muhammad adalah utusan Allah.",
  },

  shalawatIbrahim: {
    id: "shalawat-ibrahim",
    name: "Shalawat Ibrahimiyyah",
    arabic:
      "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ وَبَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ فِي الْعَالَمِينَ إِنَّكَ حَمِيدٌ مَجِيدٌ",
    latin:
      "Allaahumma shalli 'alaa Muhammad wa 'alaa aali Muhammad, kamaa shallaita 'alaa Ibraahiim wa 'alaa aali Ibraahiim. Wa baarik 'alaa Muhammad wa 'alaa aali Muhammad, kamaa baarakta 'alaa Ibraahiim wa 'alaa aali Ibraahiim. Fil 'aalamiina innaka hamiidun majiid",
    translation:
      "Ya Allah, limpahkanlah shalawat atas Muhammad dan keluarga Muhammad, sebagaimana Engkau limpahkan shalawat atas Ibrahim dan keluarga Ibrahim. Dan berkahilah Muhammad dan keluarga Muhammad, sebagaimana Engkau berkahi Ibrahim dan keluarga Ibrahim. Di seluruh alam, sesungguhnya Engkau Maha Terpuji lagi Maha Mulia.",
  },

  doaSebelumSalam: {
    id: "doa-sebelum-salam",
    name: "Doa sebelum Salam",
    arabic:
      "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عَذَابِ جَهَنَّمَ وَمِنْ عَذَابِ الْقَبْرِ وَمِنْ فِتْنَةِ الْمَحْيَا وَالْمَمَاتِ وَمِنْ شَرِّ فِتْنَةِ الْمَسِيحِ الدَّجَّالِ",
    latin:
      "Allaahumma innii a'uudzu bika min 'adzaabi jahannama wa min 'adzaabil qabri wa min fitnatil mahyaa wal mamaati wa min syarri fitnatil masiihid dajjaal",
    translation:
      "Ya Allah, aku berlindung kepada-Mu dari siksa neraka Jahannam, dari siksa kubur, dari fitnah kehidupan dan kematian, dan dari kejahatan fitnah al-Masih ad-Dajjal.",
    note: "Sunnah dibaca sebelum salam",
  },

  salam: {
    id: "salam",
    name: "Salam",
    arabic: "السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ",
    latin: "Assalaamu 'alaikum wa rahmatullaah",
    translation:
      "Semoga keselamatan dan rahmat Allah terlimpah kepadamu",
    note: "Menoleh ke kanan, lalu ke kiri",
  },

  qunut: {
    id: "qunut-1",
    name: "Doa Qunut",
    arabic:
      "اللَّهُمَّ اهْدِنِي فِيمَنْ هَدَيْتَ وَعَافِنِي فِيمَنْ عَافَيْتَ وَتَوَلَّنِي فِيمَنْ تَوَلَّيْتَ وَبَارِكْ لِي فِيمَا أَعْطَيْتَ وَقِنِي شَرَّ مَا قَضَيْتَ فَإِنَّكَ تَقْضِي وَلَا يُقْضَى عَلَيْكَ وَإِنَّهُ لَا يَذِلُّ مَنْ وَالَيْتَ وَلَا يَعِزُّ مَنْ عَادَيْتَ تَبَارَكْتَ رَبَّنَا وَتَعَالَيْتَ",
    latin:
      "Allaahummahdini fiiman hadait, wa 'aafini fiiman 'aafait, wa tawallani fiiman tawallait, wa baarik lii fiimaa a'thait, wa qinii syarra maa qadhait, fa innaka taqdhii wa laa yuqdhaa 'alaik, wa innahu laa yadzillu man waalait, wa laa ya'izzu man 'aadait, tabaarakta rabbanaa wa ta'aalait",
    translation:
      "Ya Allah, berilah aku petunjuk di antara orang-orang yang telah Engkau beri petunjuk, berilah aku kesehatan di antara orang-orang yang telah Engkau beri kesehatan, peliharalah aku di antara orang-orang yang telah Engkau pelihara, berkahilah aku pada apa yang telah Engkau berikan, lindungilah aku dari keburukan apa yang telah Engkau tetapkan, sesungguhnya Engkau yang menetapkan dan tidak ada yang menetapkan atas-Mu, sungguh tidak akan hina orang yang Engkau jaga, dan tidak akan mulia orang yang Engkau musuhi, Maha Suci Engkau wahai Tuhan kami dan Maha Tinggi.",
  },

  // --- Surat-surat pendek ---

  alIkhlas: {
    id: "al-ikhlas",
    name: "Al-Ikhlas",
    arabic:
      "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ قُلْ هُوَ اللَّهُ أَحَدٌ ﴿١﴾ اللَّهُ الصَّمَدُ ﴿٢﴾ لَمْ يَلِدْ وَلَمْ يُولَدْ ﴿٣﴾ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ ﴿٤﴾",
    latin:
      "Bismillaahir rahmaanir rahiim. Qul huwallaahu ahad. Allaahush shamad. Lam yalid wa lam yuulad. Wa lam yakun lahuu kufuwan ahad",
    translation:
      "Dengan nama Allah Yang Maha Pengasih lagi Maha Penyayang. Katakanlah: Dialah Allah Yang Maha Esa. Allah tempat bergantung. Dia tidak beranak dan tidak diperanakkan. Dan tidak ada sesuatu pun yang setara dengan-Nya.",
  },

  alKafirun: {
    id: "al-kafirun",
    name: "Al-Kafirun",
    arabic:
      "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ قُلْ يَا أَيُّهَا الْكَافِرُونَ ﴿١﴾ لَا أَعْبُدُ مَا تَعْبُدُونَ ﴿٢﴾ وَلَا أَنْتُمْ عَابِدُونَ مَا أَعْبُدُ ﴿٣﴾ وَلَا أَنَا عَابِدٌ مَا عَبَدْتُمْ ﴿٤﴾ وَلَا أَنْتُمْ عَابِدُونَ مَا أَعْبُدُ ﴿٥﴾ لَكُمْ دِينُكُمْ وَلِيَ دِينِ ﴿٦﴾",
    latin:
      "Bismillaahir rahmaanir rahiim. Qul yaa ayyuhal kaafiruun. Laa a'budu maa ta'buduun. Wa laa antum 'aabiduuna maa a'bud. Wa laa ana 'aabidum maa 'abadtum. Wa laa antum 'aabiduuna maa a'bud. Lakum diinukum wa liya diin",
    translation:
      "Dengan nama Allah Yang Maha Pengasih lagi Maha Penyayang. Katakanlah: Hai orang-orang kafir. Aku tidak menyembah apa yang kamu sembah. Dan kamu bukan penyembah Tuhan yang aku sembah. Dan aku tidak pernah menjadi penyembah apa yang kamu sembah. Dan kamu tidak pernah (pula) menjadi penyembah Tuhan yang aku sembah. Untukmu agamamu, dan untukku agamaku.",
  },
} as const satisfies Record<string, Reading>;

/**
 * Helper — clone reading dengan override untuk id/name/note unik per konteks.
 */
export function r(
  key: keyof typeof COMMON_READINGS,
  overrides?: Partial<Reading>,
): Reading {
  return { ...COMMON_READINGS[key], ...overrides };
}

import {ReciterInfo, ShareCardTheme, TafsirSource} from '../types/quran';

export const APK_DOWNLOAD_URL =
  'https://github.com/tareqalrawdhi-pixel/mushaf-almadinah-android/releases/download/v1.0.1/MushafAlMadinah-v1.0.1-release.apk';

export const GITHUB_REPO_URL = 'https://github.com/tareqalrawdhi-pixel/mushaf-almadinah-android';
export const GITHUB_RELEASES_URL = `${GITHUB_REPO_URL}/releases`;
export const WEB_APP_URL = 'https://mushaf-almadinah-web.vercel.app';
export const SUPPORT_EMAIL = 'tareqalrawdhi@gmail.com';

export const MUSHAF_PAGE_WIDTH = 1024;
export const MUSHAF_PAGE_HEIGHT = 1656;

export const RECITERS: ReciterInfo[] = [
  {id: 'alafasy', arabicName: 'مشاري راشد العفاسي', styleLabel: 'مرتل · 128 kbps', everyAyahFolder: 'Alafasy_128kbps', kbPerAyahEstimate: 145},
  {id: 'husary', arabicName: 'محمود خليل الحصري', styleLabel: 'مرتل · 64 kbps', everyAyahFolder: 'Husary_64kbps', kbPerAyahEstimate: 92},
  {id: 'husary_mujawwad', arabicName: 'محمود خليل الحصري (مجود)', styleLabel: 'مجود · 128 kbps', everyAyahFolder: 'Husary_128kbps_Mujawwad', kbPerAyahEstimate: 165},
  {id: 'husary_muallim', arabicName: 'محمود خليل الحصري (المعلم)', styleLabel: 'المعلم · 128 kbps', everyAyahFolder: 'Husary_Muallim_128kbps', kbPerAyahEstimate: 155},
  {id: 'abdulbasit', arabicName: 'عبد الباسط عبد الصمد', styleLabel: 'مرتل · 64 kbps', everyAyahFolder: 'Abdul_Basit_Murattal_64kbps', kbPerAyahEstimate: 96},
  {id: 'abdulbasit_hq', arabicName: 'عبد الباسط عبد الصمد (جودة عالية)', styleLabel: 'مرتل · 192 kbps', everyAyahFolder: 'Abdul_Basit_Murattal_192kbps', kbPerAyahEstimate: 210},
  {id: 'abdulbasit_mujawwad', arabicName: 'عبد الباسط عبد الصمد (مجود)', styleLabel: 'مجود · 128 kbps', everyAyahFolder: 'Abdul_Basit_Mujawwad_128kbps', kbPerAyahEstimate: 165},
  {id: 'minshawi', arabicName: 'محمد صديق المنشاوي', styleLabel: 'مرتل · 128 kbps', everyAyahFolder: 'Minshawy_Murattal_128kbps', kbPerAyahEstimate: 152},
  {id: 'minshawi_mujawwad', arabicName: 'محمد صديق المنشاوي (مجود)', styleLabel: 'مجود · 192 kbps', everyAyahFolder: 'Minshawy_Mujawwad_192kbps', kbPerAyahEstimate: 210},
  {id: 'muaiqly', arabicName: 'ماهر المعيقلي', styleLabel: 'مرتل · 128 kbps', everyAyahFolder: 'MaherAlMuaiqly128kbps', kbPerAyahEstimate: 138},
  {id: 'shuraym', arabicName: 'سعود الشريم', styleLabel: 'مرتل · 64 kbps', everyAyahFolder: 'Saood_ash-Shuraym_64kbps', kbPerAyahEstimate: 84},
  {id: 'sudais', arabicName: 'عبد الرحمن السديس', styleLabel: 'مرتل · 64 kbps', everyAyahFolder: 'Abdurrahmaan_As-Sudais_64kbps', kbPerAyahEstimate: 86},
  {id: 'ajamy', arabicName: 'أحمد بن علي العجمي', styleLabel: 'مرتل · 128 kbps', everyAyahFolder: 'Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net', kbPerAyahEstimate: 140},
  {id: 'dossari', arabicName: 'ياسر الدوسري', styleLabel: 'مرتل · 128 kbps', everyAyahFolder: 'Yasser_Ad-Dussary_128kbps', kbPerAyahEstimate: 142},
  {id: 'qatami', arabicName: 'ناصر القطامي', styleLabel: 'مرتل · 128 kbps', everyAyahFolder: 'Nasser_Alqatami_128kbps', kbPerAyahEstimate: 138},
  {id: 'ghamadi', arabicName: 'سعد الغامدي', styleLabel: 'مرتل · 40 kbps', everyAyahFolder: 'Ghamadi_40kbps', kbPerAyahEstimate: 62},
  {id: 'shatri', arabicName: 'أبو بكر الشاطري', styleLabel: 'مرتل · 128 kbps', everyAyahFolder: 'Abu_Bakr_Ash-Shaatree_128kbps', kbPerAyahEstimate: 140},
  {id: 'hudhaify', arabicName: 'علي بن عبد الرحمن الحذيفي', styleLabel: 'مرتل · 64 kbps', everyAyahFolder: 'Hudhaify_64kbps', kbPerAyahEstimate: 90},
  {id: 'ayyoub', arabicName: 'محمد أيوب', styleLabel: 'مرتل · 128 kbps', everyAyahFolder: 'Muhammad_Ayyoub_128kbps', kbPerAyahEstimate: 142},
  {id: 'jaber', arabicName: 'علي جابر', styleLabel: 'مرتل · 64 kbps', everyAyahFolder: 'Ali_Jaber_64kbps', kbPerAyahEstimate: 88},
  {id: 'jibreel', arabicName: 'محمد جبريل', styleLabel: 'مرتل · 128 kbps', everyAyahFolder: 'Muhammad_Jibreel_128kbps', kbPerAyahEstimate: 144},
  {id: 'tablaway', arabicName: 'محمد محمود الطبلاوي', styleLabel: 'مرتل · 128 kbps', everyAyahFolder: 'Mohammad_al_Tablaway_128kbps', kbPerAyahEstimate: 148},
  {id: 'banna', arabicName: 'محمود علي البنا', styleLabel: 'مرتل · 32 kbps', everyAyahFolder: 'mahmoud_ali_al_banna_32kbps', kbPerAyahEstimate: 52},
  {id: 'mustafa_ismail', arabicName: 'مصطفى إسماعيل', styleLabel: 'مرتل · 48 kbps', everyAyahFolder: 'Mustafa_Ismail_48kbps', kbPerAyahEstimate: 76},
  {id: 'rifai', arabicName: 'هاني الرفاعي', styleLabel: 'مرتل · 192 kbps', everyAyahFolder: 'Hani_Rifai_192kbps', kbPerAyahEstimate: 190},
  {id: 'basfar', arabicName: 'عبد الله بصفر', styleLabel: 'مرتل · 192 kbps', everyAyahFolder: 'Abdullah_Basfar_192kbps', kbPerAyahEstimate: 195},
  {id: 'bukhatir', arabicName: 'صلاح بو خاطر', styleLabel: 'مرتل · 128 kbps', everyAyahFolder: 'Salaah_AbdulRahman_Bukhatir_128kbps', kbPerAyahEstimate: 140},
  {id: 'juhany', arabicName: 'عبد الله عواد الجهني', styleLabel: 'مرتل · 128 kbps', everyAyahFolder: 'Abdullaah_3awwaad_Al-Juhaynee_128kbps', kbPerAyahEstimate: 136},
  {id: 'qasim', arabicName: 'عبد المحسن القاسم', styleLabel: 'مرتل · 192 kbps', everyAyahFolder: 'Muhsin_Al_Qasim_192kbps', kbPerAyahEstimate: 190},
  {id: 'budair', arabicName: 'صلاح البدير', styleLabel: 'مرتل · 128 kbps', everyAyahFolder: 'Salah_Al_Budair_128kbps', kbPerAyahEstimate: 138},
  {id: 'matroud', arabicName: 'عبد الله المطرود', styleLabel: 'مرتل · 128 kbps', everyAyahFolder: 'Abdullah_Matroud_128kbps', kbPerAyahEstimate: 140},
  {id: 'akhdar', arabicName: 'إبراهيم الأخضر', styleLabel: 'مرتل · 32 kbps', everyAyahFolder: 'Ibrahim_Akhdar_32kbps', kbPerAyahEstimate: 52},
  {id: 'neana', arabicName: 'أحمد نعينع', styleLabel: 'مرتل · 128 kbps', everyAyahFolder: 'Ahmed_Neana_128kbps', kbPerAyahEstimate: 142},
  {id: 'abdul_kareem', arabicName: 'محمد عبد الكريم', styleLabel: 'مرتل · 128 kbps', everyAyahFolder: 'Muhammad_AbdulKareem_128kbps', kbPerAyahEstimate: 140},
  {id: 'tunaiji', arabicName: 'خليفة الطنيجي', styleLabel: 'مرتل · 64 kbps', everyAyahFolder: 'khalefa_al_tunaiji_64kbps', kbPerAyahEstimate: 88},
  {id: 'qahtanee', arabicName: 'خالد عبد الله القحطاني', styleLabel: 'مرتل · 192 kbps', everyAyahFolder: 'Khaalid_Abdullaah_al-Qahtaanee_192kbps', kbPerAyahEstimate: 192},
  {id: 'suesy', arabicName: 'علي حجاج السويسي', styleLabel: 'مرتل · 128 kbps', everyAyahFolder: 'Ali_Hajjaj_AlSuesy_128kbps', kbPerAyahEstimate: 142},
  {id: 'sahl_yassin', arabicName: 'سهل ياسين', styleLabel: 'مرتل · 128 kbps', everyAyahFolder: 'Sahl_Yassin_128kbps', kbPerAyahEstimate: 138},
  {id: 'aziz_alili', arabicName: 'عزيز عليلي', styleLabel: 'مرتل · 128 kbps', everyAyahFolder: 'aziz_alili_128kbps', kbPerAyahEstimate: 140},
  {id: 'yaser_salamah', arabicName: 'ياسر سلامة', styleLabel: 'مرتل · 128 kbps', everyAyahFolder: 'Yaser_Salamah_128kbps', kbPerAyahEstimate: 138},
  {id: 'akram_alaqimy', arabicName: 'أكرم العلاقمي', styleLabel: 'مرتل · 128 kbps', everyAyahFolder: 'Akram_AlAlaqimy_128kbps', kbPerAyahEstimate: 140},
  {id: 'abbad', arabicName: 'فارس عباد', styleLabel: 'مرتل · 64 kbps', everyAyahFolder: 'Fares_Abbad_64kbps', kbPerAyahEstimate: 88},
  {id: 'ayman_sowaid', arabicName: 'أيمن رشدي سويد', styleLabel: 'مرتل · 64 kbps', everyAyahFolder: 'Ayman_Sowaid_64kbps', kbPerAyahEstimate: 92},
  {id: 'parhizgar', arabicName: 'شهريار برهيزكار', styleLabel: 'مرتل · 48 kbps', everyAyahFolder: 'Parhizgar_48kbps', kbPerAyahEstimate: 74},
  {id: 'karim_mansoori', arabicName: 'كريم منصوري', styleLabel: 'مرتل · 40 kbps', everyAyahFolder: 'Karim_Mansoori_40kbps', kbPerAyahEstimate: 64},
  {id: 'warsh_dosary', arabicName: 'إبراهيم الدوسري (ورش)', styleLabel: 'رواية ورش · 128 kbps', everyAyahFolder: 'warsh/warsh_ibrahim_aldosary_128kbps', kbPerAyahEstimate: 140},
  {id: 'warsh_jazaery', arabicName: 'ياسين الجزائري (ورش)', styleLabel: 'رواية ورش · 64 kbps', everyAyahFolder: 'warsh/warsh_yassin_al_jazaery_64kbps', kbPerAyahEstimate: 90},
  {id: 'warsh_abdulbasit', arabicName: 'عبد الباسط عبد الصمد (ورش)', styleLabel: 'رواية ورش · 128 kbps', everyAyahFolder: 'warsh/warsh_Abdul_Basit_128kbps', kbPerAyahEstimate: 146},
];

export function getReciterById(id: string): ReciterInfo {
  return RECITERS.find((r) => r.id === id) ?? RECITERS[0];
}

export const JUZ_NAMES: string[] = [
  'الجزء الأول', 'الجزء الثاني', 'الجزء الثالث', 'الجزء الرابع', 'الجزء الخامس',
  'الجزء السادس', 'الجزء السابع', 'الجزء الثامن', 'الجزء التاسع', 'الجزء العاشر',
  'الجزء الحادي عشر', 'الجزء الثاني عشر', 'الجزء الثالث عشر', 'الجزء الرابع عشر', 'الجزء الخامس عشر',
  'الجزء السادس عشر', 'الجزء السابع عشر', 'الجزء الثامن عشر', 'الجزء التاسع عشر', 'الجزء العشرون',
  'الجزء الحادي والعشرون', 'الجزء الثاني والعشرون', 'الجزء الثالث والعشرون', 'الجزء الرابع والعشرون', 'الجزء الخامس والعشرون',
  'الجزء السادس والعشرون', 'الجزء السابع والعشرون', 'الجزء الثامن والعشرون', 'الجزء التاسع والعشرون', 'الجزء الثلاثون',
];

export const BOOKMARK_COLORS = [
  {hex: '#C89B3C', name: 'ذهبي'},
  {hex: '#1B7A58', name: 'زمردي'},
  {hex: '#9E3A3A', name: 'عنابي'},
  {hex: '#2E5E8C', name: 'أزرق'},
];

export const TAFSIR_LABELS: Record<TafsirSource, string> = {
  muyassar: 'التفسير الميسر',
  jalalayn: 'تفسير الجلالين',
  word_meanings: 'معاني الكلمات (السراج)',
};

export const SHARE_CARD_THEMES: Record<ShareCardTheme, {label: string; bg: string; border: string; text: string; accent: string}> = {
  parchment_gold: {
    label: 'ورقي مُذهب',
    bg: '#FAF6EE',
    border: '#B88A2E',
    text: '#1D1915',
    accent: '#0F4C3A',
  },
  emerald_night: {
    label: 'زمردي ليلي',
    bg: '#0E1412',
    border: '#D4AF5A',
    text: '#EAE3D2',
    accent: '#6BC4A6',
  },
  royal_ivory: {
    label: 'عاجي فاخر',
    bg: '#EFE3C8',
    border: '#9F7422',
    text: '#281D12',
    accent: '#5C3D1E',
  },
};

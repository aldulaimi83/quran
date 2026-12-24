const API_BASE = "https://api.quran.com/api/v4";
const AUDIO_CDN_BASE = "https://audio.qurancdn.com/";
const STORAGE_KEY = "quran-youooo-reader-state";
// Hands-free listening (?listen=1): full screen, starts by itself, continues surah after surah,
// and keeps its own place so it never changes the visitor's normal reading position.
const LISTEN_MODE = new URLSearchParams(window.location.search).get("listen") === "1";
const LISTEN_KEY = "quran-youooo-listen-position";
const MIN_FONT_SCALE = 0.82;
const MAX_FONT_SCALE = 1.45;
const JUZ_PAGE_STARTS = [
  1, 22, 42, 62, 82, 102, 121, 142, 162, 182,
  201, 222, 242, 262, 282, 302, 322, 342, 362, 382,
  402, 422, 442, 462, 482, 502, 522, 542, 562, 582,
];
const LANGUAGE_CODES = {
  arabic: "ar",
  bengali: "bn",
  bosnian: "bs",
  chinese: "zh",
  dutch: "nl",
  english: "en",
  french: "fr",
  german: "de",
  hindi: "hi",
  indonesian: "id",
  italian: "it",
  malay: "ms",
  persian: "fa",
  portuguese: "pt",
  russian: "ru",
  spanish: "es",
  swahili: "sw",
  tamil: "ta",
  turkish: "tr",
  urdu: "ur",
};

const chapterSelect = document.querySelector("#chapter-select");
const uiLanguageSelect = document.querySelector("#ui-language-select");
const languageSelect = document.querySelector("#language-select");
const reciterSelect = document.querySelector("#reciter-select");
const tafsirLanguageSelect = document.querySelector("#tafsir-language-select");
const juzSelect = document.querySelector("#juz-select");
const readerSearch = document.querySelector("#reader-search");
const readerSearchButton = document.querySelector("#reader-search-button");
const pageInput = document.querySelector("#page-input");
const prevPageButton = document.querySelector("#prev-page");
const nextPageButton = document.querySelector("#next-page");
const fontSmallerButton = document.querySelector("#font-smaller");
const fontLargerButton = document.querySelector("#font-larger");
const themeToggleButton = document.querySelector("#theme-toggle");
const repeatToggleButton = document.querySelector("#repeat-toggle");
const copyVerseLinkButton = document.querySelector("#copy-verse-link");
const playSelectedButton = document.querySelector("#play-selected");
const playPageButton = document.querySelector("#play-page");
const playSurahButton = document.querySelector("#play-surah");
const openFullscreenReadingButton = document.querySelector("#open-fullscreen-reading");
const versesContainer = document.querySelector("#verses");
const loadingEl = document.querySelector("#loading");
const errorEl = document.querySelector("#error");
const audioPlayer = document.querySelector("#audio-player");
const audioCaption = document.querySelector("#audio-caption");
const selectedVerseEl = document.querySelector("#selected-verse");
const tafsirContentEl = document.querySelector("#tafsir-content");
const tooltip = document.querySelector("#word-tooltip");
const pageLabel = document.querySelector("#page-label");
const chapterLabel = document.querySelector("#chapter-label");
const tafsirLabel = document.querySelector("#tafsir-label");
const tafsirSourceLabel = document.querySelector("#tafsir-source-label");
const mushafOverlay = document.querySelector("#mushaf-overlay");
const mushafVersesContainer = document.querySelector("#mushaf-verses");
const mushafTitle = document.querySelector("#mushaf-title");
const mushafReciterLabel = document.querySelector("#mushaf-reciter-label");
const mushafProgressLabel = document.querySelector("#mushaf-progress-label");
const mushafPageSurahLabel = document.querySelector("#mushaf-page-surah-label");
const mushafPageFooterLabel = document.querySelector("#mushaf-page-footer-label");
const mushafPlayToggleButton = document.querySelector("#mushaf-play-toggle");
const mushafPrevAyahButton = document.querySelector("#mushaf-prev-ayah");
const mushafNextAyahButton = document.querySelector("#mushaf-next-ayah");
const mushafRepeatToggleButton = document.querySelector("#mushaf-repeat-toggle");
const closeMushafOverlayButton = document.querySelector("#close-mushaf-overlay");
const mushafExitButton = document.querySelector("#mushaf-exit-button");

const UI_TRANSLATIONS = {
  english: {
    networkLink: "More from YouOOO",
    salahLink: "Learn Wudu & Salah for Kids",
    settingsLabel: "Settings",
    studyPanelTitle: "Translation & Tafsir",
    readFullTafsir: "Read full tafsir",
    collapseTafsir: "Show less",
    resumeText: "Welcome back — continuing from {verse}.",
    startOver: "Start from Al-Fatiha",
    heroEyebrow: "Quran Reading Experience",
    heroTitle: "Read Quran Online with Translation, Tafsir, Audio & Word-by-Word Learning",
    heroText:
      "Free Quran reader for non-Arabic speakers. Read, listen, and understand the Quran with multiple languages, tafsir, audio recitation, and word-by-word translation.",
    heroChipReadingTitle: "Reading Mode",
    heroChipReadingText: "Mushaf page flow with chapter jump",
    heroChipWordTitle: "Word Help",
    heroChipWordText: "Tap or hover Arabic words to see translation",
    heroChipTafsirTitle: "Tafsir",
    heroChipTafsirText: "English or Arabic Sunni tafsir panel",
    introEyebrow: "Understand The Quran",
    introTitle: "Read Quran online with translation, tafsir, audio, and word-by-word help.",
    introBody1:
      "Quran YouOOO is built for people who want to read the Quran online with Arabic text, translation, word-by-word meaning, recitation, and Sunni tafsir in one simple place.",
    introBody2:
      "It is especially helpful for non-Arabic speakers, new Muslims, reverts, children growing up abroad, and anyone who wants to learn Quranic Arabic while reading the Quran.",
    introBody3:
      "Use this Quran reader to listen to recitation, move through Mushaf pages, choose translation languages, and study selected verses with tafsir notes. The goal is to make Quran study easier for people who want to read, listen, understand, and reflect without switching between many different tools.",
    introTag1: "Read Quran online",
    introTag2: "Word-by-word Quran",
    introTag3: "Quran translation and tafsir",
    introTag4: "Listen to Quran recitation",
    controlsEyebrow: "Controls",
    readerSetup: "Reader Setup",
    interfaceLanguage: "Interface Language",
    surahLabel: "Surah",
    pageField: "Page",
    prev: "Prev",
    next: "Next",
    translationLanguage: "Translation Language",
    reciterLabel: "Reciter",
    tafsirLanguage: "Tafsir Language",
    englishTafsir: "English tafsir",
    arabicTafsir: "Arabic tafsir",
    juzLabel: "Juz",
    searchLabel: "Search Surah / Ayah",
    searchPlaceholder: "Al-Fatiha, 2:255, page 10",
    go: "Go",
    readingOptions: "Reading Options",
    memorization: "Memorization",
    repeatAyahOn: "Repeat ayah: on",
    repeatAyahOff: "Repeat ayah: off",
    shareLabel: "Share",
    copySelectedVerseLink: "Copy selected verse link",
    copied: "Copied",
    linkReady: "Link ready in address bar",
    readingSurface: "Reading Surface",
    arabicText: "Arabic Text",
    playSelectedAyah: "Play ayah",
    playPageAyahByAyah: "Play page",
    playFullSurah: "Play surah",
    fullScreenReadingMode: "Full screen",
    loadingQuranContent: "Loading Quran content...",
    loadingChapterData: "Choose a surah or page to begin reading",
    sunniTafsir: "Sunni tafsir",
    lookingForIbnKathir: "Source details appear after an ayah is selected",
    recitationEyebrow: "Recitation",
    makkahImamDefault: "Makkah Imam Default",
    audioPanelCopy:
      "Click an ayah once to start recitation immediately, play the page ayah by ayah, or switch to full surah playback.",
    audioCaptionStart: "Click any ayah once to start playback.",
    selectedVerseEyebrow: "Selected Verse",
    translationHeading: "Translation",
    selectedVerseEmpty: "Select an ayah to review its translation and commentary.",
    tafsirEyebrow: "Tafsir",
    sunniCommentary: "Sunni Commentary",
    tafsirEmpty: "English or Arabic tafsir will appear here after you select a verse.",
    footerBuiltBy: "Built with care by Ahmed Aldulaimi.",
    footerLinkedIn: "Connect on LinkedIn",
    footerNetwork: "YouOOO Network",
    day: "Day",
    night: "Night",
    pageLabel: "Page {page}",
    pageMeta: "Page {page}",
    loadingPage: "Loading page {page}...",
    noVersesReturned: "No verses were returned for this page.",
    mixedPage: "Mixed page",
    selectedTafsir: "Selected tafsir",
    unknownReciter: "Unknown reciter",
    juzzOption: "Juz {juz} - pages {start}-{end}",
    translationUnavailable: "Translation unavailable for this verse in the selected language.",
    tafsirUnavailable: "Tafsir unavailable for this verse from the selected Sunni source.",
    loadingTafsir: "Loading tafsir...",
    noWordTranslation: "No word translation",
    followingFullSurah: "Following full surah: {verseKey} on page {page}",
    fullSurahFollowFailed: "Still playing full surah. The next page could not load automatically.",
    pressPlayToContinue: "Press play in the audio player to continue playback.",
    audioUnavailable: "Audio is not available for {verseKey}.",
    audioUnavailableThisAyah: "Audio is not available for this ayah.",
    playingAyah: "Playing {verseKey}",
    readyToPlayAyah: "Ready to play {verseKey}",
    tafsirLoadFailed: "Tafsir could not be loaded right now. Please try another ayah or reload the page.",
    contentLoadFailed:
      "I could not load Quran content right now. The public API may be unavailable or rate-limiting this request.",
    verseDetailsUnavailable: "Verse details unavailable.",
    selectSurahFirst: "Select a surah or ayah first to play the full surah.",
    playingFullSurah: "Playing full surah: {surah}",
    fullSurahUnavailable: "Full surah playback is unavailable for this reciter right now.",
    couldNotFindAyah: "Could not find ayah {verseKey}.",
    searchHelp: "Search by surah name, page number, or ayah like 2:255.",
    loadingQuranResources: "Loading Quran resources...",
    defaultReciter: "Default reciter: {reciter}",
    readerInitFailed:
      "This reader could not initialize. The Quran data service may require access that is unavailable in this environment.",
    finishedPagePlayback: "Finished page playback.",
    fullScreenMushafMode: "Full Screen Mushaf Listening Mode",
    quranReadingMode: "Quran Reading Mode",
    play: "Play",
    pause: "Pause",
    previousAyah: "Previous ayah",
    nextAyah: "Next ayah",
    exitFullScreen: "Exit full screen",
    ayahProgress: "Ayah {current} of {total}",
    english: "English",
    arabic: "العربية",
  },
  arabic: {
    networkLink: "المزيد من YouOOO",
    salahLink: "تعلم الوضوء والصلاة للأطفال",
    settingsLabel: "الإعدادات",
    studyPanelTitle: "الترجمة والتفسير",
    readFullTafsir: "اقرأ التفسير كاملاً",
    collapseTafsir: "عرض أقل",
    resumeText: "مرحباً بعودتك — نكمل من {verse}.",
    startOver: "ابدأ من الفاتحة",
    heroEyebrow: "تجربة قراءة القرآن",
    heroTitle: "اقرأ القرآن أونلاين مع الترجمة والتفسير والصوت ومعاني الكلمات",
    heroText:
      "قارئ قرآن مجاني لغير الناطقين بالعربية. اقرأ واستمع وافهم القرآن بلغات متعددة مع التفسير والتلاوة ومعاني الكلمات.",
    heroChipReadingTitle: "وضع القراءة",
    heroChipReadingText: "تدفق صفحات المصحف مع الانتقال بين السور",
    heroChipWordTitle: "مساعدة الكلمات",
    heroChipWordText: "اضغط أو مرر على الكلمات العربية لرؤية المعنى",
    heroChipTafsirTitle: "التفسير",
    heroChipTafsirText: "لوحة تفسير سني بالإنجليزية أو العربية",
    introEyebrow: "افهم القرآن",
    introTitle: "اقرأ القرآن أونلاين مع الترجمة والتفسير والصوت ومعاني الكلمات.",
    introBody1:
      "تم بناء Quran YouOOO لمن يريد قراءة القرآن أونلاين بالنص العربي والترجمة ومعاني الكلمات والتلاوة والتفسير السني في مكان واحد بسيط.",
    introBody2:
      "وهو مفيد خصوصًا لغير الناطقين بالعربية، والمسلمين الجدد، والعائدين للإسلام، والأطفال الذين يكبرون في الخارج، ولكل من يريد تعلم العربية القرآنية أثناء القراءة.",
    introBody3:
      "استخدم هذا القارئ للاستماع إلى التلاوة، والتنقل بين صفحات المصحف، واختيار لغة الترجمة، ودراسة الآيات المختارة مع ملاحظات التفسير. الهدف هو جعل دراسة القرآن أسهل دون الحاجة إلى التنقل بين أدوات كثيرة.",
    introTag1: "قراءة القرآن أونلاين",
    introTag2: "القرآن كلمة بكلمة",
    introTag3: "ترجمة القرآن وتفسيره",
    introTag4: "الاستماع إلى التلاوة",
    controlsEyebrow: "التحكم",
    readerSetup: "إعداد القارئ",
    interfaceLanguage: "لغة الواجهة",
    surahLabel: "السورة",
    pageField: "الصفحة",
    prev: "السابق",
    next: "التالي",
    translationLanguage: "لغة الترجمة",
    reciterLabel: "القارئ",
    tafsirLanguage: "لغة التفسير",
    englishTafsir: "تفسير إنجليزي",
    arabicTafsir: "تفسير عربي",
    juzLabel: "الجزء",
    searchLabel: "ابحث عن سورة / آية",
    searchPlaceholder: "الفاتحة، 2:255، الصفحة 10",
    go: "اذهب",
    readingOptions: "خيارات القراءة",
    memorization: "الحفظ",
    repeatAyahOn: "تكرار الآية: تشغيل",
    repeatAyahOff: "تكرار الآية: إيقاف",
    shareLabel: "مشاركة",
    copySelectedVerseLink: "نسخ رابط الآية المختارة",
    copied: "تم النسخ",
    linkReady: "الرابط جاهز في شريط العنوان",
    readingSurface: "مساحة القراءة",
    arabicText: "النص العربي",
    playSelectedAyah: "تشغيل الآية",
    playPageAyahByAyah: "تشغيل الصفحة",
    playFullSurah: "تشغيل السورة",
    fullScreenReadingMode: "ملء الشاشة",
    loadingQuranContent: "جارٍ تحميل محتوى القرآن...",
    loadingChapterData: "جارٍ تحميل بيانات السورة...",
    sunniTafsir: "تفسير سني",
    lookingForIbnKathir: "جارٍ البحث عن ابن كثير...",
    recitationEyebrow: "التلاوة",
    makkahImamDefault: "إمام مكة الافتراضي",
    audioPanelCopy:
      "اضغط على أي آية مرة واحدة لبدء التلاوة فورًا، أو شغّل الصفحة آية بآية، أو انتقل إلى تشغيل السورة كاملة.",
    audioCaptionStart: "اضغط على أي آية مرة واحدة لبدء التشغيل.",
    selectedVerseEyebrow: "الآية المختارة",
    translationHeading: "الترجمة",
    selectedVerseEmpty: "اضغط على أي آية لتحميل ترجمتها وتفسيرها.",
    tafsirEyebrow: "التفسير",
    sunniCommentary: "شرح سني",
    tafsirEmpty: "سيظهر التفسير الإنجليزي أو العربي هنا بعد اختيار آية.",
    footerBuiltBy: "تم البناء بعناية بواسطة أحمد الدليمي.",
    footerLinkedIn: "تواصل على لينكدإن",
    footerNetwork: "شبكة YouOOO",
    day: "نهاري",
    night: "ليلي",
    pageLabel: "الصفحة {page}",
    pageMeta: "الصفحة {page}",
    loadingPage: "جارٍ تحميل الصفحة {page}...",
    noVersesReturned: "لم يتم إرجاع آيات لهذه الصفحة.",
    mixedPage: "صفحة مختلطة",
    selectedTafsir: "التفسير المختار",
    unknownReciter: "قارئ غير معروف",
    juzzOption: "الجزء {juz} - الصفحات {start}-{end}",
    translationUnavailable: "الترجمة غير متاحة لهذه الآية باللغة المختارة.",
    tafsirUnavailable: "التفسير غير متاح لهذه الآية من المصدر السني المختار.",
    loadingTafsir: "جارٍ تحميل التفسير...",
    noWordTranslation: "لا توجد ترجمة للكلمة",
    followingFullSurah: "متابعة السورة الكاملة: {verseKey} في الصفحة {page}",
    fullSurahFollowFailed: "ما زالت السورة الكاملة تعمل. تعذر تحميل الصفحة التالية تلقائيًا.",
    pressPlayToContinue: "اضغط تشغيل في مشغل الصوت لمتابعة التشغيل.",
    audioUnavailable: "الصوت غير متاح لـ {verseKey}.",
    audioUnavailableThisAyah: "الصوت غير متاح لهذه الآية.",
    playingAyah: "جارٍ تشغيل {verseKey}",
    readyToPlayAyah: "جاهز لتشغيل {verseKey}",
    tafsirLoadFailed: "تعذر تحميل التفسير الآن. جرّب آية أخرى أو أعد تحميل الصفحة.",
    contentLoadFailed:
      "تعذر تحميل محتوى القرآن الآن. قد تكون الواجهة العامة للخدمة غير متاحة أو تفرض قيودًا على الطلبات.",
    verseDetailsUnavailable: "تفاصيل الآية غير متاحة.",
    selectSurahFirst: "اختر سورة أو آية أولًا لتشغيل السورة كاملة.",
    playingFullSurah: "جارٍ تشغيل السورة كاملة: {surah}",
    fullSurahUnavailable: "تشغيل السورة كاملة غير متاح مع هذا القارئ الآن.",
    couldNotFindAyah: "تعذر العثور على الآية {verseKey}.",
    searchHelp: "ابحث باسم السورة أو رقم الصفحة أو آية مثل 2:255.",
    loadingQuranResources: "جارٍ تحميل موارد القرآن...",
    defaultReciter: "القارئ الافتراضي: {reciter}",
    readerInitFailed:
      "تعذر تهيئة هذا القارئ. قد تحتاج خدمة بيانات القرآن إلى وصول غير متاح في هذه البيئة.",
    finishedPagePlayback: "اكتمل تشغيل الصفحة.",
    fullScreenMushafMode: "وضع المصحف بملء الشاشة",
    quranReadingMode: "وضع قراءة القرآن",
    play: "تشغيل",
    pause: "إيقاف",
    previousAyah: "الآية السابقة",
    nextAyah: "الآية التالية",
    exitFullScreen: "الخروج من ملء الشاشة",
    ayahProgress: "الآية {current} من {total}",
    english: "English",
    arabic: "العربية",
  },
};

const state = {
  chapters: [],
  translations: [],
  recitations: [],
  tafsirs: [],
  currentPage: 1,
  selectedVerseKey: null,
  selectedLanguageCode: "english",
  selectedTranslationId: null,
  selectedReciterId: null,
  selectedTafsirId: null,
  selectedTafsirLanguage: "english",
  verses: [],
  tafsirByVerseKey: {},
  surahAudioByKey: {},
  settings: {
    fontScale: 1,
    theme: "light",
    repeatVerse: false,
    uiLanguage: "english",
  },
  playback: {
    mode: "idle",
    queue: [],
    queueIndex: -1,
    activeVerseKey: null,
    activeWordIndex: -1,
    wordTimings: [],
    surahTimestamps: [],
    followRequestId: 0,
    requestedVerseKey: null,
    focusedSurahVerseKey: null,
  },
  fullScreen: {
    isOpen: false,
    chapterId: null,
    versesByChapter: {},
  },
};

function loadSavedState() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch (error) {
    return {};
  }
}

// ?season=2027: the first visit of a new season starts again from Al-Fatiha; later visits continue.
function startListenSeason() {
  const season = new URLSearchParams(window.location.search).get("season");
  if (!LISTEN_MODE || !season) return;
  try {
    if (localStorage.getItem(`${LISTEN_KEY}-season`) !== season) {
      localStorage.setItem(LISTEN_KEY, "1:1");
      localStorage.setItem(`${LISTEN_KEY}-season`, season);
    }
  } catch (error) { /* storage off */ }
}
startListenSeason();

function getListenPosition() {
  let saved = null;
  try { saved = localStorage.getItem(LISTEN_KEY); } catch (error) { /* storage off */ }
  return /^\d{1,3}:\d{1,3}$/.test(saved || "") ? saved : "1:1";
}

function setListenPosition(verseKey) {
  try { localStorage.setItem(LISTEN_KEY, verseKey); } catch (error) { /* storage off */ }
}

function saveReaderState() {
  if (LISTEN_MODE) return;
  const payload = {
    page: state.currentPage,
    selectedVerseKey: state.selectedVerseKey,
    language: state.selectedLanguageCode,
    reciterId: state.selectedReciterId,
    tafsirLanguage: state.selectedTafsirLanguage,
    settings: state.settings,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

function getInitialTarget() {
  const params = new URLSearchParams(window.location.search);
  const saved = loadSavedState();
  const surah = Number(params.get("surah") || params.get("chapter"));
  const ayah = Number(params.get("ayah") || params.get("verse"));
  const page = Number(params.get("page"));

  if (LISTEN_MODE) {
    return { verseKey: getListenPosition() };
  }

  if (surah && ayah) {
    return { verseKey: `${surah}:${ayah}` };
  }

  if (page) {
    return { page: Math.max(1, Math.min(604, page)) };
  }

  if (saved.selectedVerseKey) {
    return { verseKey: saved.selectedVerseKey };
  }

  if (saved.page) {
    return { page: Math.max(1, Math.min(604, Number(saved.page) || 1)) };
  }

  return { page: 1 };
}

function applySavedPreferences() {
  const saved = loadSavedState();
  if (!saved.settings && window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
    state.settings.theme = "dark";
  }
  if (saved.language) {
    state.selectedLanguageCode = saved.language;
  }
  if (saved.reciterId) {
    state.selectedReciterId = Number(saved.reciterId);
  }
  if (saved.tafsirLanguage) {
    state.selectedTafsirLanguage = saved.tafsirLanguage;
  }
  if (saved.settings) {
    state.settings = {
      ...state.settings,
      ...saved.settings,
      fontScale: Number(saved.settings.fontScale) || 1,
      theme: saved.settings.theme === "dark" ? "dark" : "light",
      repeatVerse: Boolean(saved.settings.repeatVerse),
      uiLanguage: saved.settings.uiLanguage === "arabic" ? "arabic" : "english",
    };
  }
  if (LISTEN_MODE) {
    const reciter = Number(new URLSearchParams(window.location.search).get("reciter"));
    if (reciter) state.selectedReciterId = reciter;
    state.settings.repeatVerse = false;
  }
}

function t(key, vars = {}) {
  const uiLanguage = state.settings.uiLanguage === "arabic" ? "arabic" : "english";
  const template = UI_TRANSLATIONS[uiLanguage]?.[key] || UI_TRANSLATIONS.english[key] || key;
  return Object.entries(vars).reduce(
    (value, [name, replacement]) => value.replaceAll(`{${name}}`, String(replacement)),
    template
  );
}

function applyUiTranslations() {
  document.body.dataset.uiLanguage = state.settings.uiLanguage;
  document.documentElement.lang = state.settings.uiLanguage === "arabic" ? "ar" : "en";

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = t(element.dataset.i18n);
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    element.setAttribute("placeholder", t(element.dataset.i18nPlaceholder));
  });

  if (uiLanguageSelect) {
    uiLanguageSelect.value = state.settings.uiLanguage;
    const englishOption = uiLanguageSelect.querySelector('option[value="english"]');
    const arabicOption = uiLanguageSelect.querySelector('option[value="arabic"]');
    if (englishOption) englishOption.textContent = t("english");
    if (arabicOption) arabicOption.textContent = t("arabic");
  }

  if (openFullscreenReadingButton) openFullscreenReadingButton.textContent = t("fullScreenReadingMode");
  if (mushafPlayToggleButton) mushafPlayToggleButton.textContent = audioPlayer?.paused ? t("play") : t("pause");
  if (mushafPrevAyahButton) mushafPrevAyahButton.textContent = t("previousAyah");
  if (mushafNextAyahButton) mushafNextAyahButton.textContent = t("nextAyah");
  if (mushafExitButton) mushafExitButton.textContent = t("exitFullScreen");
  if (mushafRepeatToggleButton) mushafRepeatToggleButton.textContent = state.settings.repeatVerse ? t("repeatAyahOn") : t("repeatAyahOff");
  if (mushafOverlay && state.fullScreen.isOpen) {
    updateMushafOverlayHeader();
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

async function fetchJson(path) {
  const response = await fetch(`${API_BASE}${path}`);
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return response.json();
}

function setLoading(isLoading, message = t("loadingQuranContent")) {
  loadingEl.hidden = !isLoading;
  loadingEl.textContent = message;
}

function setError(message = "") {
  errorEl.hidden = !message;
  errorEl.textContent = message;
}

function getApiLanguageCode(languageName) {
  const normalized = String(languageName || "").trim().toLowerCase();
  if (!normalized) {
    return "en";
  }
  if (LANGUAGE_CODES[normalized]) {
    return LANGUAGE_CODES[normalized];
  }
  return normalized.slice(0, 2);
}

function getAudioUrl(audio) {
  const candidate = typeof audio === "string" ? audio : audio?.url || audio?.audio_url;
  if (!candidate) {
    return "";
  }
  return candidate.startsWith("http") ? candidate : `${AUDIO_CDN_BASE}${candidate}`;
}

function getChapterForPage(page) {
  return state.chapters.find((chapter) => {
    const [from, to] = chapter.pages || [];
    return page >= from && page <= to;
  });
}

function getSelectedChapter() {
  if (state.selectedVerseKey) {
    const chapterId = Number(String(state.selectedVerseKey).split(":")[0]);
    return state.chapters.find((chapter) => chapter.id === chapterId);
  }
  return state.chapters.find((chapter) => chapter.id === Number(chapterSelect.value)) || getChapterForPage(state.currentPage);
}

function getChapterById(chapterId) {
  return state.chapters.find((chapter) => chapter.id === Number(chapterId)) || null;
}

function getSelectedReciter() {
  return state.recitations.find((reciter) => reciter.id === Number(state.selectedReciterId)) || null;
}

function getCurrentVerseKeyForOverlay() {
  return state.playback.activeVerseKey || state.selectedVerseKey || state.fullScreen.versesByChapter[state.fullScreen.chapterId]?.[0]?.verse_key || null;
}

function isOverlayChapterActive() {
  if (!state.fullScreen.chapterId) {
    return false;
  }
  const activeVerseKey = getCurrentVerseKeyForOverlay();
  return Number(String(activeVerseKey || "").split(":")[0]) === Number(state.fullScreen.chapterId);
}

function getPlayableWords(verse) {
  return (verse?.words || []).filter((word) => word.char_type_name !== "end");
}

function getVerseByKey(verseKey) {
  return state.verses.find((verse) => verse.verse_key === verseKey) || null;
}

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9: ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getJuzForPage(page) {
  const pageNumber = Number(page) || 1;
  let activeJuz = 1;
  JUZ_PAGE_STARTS.forEach((startPage, index) => {
    if (pageNumber >= startPage) {
      activeJuz = index + 1;
    }
  });
  return activeJuz;
}

function updateJuzSelect() {
  if (juzSelect.value !== String(getJuzForPage(state.currentPage))) {
    juzSelect.value = String(getJuzForPage(state.currentPage));
  }
}

function applyReaderSettings(options = {}) {
  const { persist = true } = options;
  const fontScale = Math.max(MIN_FONT_SCALE, Math.min(MAX_FONT_SCALE, Number(state.settings.fontScale) || 1));
  state.settings.fontScale = fontScale;
  document.documentElement.style.setProperty("--arabic-scale", fontScale.toFixed(2));
  document.body.dataset.theme = state.settings.theme === "dark" ? "dark" : "light";
  applyUiTranslations();
  themeToggleButton.textContent = state.settings.theme === "dark" ? t("day") : t("night");
  repeatToggleButton.textContent = state.settings.repeatVerse ? t("repeatAyahOn") : t("repeatAyahOff");
  repeatToggleButton.setAttribute("aria-pressed", String(state.settings.repeatVerse));
  if (persist) {
    saveReaderState();
  }
}

function updateVerseUrl(verseKey = state.selectedVerseKey) {
  if (LISTEN_MODE || !verseKey) {
    return;
  }
  const [surah, ayah] = String(verseKey).split(":");
  if (!surah || !ayah) {
    return;
  }
  const nextUrl = `${window.location.pathname}?surah=${encodeURIComponent(surah)}&ayah=${encodeURIComponent(ayah)}`;
  window.history.replaceState({}, "", nextUrl);
}

function hideTooltip() {
  tooltip.hidden = true;
}

function showWordTooltip(word, clientX, clientY) {
  const translation = word.dataset.tooltip;
  const transliteration = word.dataset.transliteration;
  tooltip.innerHTML = `<strong>${translation}</strong>${transliteration ? `<br>${transliteration}` : ""}`;
  tooltip.hidden = false;

  const x = Math.min(window.innerWidth - 280, Math.max(12, clientX + 14));
  const y = Math.min(window.innerHeight - 110, Math.max(12, clientY + 14));
  tooltip.style.left = `${x}px`;
  tooltip.style.top = `${y}px`;
}

async function fetchVerseByKey(verseKey) {
  const params = new URLSearchParams({
    words: "true",
    language: getApiLanguageCode(state.selectedLanguageCode),
    translations: String(state.selectedTranslationId),
    audio: String(state.selectedReciterId),
    fields: "text_uthmani,verse_key,page_number",
    word_fields: "text_uthmani",
  });

  const result = await fetchJson(`/verses/by_key/${verseKey}?${params.toString()}`);
  return result.verse || null;
}

function chooseTranslation(languageCode) {
  const normalized = languageCode.toLowerCase();
  const exact = state.translations.find((resource) => resource.language_name?.toLowerCase() === normalized);
  if (exact) {
    return exact;
  }
  return state.translations.find((resource) => resource.language_name?.toLowerCase().startsWith(normalized));
}

function chooseReciter() {
  const blockedPatterns = [/mahmoud khalil al-husary/i, /mohamed al-tablawi/i];
  const preferredPatterns = [/muaiq/i, /muaiql/i, /maher/i, /sudais/i, /haram/i, /makk/i];
  return (
    state.recitations.find((reciter) => {
      const label = `${reciter.reciter_name || ""} ${reciter.style || ""}`;
      return !blockedPatterns.some((pattern) => pattern.test(label)) &&
        preferredPatterns.some((pattern) => pattern.test(label));
    }) || state.recitations[0]
  );
}

function chooseSunniTafsir(language = state.selectedTafsirLanguage) {
  const normalizedLanguage = language.toLowerCase();
  const tafsirs = state.tafsirs.filter((tafsir) => tafsir.language_name?.toLowerCase() === normalizedLanguage);
  const preferredPatterns =
    normalizedLanguage === "arabic"
      ? [/muyassar/i, /ميسر/i, /ibn kathir/i, /katheer/i, /ابن كثير/i, /sa'?di/i, /السعدي/i, /tabari/i, /طبري/i]
      : [/ibn kathir/i, /katheer/i, /saadi/i, /tabari/i];

  return (
    tafsirs.find((tafsir) =>
      preferredPatterns.some((pattern) => pattern.test(tafsir.name || tafsir.translated_name?.name || ""))
    ) || tafsirs[0] || state.tafsirs[0]
  );
}

function updateTafsirLabels(tafsir) {
  const languageLabel = state.selectedTafsirLanguage === "arabic" ? t("arabicTafsir") : t("englishTafsir");
  tafsirLabel.textContent = languageLabel;
  tafsirSourceLabel.textContent = tafsir?.name || tafsir?.translated_name?.name || t("selectedTafsir");
  tafsirContentEl.classList.toggle("is-arabic", state.selectedTafsirLanguage === "arabic");
}

function fillChapterSelect() {
  chapterSelect.innerHTML = state.chapters
    .map(
      (chapter) =>
        `<option value="${chapter.id}">${chapter.id}. ${escapeHtml(chapter.name_simple)} - ${escapeHtml(
          chapter.name_arabic
        )}</option>`
    )
    .join("");
}

function fillLanguageSelect() {
  const seen = new Set();
  const languages = state.translations
    .map((resource) => ({
      code: resource.language_name?.toLowerCase() || "",
      label: resource.language_name || "Unknown",
    }))
    .filter((language) => {
      if (!language.code || seen.has(language.code)) {
        return false;
      }
      seen.add(language.code);
      return true;
    })
    .sort((left, right) => left.label.localeCompare(right.label));

  languageSelect.innerHTML = languages
    .map((language) => `<option value="${escapeHtml(language.code)}">${escapeHtml(language.label)}</option>`)
    .join("");

  if (languages.some((language) => language.code === state.selectedLanguageCode)) {
    languageSelect.value = state.selectedLanguageCode;
  } else if (languages.some((language) => language.code === "english")) {
    languageSelect.value = "english";
    state.selectedLanguageCode = "english";
  }
}

function fillReciterSelect() {
  const availableRecitations = state.recitations.filter((reciter) => {
    const label = `${reciter.reciter_name || ""} ${reciter.style || ""}`;
    return !/mahmoud khalil al-husary/i.test(label) && !/mohamed al-tablawi/i.test(label);
  });

  if (!availableRecitations.some((reciter) => reciter.id === state.selectedReciterId)) {
    state.selectedReciterId = availableRecitations[0]?.id || null;
  }

  reciterSelect.innerHTML = availableRecitations
    .map(
      (reciter) =>
        `<option value="${reciter.id}">${escapeHtml(reciter.reciter_name || t("unknownReciter"))}</option>`
    )
    .join("");

  if (state.selectedReciterId) {
    reciterSelect.value = String(state.selectedReciterId);
  }
}

function fillJuzSelect() {
  juzSelect.innerHTML = JUZ_PAGE_STARTS.map((startPage, index) => {
    const juzNumber = index + 1;
    const endPage = JUZ_PAGE_STARTS[index + 1] ? JUZ_PAGE_STARTS[index + 1] - 1 : 604;
    return `<option value="${juzNumber}">${escapeHtml(t("juzzOption", { juz: juzNumber, start: startPage, end: endPage }))}</option>`;
  }).join("");
  updateJuzSelect();
}

function fillTafsirLanguageSelect() {
  const availableLanguages = new Set(state.tafsirs.map((tafsir) => tafsir.language_name?.toLowerCase()).filter(Boolean));
  const options = [
    { value: "english", label: t("englishTafsir") },
    { value: "arabic", label: t("arabicTafsir") },
  ].filter((option) => availableLanguages.has(option.value));

  tafsirLanguageSelect.innerHTML = options
    .map((option) => `<option value="${option.value}">${option.label}</option>`)
    .join("");

  if (!options.some((option) => option.value === state.selectedTafsirLanguage)) {
    state.selectedTafsirLanguage = options[0]?.value || "english";
  }
  tafsirLanguageSelect.value = state.selectedTafsirLanguage;
}

async function fetchChapterVerses(chapterId) {
  const params = new URLSearchParams({
    words: "true",
    language: getApiLanguageCode(state.selectedLanguageCode),
    translations: String(state.selectedTranslationId),
    audio: String(state.selectedReciterId),
    per_page: "300",
    fields: "text_uthmani,verse_key,page_number",
    word_fields: "text_uthmani",
  });

  const result = await fetchJson(`/verses/by_chapter/${chapterId}?${params.toString()}`);
  return result.verses || [];
}

function getOverlayChapterVerses() {
  return state.fullScreen.versesByChapter[state.fullScreen.chapterId] || [];
}

function updateMushafOverlayHeader() {
  if (!mushafOverlay) {
    return;
  }

  const chapter = getChapterById(state.fullScreen.chapterId) || getSelectedChapter();
  const reciter = getSelectedReciter();
  const verses = getOverlayChapterVerses();
  const activeVerseKey = getCurrentVerseKeyForOverlay();
  const activeIndex = Math.max(verses.findIndex((verse) => verse.verse_key === activeVerseKey), 0);

  mushafTitle.textContent = chapter
    ? `${chapter.id}. ${chapter.name_simple} - ${chapter.name_arabic}`
    : t("quranReadingMode");
  if (mushafPageSurahLabel) {
    mushafPageSurahLabel.textContent = chapter
      ? `${chapter.name_simple} - ${chapter.name_arabic}`
      : t("quranReadingMode");
  }
  if (mushafPageFooterLabel) {
    mushafPageFooterLabel.textContent = chapter
      ? `${t("pageLabel", { page: state.currentPage })} · ${chapter.name_simple}`
      : t("quranReadingMode");
  }
  mushafReciterLabel.textContent = reciter?.reciter_name || t("unknownReciter");
  mushafProgressLabel.textContent = t("ayahProgress", { current: verses.length ? activeIndex + 1 : 0, total: verses.length || 0 });
  mushafPlayToggleButton.textContent = audioPlayer.paused ? t("play") : t("pause");
  mushafRepeatToggleButton.textContent = state.settings.repeatVerse ? t("repeatAyahOn") : t("repeatAyahOff");
}

function renderMushafOverlayVerses() {
  if (!mushafVersesContainer) {
    return;
  }

  const verses = getOverlayChapterVerses();
  mushafVersesContainer.innerHTML = verses
    .map((verse) => {
      const words = getPlayableWords(verse)
        .map(
          (word, index) => `
            <span
              class="mushaf-word"
              data-mushaf-verse-key="${escapeHtml(verse.verse_key)}"
              data-mushaf-word-index="${index}"
            >${escapeHtml(word.text_uthmani || word.text || "")}</span>
          `
        )
        .join(" ");

      return `
        <article class="mushaf-ayah" data-mushaf-verse-key="${escapeHtml(verse.verse_key)}">
          <div class="mushaf-ayah-meta">
            <span>${escapeHtml(verse.verse_key)}</span>
            <span>${escapeHtml(t("pageMeta", { page: verse.page_number || state.currentPage }))}</span>
          </div>
          <div class="mushaf-ayah-arabic">${words}</div>
          <div class="mushaf-ayah-translation">${verse.translations?.[0]?.text || ""}</div>
        </article>
      `;
    })
    .join("");

  mushafVersesContainer.querySelectorAll(".mushaf-ayah").forEach((ayahEl) => {
    ayahEl.addEventListener("click", () => {
      const verseKey = ayahEl.dataset.mushafVerseKey;
      if (!verseKey) {
        return;
      }
      state.playback.mode = "verse";
      selectVerse(verseKey, { autoplay: true });
      syncMushafPlaybackState();
    });
  });

  syncMushafPlaybackState();
}

function syncMushafPlaybackState() {
  if (!mushafOverlay || !state.fullScreen.isOpen) {
    return;
  }

  const selectedVerseKey = state.selectedVerseKey;
  const activeVerseKey = state.playback.activeVerseKey;
  const activeWordIndex = state.playback.activeWordIndex;

  mushafVersesContainer.querySelectorAll(".mushaf-ayah").forEach((ayahEl) => {
    ayahEl.classList.toggle("is-selected", ayahEl.dataset.mushafVerseKey === selectedVerseKey);
    ayahEl.classList.toggle("is-active", ayahEl.dataset.mushafVerseKey === activeVerseKey);
  });

  mushafVersesContainer.querySelectorAll(".mushaf-word.is-playing").forEach((wordEl) => {
    wordEl.classList.remove("is-playing");
  });

  if (activeVerseKey && activeWordIndex >= 0) {
    const activeWord = mushafVersesContainer.querySelector(
      `.mushaf-word[data-mushaf-verse-key="${activeVerseKey}"][data-mushaf-word-index="${activeWordIndex}"]`
    );
    if (activeWord) {
      activeWord.classList.add("is-playing");
      if (LISTEN_MODE) {
        // Follow the word, not the ayah: a long ayah can be taller than the screen.
        const box = activeWord.getBoundingClientRect();
        if (box.top < window.innerHeight * 0.25 || box.bottom > window.innerHeight * 0.75) {
          activeWord.scrollIntoView({ behavior: "auto", block: "center" });
        }
        updateMushafOverlayHeader();
        return;
      }
    }
  }

  const targetVerseKey = activeVerseKey || selectedVerseKey;
  if (targetVerseKey) {
    const activeAyah = mushafVersesContainer.querySelector(`.mushaf-ayah[data-mushaf-verse-key="${targetVerseKey}"]`);
    if (activeAyah) {
      activeAyah.scrollIntoView({ behavior: audioPlayer.paused ? "smooth" : "auto", block: "center" });
    }
  }

  updateMushafOverlayHeader();
}

async function openMushafOverlay() {
  const chapter = getSelectedChapter();
  if (!chapter) {
    return;
  }

  state.fullScreen.chapterId = chapter.id;
  state.fullScreen.isOpen = true;
  if (!(history.state && history.state.mushafOpen)) history.pushState({ mushafOpen: true }, "");
  mushafOverlay.hidden = false;
  mushafOverlay.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  mushafVersesContainer.innerHTML = `<div class="loading-state">${t("loadingChapterData")}</div>`;
  updateMushafOverlayHeader();

  if (!state.fullScreen.versesByChapter[chapter.id]) {
    try {
      state.fullScreen.versesByChapter[chapter.id] = await fetchChapterVerses(chapter.id);
    } catch (error) {
      mushafVersesContainer.innerHTML = `<div class="error-state">${t("contentLoadFailed")}</div>`;
      return;
    }
  }

  renderMushafOverlayVerses();
}

function closeMushafOverlay(fromHistory = false) {
  if (!state.fullScreen.isOpen) return;
  // Opening full screen added a history entry so the phone's back gesture can close it; remove it when closing another way.
  if (fromHistory !== true && history.state && history.state.mushafOpen) {
    history.back();
    return; // the popstate handler finishes closing
  }
  state.fullScreen.isOpen = false;
  mushafOverlay.hidden = true;
  mushafOverlay.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function getOverlayVerseIndex() {
  const verses = getOverlayChapterVerses();
  const verseKey = getCurrentVerseKeyForOverlay();
  return Math.max(verses.findIndex((verse) => verse.verse_key === verseKey), 0);
}

async function seekSurahPlaybackToVerse(verseKey) {
  const timestamp = state.playback.surahTimestamps.find((item) => item.verse_key === verseKey);
  if (!timestamp) {
    return false;
  }

  focusSurahVerse(verseKey);
  state.playback.activeVerseKey = verseKey;
  clearActiveWordHighlight();
  audioPlayer.currentTime = (timestamp.timestamp_from || 0) / 1000;
  try {
    await audioPlayer.play();
  } catch (error) {
    audioCaption.textContent = t("pressPlayToContinue");
  }
  syncMushafPlaybackState();
  return true;
}

async function stepMushafVerse(direction) {
  const verses = getOverlayChapterVerses();
  if (!verses.length) {
    return;
  }

  const nextIndex = Math.min(Math.max(getOverlayVerseIndex() + direction, 0), verses.length - 1);
  const nextVerse = verses[nextIndex];
  if (!nextVerse) {
    return;
  }

  if (state.playback.mode === "surah" && isOverlayChapterActive() && state.playback.surahTimestamps.length) {
    const moved = await seekSurahPlaybackToVerse(nextVerse.verse_key);
    if (moved) {
      return;
    }
  }

  state.playback.mode = "verse";
  selectVerse(nextVerse.verse_key, { autoplay: true });
  syncMushafPlaybackState();
}

async function toggleMushafPlayback() {
  if (audioPlayer.src && !audioPlayer.paused && isOverlayChapterActive()) {
    audioPlayer.pause();
    updateMushafOverlayHeader();
    return;
  }

  if (audioPlayer.src && audioPlayer.paused && isOverlayChapterActive()) {
    try {
      await audioPlayer.play();
    } catch (error) {
      audioCaption.textContent = t("pressPlayToContinue");
    }
    updateMushafOverlayHeader();
    return;
  }

  await playFullSurah();
  syncMushafPlaybackState();
}

function renderVerseDetails(verse, tafsirHtml) {
  const translationText =
    verse?.translations?.[0]?.text || t("translationUnavailable");

  selectedVerseEl.innerHTML = `
    <div class="selected-verse-arabic">${escapeHtml(verse?.text_uthmani || "")}</div>
    <div><strong>${escapeHtml(verse?.verse_key || "")}</strong></div>
    <div>${translationText}</div>
  `;

  tafsirContentEl.innerHTML =
    tafsirHtml || t("tafsirUnavailable");
  tafsirContentEl.classList.toggle("is-arabic", state.selectedTafsirLanguage === "arabic");
}

function renderTafsirLoading(verse) {
  renderVerseDetails(verse, t("loadingTafsir"));
}

function highlightSelectedVerse(verseKey) {
  state.selectedVerseKey = verseKey;
  document.querySelectorAll(".verse-card").forEach((card) => {
    card.classList.toggle("is-selected", card.dataset.verseKey === verseKey);
  });
  syncMushafPlaybackState();
}

function clearActiveWordHighlight() {
  state.playback.activeWordIndex = -1;
  document.querySelectorAll(".word.is-playing").forEach((word) => {
    word.classList.remove("is-playing");
  });
  syncMushafPlaybackState();
}

function setActiveWord(verseKey, wordIndex) {
  document.querySelectorAll(".word.is-playing").forEach((word) => {
    if (word.dataset.verseKey !== verseKey || Number(word.dataset.wordIndex) !== wordIndex) {
      word.classList.remove("is-playing");
    }
  });

  state.playback.activeVerseKey = verseKey;
  state.playback.activeWordIndex = wordIndex;

  const activeWord = document.querySelector(`.word[data-verse-key="${verseKey}"][data-word-index="${wordIndex}"]`);
  if (activeWord) {
    activeWord.classList.add("is-playing");
  }
  syncMushafPlaybackState();
}

function buildWordTimingsFromSegments(words, rawSegments) {
  if (!Array.isArray(rawSegments) || !rawSegments.length || !words.length) {
    return [];
  }

  const timings = [];

  rawSegments.forEach((segment) => {
    if (!Array.isArray(segment)) {
      return;
    }

    const numbers = segment.map(Number);
    if (numbers.length >= 4) {
      const fromWord = Math.max(0, numbers[0] - 1);
      const toWord = Math.min(words.length - 1, numbers[1] - 1);
      const startMs = numbers[2];
      const endMs = numbers[3];
      if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || toWord < fromWord) {
        return;
      }

      const coveredWords = toWord - fromWord + 1;
      const slice = coveredWords > 0 ? (endMs - startMs) / coveredWords : 0;
      for (let offset = 0; offset < coveredWords; offset += 1) {
        const wordIndex = fromWord + offset;
        timings.push({
          verseKey: null,
          wordIndex,
          start: (startMs + slice * offset) / 1000,
          end: (offset === coveredWords - 1 ? endMs : startMs + slice * (offset + 1)) / 1000,
        });
      }
      return;
    }

    if (numbers.length >= 3) {
      const wordIndex = numbers[0] - 1;
      const startMs = numbers[1];
      const endMs = numbers[2];
      if (!Number.isFinite(wordIndex) || !Number.isFinite(startMs) || !Number.isFinite(endMs)) {
        return;
      }
      timings.push({
        verseKey: null,
        wordIndex,
        start: startMs / 1000,
        end: endMs / 1000,
      });
    }
  });

  return timings.filter((segment) => segment.wordIndex >= 0 && segment.wordIndex < words.length);
}

function buildVerseWordTimings(verse) {
  return buildWordTimingsFromSegments(getPlayableWords(verse), verse?.audio?.segments || []);
}

function buildFallbackWordTimings(verse, durationSeconds) {
  const words = getPlayableWords(verse);
  if (!words.length || !Number.isFinite(durationSeconds) || durationSeconds <= 0) {
    return [];
  }

  const slice = durationSeconds / words.length;
  return words.map((word, index) => ({
    verseKey: verse.verse_key,
    wordIndex: index,
    start: index * slice,
    end: (index + 1) * slice,
  }));
}

function syncVerseWordTracking() {
  const verse = getVerseByKey(state.playback.activeVerseKey);
  if (!verse || !audioPlayer.src || audioPlayer.paused) {
    return;
  }

  let timings = state.playback.wordTimings;
  if (!timings.length && Number.isFinite(audioPlayer.duration) && audioPlayer.duration > 0) {
    timings = buildFallbackWordTimings(verse, audioPlayer.duration);
    state.playback.wordTimings = timings;
  }

  const currentTime = audioPlayer.currentTime;
  const activeSegment = timings.find((segment) => currentTime >= segment.start && currentTime <= segment.end);
  if (activeSegment) {
    setActiveWord(verse.verse_key, activeSegment.wordIndex);
  }
}

function focusSurahVerse(verseKey) {
  const verse = getVerseByKey(verseKey);
  if (!verse) {
    return null;
  }

  if (state.selectedVerseKey === verseKey && state.playback.focusedSurahVerseKey === verseKey) {
    return verse;
  }

  state.playback.focusedSurahVerseKey = verseKey;
  if (state.selectedVerseKey !== verseKey) {
    highlightSelectedVerse(verseKey);
  }
  state.playback.activeVerseKey = verseKey;
  renderVerseDetails(verse, state.tafsirByVerseKey[verseKey] || t("loadingTafsir"));
  loadTafsirForVerse(verseKey, verse);
  syncMushafPlaybackState();
  return verse;
}

async function followSurahVersePage(verseKey) {
  if (state.playback.requestedVerseKey === verseKey) {
    return;
  }

  const requestId = state.playback.followRequestId + 1;
  state.playback.followRequestId = requestId;
  state.playback.requestedVerseKey = verseKey;

  try {
    const verse = await fetchVerseByKey(verseKey);
    if (state.playback.mode !== "surah" || state.playback.followRequestId !== requestId || !verse?.page_number) {
      return;
    }

    await loadPage(verse.page_number, {
      preservePlayback: true,
      preferredVerseKey: verseKey,
    });

    if (state.playback.mode === "surah" && state.playback.followRequestId === requestId) {
      audioCaption.textContent = t("followingFullSurah", { verseKey, page: verse.page_number });
    }
  } catch (error) {
    if (state.playback.mode === "surah") {
      audioCaption.textContent = t("fullSurahFollowFailed");
    }
  } finally {
    if (state.playback.requestedVerseKey === verseKey) {
      state.playback.requestedVerseKey = null;
    }
  }
}

function syncSurahWordTracking() {
  const currentTimeMs = audioPlayer.currentTime * 1000;
  const verseTimestamp = state.playback.surahTimestamps.find(
    (item) => currentTimeMs >= item.timestamp_from && currentTimeMs <= item.timestamp_to
  );

  if (!verseTimestamp) {
    return;
  }

  const verse = focusSurahVerse(verseTimestamp.verse_key);
  if (!verse) {
    followSurahVersePage(verseTimestamp.verse_key);
    return;
  }

  const words = getPlayableWords(verse);
  const absoluteTimings = buildWordTimingsFromSegments(words, verseTimestamp.segments || []).map((segment) => ({
    ...segment,
    verseKey: verseTimestamp.verse_key,
  }));
  const activeSegment = absoluteTimings.find(
    (segment) => audioPlayer.currentTime >= segment.start && audioPlayer.currentTime <= segment.end
  );

  if (activeSegment) {
    setActiveWord(verseTimestamp.verse_key, activeSegment.wordIndex);
  }
}

function syncWordTracking() {
  if (state.playback.mode === "surah") {
    syncSurahWordTracking();
    return;
  }
  syncVerseWordTracking();
}

function clearPlaybackState() {
  state.playback.mode = "idle";
  state.playback.queue = [];
  state.playback.queueIndex = -1;
  state.playback.activeVerseKey = null;
  state.playback.wordTimings = [];
  state.playback.surahTimestamps = [];
  state.playback.followRequestId += 1;
  state.playback.requestedVerseKey = null;
  state.playback.focusedSurahVerseKey = null;
  clearActiveWordHighlight();
  syncMushafPlaybackState();
}

async function playAudioFromSource(sourceUrl, options = {}) {
  const { startAt = 0 } = options;

  if (!sourceUrl) {
    return false;
  }

  const shouldReload = audioPlayer.src !== sourceUrl;
  if (shouldReload) {
    audioPlayer.src = sourceUrl;
    audioPlayer.load();
  }

  if (Number.isFinite(startAt) && startAt >= 0) {
    audioPlayer.currentTime = startAt;
  }

  try {
    await audioPlayer.play();
    return true;
  } catch (error) {
    audioCaption.textContent = t("pressPlayToContinue");
    return false;
  }
}

function prepareVersePlayback(verse, options = {}) {
  const { autoplay = false } = options;
  const audioUrl = getAudioUrl(verse?.audio);

  state.playback.activeVerseKey = verse?.verse_key || null;
  state.playback.wordTimings = buildVerseWordTimings(verse).map((segment) => ({
    ...segment,
    verseKey: verse.verse_key,
  }));
  state.playback.surahTimestamps = [];
  clearActiveWordHighlight();
  syncMushafPlaybackState();

  if (!audioUrl) {
    audioCaption.textContent = verse?.verse_key
      ? t("audioUnavailable", { verseKey: verse.verse_key })
      : t("audioUnavailableThisAyah");
    return;
  }

  audioCaption.textContent = autoplay
    ? t("playingAyah", { verseKey: verse.verse_key })
    : t("readyToPlayAyah", { verseKey: verse.verse_key });
  if (autoplay) {
    playAudioFromSource(audioUrl, { startAt: 0 });
  } else if (audioPlayer.src !== audioUrl) {
    audioPlayer.src = audioUrl;
    audioPlayer.load();
  }
}

async function loadTafsirForVerse(verseKey, verse) {
  if (state.tafsirByVerseKey[verseKey]) {
    renderVerseDetails(verse, state.tafsirByVerseKey[verseKey]);
    return;
  }

  renderTafsirLoading(verse);

  try {
    const result = await fetchJson(`/tafsirs/${state.selectedTafsirId}/by_ayah/${verseKey}`);
    const tafsirHtml = result.tafsir?.text || t("tafsirUnavailable");
    state.tafsirByVerseKey[verseKey] = tafsirHtml;
    if (state.selectedVerseKey === verseKey) {
      renderVerseDetails(verse, tafsirHtml);
    }
  } catch (error) {
    const fallback = t("tafsirLoadFailed");
    state.tafsirByVerseKey[verseKey] = fallback;
    if (state.selectedVerseKey === verseKey) {
      renderVerseDetails(verse, fallback);
    }
  }
}

function selectVerse(verseKey, options = {}) {
  const { autoplay = false, keepPlaybackMode = false, preserveAudioSource = false } = options;
  const verse = getVerseByKey(verseKey);
  if (!verse) {
    return;
  }

  highlightSelectedVerse(verseKey);
  renderVerseDetails(verse, state.tafsirByVerseKey[verseKey] || t("loadingTafsir"));
  loadTafsirForVerse(verseKey, verse);

  if (!keepPlaybackMode) {
    clearPlaybackState();
  }

  if (!preserveAudioSource) {
    prepareVersePlayback(verse, { autoplay });
  }

  updateVerseUrl(verseKey);
  saveReaderState();
}

function renderVerses(options = {}) {
  const { keepPlaybackMode = false, preserveAudioSource = false, preferredVerseKey = null } = options;

  versesContainer.innerHTML = state.verses
    .map((verse) => {
      const words = getPlayableWords(verse)
        .map((word, index) => {
          const translation = word.translation?.text || t("noWordTranslation");
          return `
            <span
              class="word"
              data-verse-key="${escapeHtml(verse.verse_key)}"
              data-word-index="${index}"
              data-tooltip="${escapeHtml(translation)}"
              data-transliteration="${escapeHtml(word.transliteration?.text || "")}"
            >${escapeHtml(word.text_uthmani || word.text || "")}</span>
          `;
        })
        .join(" ");

      const translationText = verse.translations?.[0]?.text || "";

      return `
        <article class="verse-card" data-verse-key="${verse.verse_key}">
          <div class="verse-meta">
            <span>${escapeHtml(verse.verse_key)}</span>
            <span>${escapeHtml(t("pageMeta", { page: verse.page_number || state.currentPage }))}</span>
          </div>
          <div class="verse-arabic">${words}</div>
          <div class="verse-translation">${translationText}</div>
        </article>
      `;
    })
    .join("");

  document.querySelectorAll(".verse-card").forEach((card) => {
    card.addEventListener("click", () => {
      state.playback.mode = "verse";
      selectVerse(card.dataset.verseKey, { autoplay: true });
    });
  });

  document.querySelectorAll(".word").forEach((word) => {
    word.addEventListener("click", (event) => {
      event.stopPropagation();
      const verseKey = word.dataset.verseKey;
      if (verseKey) {
        selectVerse(verseKey, { keepPlaybackMode: true, preserveAudioSource: true });
      }
      showWordTooltip(word, event.clientX, event.clientY);
    });

    word.addEventListener("touchstart", (event) => {
      event.stopPropagation();
      const touch = event.touches[0];
      if (!touch) {
        return;
      }
      const verseKey = word.dataset.verseKey;
      if (verseKey) {
        selectVerse(verseKey, { keepPlaybackMode: true, preserveAudioSource: true });
      }
      showWordTooltip(word, touch.clientX, touch.clientY);
    }, { passive: true });

    word.addEventListener("mouseenter", (event) => {
      showWordTooltip(word, event.clientX, event.clientY);
    });

    word.addEventListener("mousemove", (event) => {
      showWordTooltip(word, event.clientX, event.clientY);
    });

    word.addEventListener("mouseleave", hideTooltip);
  });

  if (state.verses[0]) {
    const preferredVerse = preferredVerseKey ? getVerseByKey(preferredVerseKey) : null;
    const selectedVerse = state.selectedVerseKey ? getVerseByKey(state.selectedVerseKey) : null;
    const verseKey = preferredVerse?.verse_key || selectedVerse?.verse_key || state.verses[0].verse_key;
    selectVerse(verseKey, { keepPlaybackMode, preserveAudioSource });
  }
}

function foldPreviousSurah(chapterId) {
  const startCard = versesContainer.querySelector(`.verse-card[data-verse-key="${chapterId}:1"]`);
  if (!startCard) return;
  const before = [];
  for (let el = startCard.previousElementSibling; el; el = el.previousElementSibling) before.unshift(el);
  const hidden = before.filter((el) => el.classList.contains("verse-card"));
  if (!hidden.length) return;
  before.forEach((el) => { el.hidden = true; });
  const prev = getChapterById(Number(hidden[0].dataset.verseKey.split(":")[0]));
  const first = hidden[0].dataset.verseKey.split(":")[1], last = hidden[hidden.length - 1].dataset.verseKey.split(":")[1];
  const isArabic = state.settings?.uiLanguage === "arabic";
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "prev-surah-toggle";
  btn.textContent = isArabic
    ? `▲ عرض نهاية سورة ${prev?.name_arabic || ""} (${first}–${last}) في أعلى هذه الصفحة`
    : `▲ Show the end of ${prev?.name_simple || "the previous surah"} (ayahs ${first}–${last}) at the top of this page`;
  btn.addEventListener("click", () => { before.forEach((el) => { el.hidden = false; }); btn.remove(); });
  versesContainer.insertBefore(btn, startCard);
  window.scrollTo({ top: Math.max(0, versesContainer.getBoundingClientRect().top + window.scrollY - 120), behavior: "auto" });
}

async function loadPage(page, options = {}) {
  const { preservePlayback = false, preferredVerseKey = null, chapterId = null } = options;
  state.currentPage = Math.max(1, Math.min(604, Number(page) || 1));
  state.tafsirByVerseKey = {};
  pageInput.value = String(state.currentPage);
  pageLabel.textContent = t("pageLabel", { page: state.currentPage });
  setError("");
  setLoading(true, t("loadingPage", { page: state.currentPage }));
  if (!preservePlayback) {
    clearPlaybackState();
  }

  try {
    const params = new URLSearchParams({
      words: "true",
      language: getApiLanguageCode(state.selectedLanguageCode),
      translations: String(state.selectedTranslationId),
      audio: String(state.selectedReciterId),
      per_page: "50",
      fields: "text_uthmani,verse_key,page_number",
      word_fields: "text_uthmani",
    });

    const result = await fetchJson(`/verses/by_page/${state.currentPage}?${params.toString()}`);
    state.verses = result.verses || [];

    if (!state.verses.length) {
      throw new Error(t("noVersesReturned"));
    }

    // A page can hold the end of one surah and the start of the next (e.g. page 293: Al-Isra 105-111, then Al-Kahf).
    // When a surah was chosen, keep that surah instead of the first one on the page.
    const wantedChapterId = chapterId || (preferredVerseKey ? Number(String(preferredVerseKey).split(":")[0]) : null);
    const chapter = (wantedChapterId && getChapterById(wantedChapterId)) || getChapterForPage(state.currentPage);
    if (chapter) {
      chapterLabel.textContent = `${chapter.id}. ${chapter.name_simple} (${chapter.name_arabic})`;
      chapterSelect.value = String(chapter.id);
    } else {
      chapterLabel.textContent = t("mixedPage");
    }
    updateJuzSelect();

    renderVerses({
      keepPlaybackMode: preservePlayback,
      preserveAudioSource: preservePlayback,
      preferredVerseKey,
    });
    if (!preservePlayback) {
      primeSelectedChapterAudio();
    }
    // Opening a surah: fold away the end of the previous surah so the page starts with the surah that was chosen.
    const startsSurah = chapterId || (preferredVerseKey && /:1$/.test(String(preferredVerseKey)) ? wantedChapterId : null);
    if (startsSurah) foldPreviousSurah(startsSurah);
    saveReaderState();
  } catch (error) {
    setError(
      t("contentLoadFailed")
    );
    versesContainer.innerHTML = "";
    selectedVerseEl.textContent = t("verseDetailsUnavailable");
    tafsirContentEl.textContent = t("tafsirUnavailable");
  } finally {
    setLoading(false);
  }
}

function playSelectedVerse() {
  const verse = getVerseByKey(state.selectedVerseKey) || state.verses[0];
  if (!verse) {
    return;
  }

  state.playback.mode = "verse";
  selectVerse(verse.verse_key, { autoplay: true });
}

function playCurrentPageVerseByVerse() {
  if (!state.verses.length) {
    return;
  }

  const startIndex = Math.max(
    state.verses.findIndex((verse) => verse.verse_key === state.selectedVerseKey),
    0
  );

  state.playback.mode = "page";
  state.playback.queue = state.verses.slice(startIndex).map((verse) => verse.verse_key);
  state.playback.queueIndex = 0;

  const firstVerseKey = state.playback.queue[0];
  if (firstVerseKey) {
    selectVerse(firstVerseKey, { autoplay: true, keepPlaybackMode: true });
  }
}

async function primeSelectedChapterAudio() {
  const chapter = getSelectedChapter();
  if (!chapter || !state.selectedReciterId) {
    return;
  }

  const cacheKey = `${state.selectedReciterId}:${chapter.id}`;
  if (cacheKey in state.surahAudioByKey) {
    return;
  }

  try {
    const result = await fetchJson(`/chapter_recitations/${state.selectedReciterId}/${chapter.id}?segments=true`);
    state.surahAudioByKey[cacheKey] = result.audio_file || null;
  } catch (error) {
    state.surahAudioByKey[cacheKey] = null;
  }
}
async function playFullSurah(startVerseKey) {
  const chapter = getSelectedChapter();
  if (!chapter || !state.selectedReciterId) {
    audioCaption.textContent = t("selectSurahFirst");
    return;
  }

  clearPlaybackState();
  state.playback.mode = "surah";

  const cacheKey = `${state.selectedReciterId}:${chapter.id}`;
  try {
    let chapterAudio = state.surahAudioByKey[cacheKey];
    if (!chapterAudio) {
      const result = await fetchJson(`/chapter_recitations/${state.selectedReciterId}/${chapter.id}?segments=true`);
      chapterAudio = result.audio_file || null;
      state.surahAudioByKey[cacheKey] = chapterAudio;
    }

    const audioUrl = getAudioUrl(chapterAudio);
    if (!audioUrl) {
      throw new Error("No chapter audio returned.");
    }

    state.playback.surahTimestamps = chapterAudio.timestamps || [];
    audioCaption.textContent = t("playingFullSurah", { surah: chapter.name_simple });
    // The Play button passes a click event here, so only a verse key string counts as a start point.
    const startPoint = typeof startVerseKey === "string"
      ? state.playback.surahTimestamps.find((item) => item.verse_key === startVerseKey)
      : null;
    const firstTimestamp = startPoint || state.playback.surahTimestamps[0];
    if (firstTimestamp?.verse_key) {
      highlightSelectedVerse(firstTimestamp.verse_key);
      state.playback.activeVerseKey = firstTimestamp.verse_key;
    }
    await playAudioFromSource(audioUrl, { startAt: startPoint ? (startPoint.timestamp_from || 0) / 1000 : 0 });
    syncMushafPlaybackState();
  } catch (error) {
    state.playback.mode = "idle";
    audioCaption.textContent = t("fullSurahUnavailable");
  }
}

async function goToVerseKey(verseKey) {
  const verse = await fetchVerseByKey(verseKey);
  if (!verse?.page_number) {
    audioCaption.textContent = t("couldNotFindAyah", { verseKey });
    return;
  }
  await loadPage(verse.page_number, { preferredVerseKey: verseKey });
}

async function runReaderSearch() {
  const query = normalizeText(readerSearch.value);
  if (!query) {
    return;
  }

  const pageMatch = query.match(/^page\s+(\d+)$/);
  if (pageMatch) {
    await loadPage(pageMatch[1]);
    return;
  }

  const verseMatch = query.match(/^(\d{1,3})\s*:\s*(\d{1,3})$/);
  if (verseMatch) {
    await goToVerseKey(`${Number(verseMatch[1])}:${Number(verseMatch[2])}`);
    return;
  }

  const numericPage = Number(query);
  if (Number.isInteger(numericPage) && numericPage >= 1 && numericPage <= 604) {
    await loadPage(numericPage);
    return;
  }

  const chapter = state.chapters.find((item) => {
    const names = [
      item.id,
      item.name_simple,
      item.name_complex,
      item.translated_name?.name,
      item.name_arabic,
    ].map(normalizeText);
    return names.some((name) => name === query || name.includes(query));
  });

  if (chapter?.pages?.[0]) {
    chapterSelect.value = String(chapter.id);
    await loadPage(chapter.pages[0], { chapterId: chapter.id, preferredVerseKey: `${chapter.id}:1` });
    return;
  }

  audioCaption.textContent = t("searchHelp");
}

async function bootstrap() {
  setLoading(true, t("loadingQuranResources"));

  try {
    const [chaptersResult, translationsResult, recitationsResult, tafsirsResult] = await Promise.all([
      fetchJson("/chapters?language=en"),
      fetchJson("/resources/translations"),
      fetchJson("/resources/recitations"),
      fetchJson("/resources/tafsirs"),
    ]);

    state.chapters = chaptersResult.chapters || [];
    state.translations = translationsResult.translations || [];
    state.recitations = recitationsResult.recitations || [];
    state.tafsirs = tafsirsResult.tafsirs || [];

    applySavedPreferences();

    const chosenTranslation = chooseTranslation(state.selectedLanguageCode) || state.translations[0];
    const savedReciter = state.recitations.find((reciter) => reciter.id === state.selectedReciterId);
    const chosenReciter = savedReciter || chooseReciter();
    const chosenTafsir = chooseSunniTafsir();

    state.selectedTranslationId = chosenTranslation?.id;
    state.selectedLanguageCode = chosenTranslation?.language_name?.toLowerCase() || "english";
    state.selectedReciterId = chosenReciter?.id;
    state.selectedTafsirId = chosenTafsir?.id;

    fillChapterSelect();
    fillLanguageSelect();
    fillReciterSelect();
    fillTafsirLanguageSelect();
    fillJuzSelect();
    updateTafsirLabels(chosenTafsir);
    applyReaderSettings({ persist: false });

    if (chosenReciter) {
      audioCaption.textContent = t("defaultReciter", { reciter: chosenReciter.reciter_name });
    }

    const initialTarget = getInitialTarget();
    if (initialTarget.verseKey) {
      const verse = await fetchVerseByKey(initialTarget.verseKey);
      await loadPage(verse?.page_number || 1, { preferredVerseKey: initialTarget.verseKey });
    } else {
      await loadPage(initialTarget.page || 1);
    }
  } catch (error) {
    setError(
      t("readerInitFailed")
    );
    setLoading(false);
  }
}

chapterSelect.addEventListener("change", () => {
  const chapter = state.chapters.find((item) => item.id === Number(chapterSelect.value));
  if (chapter?.pages?.[0]) {
    loadPage(chapter.pages[0], { chapterId: chapter.id, preferredVerseKey: `${chapter.id}:1` });
  }
});

juzSelect.addEventListener("change", () => {
  const juzNumber = Number(juzSelect.value);
  const startPage = JUZ_PAGE_STARTS[juzNumber - 1];
  if (startPage) {
    loadPage(startPage);
  }
});

readerSearchButton.addEventListener("click", runReaderSearch);
readerSearch.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    runReaderSearch();
  }
});

uiLanguageSelect?.addEventListener("change", () => {
  state.settings.uiLanguage = uiLanguageSelect.value === "arabic" ? "arabic" : "english";
  applyReaderSettings();
  fillJuzSelect();
  fillTafsirLanguageSelect();
  updateTafsirLabels(chooseSunniTafsir());
  pageLabel.textContent = t("pageLabel", { page: state.currentPage });
});

languageSelect.addEventListener("change", () => {
  state.selectedLanguageCode = languageSelect.value;
  state.fullScreen.versesByChapter = {};
  const translation = chooseTranslation(state.selectedLanguageCode);
  if (translation) {
    state.selectedTranslationId = translation.id;
    loadPage(state.currentPage);
  }
});

reciterSelect.addEventListener("change", () => {
  state.selectedReciterId = Number(reciterSelect.value);
  state.surahAudioByKey = {};
  state.fullScreen.versesByChapter = {};
  loadPage(state.currentPage);
});

tafsirLanguageSelect.addEventListener("change", () => {
  state.selectedTafsirLanguage = tafsirLanguageSelect.value;
  const tafsir = chooseSunniTafsir();
  state.selectedTafsirId = tafsir?.id;
  state.tafsirByVerseKey = {};
  updateTafsirLabels(tafsir);

  const verse = getVerseByKey(state.selectedVerseKey);
  if (verse) {
    renderVerseDetails(verse, t("loadingTafsir"));
    loadTafsirForVerse(verse.verse_key, verse);
  }
});

prevPageButton.addEventListener("click", () => loadPage(state.currentPage - 1));
nextPageButton.addEventListener("click", () => loadPage(state.currentPage + 1));
pageInput.addEventListener("change", () => loadPage(pageInput.value));
fontSmallerButton.addEventListener("click", () => {
  state.settings.fontScale -= 0.08;
  applyReaderSettings();
});
fontLargerButton.addEventListener("click", () => {
  state.settings.fontScale += 0.08;
  applyReaderSettings();
});
themeToggleButton.addEventListener("click", () => {
  state.settings.theme = state.settings.theme === "dark" ? "light" : "dark";
  applyReaderSettings();
});
repeatToggleButton.addEventListener("click", () => {
  state.settings.repeatVerse = !state.settings.repeatVerse;
  applyReaderSettings();
});
copyVerseLinkButton.addEventListener("click", async () => {
  updateVerseUrl();
  const link = window.location.href;
  try {
    await navigator.clipboard.writeText(link);
    copyVerseLinkButton.textContent = t("copied");
  } catch (error) {
    copyVerseLinkButton.textContent = t("linkReady");
  }
  setTimeout(() => {
    copyVerseLinkButton.textContent = t("copySelectedVerseLink");
  }, 1800);
});
playSelectedButton.addEventListener("click", playSelectedVerse);
playPageButton.addEventListener("click", playCurrentPageVerseByVerse);
playSurahButton.addEventListener("click", playFullSurah);
openFullscreenReadingButton?.addEventListener("click", openMushafOverlay);
closeMushafOverlayButton?.addEventListener("click", () => closeMushafOverlay());
document.querySelector("#mushaf-floating-exit")?.addEventListener("click", () => closeMushafOverlay());
window.addEventListener("popstate", () => { if (state.fullScreen.isOpen) closeMushafOverlay(true); });
mushafExitButton?.addEventListener("click", () => closeMushafOverlay());
mushafRepeatToggleButton?.addEventListener("click", () => {
  state.settings.repeatVerse = !state.settings.repeatVerse;
  applyReaderSettings();
  syncMushafPlaybackState();
});
mushafPlayToggleButton?.addEventListener("click", toggleMushafPlayback);
mushafPrevAyahButton?.addEventListener("click", () => stepMushafVerse(-1));
mushafNextAyahButton?.addEventListener("click", () => stepMushafVerse(1));
mushafOverlay?.addEventListener("click", (event) => {
  if (event.target.dataset.closeOverlay === "true") {
    closeMushafOverlay();
  }
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".word")) {
    hideTooltip();
  }
});

document.addEventListener("keydown", (event) => {
  if (!state.fullScreen.isOpen) {
    return;
  }

  const tagName = event.target?.tagName;
  if (["INPUT", "SELECT", "TEXTAREA"].includes(tagName)) {
    return;
  }

  if (event.key === "Escape") {
    event.preventDefault();
    closeMushafOverlay();
    return;
  }

  if (event.key === " ") {
    event.preventDefault();
    toggleMushafPlayback();
    return;
  }

  if (event.key === "ArrowRight") {
    event.preventDefault();
    stepMushafVerse(1);
    return;
  }

  if (event.key === "ArrowLeft") {
    event.preventDefault();
    stepMushafVerse(-1);
  }
});

audioPlayer.addEventListener("timeupdate", syncWordTracking);
audioPlayer.addEventListener("pause", () => {
  if (audioPlayer.ended || state.playback.mode === "page" || state.playback.mode === "surah") {
    updateMushafOverlayHeader();
    return;
  }
  clearActiveWordHighlight();
  updateMushafOverlayHeader();
});
audioPlayer.addEventListener("play", () => {
  updateMushafOverlayHeader();
  syncMushafPlaybackState();
});
audioPlayer.addEventListener("ended", () => {
  clearActiveWordHighlight();
  updateMushafOverlayHeader();

  if (state.settings.repeatVerse && state.playback.mode === "verse" && state.playback.activeVerseKey) {
    const verseKey = state.playback.activeVerseKey;
    state.playback.mode = "verse";
    selectVerse(verseKey, { autoplay: true, keepPlaybackMode: true });
    return;
  }

  if (state.playback.mode !== "page") {
    return;
  }

  state.playback.queueIndex += 1;
  const nextVerseKey = state.playback.queue[state.playback.queueIndex];
  if (!nextVerseKey) {
    clearPlaybackState();
    audioCaption.textContent = t("finishedPagePlayback");
    return;
  }

  state.playback.mode = "page";
  selectVerse(nextVerseKey, { autoplay: true, keepPlaybackMode: true });
});

// ---- Reader layout helpers (settings drawer, tafsir expand, study sheet, resume banner) ----
(function setupReaderLayout() {
  const settingsToggle = document.querySelector("#settings-toggle");
  const settingsDrawer = document.querySelector("#settings-drawer");
  const tafsirExpand = document.querySelector("#tafsir-expand");
  const studySheet = document.querySelector("#study-sheet");
  const sheetOpen = document.querySelector("#sheet-open");
  const sheetClose = document.querySelector("#sheet-close");
  const resumeBanner = document.querySelector("#resume-banner");

  settingsToggle?.addEventListener("click", () => {
    const open = settingsDrawer.hidden;
    settingsDrawer.hidden = !open;
    settingsToggle.setAttribute("aria-expanded", String(open));
  });

  function refreshTafsirExpand() {
    if (!tafsirExpand) return;
    tafsirContentEl.classList.remove("is-expanded");
    requestAnimationFrame(() => {
      const overflowing = tafsirContentEl.scrollHeight > tafsirContentEl.clientHeight + 8;
      tafsirExpand.hidden = !overflowing;
      tafsirExpand.textContent = t("readFullTafsir");
    });
  }
  tafsirExpand?.addEventListener("click", () => {
    const expanded = tafsirContentEl.classList.toggle("is-expanded");
    tafsirExpand.textContent = expanded ? t("collapseTafsir") : t("readFullTafsir");
    if (!expanded) tafsirContentEl.scrollTop = 0;
  });
  new MutationObserver(refreshTafsirExpand).observe(tafsirContentEl, { childList: true, characterData: true, subtree: true });

  function setSheet(open) {
    studySheet?.classList.toggle("is-open", open);
    document.body.classList.toggle("sheet-open", open);
  }
  sheetOpen?.addEventListener("click", () => setSheet(!studySheet.classList.contains("is-open")));
  sheetClose?.addEventListener("click", () => setSheet(false));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && studySheet?.classList.contains("is-open")) setSheet(false);
  });

  // Deep links (?surah=&ayah=) and resumed sessions: bring the selected ayah into view once it renders.
  const scrollOnce = new MutationObserver(() => {
    const selected = versesContainer.querySelector(".verse-card.is-selected");
    if (!selected) return;
    scrollOnce.disconnect();
    if (selected !== versesContainer.querySelector(".verse-card")) {
      setTimeout(() => selected.scrollIntoView({ block: "center", behavior: "smooth" }), 150);
    }
  });
  scrollOnce.observe(versesContainer, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  setTimeout(() => scrollOnce.disconnect(), 20000);

  // Resume banner: the reader already reopens the last verse; tell the user and offer a fresh start.
  const params = new URLSearchParams(window.location.search);
  const saved = loadSavedState();
  const hasUrlTarget = params.get("surah") || params.get("chapter") || params.get("page");
  const resumeKey = saved.selectedVerseKey;
  if (resumeBanner && !hasUrlTarget && resumeKey && resumeKey !== "1:1") {
    const render = () => {
      document.querySelector("#resume-text").textContent = t("resumeText", { verse: resumeKey });
      document.querySelector("#resume-start-over").textContent = t("startOver");
    };
    render();
    resumeBanner.hidden = false;
    uiLanguageSelect?.addEventListener("change", () => setTimeout(render, 0));
    document.querySelector("#resume-dismiss")?.addEventListener("click", () => {
      resumeBanner.hidden = true;
    });
    document.querySelector("#resume-start-over")?.addEventListener("click", (event) => {
      event.preventDefault();
      resumeBanner.hidden = true;
      chapterSelect.value = "1";
      chapterSelect.dispatchEvent(new Event("change"));
    });
  }
})();

// ---- Hands-free listening mode (?listen=1&reciter=3) ----
// Nobody is there to press a button, so every step has a time limit and the watchdog always retries.
function startListenMode() {
  document.body.classList.add("listen-mode");
  const STEP_LIMIT = 30000;   // longest time one start may take
  const STALL_LIMIT = 12000;  // recitation not moving for this long means it is stuck
  let run = 0;                // newest start; older ones stop themselves
  let startedAt = 0;          // non-zero while a start is in progress
  let surah = 0;
  let failures = 0;
  let ayahMode = false;       // backup: one small file per ayah, so no jumping inside a long recording
  let pausedByPerson = false;
  let lastGesture = 0;
  let lastTime = -1;
  let lastMove = Date.now();

  function note(text) {
    try {
      const log = JSON.parse(localStorage.getItem(`${LISTEN_KEY}-log`) || "[]");
      log.push(`${new Date().toISOString().slice(0, 19)} ${text}`);
      localStorage.setItem(`${LISTEN_KEY}-log`, JSON.stringify(log.slice(-40)));
    } catch (error) { /* storage off */ }
    console.info(`[listen] ${text}`);
  }

  // Resolves when the audio is ready, or after a while: the watchdog judges the result.
  function audioReady(limit) {
    return new Promise((resolve) => {
      if (audioPlayer.readyState >= 1) { resolve(); return; }
      const done = () => { clearTimeout(timer); audioPlayer.removeEventListener("loadedmetadata", done); resolve(); };
      const timer = setTimeout(done, limit);
      audioPlayer.addEventListener("loadedmetadata", done);
    });
  }

  async function playAyah(verseKey, id) {
    if (!getVerseByKey(verseKey)) await goToVerseKey(verseKey);
    if (id !== run) return;
    state.playback.mode = "verse";
    selectVerse(verseKey, { autoplay: true, keepPlaybackMode: true });
  }

  async function listenFrom(verseKey) {
    const id = ++run;
    startedAt = Date.now();
    surah = Number(verseKey.split(":")[0]);
    note(`start ${verseKey}${ayahMode ? " ayah by ayah" : ""}`);
    try {
      audioPlayer.pause();
      audioPlayer.removeAttribute("src"); // forces a fresh load after a network error
      await goToVerseKey(verseKey);
      if (id !== run) return;
      await openMushafOverlay();
      if (id !== run) return;
      if (ayahMode) {
        await playAyah(verseKey, id);
      } else {
        playFullSurah(verseKey); // not awaited: a browser may never answer a stuck play request
        await new Promise((resolve) => setTimeout(resolve, 500));
        await audioReady(10000);
        if (id !== run) return;
        const target = state.playback.surahTimestamps.find((item) => item.verse_key === verseKey);
        const seconds = (target?.timestamp_from || 0) / 1000;
        if (audioPlayer.readyState >= 1 && seconds > 0 && audioPlayer.currentTime < seconds - 1) {
          audioPlayer.currentTime = seconds;
        }
      }
    } catch (error) {
      note(`start failed: ${error?.message || error}`);
    } finally {
      if (id === run) {
        startedAt = 0;
        pausedByPerson = false;
        lastTime = -1;
        lastMove = Date.now();
      }
    }
  }

  // Only a real key press or click counts as a person pausing; anything else is resumed.
  ["pointerdown", "keydown"].forEach((type) => {
    document.addEventListener(type, (event) => { if (event.isTrusted) lastGesture = Date.now(); }, true);
  });
  audioPlayer.addEventListener("pause", () => {
    if (!audioPlayer.ended && !startedAt && Date.now() - lastGesture < 1500) pausedByPerson = true;
  });
  audioPlayer.addEventListener("play", () => { pausedByPerson = false; });
  audioPlayer.addEventListener("error", () => note(`audio error ${audioPlayer.error?.code || ""}`));

  audioPlayer.addEventListener("timeupdate", () => {
    const key = state.playback.activeVerseKey;
    if (startedAt || audioPlayer.paused || !key || Number(key.split(":")[0]) !== surah || key === getListenPosition()) return;
    setListenPosition(key);
    failures = 0;
  });

  audioPlayer.addEventListener("ended", () => {
    if (startedAt) return;
    const [current, ayah] = String(state.playback.activeVerseKey || "").split(":").map(Number);
    if (ayahMode && state.playback.mode === "verse" && current === surah) {
      const total = (state.fullScreen.versesByChapter[surah] || []).length;
      if (ayah < total) {
        const next = `${surah}:${ayah + 1}`;
        setListenPosition(next);
        lastMove = Date.now();
        playAyah(next, run).catch(() => {});
        return;
      }
    } else if (state.playback.mode !== "surah") {
      return;
    }
    ayahMode = false; // a new surah starts at its beginning, so the full recording is fine again
    failures = 0;
    const next = `${surah >= 114 ? 1 : surah + 1}:1`;
    setListenPosition(next);
    listenFrom(next);
  });

  setInterval(() => {
    const now = Date.now();
    if (startedAt) {
      if (now - startedAt < STEP_LIMIT) return;
      note("start took too long");
    } else {
      if (audioPlayer.currentTime !== lastTime) {
        lastTime = audioPlayer.currentTime;
        lastMove = now;
        return;
      }
      if (pausedByPerson || now - lastMove < STALL_LIMIT) return;
      note(`stuck at ${audioPlayer.currentTime.toFixed(1)}s ready=${audioPlayer.readyState} seeking=${audioPlayer.seeking} paused=${audioPlayer.paused}`);
    }
    lastMove = now;
    if (!state.chapters.length) {
      startedAt = 0;
      if (navigator.onLine) window.location.reload();
      return;
    }
    failures += 1;
    if (failures >= 2) ayahMode = !ayahMode; // try the other way of playing
    listenFrom(getListenPosition());
  }, 2000);

  if (state.chapters.length) listenFrom(getListenPosition());
}

if (LISTEN_MODE) {
  // If the first load hangs, start anyway after 30 seconds; the watchdog then reloads or retries.
  Promise.race([bootstrap(), new Promise((resolve) => setTimeout(resolve, 30000))]).then(startListenMode);
} else {
  bootstrap();
}

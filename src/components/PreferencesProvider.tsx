"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Languages, Moon, Sun } from "lucide-react";

type Language = "en" | "lg" | "fr" | "ar";
const translations: Record<Exclude<Language, "en">, Record<string, string>> = {
  lg: {
    Latest: "Ebipya",
    "West Nile": "West Nile",
    International: "Ensi yonna",
    Scores: "Ebivudde mu mipiira",
    "Fan zone": "Ekifo ky'abawagizi",
    "Join community": "Wegatte ku bawagizi",
    "Match centre": "Ekifo ky'emipiira",
    "Hide scores": "Kweka ebivuddemu",
    "Show scores": "Laga ebivuddemu",
    All: "Byonna",
    Football: "Omupiira",
    Volleyball: "Volleyball",
    Basketball: "Basketball",
    Rugby: "Rugby",
    "Our game.": "Omuzannyo gwaffe.",
    "Our moment.": "Ekiseera kyaffe.",
    "Read the cover story": "Soma amawulire amakulu",
    "Watch report": "Laba alipoota",
    "Latest reporting": "Amawulire agasembayo",
    "From across the region": "Okuva mu kitundu kyonna",
    "Sport across West Nile": "Emizannyo mu West Nile",
    "Most read": "Ebisomeddwa ennyo",
    "Regional table": "Olukalala lw'ekitundu",
    "EVERY GAME MATTERS": "BULI MUZANNYO MUKULU",
    "Explore every sport": "Laba emizannyo gyonna",
    "Fixtures, tables and analysis": "Enteekateeka, olukalala n'okwekenneenya",
    "Regional league and schools": "Liigi y'ekitundu n'amasomero",
    "Clubs, schools and NBA": "Kiraabu, amasomero ne NBA",
    "Track, road and field": "Okudduka n'emizannyo gy'oku kisaawe",
    "Uganda and world rugby": "Rugby wa Uganda n'ensi yonna",
    "Community and elite game": "Omuzannyo gw'ekitundu n'abakugu",
    "Local fighters and results": "Abazannyi b'ekitundu n'ebivuddemu",
    "What West Nile is reading": "West Nile by'esoma",
    "Competition centre": "Ekifo ky'empaka",
    "View complete table": "Laba olukalala lwonna",
    "Built for supporters": "Kyazimbiddwa abawagizi",
    "Join the conversation around every match and every team.":
      "Wegatte mu mboozi ya buli mupiira ne buli ttiimu.",
    "Visit the fan zone": "Genda mu kifo ky'abawagizi",
    "Contact our team": "Tuukirira ttiimu yaffe",
    "Send to newsroom": "Weereza mu kisenge ky'amawulire",
    "Return home": "Ddayo ku muko omukulu",
    Subscribe: "Wewandiise",
    "Create free account": "Wekolere akawunti ey'obwereere",
    "Already registered? Sign in to your dashboard": "Olina akawunti? Yingira mu dashboard yo",
    Leagues: "Liigi",
    "Open local coverage": "Ggulawo eby'emizannyo gy'awaka",
    "Every league. Every district.": "Buli liigi. Buli disitulikiti.",
    summary: "Mu bufunze",
    news: "Amawulire",
    results: "Ebivuddemu",
    fixtures: "Enteekateeka",
    standings: "Olukalala",
    transfers: "Enkyukakyuka z'abazannyi",
    odds: "Emiwendo",
    "Latest results": "Ebivuddemu ebisembayo",
    Table: "Olukalala",
    "Verification desk": "Akabondo k'okukakasa",
    "Published record": "Ebiwandiiko ebifulumiziddwa",
    "Cross-check source": "Kakasa ku nsibuko",
    "KCCA official desk": "Akabondo ka KCCA akatongole",
    "Odds require a licensed feed": "Emiwendo gyetaaga ensibuko erina olukusa",
    "Open Flashscore Uganda": "Ggulawo Flashscore Uganda",
    "Checking local competition records…": "Tukakasa ebiwandiiko by'empaka z'ekitundu…",
    LIVE: "GULI LIVE",
    UPCOMING: "GUJJA",
    BREAK: "KAWUMMU",
    English: "Lungereza",
    French: "Lufalansa",
    Arabic: "Luwarabu",
    Luganda: "Luganda",
  },
  fr: {
    Latest: "Actualités",
    "West Nile": "West Nile",
    International: "International",
    Scores: "Scores",
    "Fan zone": "Espace supporters",
    "Join community": "Rejoindre la communauté",
    "Match centre": "Centre des matchs",
    "Hide scores": "Masquer les scores",
    "Show scores": "Afficher les scores",
    All: "Tous",
    Football: "Football",
    Volleyball: "Volley-ball",
    Basketball: "Basket-ball",
    Rugby: "Rugby",
    "Our game.": "Notre jeu.",
    "Our moment.": "Notre moment.",
    "Read the cover story": "Lire le grand reportage",
    "Watch report": "Voir le reportage",
    "Latest reporting": "Dernières actualités",
    "From across the region": "Dans toute la région",
    "Sport across West Nile": "Le sport dans le West Nile",
    "Most read": "Les plus lus",
    "Regional table": "Classement régional",
    "EVERY GAME MATTERS": "CHAQUE MATCH COMPTE",
    "Explore every sport": "Explorer tous les sports",
    "Fixtures, tables and analysis": "Calendrier, classements et analyses",
    "Regional league and schools": "Ligue régionale et écoles",
    "Clubs, schools and NBA": "Clubs, écoles et NBA",
    "Track, road and field": "Piste, route et terrain",
    "Uganda and world rugby": "Rugby ougandais et mondial",
    "Community and elite game": "Sport communautaire et élite",
    "Local fighters and results": "Boxeurs locaux et résultats",
    "What West Nile is reading": "Ce que lit le West Nile",
    "Competition centre": "Centre des compétitions",
    "View complete table": "Voir le classement complet",
    "Built for supporters": "Conçu pour les supporters",
    "Join the conversation around every match and every team.":
      "Participez aux discussions sur chaque match et chaque équipe.",
    "Visit the fan zone": "Visiter l'espace supporters",
    "Contact our team": "Contactez notre équipe",
    "Send to newsroom": "Envoyer à la rédaction",
    "Return home": "Retour à l'accueil",
    Subscribe: "S'abonner",
    "Create free account": "Créer un compte gratuit",
    "Already registered? Sign in to your dashboard": "Déjà inscrit ? Accédez à votre tableau de bord",
    Leagues: "Ligues",
    "Open local coverage": "Ouvrir la couverture locale",
    "Every league. Every district.": "Chaque ligue. Chaque district.",
    summary: "Résumé",
    news: "Actualités",
    results: "Résultats",
    fixtures: "Calendrier",
    standings: "Classement",
    transfers: "Transferts",
    odds: "Cotes",
    "Latest results": "Derniers résultats",
    Table: "Classement",
    "Verification desk": "Bureau de vérification",
    "Published record": "Registre publié",
    "Cross-check source": "Source de vérification",
    "KCCA official desk": "Bureau officiel du KCCA",
    "Odds require a licensed feed": "Les cotes nécessitent un flux sous licence",
    "Open Flashscore Uganda": "Ouvrir Flashscore Ouganda",
    "Checking local competition records…": "Vérification des compétitions locales…",
    LIVE: "EN DIRECT",
    UPCOMING: "À VENIR",
    BREAK: "PAUSE",
    English: "Anglais",
    French: "Français",
    Arabic: "Arabe",
    Luganda: "Luganda",
  },
  ar: {
    Latest: "آخر الأخبار",
    "West Nile": "غرب النيل",
    International: "دولي",
    Scores: "النتائج",
    "Fan zone": "منطقة المشجعين",
    "Join community": "انضم إلى المجتمع",
    "Match centre": "مركز المباريات",
    "Hide scores": "إخفاء النتائج",
    "Show scores": "إظهار النتائج",
    All: "الكل",
    Football: "كرة القدم",
    Volleyball: "الكرة الطائرة",
    Basketball: "كرة السلة",
    Rugby: "الرغبي",
    "Our game.": "لعبتنا.",
    "Our moment.": "لحظتنا.",
    "Read the cover story": "اقرأ التقرير الرئيسي",
    "Watch report": "شاهد التقرير",
    "Latest reporting": "أحدث التقارير",
    "From across the region": "من جميع أنحاء المنطقة",
    "Sport across West Nile": "الرياضة في غرب النيل",
    "Most read": "الأكثر قراءة",
    "Regional table": "جدول المنطقة",
    "EVERY GAME MATTERS": "كل مباراة مهمة",
    "Explore every sport": "استكشف جميع الرياضات",
    "Fixtures, tables and analysis": "المباريات والجداول والتحليل",
    "Regional league and schools": "الدوري الإقليمي والمدارس",
    "Clubs, schools and NBA": "الأندية والمدارس ودوري NBA",
    "Track, road and field": "المضمار والطرق والميدان",
    "Uganda and world rugby": "الرغبي الأوغندي والعالمي",
    "Community and elite game": "رياضة المجتمع والنخبة",
    "Local fighters and results": "الملاكمون المحليون والنتائج",
    "What West Nile is reading": "ما يقرأه غرب النيل",
    "Competition centre": "مركز المنافسات",
    "View complete table": "عرض الجدول الكامل",
    "Built for supporters": "صمم للمشجعين",
    "Join the conversation around every match and every team.":
      "شارك في النقاش حول كل مباراة وكل فريق.",
    "Visit the fan zone": "زيارة منطقة المشجعين",
    "Contact our team": "تواصل مع فريقنا",
    "Send to newsroom": "إرسال إلى غرفة الأخبار",
    "Return home": "العودة للرئيسية",
    Subscribe: "اشترك",
    "Create free account": "إنشاء حساب مجاني",
    "Already registered? Sign in to your dashboard": "لديك حساب؟ سجل الدخول إلى لوحة التحكم",
    Leagues: "الدوريات",
    "Open local coverage": "افتح التغطية المحلية",
    "Every league. Every district.": "كل دوري. كل منطقة.",
    summary: "ملخص",
    news: "أخبار",
    results: "النتائج",
    fixtures: "المباريات",
    standings: "الترتيب",
    transfers: "الانتقالات",
    odds: "الاحتمالات",
    "Latest results": "أحدث النتائج",
    Table: "الجدول",
    "Verification desk": "مكتب التحقق",
    "Published record": "السجل المنشور",
    "Cross-check source": "مصدر التحقق",
    "KCCA official desk": "المكتب الرسمي لنادي KCCA",
    "Odds require a licensed feed": "الاحتمالات تتطلب تغذية بيانات مرخصة",
    "Open Flashscore Uganda": "افتح فلاش سكور أوغندا",
    "Checking local competition records…": "جار التحقق من سجلات المسابقات المحلية…",
    LIVE: "مباشر",
    UPCOMING: "قادمة",
    BREAK: "استراحة",
    English: "الإنجليزية",
    French: "الفرنسية",
    Arabic: "العربية",
    Luganda: "اللوغندية",
  },
};

export default function PreferencesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [language, setLanguage] = useState<Language>("en");
  const [navTarget, setNavTarget] = useState<HTMLElement | null>(null);
  const originals = useRef(new WeakMap<Text, {original:string;rendered:string}>());

  useEffect(() => {
    const savedTheme = localStorage.getItem("wns-theme") as
      "light" | "dark" | null;
    const savedLanguage = localStorage.getItem(
      "wns-language",
    ) as Language | null;
    const preferred = matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
    queueMicrotask(() => {
      setTheme(savedTheme || preferred);
      setLanguage(savedLanguage || "en");
    });
  }, []);
  useEffect(() => {
    const locateTarget = () =>
      setNavTarget(document.getElementById("preference-slot"));
    queueMicrotask(locateTarget);
    const observer = new MutationObserver(locateTarget);
    observer.observe(document.body, { childList: true, characterData: true, subtree: true });
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("wns-theme", theme);
  }, [theme]);
  useEffect(() => {
    document.documentElement.lang = language === "lg" ? "lg" : language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    localStorage.setItem("wns-language", language);
    const translate = () => {
      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
      );
      let node: Node | null;
      while ((node = walker.nextNode())) {
        const text = node as Text;
        const parent = text.parentElement;
        if (
          !parent ||
          parent.closest(".preference-dock,script,style") ||
          !text.textContent?.trim()
        )
          continue;
        const previous = originals.current.get(text);
        // React may reuse a text node for a new status, score or button label.
        // Only restore text we translated, never an earlier application value.
        const original = previous && text.textContent === previous.rendered
          ? previous.original : text.textContent;
        const clean = original.trim();
        const replacement =
          language === "en" ? clean : translations[language][clean];
        const rendered = replacement ? original.replace(clean, replacement) : original;
        if (text.textContent !== rendered) text.textContent = rendered;
        if (language === "en") originals.current.delete(text);
        else originals.current.set(text, {original,rendered});
      }
    };
    translate();
    const observer = new MutationObserver(translate);
    observer.observe(document.body, { childList: true, characterData: true, subtree: true });
    return () => observer.disconnect();
  }, [language]);

  const controls = (
      <div
        className="preference-dock in-nav"
        aria-label="Display preferences"
      >
        <button
          onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          aria-label={theme === "light" ? "Use dark theme" : "Use light theme"}
          title={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}
        >
          {theme === "light" ? <Moon /> : <Sun />}
          <span>{theme === "light" ? "Dark" : "Light"}</span>
        </button>
        <div>
          <Languages />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as Language)}
            aria-label="Language"
          >
            <option value="en">English</option>
            <option value="lg">Luganda</option>
            <option value="fr">Français</option>
            <option value="ar">العربية</option>
          </select>
        </div>
      </div>
  );

  return (
    <>
      {children}
      {navTarget ? createPortal(controls, navTarget) : null}
    </>
  );
}

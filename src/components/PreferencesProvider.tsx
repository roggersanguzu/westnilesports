"use client";
import { useEffect, useRef, useState } from "react";
import { Languages, Moon, Sun } from "lucide-react";
import { createPortal } from "react-dom";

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
    "Contact our team": "Tuukirira ttiimu yaffe",
    "Send to newsroom": "Weereza mu kisenge ky'amawulire",
    "Return home": "Ddayo ku muko omukulu",
    Subscribe: "Wewandiise",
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
    "Contact our team": "Contactez notre équipe",
    "Send to newsroom": "Envoyer à la rédaction",
    "Return home": "Retour à l'accueil",
    Subscribe: "S'abonner",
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
    "Contact our team": "تواصل مع فريقنا",
    "Send to newsroom": "إرسال إلى غرفة الأخبار",
    "Return home": "العودة للرئيسية",
    Subscribe: "اشترك",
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
  const originals = useRef(new WeakMap<Text, string>());
  const [navTarget, setNavTarget] = useState<HTMLElement | null>(null);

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
    queueMicrotask(() =>
      setNavTarget(document.getElementById("preference-slot")),
    );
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
        if (!originals.current.has(text))
          originals.current.set(text, text.textContent);
        const original = originals.current.get(text) || text.textContent;
        const clean = original.trim();
        const replacement =
          language === "en" ? clean : translations[language][clean];
        if (replacement)
          text.textContent = original.replace(clean, replacement);
        else if (language === "en") text.textContent = original;
      }
    };
    translate();
    const observer = new MutationObserver(translate);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [language]);

  return (
    <>
      {children}
      {navTarget &&
        createPortal(
          <div className="preference-dock" aria-label="Display preferences">
            <button
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
              aria-label={
                theme === "light" ? "Use dark theme" : "Use light theme"
              }
            >
              {theme === "light" ? <Moon /> : <Sun />}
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
          </div>,
          navTarget,
        )}
    </>
  );
}

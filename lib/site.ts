/**
 * Treści strony głównej WaveZ. Edytuj tutaj teksty, usługi, FAQ i zespół —
 * strona główna zbuduje się z tych danych.
 */

export const site = {
  name: "WaveZ",
  /** Zaproszenie na serwer Discord, np. https://discord.gg/xxxx (puste = przycisk ukryty). */
  discord: process.env.NEXT_PUBLIC_DISCORD_URL ?? "",
  /** Adres e-mail kontaktowy (puste = ukryty). */
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
};

export type ServiceIcon = "layout" | "rocket" | "cart" | "code" | "pen" | "shield";

export const services: { icon: ServiceIcon; title: string; text: string; tags: string[] }[] = [
  {
    icon: "layout",
    title: "Strony firmowe",
    text: "Wizytówki i strony firmowe, które szybko się ładują i dobrze wyglądają na każdym ekranie.",
    tags: ["Responsywność", "SEO", "CMS"],
  },
  {
    icon: "rocket",
    title: "Landing page",
    text: "Jedna strona, jeden cel — sprzedaż, zapisy albo premiera. Projektujemy pod konwersję.",
    tags: ["Kampanie", "Formularze", "Analityka"],
  },
  {
    icon: "cart",
    title: "Sklepy internetowe",
    text: "Koszyk, płatności online i wygodny panel zamówień. Sklep, którym łatwo się zarządza.",
    tags: ["Płatności", "Produkty", "Dostawy"],
  },
  {
    icon: "code",
    title: "Aplikacje webowe",
    text: "Panele klienta, systemy rezerwacji, dashboardy i integracje z zewnętrznymi API.",
    tags: ["Next.js", "API", "Bazy danych"],
  },
  {
    icon: "pen",
    title: "Projekt UI/UX",
    text: "Makiety i wygląd do akceptacji, zanim powstanie pierwsza linijka kodu.",
    tags: ["Makiety", "Design system", "Prototyp"],
  },
  {
    icon: "shield",
    title: "Wdrożenie i opieka",
    text: "Publikacja, domena, aktualizacje, poprawki i rozwój nowych funkcji po starcie.",
    tags: ["Hosting", "Aktualizacje", "Rozwój"],
  },
];

/** Etapy odpowiadają statusom produktów w panelu klienta. */
export const steps: { title: string; text: string }[] = [
  { title: "Analiza", text: "Rozmawiamy o celu, zakresie i terminie. Dostajesz wycenę, zanim cokolwiek zaczniemy." },
  { title: "Projektowanie", text: "Przygotowujemy makiety i wygląd strony do Twojej akceptacji." },
  { title: "Programowanie", text: "Budujemy projekt, a Ty widzisz postęp i aktualizacje na żywo w panelu." },
  { title: "Testy", text: "Sprawdzamy wszystko na telefonach i komputerach, dopracowujemy szczegóły." },
  { title: "Dostarczony", text: "Wdrażamy stronę i przekazujemy pliki oraz dostępy. Dalej jesteśmy pod ręką." },
];

export const panelFeatures: string[] = [
  "Etap i postęp projektu na żywo",
  "Termin, cena i status płatności w jednym miejscu",
  "Zgłoszenia i czat bezpośrednio z zespołem",
  "Notatki i historia aktualizacji projektu",
  "Podgląd, repozytorium i pliki do pobrania",
];

export const promises: { value: string; label: string }[] = [
  { value: "1 panel", label: "cały projekt w jednym miejscu" },
  { value: "5 etapów", label: "przejrzysty proces od A do Z" },
  { value: "2 kliknięcia", label: "logowanie przez Discord lub Google" },
  { value: "24/7", label: "dostęp do statusu zamówienia" },
];

export const stack: string[] = [
  "Next.js",
  "React",
  "TypeScript",
  "Node.js",
  "Tailwind",
  "Supabase",
  "PostgreSQL",
  "Figma",
  "Docker",
  "Vercel",
  "Cloudflare",
  "Stripe",
];

export const faq: { q: string; a: string }[] = [
  {
    q: "Ile kosztuje strona?",
    a: "To zależy od zakresu. Po krótkiej rozmowie przygotowujemy wycenę — cenę, ewentualną zaliczkę i status płatności widzisz później w panelu klienta.",
  },
  {
    q: "Ile trwa realizacja?",
    a: "Termin ustalamy przed startem i wpisujemy go do panelu. Na bieżąco widzisz, ile czasu zostało i na jakim etapie jest projekt.",
  },
  {
    q: "Jak mogę śledzić postęp?",
    a: "W panelu klienta widzisz etap, procent ukończenia, aktualizacje od zespołu i notatki. Możesz też w każdej chwili napisać zgłoszenie.",
  },
  {
    q: "Jak zalogować się do panelu?",
    a: "Kliknij „Zaloguj się” i wybierz Discord albo Google — bez zakładania hasła. Jeśli dostałeś od nas link do zamówienia, otwórz go i zaloguj się, a projekt przypisze się automatycznie.",
  },
  {
    q: "Czy dostanę pliki projektu?",
    a: "Tak. Po odbiorze w panelu pojawia się link do pobrania plików, a jeśli projekt ma repozytorium — także dostęp do niego.",
  },
  {
    q: "Co po oddaniu projektu?",
    a: "Zgłoszenia w panelu działają dalej. Piszesz, czego potrzebujesz, a my poprawiamy lub rozwijamy stronę.",
  },
];

/** Zespół — dodaj osoby, a na stronie pojawi się sekcja „Zespół”. */
export const team: { name: string; role: string; bio?: string; avatar?: string; url?: string }[] = [
  // { name: "Imię", role: "Frontend developer", bio: "Krótki opis", avatar: "https://...", url: "https://..." },
];

/** Realizacje — dodaj projekty, a na stronie pojawi się sekcja „Realizacje”. */
export const portfolio: { title: string; category: string; image?: string; url?: string }[] = [
  // { title: "Nazwa projektu", category: "Sklep internetowy", image: "/realizacje/projekt.jpg", url: "https://..." },
];

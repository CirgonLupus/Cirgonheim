/* ===========================
   USTAWIENIA
=========================== */
// Zwiększ tę liczbę po podmianie plików obrazów, żeby telefony pobrały nowe wersje.
const V = 1;

const translations = {
    pl: {
        title: "Pinakoteka",
        series_worlds: "Światy równo‑odległe",
        series_spells: "Zaklęcia",
        desc_title: "Opis",
        close: "Zamknij",
        back: "Powrót",
        prev: "Poprzedni obraz",
        next: "Następny obraz"
    },
    en: {
        title: "Pinacotheca",
        series_worlds: "Equidistant Worlds",
        series_spells: "Spells",
        desc_title: "Description",
        close: "Close",
        back: "Back",
        prev: "Previous painting",
        next: "Next painting"
    }
};

/* ===========================
   SERIE
   pic("plik.jpg", obrót, { pl: "Tytuł", en: "Title" }, { pl: "Opis", en: "Description" })
   Tytuł i opis są opcjonalne. Obraz bez opisu po dotknięciu nic nie otwiera.
   Docelowo lepiej obrócić same pliki i podawać obrót 0.
=========================== */
const P = "../../assets/img/";
const pic = (file, rotate = 0, title = {}, desc = {}) => ({ src: P + file, rotate, title, desc });

const series = {
    swiaty: [
        pic("ro01.jpg"),
        pic("ro02.jpg", -90),
        pic("ro03.jpg", -90),
        pic("ro04.jpg", -90),
        pic("ro05.jpg", -90),
        pic("ro06.jpg", -90),
        pic("ro07.jpg")
    ],
    zaklecia: [
        pic("sp01.jpg", -90),
        pic("sp02.jpg", -90),
        pic("sp03.jpg", -90),
        pic("sp04.jpg", -90),
        pic("sp05.jpg", -90),
        pic("sp06.jpg", -90),
        pic("sp07.jpg", -90),
        pic("sp08.jpg", -90),
        pic("sp09.jpg", -90)
    ]
};

/* ===========================
   STAN
=========================== */
const $ = id => document.getElementById(id);
let lang = localStorage.getItem("cirgon_lang") || "pl";
if (!translations[lang]) lang = "pl";
let currentSeries = "swiaty";
let index = 0;
let token = 0;
let leaving = false;

const items = () => series[currentSeries];
const t = key => translations[lang][key] || "";
const pick = obj => (obj && (obj[lang] || obj.pl)) || "";
const url = item => item.src + "?v=" + V;

/* ===========================
   JĘZYK
=========================== */
function applyLanguage() {
    document.documentElement.lang = lang;
    document.title = t("title");

    document.querySelectorAll("[data-key]").forEach(el => { el.textContent = t(el.dataset.key); });
    document.querySelectorAll("[data-aria]").forEach(el => el.setAttribute("aria-label", t(el.dataset.aria)));
    document.querySelectorAll(".lang-btn").forEach(b => b.classList.toggle("active", b.dataset.lang === lang));

    renderMeta();
    if ($("description-panel").classList.contains("open")) fillPanel();
}

document.querySelectorAll(".lang-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        lang = btn.dataset.lang;
        localStorage.setItem("cirgon_lang", lang);
        applyLanguage();
    });
});

/* ===========================
   OBRAZ
=========================== */
function renderMeta() {
    const item = items()[index];
    $("art").alt = pick(item.title) || `${t("title")} ${index + 1}`;
    $("counter").textContent = `${index + 1} / ${items().length}`;
}

function preloadNeighbors() {
    const list = items();
    [1, -1].forEach(step => {
        const i = (index + step + list.length) % list.length;
        new Image().src = url(list[i]);
    });
}

function showImage() {
    const my = ++token;
    const item = items()[index];
    const art = $("art");
    const loader = new Image();

    loader.onload = () => {
        if (my !== token) return;              // w międzyczasie wybrano inny obraz
        art.classList.remove("visible");
        setTimeout(() => {
            if (my !== token) return;
            art.src = loader.src;
            art.style.setProperty("--rot", item.rotate + "deg");
            art.classList.toggle("swap", Math.abs(item.rotate) === 90);
            art.classList.add("visible");
        }, 180);
    };
    loader.src = url(item);

    renderMeta();
    preloadNeighbors();
}

function go(step) {
    const n = items().length;
    index = (index + step + n) % n;
    closePanel();
    showImage();
}

$("prev-btn").addEventListener("click", () => go(-1));
$("next-btn").addEventListener("click", () => go(1));

document.querySelectorAll(".series-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".series-btn").forEach(b => {
            b.classList.remove("active");
            b.setAttribute("aria-pressed", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-pressed", "true");

        currentSeries = btn.dataset.series;
        index = 0;
        closePanel();
        showImage();
    });
});

/* ===========================
   GESTY: przesunięcie = następny/poprzedni, dotknięcie = opis
=========================== */
let startX = null;
const stage = $("stage");

stage.addEventListener("pointerdown", e => { startX = e.clientX; });
stage.addEventListener("pointercancel", () => { startX = null; });
stage.addEventListener("pointerup", e => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;

    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
    else if (Math.abs(dx) < 10) openPanel();
});

/* ===========================
   PANEL OPISU
=========================== */
function fillPanel() {
    const item = items()[index];
    $("desc-title").textContent = pick(item.title) || t("desc_title");
    $("desc-text").textContent = pick(item.desc);
}

function openPanel() {
    const item = items()[index];
    if (!pick(item.title) && !pick(item.desc)) return;   // brak opisu: nic się nie otwiera
    fillPanel();
    $("description-panel").classList.add("open");
    $("close-desc").focus();
}

function closePanel() {
    $("description-panel").classList.remove("open");
}

$("close-desc").addEventListener("click", closePanel);
document.addEventListener("keydown", e => { if (e.key === "Escape") closePanel(); });

/* ===========================
   PRZEJŚCIA
=========================== */
const overlay = $("transition-overlay");

$("back-btn").addEventListener("click", () => {
    if (leaving) return;
    leaving = true;
    overlay.classList.remove("fade-out");
    setTimeout(() => { window.location.href = "../../district/dis1/dis1_gatesquare.html"; }, 600);
});

window.addEventListener("pageshow", e => {
    if (e.persisted) {
        leaving = false;
        overlay.classList.add("fade-out");
    }
});

/* ===========================
   START
=========================== */
applyLanguage();
showImage();
requestAnimationFrame(() => overlay.classList.add("fade-out"));

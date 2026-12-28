const TZ = "Europe/Sarajevo";
const prayerKeys = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
const prayerNames = ["Sabah", "Izlazak sunca", "Podne", "Ikindija", "Akšam", "Jacija"];
const prayerOnly = [0, 2, 3, 4, 5];

// Zvanična vremena se učitavaju iz data/vaktija.json.
// Namjerno nema probnih/izmišljenih termina: dok izvorni raspored nije unesen,
// prikazuju se crtice i obavijest, umjesto netačne vaktije.
let timetable = {};
let ayahs = [];
let lastAyah = -1;

const $ = id => document.getElementById(id);
const dateFmt = new Intl.DateTimeFormat("bs-BA", {
  timeZone: TZ, weekday: "long", day: "numeric", month: "long", year: "numeric"
});
const hijriFmt = new Intl.DateTimeFormat("bs-BA-u-ca-islamic-umalqura", {
  timeZone: TZ, day: "numeric", month: "long", year: "numeric"
});
const timeFmt = new Intl.DateTimeFormat("bs-BA", {
  timeZone: TZ, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
});

function dateKey(parts) {
  const p = Object.fromEntries(parts.map(x => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
}
function getLocalDateKey(now) {
  return dateKey(new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit"
  }).formatToParts(now));
}
function minutesFromTime(value) {
  if (!value || !/^\d{1,2}:\d{2}$/.test(value)) return null;
  const [h,m] = value.split(":").map(Number);
  return h * 60 + m;
}
function fmtDuration(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = String(Math.floor(total / 3600)).padStart(2,"0");
  const m = String(Math.floor((total % 3600) / 60)).padStart(2,"0");
  const s = String(total % 60).padStart(2,"0");
  return `${h}:${m}:${s}`;
}
function renderDate(now) {
  const greg = dateFmt.format(now);
  const hijri = hijriFmt.format(now) + " h. g.";
  $("gregorian").textContent = greg.charAt(0).toUpperCase() + greg.slice(1);
  $("gregorian-bottom").textContent = greg.charAt(0).toUpperCase() + greg.slice(1);
  $("hijri").textContent = hijri;
  $("hijri-bottom").textContent = hijri;
}
function renderPrayer(now) {
  const key = getLocalDateKey(now);
  const day = timetable[key];

  prayerKeys.forEach(k => {
    $(k).textContent = day?.[k] || "—:—";
  });

  document.querySelectorAll(".prayer-card")
    .forEach(c => c.classList.remove("active"));

  if (!day) {
    $("current-prayer").textContent = "VAKTIJA";
    $("countdown").textContent = "--:--:--";
    $("status").textContent =
      "Nedostaje potvrđena vaktija za ovaj datum · Europe/Sarajevo";
    return;
  }

  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).formatToParts(now);

  const currentMinute =
    Number(parts.find(p => p.type === "hour").value) * 60 +
    Number(parts.find(p => p.type === "minute").value);

  const times = prayerOnly
    .map(i => ({
      i,
      minute: minutesFromTime(day[prayerKeys[i]])
    }))
    .filter(x => x.minute !== null)
    .sort((a, b) => a.minute - b.minute);

  if (!times.length) {
    $("current-prayer").textContent = "VAKTIJA";
    $("countdown").textContent = "--:--:--";
    $("status").textContent = "Podaci o vaktiji nisu potpuni.";
    return;
  }

  const next = times.find(x => x.minute > currentMinute);
  let target;
  let active;

  if (next) {
    const nextIndex = times.indexOf(next);
    active = nextIndex === 0 ? times[times.length - 1] : times[nextIndex - 1];

    target = new Date(now);
    const [hh, mm] = day[prayerKeys[next.i]].split(":").map(Number);
    target.setHours(hh, mm, 0, 0);
  } else {
    active = times[times.length - 1];

    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const tomorrowKey = getLocalDateKey(tomorrow);
    const tomorrowDay = timetable[tomorrowKey];

    const fajr = tomorrowDay?.fajr;
    const fajrMinutes = minutesFromTime(fajr);

    if (fajrMinutes === null) {
      $("current-prayer").textContent = prayerNames[active.i].toUpperCase();
      document.querySelectorAll(".prayer-card")[active.i]
        .classList.add("active");
      $("countdown").textContent = "--:--:--";
      $("status").textContent =
        "Nedostaje potvrđeno vrijeme sabaha za naredni dan.";
      return;
    }

    const [hh, mm] = fajr.split(":").map(Number);
    target = new Date(now);
    target.setDate(target.getDate() + 1);
    target.setHours(hh, mm, 0, 0);
  }

  $("current-prayer").textContent =
    prayerNames[active.i].toUpperCase();

  document.querySelectorAll(".prayer-card")[active.i]
    .classList.add("active");

  $("countdown").textContent = fmtDuration(target - now);

  $("status").textContent =
    "Vaktija.ba API · Tuzla · Europe/Sarajevo";

}
function showAyah() {
  if (!ayahs.length) return;
  let n = Math.floor(Math.random() * ayahs.length);
  if (ayahs.length > 1 && n === lastAyah) n = (n + 1) % ayahs.length;
  lastAyah = n;
  const a = ayahs[n];
  $("ayah").innerHTML = `„${a.text}” <small>(${a.reference})</small>`;
}
function tick() {
  const now = new Date();
  $("clock").textContent = timeFmt.format(now);
  renderDate(now);
  renderPrayer(now);
}


async function fetchVaktijaYear(year) {
  const response = await fetch(`/api/vaktija/${year}`);

  if (!response.ok) {
    throw new Error(`Greška pri učitavanju ${year}.`);
  }

  const data = await response.json();

  if (
    Number(data.id) !== 93 ||
    data.lokacija?.toLowerCase() !== "tuzla" ||
    Number(data.godina) !== year
  ) {
    throw new Error("API nije vratio podatke za Tuzlu.");
  }

  data.mjesec.forEach((monthData, monthIndex) => {
    monthData.dan.forEach((dayData, dayIndex) => {
      const times = dayData.vakat;

      if (!Array.isArray(times) || times.length < 6) return;

      const month = String(monthIndex + 1).padStart(2, "0");
      const day = String(dayIndex + 1).padStart(2, "0");

      const key = `${year}-${month}-${day}`;

      timetable[key] = {
        fajr: times[0],
        sunrise: times[1],
        dhuhr: times[2],
        asr: times[3],
        maghrib: times[4],
        isha: times[5]
      };
    });
  });
}

async function loadData() {
  timetable = {};

  try {
    // Lokalno učitavamo samo ajete, ne stare termine vaktije.
    const response = await fetch("data/vaktija.json");

if (response.ok) {
    const data = await response.json();

    
    ayahs = data.ayahs || [];

            showAyah();
    }
} catch (error) {
    console.warn("Lokalni ajeti nisu dostupni:", error);
}
  

  // Učitavamo aktuelnu i narednu godinu direktno preko našeg servera.
  const currentYear = Number(
    new Intl.DateTimeFormat("en", {
      timeZone: TZ,
      year: "numeric"
    }).format(new Date())
  );

  for (const year of [currentYear, currentYear + 1]) {
    try {
      await fetchVaktijaYear(year);
      console.log(`Vaktija za Tuzlu ${year} uspješno učitana.`);
    } catch (error) {
      console.error(error);
    }
  }

  // Uklanjamo datume koji su prošli.
  const todayKey = getLocalDateKey(new Date());

  Object.keys(timetable).forEach(key => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(key) && key < todayKey) {
      delete timetable[key];
    }
  });

  tick();
}



loadData();
setInterval(tick, 1000);
setInterval(showAyah, 15000);

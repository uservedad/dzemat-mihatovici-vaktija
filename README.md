# Digitalna vaktija — Džemat Mihatovići

Ovo je prva vizuelna implementacija rasporeda prema dostavljenoj referentnoj slici, s posebnom pozadinskom ilustracijom bez ugrađenog teksta ili vremena:
- tamnozelena i zlatna paleta;
- centralni sat, datumi i trenutni namaz;
- šest kartica vaktije;
- donja traka s datumima i kur'anskim ajetom;
- ciljano za široki ekran 16:9.

## Pokretanje
Najjednostavnije: otvoriti folder u Visual Studio Code i pokrenuti `index.html` uz ekstenziju Live Server. 
Može se otvoriti i direktno u pregledniku, ali učitavanje lokalnog JSON fajla tada može biti blokirano.

## Važno — zvanična vaktija
U ovoj verziji NISU unesena probna vremena. Polja ostaju prazna dok se ne unesu i provjere dnevna vremena za Mihatoviće/Tuzlu.
Zvanični izvor za 2027. je Takvim Islamske zajednice u BiH:
https://islamskazajednica.ba/vaktija
PDF kalendarskog dijela 2027:
https://static.islamskazajednica.ba/uploads/66/31/takvim_vaktija_2027_663191bb10.pdf

PDF daje tabelarne termine za Sarajevo. Za Mihatoviće/Tuzlu treba potvrditi odgovarajuću mjesnu korekciju ili direktno koristiti zvaničnu vaktiju IZBiH za Tuzlu. Nemojte koristiti ovu aplikaciju za određivanje namaskih vremena dok taj skup podataka nije potvrđen.

## Format podataka
U `data/vaktija.json` će se dodati objekat `days` s ključevima `YYYY-MM-DD`, npr.:
{
  "days": {
    "2027-01-01": {
      "fajr": "05:37",
      "sunrise": "07:15",
      "dhuhr": "11:51",
      "asr": "14:01",
      "maghrib": "16:25",
      "isha": "17:52"
    }
  },
  "ayahs": [
    {"text": "Provjereni prijevod ajeta na bosanskom jeziku.", "reference": "Naziv sure, broj ajeta"}
  ]
}
Navedeni primjer termina je iz PDF tabele za Sarajevo i služi samo za objašnjenje formata — nije potvrđen za Mihatoviće i ne treba ga kopirati u vaktiju za džemat.

Sat i datumi koriste `Europe/Sarajevo`, pa se automatski prilagođavaju zimskom/ljetnom računanju vremena na uređaju koji podržava vremenske zone.

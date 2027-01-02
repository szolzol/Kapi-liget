# Fejlesztői átadás · Kapi-liget 0.1.1

## Munkamód és állandó elvárások

- A felhasználóval magyarul kommunikálj. Minden kérésnél aktualizáld az érintett dokumentációt, tesztelj alaposan, és amikor alkalmazható, töltsd fel a változásokat GitHubra és GitHub Pagesre.
- A játék gyerekeknek készül: őrizd meg a meglévő localStorage-mentéseket, szülői beállításokat és a PIN működését.
- 2027. január 1-jétől minden frissítést az asztali mobil-emuláción kívül Android-emulátor valódi Chrome böngészőjében is ellenőrizni kell. Az elmaradást és okát külön jelentsd; az asztali emuláció nem helyettesíti.
- A főképernyő a támogatott telefonokon ne igényeljen görgetést; Kapi neve maradjon jól olvasható az állapotkapszulák mellett.
- Induláskor olvasd el a gyökér `AGENTS.md`, `README.md` és `ADATOK.md` fájlt; vizsgáld meg a `git status`, a közelmúltbeli `git log` és a helyi/távoli főág állapotát. Más munkáját vagy mentetlen változtatását ne írd felül.

## Forrás és adatok

A `dev/` a forrás; a build készíti a `docs/index.html` önálló játékot, a külön `docs/admin/index.html` oldalt, a PWA-fájlokat és az `Eteltar.csv` kivonatot. Nincs szerveroldali kód, távoli adatlekérés vagy külső betűtípus. A `package.json` verzióját a build mindkét HTML metaadatába írja, a service worker tartalmi buildazonosítót használ. A 0.1.1 a korábbi 4.0 működéséből indul; sem a 3-as mentési séma, sem a `kapiliget.guide.v4` kulcs nem változik a kiadási számmal.

A `kapiliget.*` kulcsok a játék helyi adatai; a PIN-beállítás is az egy fájlba exportált, **titkosítatlan** biztonsági mentés része. Importáláskor validálni kell, más alkalmazás originbeli kulcsait tilos törölni. A régi `.kapi` mentések támogatottak. Profil, beállítás, napló és azonosítók megőrzése elsődleges; formátumváltás előtt migrációs teszt szükséges. A PIN gyerekzár, nem titkosítás. Valós családi adat, PIN, kulcs és biztonsági mentés nem kerülhet a repóba vagy tesztbe.

Az admin saját 4–8 számjegyű PIN-t és `kapiliget-admin.*` kulcsokat használ, ezeket a játék mentése nem tartalmazza. A játékból csak a lakat tíz gyors koppintása nyitja; az admin kívül marad a játék service workerének gyorsítótárán. A szerkesztő beküldési állapotát és az issue-k feldolgozását a README és az AGENTS részletezi. Az admin katalógusát a build állítja elő a játék szabályaiból.

A jutalom ne függjön kalóriától, mennyiségtől vagy testsúlytól; a napi határ Budapest ideje szerinti. A megőrzendő azonosítókról, történeti ételpillanatképekről, jóváhagyásról és egyéb gyerekbiztonsági szabályokról az AGENTS és az ADATOK az irányadó.

## Ellenőrzés és kiadás

Node.js legalább 22 szükséges; npm-csomagfüggőség nincs. `npm run check`: build, szabálytesztek és asztali Chrome/Chromium böngészős teszt. Chrome hiányában a böngészős teszt kimarad, ami nem sikeres ellenőrzés; útvonala `CHROME_BIN` változóval adható meg. A főnézetet 320, 390 és 430 px szélességen, 568–915 px magasságtartományban, releváns játékállapotokban és telepített appban is ellenőrizd. A tesztadatok legyenek szintetikusak.

A README Android-fejezete írja le a Google Play rendszerképes emulátor és Chrome előkészítését, a helyi `npm start` mellett futtatott `npm run test:android -- local`, majd telepítés után az `npm run test:android -- pages` parancsot. Mindkét futás ellenőrzi a játék verzióját induláskor és a service workerrel végzett újratöltés után, valamint a megnyitott admin verzióját. Eltérés esetén ellenőrizd az éles fájlokat és a Pages-telepítést. Készüljön képernyőkép; a telepített PWA-t a megfelelő `--standalone` futással külön ellenőrizd. A képeket ne commitold. Külön jelentsd, ha bármely ellenőrzés nem sikerült vagy kimaradt.

Kiadáskor a generált `docs/` állományokkal együtt ellenőrizd a diffet és a távoli főágat; csak a megfelelő, nem felülíró frissítést publikáld. A GitHub Pages a `main` ág `/docs` mappájából épül. Várd meg a telepítés befejezését, és ellenőrizd az éles játékot, admint és service workert. A korábbi telepített ikon Androidon késve frissülhet, iOS-en újra hozzá kell adni; előtte mentés szükséges. Részletek: README.

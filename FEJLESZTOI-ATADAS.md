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

## Családi liget • 0–1. szakasz • fejlesztési ág

**Kiindulás** a 0.1.1 kiadás (`3ddb297`). A `fejlesztes/tarolas-01` ág külön munkafában készült. A játék továbbra is csak helyben ment. A csomagverzió az alapkiadásé marad a következő kiadásig. Az éles játék a [korábbi Pages-címen](https://szolzol.github.io/Kapi-liget/) marad. A fejlesztői előnézet üres böngészőprofilban vagy elkülönített tesztemulátoron használható. Valódi mentést ne másolj ide.

### 0. szakasz • határok

- A helyi build üzemeltetése a meglévő projektben marad, költségkeret 0 Ft. Külső fiók, adatbázis, szolgáltatói kulcs és adattovábbítás nincs. A fejlesztési próbák csak szintetikus adatokat használnak.
- Az első online próba javasolt helye [Frankfurt](https://supabase.com/docs/guides/platform/regions). Az ellenőrzött [Supabase Free keret](https://supabase.com/pricing) 500 MB adatbázis és 5 GB kimenő forgalom. Egy hét inaktivitás után szünetelhet. Induláskor újra ellenőrizni kell a feltételeket. Szünet esetén a projekt kezelője kezdeményezi a folytatást, majd ellenőrzi a visszaolvasást. A helyi játék ettől független. Visszaállítási próba és külön mentés kell a felhős indulás előtt.
- A következő szakasz előtt kijelölendő a felhő üzemeltetője, az első engedélyezett szülő és az elkülönített webcím. Az indulás csak előre kijelölt Google-fiókkal, később meghívással történhet. Az első látogató nem szerezhet kezelői jogot. A régi webcímen a helyi export marad az átviteli út. Új címen nincs automatikus átvétel.
- Gyerekadat előtt tisztázandó az adatkezelő, célok, jogalap, őrzés, törlés és szülői ellenőrzés. A szülőnek külön meg kell mutatni, milyen étkezési és tanulási jelzéseket lát a vendég. Az új tájékoztatást a meglévő bemutató jelölése nem helyettesíti. Az online fejlesztés külön feladat.

### 1. szakasz • helyi tároló

A `dev/storage.js` a játék egyetlen közvetlen localStorage-kapcsolata. A `localGameStore` csak műveletkor kér tárhelyet. A teszt memóriabeli helyettesítőt adhat át. A `load` prioritása v3, v2, prototípus, üres kezdőállás. Sérült v3-nál leáll, nem lép vissza régebbi adatra. Az `update` másolaton dolgozik, a hívó csak sikeres íráskor veheti át az új állapotot. Eltérő eredeti értéknél ütközést jelez. Ez nem garantál többablakos atomikus írást. A jövőbeli szervernek külön műveletekkel és verzióellenőrzéssel kell megoldania a párhuzamos frissítést.

A `dev/backup.js` végzi a fájlformátum kezelését és az ellenőrzést. A helyi v3 állás és a v1 export változatlan. Az import előnézete a betöltéskor ellenőrzött revíziót és PIN-adathosszt is vizsgálja. Az admin külön marad. Sikertelen importnál ellenőrizd az eredeti kulcsokat, tárhelyhibánál a visszaállítás is meghiúsulhat. Helyreállítás előtt mindig őrizd meg az eredeti mentést.

Próbák: `npm test`, `npm run build`, `npm run check`, majd a README helyi Android Chrome és telepített PWA lépései. Külön ellenőrizendő a hálózat nélküli mentés, sérült adat írásvédelme, eltérő ablakok, visszaállítási hiba és más alkalmazások kulcsainak érintetlensége.

## Családi liget • 2. szakasz • adatbázis

A külön frankfurti tesztprojekt és a [jogosultsági modell](database/README.md) elkészült. A két migráció futott, a visszagörgetett próbák után nulla fiók és nulla profil maradt. Az adatbázis külön ellenőrzése `npm run test:db`. A játék buildje ettől független. A szervermentes helyi játék és az admin változatlan. Az online bekötés előtt rögzíteni kell az üzemeltetőt, az első szülőt, a webcímet és az adatkezelési feltételeket. Az első jogosultságot tilos az első belépőnek automatikusan megadni.

## Családi liget · 3. szakasz · 2027-01-02

A fejlesztési ág neve `fejlesztes/tarolas-01`. A main és a Pages alapja változatlanul 3ddb297, 0.1.1. Ne telepítsd ide a próbát. A privát OpenAI Sites kiadás külön tárolóban van, címe https://kapi-liget-csaladi-proba.partedscone9.chatgpt.site/ . Csak a tulajdonosnak elérhető. A Sites saját hozzáférés-ellenőrzése külön lépés. A kapcsolati cím és a nyilvános kliensbeállítás csak a privát csomagba kerül.

- A `dev/notice.js` vezérli a kötelező szülői lépést. A régi gyerekbemutató jelzése és az import nem ad elfogadást. A telefonválasztás a tájékoztatást módosítja. A valódi párosítás, második gondviselő, PIN-helyreállítás, szinkron és látogatás későbbi feladat.
- A `kapi-liget-pilot-6b390f7a` Google-projekt számlázása kikapcsolva. A Google Auth Platform tesztmódban működik, egy tesztelővel. A Supabase tesztprojektben csak Google aktív. A kliens titka kizárólag a szolgáltatóknál kezelendő. A beállításkor megjelent első tesztkulcs letiltva és törölve, a nem használt második letiltva. Egyetlen aktív cserekulcs maradt.
- A `npm run build` önálló, helyi játékot készít. A privát kiadáshoz `npm ci --prefix auth`, majd `node auth/package-site.cjs` szükséges. A környezetben KAPI_CONTACT az engedélyezett kapcsolati adat, KAPI_ORIGIN a pontos HTTPS-origin záró perjel nélkül, KAPI_PUBLIC_KEY kizárólag Supabase publishable kulcs. Üres kulccsal a Google-belépés zárva. A cél `dist/csaladi-liget/dist`, a Sites-manifest a szülőmappában van. A privát csomag nem kerülhet a projekt GitHub-tárolójába.
- A Google visszahívása a Supabase /auth/v1/callback végpontjára mutat. A Supabase Site URL a privát cím gyökere. A PKCE átirányítás ellenőrző értéke sessionStorage-ban van, a munkamenet memóriában marad. A játék semmilyen profiladatot nem küld az RPC-nek. A döntés szerveroldali visszavonása nem törli a Google-fiókot vagy az azonosítási naplókat.
- Ellenőrzések: npm test, npm run build, npm run check, npm run test:db, node --test auth/test.cjs, visszagörgetett Supabase-próba, 320/390/430 px, helyi Android Chrome és telepített PWA. A szülői teszt eldobható, üres profilhoz készült. A Google-kódváltás automatizált tesztje szimulált választ használ. A privát kiadásban a valódi Google-belépés és a visszatérés az „Azonosított szülő” képernyőig sikerült. Ekkor egy Google-azonosító, nulla elfogadás, nulla gyerekprofil és nulla megosztott tagság volt. A szülői elfogadás, újbóli belépés és visszavonás teljes folyamata valódi fiókkal még ellenőrizendő. A távoli privát változat Androidon még nincs ellenőrizve.
- A .com cím nincs lefoglalva. Később ellenőrizd a tulajdonjogot, árakat, DNS-t és a HTTPS-tanúsítványt. Frissítsd az origint, a Supabase visszatérést és a tárhelyre vonatkozó tájékoztatást. A böngésző helyi adatai nem költöznek automatikusan. Valódi családi használat előtt véglegesítendő a jogalap, az adatmegőrzés, a törlési folyamat és a szülői tájékoztató.

## Családi liget · 4. szakasz · 2027-01-02

Az elkülönített Sites-kiadás frissítve, a publikus main és a Pages változatlan. Az új tájékoztató pilot-2. Az előző szakasz beállításai közül a Google-projekt, a tesztelőlista és a tárhely hozzáférése változatlan. A felhős profilpróba és a teljes helyi játék külön útvonal.

- A dev/household.js kezeli a családot, a képes választót és a saját telefon indulását. A háttérbe lépés törli az előző nézetet. Közös telefonon két perctől új választás és PIN kell. A visszatérés és az időközi ellenőrzés figyeli a PIN változatát. Az új kódra a választó és a szülői menü figyelmeztet. Külső üzenet nem megy. A jogosultságot a nyitott profil 30 másodpercenként frissíti, offline felhős játék nincs.
- A próba korlátai egy háztartás fiókonként, két szülő, legfeljebb nyolc kitalált Kapi, egyenként legfeljebb 14 karakteres név. A 30 napos készülékengedély és a tízperces meghívók tesztbeállítások. A párosítás indításakor a szülő PIN-nel engedélyezi a kiválasztott profilt. A kód birtokosa beválthatja a kódot, ezért csak a céltelefonra írd be. A gyerek elsődleges fiókot nem kap. A próbahely tulajdonosi kapuja továbbra is érvényes.
- A dev/notice.js, dev/events.js, dev/parent.js, dev/first.css és dev/build.cjs kapcsolja be az új felületet. Az auth/client.js csak a privát csomagban kér adatokat. A database/04-household.sql telepítve. A közös PIN a szerveren bcrypt ellenőrzést kap. Öt hiba után 30 másodperc zárolás. A helyreállítás új Google-belépést kér, a Google dönti el, kér-e külön jelszót.
- Átment az npm test, npm run build, npm run check, npm run test:db, node --test auth/test.cjs, a helyi Android Chrome és telepített PWA. A tests/household.cjs szimulált választ használ a böngészőben, a 119/120/121 másodperces határt és a késői választ is vizsgálja. A 320/390/430 px képek ellenőrizve. A szerver külön SQL-próbája helyben és a teszt Supabase-en is lefutott. A névtelen HTTP szülői kérés elutasítva. A biztonsági ellenőrzés jelszószivárgás-védelmi figyelmeztetést adott, a projektben csak Google-belépés aktív.
- A közzétett próbán a párosítási oldal és a pilot-2 tájékoztató megnyílt. A két valódi Google-fiók, két valódi készülék, a Google-alapú PIN-helyreállítás teljes útja és a távoli privát változat Androidon még ellenőrizendő. Új tesztelő, tárhelymegosztás és felhős játékadat-átvitel nem történt.
- Az 5. szakasz előtt a telefonjogokat a napló és a műveleti API jogosultságaival össze kell kötni. A profilpróba azonosítója önmagában nem adhat hozzáférést a teljes játékálláshoz.

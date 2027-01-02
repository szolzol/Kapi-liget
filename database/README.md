# Családi liget • 2–4. szakasz

Elkülönített tesztprojekt Frankfurtban, a létrehozáskor visszaigazolt díj 0 USD/hó. A játék még kizárólag helyi mentést használ. Csak a jóváhagyott szülői tesztfiók használható. Gyerekadat nem kerülhet ide.

## Telepített adatmodell

1. `01-family.sql` – `20270102144824_kapi_family_access_v1`. A privát `kapi` séma táblái és az olvasási jogosultságok.
2. `02-sharing.sql` – `20270102144927_kapi_sharing_guard`. A megosztó gondviselő ellenőrzése és keresési indexek.
3. `03-notice.sql` – a telepített `parent_notice_pilot` migráció. A `kapi.test_parents` listát csak az üzemeltető írja. A `public.parent_notice` RPC ellenőrzi a Google-szolgáltatót, az igazolt Google-címet és a pilot-1 verziót. A döntéshez az azonosítót és az időt a szerver adja. Az elfogadás és a visszavonás nem hoz létre eszközt, tagságot vagy megosztást. A lista a játékhoz való hozzáférést korlátozza. A Supabase Auth ettől függetlenül rögzíthet bejelentkezést. A `notice-test.sql` kizárólag üres játékadatbázisban futtatható, a próbát visszagörgeti.
4. `04-household.sql` – a telepített `household_phone_pilot` migráció pgcrypto használatával. A `pilot-2` tájékoztatóra vált. A `public.family_pilot` RPC szülői műveletekhez Google-azonosítást, létező munkamenetet, engedélyezett címet és elfogadást vár. A párosító kód beváltása és a telefon saját korlátozott műveletei gyerekfiók nélkül működnek. A gondviselői meghívó az egész háztartásra szól, a párosítás egyetlen profilra. Mindkét kód 10 percig és egyszer használható. A PIN-csere új Google-munkamenetet és az előző kérés ötperces, egyszer használatos igazolását követeli meg. A szerver először zárolja a háztartás sorát, így a hibákat közösen számolja.

Mind a négy migráció telepítve van a tesztprojekten. Csak új üres tesztadatbázison futtasd őket sorrendben. A `kapi` sémát ne add a Data API által közzétett sémákhoz. Minden táblán aktív a soronkénti védelem. A játékadatokhoz csak a három olvasási nézeten keresztül lehet hozzáférni. A további tizenkét tábla szándékosan nem kapott kliensházirendet. Az ellenőrzés információs jelzései erre és üres adatbázison még nem használt indexekre vonatkoznak.

## Közös olvasási felület a webhez és a későbbi mobilappokhoz

A nézetek a hívó jogosultságával futnak. A saját fiók és a hitelesített munkamenet azonosítójának egyeznie kell az érvényes eszközbejegyzéssel. A gyerek készülékének technikai azonosító kell, személyes Google-fiók nem kell. A 4. szakasz telefonazonosítója csak az elkülönített profilpróbához jó. Nem nyitja meg ezeket a nézeteket. Szülői módban a PIN verziója és a feloldási idő, játék közben az aktív profil dönt. A gondviselő és az eszközhöz rendelt tájékoztató elfogadásának érvényességét is ellenőrizzük.

| GET útvonal | Látható adatok |
| --- | --- |
| `/rest/v1/kapi_profiles_v1` | Saját játékprofil, illetve feloldott szülőnél a rábízott profilok azonosítója, játékállása és revíziója. A játékállásba PIN, fiókadat vagy más profil nem kerülhet. |
| `/rest/v1/kapi_entries_v1` | Ugyanezen profilok naplósorai az étel rögzítéskori adataival és jóváhagyási állapotával. |
| `/rest/v1/kapi_visits_v1` | Közös ligetben külön engedélyezett főoldali kártyák. Név, jel, megjelenés, állapot, étkezési jelzések, számlálók, gondolat és tanulás. Nincs napló vagy továbblépési jog. |

Azonosító alapján szűrve is csak az engedélyezett halmaz látható. Másik profil, lejárt vagy leválasztott eszköz esetén az érintett sorok hiányoznak. Névtelen olvasás és közvetlen írás tiltott. A játékállás szerveroldali írása és a látogatói kártyák összeállítása későbbi szakasz. A belépés előtt a nyilvános fióklétrehozást és a hitelesítési szolgáltatók beállításait külön ellenőrizni kell. Az adatbázis önmagában egy új fióknak nem ad hozzáférést. A szülői módot alkalmazásváltáskor a későbbi szervernek is vissza kell zárnia.

## Ismételhető próba

A projekt gyökeréből Node 22 vagy frissebb környezetben:

```sh
npm ci --prefix database --ignore-scripts
npm run test:db
```

A PGlite csak a fejlesztői teszthez kell. A `test.cjs` memóriában futtatja a PostgreSQL-t, a Supabase azonosítási függvényeit helyettesíti. A `access.sql` az elkülönített Supabase tesztprojekten is lefutott. A teszt tranzakcióban készít próbasorokat, szerepeket és hitelesítési adatokat szimulál, a végén mindent visszagörget. Csak üres tesztkörnyezetben, a teljes fájlt egyszerre futtasd. Utána ellenőrizd a profilok és felhasználók számát.

Vizsgált esetek: két háztartás, két testvér, unokatestvér, ligetkezelő, kívülálló, névtelen kérés, eltérő munkamenet, tiltott módosítás, megosztás visszavonása, szülői döntés visszavonása és eszközleválasztás. A teszt SQL-szintű. A HTTP-végpontok és valódi Google-munkamenetek ellenőrzése az integráció része lesz.


A `household-test.sql` két szintetikus gondviselővel és egy kívülállóval, tranzakcióban teszteli a háztartást. A 4. migráció után ezt futtasd, a régi `notice-test.sql` a 3. migráció utáni állapotra készült. A próba végén ellenőrizd a visszagörgetést. Éles adatot és működő belépési adatot ne használj.

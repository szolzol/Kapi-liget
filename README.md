# Kapi-liget 4.0

Magyar, telefonra tervezett kapibarajáték. Minden profilhoz saját napló, csillagok, kincsek és tanulási sorozat tartozik. Az ételtár közös. A `docs/index.html` egy fájlban tartalmazza a grafikát, a betűtípust és az adatbázist. A használathoz a böngészőn kívül más alkalmazás nem szükséges.

## Első indítás

Első megnyitáskor tíz rövid, léptethető magyarázat mutatja meg a felületet. A világos keret az élő gombokat követi. A hangszóró az adott lépést olvassa fel. A **Kihagyom** gombbal vagy az X-szel kiléphetsz. A bemutató befejezése vagy átugrása után egy rövid ideig látszik a **Hogyan működik?** értesítés. Megérintve megnyílik a részletes útmutató.

A 4.0 első indítását a játék böngészőnként jegyzi meg a `kapiliget.guide.v4` kulcson. Ez nem változtatja meg a profilokat, a PIN-t vagy a naplót. A **Szülői sarok** menüből az útmutató és a **Képes bemutató újra** is elérhető. A sikeres adatátvétel csendben történik. Az eseményekről szóló értesítések külön X-szel bezárhatók, rövid idő után eltűnnek, illetve lapváltáskor is bezáródnak.

## Első öt perc

1. Nyisd meg az oldalt normál böngészőablakban, lehetőleg a később is használt HTTPS-címen. Helyben a lent leírt szervert használd.
2. Elsőként a szülő nyomja meg a jobb felső lakatot. Válassz külön 4–6 jegyű PIN-t, majd ismételd meg. Nincs gyári PIN vagy távoli visszaállítás.
3. A **Szülői sarokban** ellenőrizd a **Gyermek** profilt. A kezdőállásban egy profil van; további profilokat is felvehetsz. A születési év mellett a hónapot és a napot is megadhatod. A törléshez megerősítés és újabb PIN kell.
4. Balra fent az ovis jellel válthatsz játékost. A ceruzával bármikor átírhatod a kapibara nevét. A főoldali palettával nyisd meg a négy színes kapibarafejet. Bökj egyre, és a játék azonnal elmenti a választást.
5. A **Tanulás** fülön minden tevékenységnek van önálló, animált előnézete, amely akkor is lejátszható, ha a főképernyőn Kapi éhes vagy alszik. A bemutató önmagában nem ad jutalmat és nem számít tanulásnak. A választáshoz válaszd például a **Gitározás** kártyát, majd az **Ezt tanulom!** gombot. A főoldali **Mai kaland** már mutatja a választást és a haladást.
6. Érintsd meg a napszaknak megfelelő étkezési gombot, válassz ételt és mennyiséget. A darabszám tört is lehet. A szülő a tételt, az adagot és a profilt ellenőrizve PIN-nel hagyhatja jóvá. A naplóban az étel és a mennyiség is javítható. A javított tételt újra jóvá kell hagyni.
7. Tartsd az ujjad egy gombon vagy képes kártyán nagyjából 0,6 másodpercig. A felolvasás helyi magyar beszédhangot igényel. A hosszú nyomás elengedéskor sem indítja el a gomb műveletét. A görgetés megszakítja a gesztust. PIN-t és beírt mezőértéket a játék nem olvas fel.

## Egy nap a ligetben

Az órát Budapest ideje vezérli. A határidőpont már a következő sáv része. A háttérből visszatérő játék is ellenőrzi az időt.

| Idősáv | Főgomb | Mi történik? |
| --- | --- | --- |
| 07:00–11:00 | Reggelizem | Reggel Kapi éhesen ébred. |
| 11:00–16:00 | Ebédelek | Új étkezés indul, a reggeli csillag megmarad. |
| 16:00–21:00 | Vacsorázom | A harmadik étkezéssel is szerezhető csillag. |
| 21:00–07:00 | Jó éjszakát! | Minden háttér elsötétül, Kapi szuszog, a feje fölött ZzZ lebeg. |

**Étkezéssáv.** A zöld mosoly jóváhagyott kalandételt jelez. A piros arc azt mutatja, hogy az aktuális vagy korábbi étkezésben még nincs ilyen jóváhagyás. A szürke órás étkezés később következik. A sötét keret az éppen aktuális sávot jelöli. A hangszóró elmondja a gazdit, a kapibara nevét, hangulatát és az aktuális tanulás állását. A tényleges hanghoz a böngésző számára elérhető, telepített magyar beszédhang szükséges.

**Csillagok.** Minden új játékos 10 csillaggal indul. A korábbi játékállások kezdőkerete és költése megmarad. A szürke csillag és a **Megvan** jelzés mellett továbbra is lehet ételt rögzíteni. Az idősáv első jóváhagyott, jutalmazható étele 3 csillagot ér. Ilyenkor Kapi felvidul és bemutatja a kiválasztott, már ismert tevékenységet. Napi maximum 9 új csillag gyűjthető. Újabb adag, nagyobb mennyiség vagy több kcal nem növeli a jutalmat. A későbbi jóváhagyás az eredeti naphoz és étkezéshez tartozik. A naplójavítás után is megmaradnak a megvett tárgyak. A játék szükség esetén megtartja a már elköltött csillagok jóváírását.

**Energia.** Egy naphoz elég egy jóváhagyott kalandétel. Minden egymást követő ilyen nap 3 energiát ér. A villám a teljes aktuális sorozatot jelzi. A tegnapig megszerzett energia ma még megmarad. A **Mai kaland** csak a tevékenység kiválasztásának napjától számol. A mai jóváhagyás akkor is számít, ha a választás előtt történt. A tanulásért nem kell fizetni.

| Energia | Egymást követő napok | Választható tevékenységek |
| --- | ---: | --- |
| 6 | 2 | Labdázás, kertészkedés, buborékfújás, horgászat, papírrepülőzés, virágkötés |
| 9 | 3 | Hulahoppozás, festés, tánc, gitározás, palacsintasütés, lufin repülés |
| 12 | 4 | Dobolás, trambulin, úszás, zongorázás, korcsolyázás |
| 15 | 5 | Zsonglőrködés, gördeszkázás, síelés, varázslás, űrséta |

Például hétfőn reggeli után 3/9, kedden az ebéddel 6/9, szerdán a vacsorával 9/9 a gitározás. A többi étkezés ezeken a napokon csillagot adhat. Az utolsó jóváhagyáskor Kapi megtanulja a tevékenységet. A **Már tudom** részből később újra kiválasztható, és a következő tanulás alatt is játszható.

Ha egy teljes nap kimarad, a főoldalon újrakezdheted az aktuális tanulást vagy választhatsz másikat. A megtanult tevékenységek megmaradnak. Az adott napon befejezett kaland után a következő másnap indul. Ugyanez történik, ha 21 óra után aznap még nincs jóváhagyott kalandétel. A különböző nehézségű leckék egyik ötletforrása a [TeveClub Trükktár](https://www.teveclub.hu/trukktar.pet). Az animációkat a játék saját rajzolókódja készíti.

## Kincsek

A 86 megvásárolható tárgy hat kategóriájából egyszerre egy-egy lehet aktív. A kártya először előnézetet nyit. A **Megveszem** azonnal aktiválja a tárgyat. A már megszerzett kincsek használata ingyenes.

| Kategória | Kínálat |
| --- | --- |
| Ruha és Ékszer | 20 ruha és 20 ékszer |
| Extrák | 20 játék és 6 animált kedvenc. Pihe 10, Morzsi 12, Cirmos 14, Bubi 16, Csipi 18, Panda 21 csillag. |
| Sapkák | 10 lehetőség, köztük az alma. Kezdetben nincs semmi a fejen. |
| Hátterek | A Tavacska minden profilban azonnal megvan. Megvehető még a Virágváros, a Havas hegy, a Sivatag és a Gyerekszoba. |
| Szemfestés | 6 szín és minta szempillával. Egy érintéssel kikapcsolható. |

## Az ételek sorrendje

| Beállítás | Működés |
| --- | --- |
| Betűrend | Magyar ábécé szerinti növekvő sorrend. |
| Utoljára ettem | A legutóbbi jóváhagyott étkezés napja és napszaka szerint. Azonos sávban a később beírt tétel kerül előre. |
| Népszerűség | Az adott gyerek jóváhagyott bejegyzéseinek darabszáma szerint. Azonos gyakoriságnál betűrend dönt. Ez a kezdőbeállítás. |

A két naplóalapú sorrendben a még nem választott ételek betűrendben követik a már naplózottakat. A keresés és csoportszűrés mindhárom rendezéssel használható.

## Az ételtár kezelése

A **Szülői sarok → Ételtár kezelése** és a **Napló → Ételtár szerkesztése** ugyanazt a védett listát nyitja. Az összes gyári és saját étel szerkeszthető. Kereshetsz név vagy csoport szerint. Az új ételhez nevet, egységet, adagtömeget vagy térfogatot, kcal-értéket 100 g vagy 100 ml alapján, csoportot és pixelikont válassz. A fehérje opcionális. A **Kalandnapot és csillagot adhat** kapcsolóval engedélyezheted a jutalmat.

A törlés minden profil listájára érvényes. A **Törölt ételek** szűrőből bármelyik tétel visszaállítható. Az ételtár szerkesztése megőrzi a korábban naplózott adagok adatait. A naplóban a jóváhagyott, ismert mennyiségű ételek becsült összege látszik. Az `ADATOK.md` ismerteti a számításokat, a forrásokat és a szülői korosztályi útmutató korlátait.

## Mentés, telefonváltás és adatvédelem

- A játék helyi böngészőtárat használ. A sikeres módosítás minden műveletnél mentődik. A helyi adatok nincsenek titkosítva, a PIN alkalmazáson belüli gyerekzár. A készüléket vagy a böngészőt kezelő személy hozzáférhet az adatokhoz. Az azonos domainen futó más oldalak is megoszthatják a tárat. Használj megbízható, lehetőleg külön webcímet. [A localStorage működése](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
- A szülői mód két perc tétlenség vagy alkalmazásváltás után visszazár. Öt hibás kód után 30 másodperc a várakozás. A profilváltás szabad. Az egyik gyerek a másik naplóját is láthatja.
- Telefoncsere vagy böngészőadat-törlés előtt válaszd a **Szülői sarok → Biztonsági mentés** menüt. Mentsd el az egyszeri hosszú kulcsot például jelszókezelőbe, majd töltsd le a hozzá tartozó `.kapi` fájlt. Minden fájl saját kulcsot kap. A két részt külön őrizd. Az állomány az összes profilt tartalmazza. A PIN nem kerül a fájlba.
- A célkészüléken először állíts be PIN-t. A **Visszaállítás fájlból** gomb után válaszd ki a mentést, majd add meg a hosszú kulcsot. Ellenőrizd a profilok számát. Az utolsó PIN-es megerősítés lecseréli a teljes helyi állást. A helyi PIN változatlan. Az állások nem egyesülnek. Ha ott már volt játékállás, előbb arról is készíts külön másolatot.
- Ha ugyanazt a webhelyet és böngészőprofilt használod, a 4.0 tovább használja a 3.0 mentését (`kapiliget.family.v3`), és ennek hiányában felismeri a régebbi verziókat is. A 2.0 kulcsát és a régi prototípusét nem törli. A korábbi tételekhez hiányzó napszakot a játék ismeretlenként jelöli. A korábbi napi jutalom egyetlen jóváírásként marad meg. A játék a 2.0-ból és 3.0-ból exportált mentéseket is fogadja.
- Új webcímre vagy telefonra váltás előtt **a még működő korábbi példányból** készíts biztonsági mentést. A HTML feltöltése önmagában nem viszi át a telefonon tárolt adatokat.
- Privát böngészőablak bezárásakor vagy webhelyadatok törlésekor elveszhet a helyi állás. A közvetlenül megnyitott HTML fájl tárhelykezelése böngészőfüggő. Online szinkronizálás nincs.

## Fejlesztés VS Code-ban

Node.js 22 vagy frissebb szükséges a fejlesztői parancsokhoz. Nincs telepítendő npm-függőség. A kész HTML megnyitásához Node.js sem kell.

1. Csomagold ki a projektet, majd a **File → Open Folder** menüvel nyisd meg a `package.json` mappáját.
2. A **Terminal → Run Task → Kapi • Helyi előnézet** automatikusan lefuttatja a teszteket, felépíti az oldalt és indítja a szervert.
3. Nyisd meg a [helyi előnézetet](http://127.0.0.1:5500/). Változtatás után indítsd a **Run Build Task** feladatot, majd frissítsd a böngészőt. A szerver leállítása Ctrl+C.
4. A chathez a `PROMPTOK.md` feladatai közül válassz egyet. A `dev` mappán dolgozz. A `docs/index.html` és az `Eteltar.csv` a következő összeállításkor felülíródik.

```sh
node --test tests/liget.test.cjs
node dev/build.cjs
node dev/preview.cjs
```

| Fájl | Feladat |
| --- | --- |
| dev/rules.js | Katalógusok, profilok, napok, jutalmak, életkor, számítások |
| dev/foods.json | Beépített ételek azonosítóval és számítási adatokkal |
| dev/diary.js | Kereső, adag, napló, szülői útmutató és forráshivatkozások |
| dev/app.js, dev/events.js, dev/journey.js | Állapot, nézetek, események, mentés |
| dev/parent.js, dev/pantry.js, dev/pin.js, dev/backup.js | Szülői műveletek, PIN, hordozható mentés és adatséma |
| dev/pixel.js, dev/actor.js, dev/icons.js, dev/wardrobe.js | Rajzolás, ruhatár, sportok és ovis jelek |
| dev/index.tpl, dev/base.css, dev/styles.css | HTML-keret és mobilos stílus |
| dev/guide.js, dev/first.css | Útmutató, értesítések, első indítás és mobilos kiegészítések |
| dev/feedback.js | Étkezésjelzés, felolvasandó szöveg, előnézeti állapot és gombikonok |
| dev/foodart.js | Ételek pixelgrafikái és az ételválasztó ikonjai |
| dev/voice.js | A hosszú lenyomás felismerése, a normál kattintás elnyomása |
| dev/liget.webp, dev/scenes.webp, dev/font.woff, dev/Nunito-OFL.txt | Háttér, magyar betűkészlet, licenc |
| tests/liget.test.cjs | Automatizált szabály-, adatsor- és grafikai tesztek |

## GitHub Pages

A `docs` mappa azonnal kiadható. Tedd a projektet a saját GitHub-tárolódba. A **Settings → Pages → Build and deployment** résznél válaszd a **Deploy from a branch** lehetőséget, a projekt fő ágát és a **/docs** mappát, majd a **Save** gombot. A kész HTML-t is commitold. Nem szükséges GitHub Actions. [GitHub útmutató](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

A GitHubra feltöltött kód nyilvánossá válhat. A valódi születési évet, naplót és PIN-t csak a futó játékban add meg. A biztonsági mentést és a kulcsot soha ne tedd a repóba.

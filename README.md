# Kapi-liget 0.1.1

## Családi liget · 4. szakasz · privát próba

Az eredeti 0.1.1 marad a GitHub Pagesen. A fejlesztési ágat külön, tulajdonosi hozzáférésű HTTPS-oldalon próbáljuk. A tárhely ChatGPT-belépést kérhet. A játékban a helyi út Google nélkül működik. Szülői tájékoztató, elfogadás, PIN és telefonválasztás után indul a játék. A „Most nem” után a korábbi állás megmarad.

A Szülői sarokban az „Adatkezelés és biztonság” és a „Hogyan működik a családi liget?” újranyitható. A felhős próba most profilválasztásra és Kapi simogatására szolgál. A teljes játék továbbra is a helyi módban érhető el. Kizárólag kitalált játékadatot használj.

1. A Szülői Google-próba után fogadd el az új tájékoztatót, majd válaszd a Háztartás és telefonok gombot. Hozz létre egy háztartást, adj meg közös PIN-t, majd az Új Kapi gombbal válassz nevet és jelet.
2. Közös telefonon válaszd a Közös telefon beállítása gombot. A gyerek rámutat a képre, a szülő beírja a PIN-t. Átadáskor nyomd meg a Más játszik gombot.
3. Saját gyerektelefonhoz a szülő a választott Kapi mellett indítja a párosítást. A gyerek telefonján a kezdőlap Saját telefon párosítása gombjához írd be az egyszeri kódot.
4. A második szülő külön gondviselői kódot kap. A meghívott a saját engedélyezett Google-fiókjával, a meghívóval és a közös PIN-nel csatlakozik. A privát tárhely jelenleg csak a tulajdonost engedi be, így a második valódi szülő tesztjéhez külön hozzáférés szükséges.

A napló, a helyi PIN és a játékállás helyben marad. A két webcím külön tárhelyet használ. [A próba részletei](FEJLESZTOI-ATADAS.md).

Magyar, telefonra tervezett kapibarajáték. Minden profilhoz saját napló, csillagok, kincsek és tanulási sorozat tartozik. Az ételtár közös. A `docs/index.html` önálló HTML-ként tartalmazza a játék grafikáját, betűtípusát és adatbázisát; a telepíthető, offline apphoz a `docs` mappában a build által készített manifest, ikonok és service worker is szükséges.

## Mi változott a 0.1.1-ben?

Az Android-teszt most már a játék és a szerkesztő betöltött verzióját is összeveti a `package.json` verziójával. A teszt megvárja az új dokumentum betöltését, és jelzi, ha valamelyik oldal még a korábbi verziót mutatja. A 0.1.0 mentései, a szülői beállítások és a PIN változatlanul használhatók. A játék szabályai és az ételtár nem változtak.

## Első indítás

Első megnyitáskor egy szülőnek szóló üdvözlőkártya és tíz rövid, léptethető magyarázat mutatja meg a felületet. A világos keret az élő gombokat követi. A hangszóró az adott lépést olvassa fel. A Tanulás lépés az új tevékenységek tanítását és a kitartó, egészséges életmódot, a Kincsek lépés az étkezésekért kapott csillagok felhasználását magyarázza. A Kihagyom gombbal vagy az X-szel kiléphetsz. A bemutató befejezése vagy átugrása után egy rövid ideig látszik a **Részletes kézikönyv** értesítés. Megérintve megnyílik a szülőnek szóló részletes útmutató, benne kiemelve a tápértékbecslés korlátaival.

A korábbi 4.0-ban bevezetett első indítást a játék továbbra is a `kapiliget.guide.v4` kulcson jegyzi meg. A 0.1.1 kiadási verzióra váltás nem változtatja meg ezt a kulcsot, a profilokat, a PIN-t vagy a naplót. A **Szülői sarokból** az útmutató érhető el. Az értesítések külön X-szel bezárhatók, rövid idő után eltűnnek, illetve lapváltáskor is bezáródnak. A bemutató végén előbb a **Részletes kézikönyv**, majd külön értesítésben a telepítési lehetőség jelenik meg.

## Telepítés és offline használat

A **Szülői sarok → Beállítások → Offline appként telepítés** menüpont később is elérhető; a bemutató után külön értesítés is felajánlja. A telepítés előtt az oldalnak HTTPS-en online be kell töltődnie, hogy a service worker eltárolhassa a játékot és az ikonokat. A következő megnyitás internet nélkül is működhet. Az app a hálózatról kéri az új HTML-t; új kiadásnál frissítsd vagy nyisd meg újra online, a service worker pedig a korábbi gyorsítótárat lecseréli. Az offline mód nem szinkronizál és nem készít felhőmentést.

- **Android / Chrome:** ha a böngésző felajánlja, az **Offline appként telepítés** gomb megnyitja a telepítési ablakot. Ha nem jelenik meg ilyen gomb, a Chrome **⋮ → Alkalmazás telepítése** vagy **Hozzáadás a kezdőképernyőhöz** menüjéből indítható.
- **iPhone / iPad:** Safariban nyisd meg az oldalt, koppints a **Megosztás → Főképernyőhöz adás** menüpontra, kapcsold be a **Megnyitás webappként** beállítást, majd válaszd a **Hozzáadás** lehetőséget. Az iOS telepítését a weboldal nem tudja programból elindítani.
- **Mentések:** a telepítés nem módosítja a meglévő localStorage-adatokat és nem változtatja meg a 3-as mentési sémát. Az iOS-en a Safariból telepített webapp helyi tárhelyének megosztása böngésző- és rendszerverziótól függhet; telepítés előtt készíts biztonsági mentést. Ha a telepített appban nem látod a korábbi profilokat, a Szülői sarok **Visszaállítás fájlból** funkciójával töltsd be a mentést. Eszközök között továbbra sincs automatikus szinkronizálás.

Az alkalmazásikon Kapi nagyon közeli, a négyzetet kitöltő, mosolygó pixelfeje. A build a játék saját kapibararajzolójából (`dev/actor.js`) készíti, csak a fej rétegét kivágva, így az ikon mindig a játékbeli Kapira hasonlít. Készül SVG, 192 és 512 px-es PNG, külön `maskable` változat Androidra (a szem, a pofapír és a száj a kerek maszk biztonsági körén belül marad), valamint 180 px-es `apple-touch-icon.png` az iOS kezdőképernyőjéhez. Az ikon átlátszatlan, így nem kap fekete sarkot.

A már telepített app ikonja nem mindig cserélődik azonnal. Androidon a Chrome az online megnyitás után, a háttérben frissíti a telepített appot; ez akár egy napig is tarthat, és néha megerősítést kér. iOS-en a kezdőképernyőre tett ikon nem frissül: a régi ikont törlés után a Safari **Megosztás → Főképernyőhöz adás** menüjével lehet újra. A törlés előtt készíts biztonsági mentést, mert iOS-en a parancsikon törlése a tárolt adatokat is törölheti.

A böngésző vagy a telefon vissza gombja lehetőség szerint megerősítést kér az alkalmazás elhagyása előtt. A párbeszédet a böngésző vezérli, és felhasználói érintéshez kötheti vagy letilthatja. A rendszeres bezárás, alkalmazásváltás, kilövés vagy újratöltés nem minden telefonon és böngészőben fogható meg; telepített alkalmazásból a kilépés sem garantálható így.

## Első öt perc

1. Nyisd meg az oldalt normál böngészőablakban, lehetőleg a később is használt HTTPS-címen. Helyben a lent leírt szervert használd.
2. Elsőként a szülő nyomja meg a jobb felső lakatot. Válassz külön 4–6 jegyű PIN-t, majd ismételd meg. Nincs gyári PIN vagy távoli visszaállítás.
3. A **Szülői sarokban** ellenőrizd az **Én** profilt; a profilok listája a **Profilok** részben jelenik meg. Az új játék egy profillal indul; a bal felső profilválasztó **Új profil** gombjával is felvehetsz másikat, szülői PIN-nel. A születési évet görgethető listából választhatod ki. Profil törléséhez megerősítés és PIN kell.
4. Balra fent a **Jelem** ikont és profilnevet tartalmazó gombbal válthatsz játékost. A profil és Kapi neve legfeljebb 8 karakter lehet. A ceruzával bármikor átírhatod Kapi nevét. A bunda nyolc színből választható (Barna, Szürke, Fehér, Fekete, Rózsa, Kék, Világos, Lila; a képernyőolvasó a teljes nevet mondja, például „Világosbarna”). A szín profilonként 24 óránként egyszer változtatható, a szülői profilszerkesztőben is; a zárolt színek halványak, és a szöveg megmondja, mikortól választható újra. Az új profil létrehozásakor választott szín nem számít cserének; a főoldali Kapi-kép bal alsó sarkában lévő hangszóró felolvassa az állapotát és az aktuális tanulását, a hátralévő napok nélkül. A profilnév keskeny telefonon is elfér vagy rövidül. Az alsó otthon gomb Kapi nevét mutatja.
5. A főoldali kapszulák Kapi állapotát és éppen végzett tevékenységét a nevével egy sorban mutatják, például **Lustálkodik** vagy **Fogat mos**; szűk telefonon a név rövidülhet. Az alsó Tanulás blokk külön az éppen tanult tevékenységet jelzi. Ha Kapi éhes, a fogmosáson kívüli választott mozdulatot nem játssza le, ezért a kapszulában a pihenés látszik. A **Tanulás** fülön az előnézetek egyszer játszódnak le; a még nem megtanult és a folyamatban lévő tanulás szürkeárnyalatos. Az előnézet jelzi, hány egészséges nap kell a tanuláshoz. A **Lustálkodás** és a **Fogmosás** már kezdettől elérhető. A fogmosás három percig tart, utána a lustálkodás tér vissza; a többi választott mozdulat legfeljebb öt percig aktív. Új tanulás 0-ról indul; a mai jóváhagyott, jutalmazható étel akkor is beleszámít, ha már a tanulás kiválasztása előtt rögzítetted. Alvás közben Kapi csak alszik.
6. Válassz étkezési sávot, ételt és mennyiséget. Ugyanazt az ételt egy étkezésbe csak egyszer lehet felvinni. Jóváhagyás után a **Még valamit ettem** ugyanahhoz az étkezéshez ad további ételt: az első PIN legfeljebb két percig, kizárólag ebben a folyamatban érvényes. Befejezéskor a Napló marad nyitva. Bezárás, másik lap vagy profil választása, alkalmazásváltás és lejárat megszünteti a feloldást; szerkesztéshez és más szülői művelethez továbbra is külön védelem tartozik. A napirendet a szülő a **Szülői sarok → Napirend** menüben állíthatja. A PIN-es jóváhagyás alapból bekapcsolt, de a **Mentés és védelem** résznél kikapcsolható; ilyenkor a megerősítő gomb **Tényleg megettem!**. Naplóbejegyzés törléséhez nem kell PIN; a profil törlése továbbra is szülői PIN-hez kötött.
7. Tartsd az ujjad egy gombon vagy képes kártyán nagyjából 0,6 másodpercig. A felolvasás helyi magyar beszédhangot igényel; a hangokat a **Szülői sarokban** ki- és bekapcsolhatod. Éjszaka automatikusan elnémul, a hangszórók ilyenkor szürkék és inaktívak. A hosszú nyomás elengedéskor sem indítja el a gomb műveletét. A görgetés megszakítja a gesztust. PIN-t és beírt mezőértéket a játék nem olvas fel.

Ha Kapi éhes, vagyis az aktuális étkezésre még nem evett, minden percben 20 másodpercre egy gondolatbuborék jelenik meg a feje fölött egy véletlenszerű, egészségesnek jelölt zöldség vagy gyümölcs képével (a családi ételtárból törölt tételek nélkül). A buborék nem fogja meg az érintést, nem takarja a hangszórót, csökkentett mozgásnál mozdulatlan, és a képernyőolvasó a nevével együtt („Kapi erre gondol: Eper”) olvassa. A felhő bal felül, a két kis pötty a fej fölött van, így nem takarja Kapi arcát. Jóllakott Kapinál és alvás alatt nem jelenik meg.

A felső sáv (profilválasztó, csillagok, egészséges napok, lakat) minden nézetben a képernyő tetején marad, görgetéskor is, telefonon és asztali gépen egyaránt; az alsó menü ugyanígy alul marad.

A 320–430 px széles és 568–915 px magas telefonos főoldal nem igényel görgetést: a kép a látható helyhez igazodik, így a jóváhagyásra váró étel és a Tanulás kártya is elfér. Kapi neve elsőbbséget kap; a tevékenységkapszula csak a szükséges helyet foglalja el, szűk helyen a felirata rövidül. Megszakadt tanulásnál a Tanulás kártyát megnyitva lehet újrakezdeni vagy mást választani. A 480 px-nél alacsonyabb ablakban a vezérlők görgetéssel továbbra is elérhetők.

## Egy nap a ligetben

Az órát Budapest ideje vezérli. A határidőpont már a következő sáv része. A háttérből visszatérő játék is ellenőrzi az időt.

| Idősáv | Főgomb | Mi történik? |
| --- | --- | --- |
| Alapból 07:00–11:00 | Reggelizem | Reggel Kapi éhesen ébred. |
| Alapból 11:00–16:00 | Ebédelek | Új étkezés indul, a reggeli csillag megmarad. |
| Alapból 16:00–21:00 | Vacsorázom | A harmadik étkezéssel is szerezhető csillag. |
| Alapból 21:00–07:00 | Jó éjszakát! | Az egész felület éjszakai színpalettára vált, Kapi alszik. |

A négy időpont a **Szülői sarok → Napirend** ablakban módosítható. Éjszaka a **Jó éjszakát! → Napirend** gomb is ide vezet, szülői PIN-azonosítás után. Az **Alvás bekapcsolása** jelölőnégyzettel a szülő kikapcsolhatja az alvást; ilyenkor Kapi nem alszik, az éjszakai órákban is vacsora marad aktív. Alapból az alvás be van kapcsolva. Étkezéssávokon napkelte, déli nap és napnyugta ikonja látszik.

**Étkezéssáv.** A zöld mosoly azt jelzi, hogy az étkezéshez már rögzítettél valamit; étkezési csillag és egészséges nap csak jóváhagyott, jutalmazható étel után jár. A sárga sávban még rögzíthetsz ételt, a szürke óra későbbi étkezést jelez. Az adott napon a korábbi sávok is megnyithatók.

**Csillagok.** Minden új játékos 10 csillaggal indul. A korábbi játékállások kezdőkerete és költése megmarad. Egy étkezésben legfeljebb 3 különböző, jutalmazható étel ad 1-1 csillagot; naponta így legfeljebb 9 szerezhető. Ugyanaz az étel ugyanabban az étkezésben csak egyszer rögzíthető. A mennyiség és a kcal nem növeli a jutalmat. A későbbi jóváhagyás az eredeti naphoz és étkezéshez tartozik. A naplójavítás után is megmaradnak a megvett tárgyak.

**Egészséges napok.** Egy naphoz elég egy jóváhagyott, jutalmazható étel. Az egymást követő napok száma látszik felül és a **Tanulás** fülön. Minden új tanulás 0-ról indul; a mai egészséges étel a kiválasztás előtt is beleszámít. A **Lustálkodás** az alaptevékenység. A **Fogmosás** a régi profilokban is ingyen, tanulás nélkül választható, éhesen is. Három percig tart, az étkezési sáv váltása önmagában nem szakítja meg; másik mozdulat választásakor vagy alváskor megszakadhat. A többi megtanult mozdulat legfeljebb öt percig aktív. A ruha, ékszer, társ és háttér a mozdulat közben is látszik. Alváskor az alkalmazás éjszakai témára vált, és a reggeli, ebéd, vacsora, kincsek és tanulás inaktív. Az alvás kikapcsolásakor az étkezések és a tanulás éjjel is használhatók.

| Egymást követő egészséges napok | Választható tevékenységek |
| ---: | --- |
| 1 | Zuhanyzás |
| 2 | Labdázás, kertészkedés, buborékfújás, horgászat, papírrepülőzés, virágkötés, dekázás, társasjátékozás, babaházas játék |
| 3 | Hulahoppozás, festés, tánc, gitározás, palacsintasütés, lufin repülés |
| 4 | Dobolás, trambulin, úszás, zongorázás, korcsolyázás, góljöröm |
| 5 | Zsonglőrködés, gördeszkázás, síelés |
| 7 | Varázslás, űrséta |

Összesen 27 különböző tevékenység tanulható meg. A zuhanyzás egy egészséges napot igényel: ha aznapi jutalmazható ételt már jóváhagytak, a kiválasztásakor azonnal megtanulható. A zuhanyrózsából vízcseppek hullanak, szappanbuborékok jelennek meg; csökkentett mozgásnál álló kép látható. A varázslás és az űrséta folyamatban lévő tanulása is hét napig tart; a korábban már megtanult tevékenységek megmaradnak. A kivezetett cicás babaházi játék régi mentésbeli adatai megmaradnak, de már nem jelenik meg és nem akadályozza egy másik tevékenység tanulását. A mozdulatokat saját pixelgrafikák jelenítik meg.

Például hétfőn reggeli után 1/3, kedden az ebéddel 2/3, szerdán a vacsorával 3/3 egészséges nap a gitározás. A többi étkezés ezeken a napokon csillagot adhat. Az utolsó jóváhagyáskor Kapi megtanulja a tevékenységet. A **Már tudom** részből később újra kiválasztható, és a következő tanulás alatt is játszható.

**Csalókódok teszteléshez.** Az alsó **Kincsek** gombra 3 másodpercen belül tízszer koppintva 10 bónuszcsillagot kapsz. A **Tanulás** gomb ugyanígy 3 bónusznapot ad a kiválasztott tanuláshoz, legfeljebb a befejezésig. Ez egy már megszakadt tanulás hiányzó napjait nem pótolja, és új tanulásra nem vihető át. Az aktív fülön is számítanak a koppintások, az utolsó háromnál visszajelzést kapsz. A kódok nem kérnek PIN-t, nem módosítják a naplót vagy az egészségesnap-sorozatot, és alváskor nem érhetők el. A jobb felső lakat tíz gyors koppintása a szerkesztői aloldalt nyitja meg; lásd a [Szerkesztői javaslatok](#szerkesztői-javaslatok) részt.

Ha egy teljes nap kimarad, a főoldalon újrakezdheted az aktuális tanulást vagy választhatsz másikat. A megtanult tevékenységek megmaradnak. Az adott napon befejezett tanulás után a következő másnap indul. Ugyanez történik, ha 21 óra után aznap még nincs jóváhagyott jutalmazható étel. A különböző nehézségű leckék egyik ötletforrása a [TeveClub Trükktár](https://www.teveclub.hu/trukktar.pet). Az animációkat a játék saját rajzolókódja készíti.

## Kincsek

A 96 megvásárolható tárgy hat kategóriájából egyszerre egy-egy lehet aktív. A kártya először színes előnézetet nyit. A **Megveszem** azonnal aktiválja a tárgyat. A még meg nem szerzett tanulások teljes előnézete — a háttérrel együtt — szürkeárnyalatos. A már megszerzett kincsek használata ingyenes.

| Kategória | Kínálat |
| --- | --- |
| Ruhák, Ékszerek | 22 ruha és 22 ékszer; elöl a Rózsaszín póló, utána az új Öltöny, illetve a Pici nyaklánc. |
| Extrák | 20 játék és 8 animált kedvenc; elöl a Kis vitorlás. A kedvencek ára 10–15 csillag. |
| Sapkák | 12 lehetőség, köztük elöl a Barack. Kezdetben nincs semmi a fejen. |
| Hátterek | Elöl az Osztályterem, utána az ingyenes Tavacska. Megvehető a Virágváros, a Havas hegy, a Sivatag és a Gyerekszoba is. |
| Szemek | 7 szín és minta szempillával; elöl a Fekete szemfesték. Egy érintéssel kikapcsolható. |

A kategóriánként elsőként szereplő hat egyszerű kincs mellett több korábbi kincs ára is legfeljebb 3 csillag; az Alma 2 csillagba kerül. A többi 75 kincs ára 4–15 csillag. Az ár játékbeli megkülönböztetés, nem valódi értékítélet. A család kérésére a Focimez, Vitorlás, Ugró béka, Telefon, Laptop, Számítógép, Tablet és AI-sapka kivezetett kincs: új profil már nem veheti meg, de akinek megvan, annál a kincslistában marad, továbbra is felveheti, és a mentett azonosító nem változik. A 2-es focimez neve Csíkos focimez lett. Az árcsökkentés nem módosítja a korábbi költést, egyenleget vagy megszerzett tárgyakat. A kincsek saját, márkajelzés nélküli pixelgrafikák.

## Az ételek sorrendje

| Beállítás | Működés |
| --- | --- |
| Betűrend | Magyar ábécé szerinti növekvő sorrend. |
| Utoljára ettem | A legutóbbi jóváhagyott étkezés napja és napszaka szerint. Azonos sávban a később beírt tétel kerül előre. |
| Népszerűség | Az adott gyerek jóváhagyott bejegyzéseinek darabszáma szerint. Azonos gyakoriságnál betűrend dönt. Ez a kezdőbeállítás. |

A két naplóalapú sorrendben a még nem választott ételek betűrendben követik a már naplózottakat. A keresés és csoportszűrés mindhárom rendezéssel használható. A főoldalról választott korábbi étkezés is teljes listával indul; további találatok a **Több étel** gombbal jelennek meg. Az ugyanabban az étkezésben már rögzített ételek is látszanak, **Már a naplóban** jelöléssel: rájuk koppintva a meglévő bejegyzés nézhető meg és javítható, duplikált felvitel nélkül.

Az étkezés ételválasztójában az egészségesnek jelölt kártyák halványzöldek, sarkukban mosoly látható; a bal oldali listában az egészséges és a nem egészséges ételekre is lehet szűrni. A napló dátumválasztójában a dátum mellett a hét napja is megjelenik, a napi becslés a nap nevével egy sorban látható.

Az italok között a 100%-os narancslé alapból jutalmazható; a hozzáadott cukros üdítő és a szénsavas üdítő nem. A gyümölcslé játékbeli jelölése nem jelenti azt, hogy az egész gyümölccsel táplálkozásilag egyenértékű. A régebbi kólabejegyzések eredeti neve és a szülő által módosított ételek megmaradnak.

Az új ételválasztóban 1,5%-os tej és gyümölcsjoghurt szerepel a 2%-os tej és a banános joghurt helyén. A régi tételek azonosítója és adatai a korábbi naplóban változatlanok; az ételtárban **Korábbi** jelöléssel találhatók, a szülői szerkesztés és mentés után újra választhatók. Ha a szülő korábban saját adatokkal módosította őket, a családi változat továbbra is választható. A növényi tej értékei zabital-, a gyümölcsjoghurté epres termékpéldából származnak. A három új kenyérféle tápértéke mintaarányok becslése; a tonhal és a sárgadinnye már korábban is megtalálható volt. A forrásokat és korlátokat az `ADATOK.md` részletezi.

## Az ételtár kezelése

A **Szülői sarok → Ételtár kezelése** és a **Napló → Ételtár szerkesztése** ugyanazt a védett listát nyitja. Az összes gyári és saját étel szerkeszthető. Név vagy csoport alapján kereshetsz, eredet és egészségesség szerint szűrhetsz. Mentés után a keresés és a szűrők megmaradnak, és értesítés jelenik meg. A lista a szerkesztett ételhez gördül, ha továbbra is megfelel a szűrőknek; különben az értesítés jelzi, hogy a jelenlegi szűrésben nem látható. Az adag kiválasztásakor az **Étel szerkesztése** gomb külön szülői PIN-nel nyitja meg az ételt, majd mentés után visszatér az adaghoz. Az új ételhez nevet, egységet, adagtömeget vagy térfogatot, kcal-értéket 100 g vagy 100 ml alapján, csoportot és pixelikont válassz. A fehérje opcionális. Az **Egészséges** jelölés a szülő által módosítható játékbeli jutalmazhatóságot állítja, nem orvosi minősítés; a jelölt ételek halványzöldek. A víz az új bejegyzéseknél alapból jutalmazható; a régi naplóbejegyzések besorolása nem változik.

A törlés minden profil listájára érvényes. A **Törölt ételek** szűrőből bármelyik tétel visszaállítható. Az ételtár szerkesztése megőrzi a korábban naplózott adagok adatait és jutalmazhatóságát. A napló összesítőjének első sorában balra a nap tételeinek száma, jobbra a jóváhagyott, ismert mennyiségű ételek becsült összes kalóriája látszik (a napot a dátumválasztó mutatja), alatta külön az egészséges és a nem egészséges ételek kalóriája. A besorolás a naplózáskori jutalmazhatóságot követi. Az egészséges összeg és az egészséges bejegyzés az ételcsempékről ismert mosolygó jelet kapja, a bejegyzés halványzöld hátteret és „Egészséges” feliratot is. Ha régi, adag nélküli vagy jóváhagyásra váró tétel miatt az összeg hiányos, a „Részösszeg.” sor jelzi. Az **Ezt érdemes tudnod** rövid, felolvasható magyarázat gyerekeknek; a korosztályi mennyiségek és a források a szülői sarok **Egészségügyi útmutató** menüjében és az `ADATOK.md` fájlban érhetők el.

## Mentés, telefonváltás és adatvédelem

- A játék helyi böngészőtárat használ. A sikeres módosítás minden műveletnél mentődik. A helyi adatok nincsenek titkosítva, a PIN alkalmazáson belüli gyerekzár. A készüléket vagy a böngészőt kezelő személy hozzáférhet az adatokhoz. Az azonos domainen futó más oldalak is megoszthatják a tárat. Használj megbízható, lehetőleg külön webcímet. [A localStorage működése](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)
- A PIN-kérő ablak a telefonos billentyűzet fölötti látható területhez igazodik. A mezők és fókuszjelzéseik között térköz van; szűk helyen az ablak görgethető, a megerősítő gomb elérhető marad.
- A felugró ablakon kívüli érintés bezárja az ablakot; módosított űrlap esetén előbb megerősítést kér. A játék szövege nem jelölhető ki, a beviteli mezők szövege továbbra is szerkeszthető és kijelölhető.
- A szülői mód két perc tétlenség vagy alkalmazásváltás után visszazár. Öt hibás kód után 30 másodperc a várakozás. A profilváltás szabad. Az egyik gyerek a másik naplóját is láthatja.
- Telefoncsere vagy böngészőadat-törlés előtt válaszd a **Szülői sarok → Biztonsági mentés → Mentés letöltése** menüt. Egy `.json` fájlba kerül a Kapi-liget teljes helyi állása, a PIN-beállítással és a bemutató állapotával együtt. Nincs külön kód. A fájl nem titkosított, ezért őrizd bizalmasan.
- A célkészüléken nyisd meg a **Visszaállítás fájlból** menüt, és válaszd ki a mentést. Az utolsó PIN-es megerősítés lecseréli a Kapi-liget korábbi helyi adatait, a PIN-beállítást is. Az alkalmazás más `kapiliget.*` kulcsait is helyreállítja, de ugyanazon domain más alkalmazásainak adatait érintetlenül hagyja. A mentések nem egyesülnek.
- A régi, kódos `.kapi` fájlok visszaállítása is támogatott; ezekhez továbbra is kell a hozzájuk tartozó külön kulcs.
- A **Szülői sarok → App alaphelyzetbe állítása** két külön megerősítést kér, a másodikban a **TÖRLÉS** szót kell beírni. Ez eltávolítja az app saját helyi kulcsait, köztük a PIN-t és a naplót.
- Ha ugyanazt a webhelyet és böngészőprofilt használod, a játék tovább használja a 3-as mentési sémát (`kapiliget.family.v3`), és ennek hiányában felismeri a régebbi verziókat is. Az új napirend és tevékenység-ablak opcionális, így a korábbi állások változatlanul betölthetők. A régi kódos `.kapi` fájlok is importálhatók.
- Új webcímre vagy telefonra váltás előtt **a még működő korábbi példányból** készíts biztonsági mentést. A HTML feltöltése önmagában nem viszi át a telefonon tárolt adatokat.
- Privát böngészőablak bezárásakor vagy webhelyadatok törlésekor elveszhet a helyi állás. A közvetlenül megnyitott HTML fájl tárhelykezelése böngészőfüggő. Online szinkronizálás nincs.

## Szerkesztői javaslatok

A [Pages admin aloldalát](https://szolzol.github.io/Kapi-liget/admin/) a játék címéhez írt `/admin` útvonalon vagy a játékból rejtett mozdulattal éred el: a főoldal jobb felső **lakatjára** koppints gyorsan tízszer. Az első koppintás a megszokott módon megnyitja a szülői PIN-ablakot; ha a további koppintások ugyanoda, egymást 0,8 másodpercen belül követik, a megnyílt ablak fölött is számítanak, az utolsó háromnál visszaszámlálás látszik, a tizedik pedig bezárja a PIN-ablakot és megnyitja a szerkesztőt. Egyetlen koppintás, majd szünet után a **Mégse** változatlanul csak bezárja az ablakot. A szerkesztő saját admin PIN-t kér, a szülői PIN-t nem kell megadni. Látható menüpont vagy link nincs hozzá. A fejléc **Vissza a játékba** gombja a játék kezdőoldalára visz: ha a játékból jöttél, az előzményben lép vissza, különben a játék címét nyitja meg (a Pages `/Kapi-liget/` alútvonalán és telepített appban is). Félbehagyott, még nem mentett kérésnél az Esc vagy az Android vissza gombja nem dobja el az űrlapot, az oldal elhagyása előtt pedig a böngésző rákérdez. Helyben a [127.0.0.1:5500/admin/](http://127.0.0.1:5500/admin/) címen működik. Az admin oldal online külön nyílik meg; a játék service workere nem gyorsítótárazza és offline nem helyettesíti a játék kezdőoldalával.

1. Első megnyitáskor válassz 4–8 számjegyű **admin PIN-t**. Böngészőprofilonként és webcímenként külön állítható be; frissítéskor, újranyitáskor vagy **Zárolás** után ismét meg kell adni. A böngésző véletlen sóval számolt PBKDF2-ellenőrzőértéket tárol, nem a PIN-t. Nyilvános, statikus oldalról van szó: a PIN **csak elrejtés**, nem valódi hozzáférés-védelem vagy titkosítás.
2. Az első, **Általános** fülön a játék egészére vonatkozó **hibát jelezhetsz** vagy **kérést írhatsz**. Kötelező a rövid cím, az érintett rész (például Napló vagy Tanulás) és a leírás; az eszköz és a böngésző megadása nem kötelező. Hibánál írd le, mit csináltál, mi történt, és mit vártál helyette.
3. Az **Ételek** fülön kereshetsz névre vagy azonosítóra, és szűrhetsz kategóriára, valamint az **Egészséges-e?** mezővel egészséges vagy nem egészséges ételekre; a három szűrő együtt is működik. Minden tétel mellett a játékban használt ételkép látszik. Az egészséges (a játékban jutalmazható) ételek képe a játék ételcsempéihez hasonlóan zöld hátteret és mosolygó jelet kap, és a sorban szövegesen is olvasható az „Egészséges” vagy a „Nem egészséges” besorolás. A jelölés a gyári katalógust mutatja; a családi ételtár-módosításokat az admin nem látja. Az étel adatlapján egymás mellett látszik a kérés alapjául szolgáló eredeti és a javasolt érték. A név, kategória, adag, tápérték, forrás, recept, képjel és a játék szerinti „egészséges” jelölés mind javasolható. Az azonosító meglévő ételnél nem módosítható. Törléshez válaszd a **Törlés kérése** gombot; új ételnél csak a név kötelező. A kategória nem kötelező; ha megadod, a meglévő ételkategóriák legördülő listájából választhatod ki. Ha nem választasz, a kérés szövegében „Kategória: Nincs megadva” áll, a JSON-exportban pedig `"group": null`. A korábban szabad szöveggel megadott kategória a régi kérés szerkesztésekor „(korábbi megadás)” jelöléssel megmarad.
4. A **Kincsek és tanulás** fülön a játék tényleges kincs- és tanuláslistájából választhatsz. A kincsek a játékbeli rajzukkal (háttereknél a háttérképpel), a tanulások a játékbeli ikonjukkal látszanak; a lista a buildkor közvetlenül a játék szabályaiból (`dev/rules.js`) készül. Keresni névre vagy azonosítóra, szűrni kincsfajtára, illetve alap, tanulható és kivezetett tanulásra lehet. Kincsnél a név, a kincsfajta, az **ár csillagban** és a kép vagy animáció, tanulásnál a név, a **megtanuláshoz szükséges egymást követő egészséges napok** száma, a kapszulában látható állapot („Úszik”), a buzdító mondat és az animáció módosítását kérheted. A kép és az animáció szöveges leírás: üresen hagyva a jelenlegi marad. Törlést és új kincs vagy tanulás felvételét is kérheted. A játék a tanulás hosszát belül napok×3 pontként tárolja; a szerkesztő napban mutatja, ahogy a játék is.
5. A **Kérések** nézetben az egyes javaslatok megnyithatók, szerkeszthetők vagy törölhetők. Egyenként és együtt is kimásolhatók olvasható szövegként, letölthetők JSON-fájlba, vagy GitHub-űrlapra vihetők. A közös **GitHub-űrlap** és a közös **Szöveg másolása** csak a még be nem küldött kéréseket tartalmazza (lásd lent: *Csak be nem küldött kérés kerül az űrlapra*); a közös JSON-mentés továbbra is minden kérést. A hosszú URL-eket a felület nem nyitja meg: küldd egyenként, vagy illeszd be a másolt szöveget az üres űrlapra.
6. A GitHub-link előre kitölti az issue címét és leírását a `szolzol/Kapi-liget` tárolóban. A beküldést te fejezed be a GitHubon bejelentkezve. Az admin nem használ tokent, nem törli a helyi kérést beküldéskor, és nem változtatja meg a játék katalógusát, a kincsek árát vagy a tanulások hosszát.

7. A **Kérések** nézet alján a **Beküldött kérések állapota** minden eszközön ugyanazt mutatja, más böngészőben és helyi kérések nélkül is. Minden issue-hoz link, összesítés és tételenkénti jelölés tartozik, a fejlesztő esetleges megjegyzésével.

### Csak be nem küldött kérés kerül az űrlapra

Egy kérés akkor számít beküldöttnek, ha

- a fejlesztő rögzítette a közös állapotban (`dev/admin-status.json`, bármely állapottal), vagy
- te magad jelölted beküldöttnek ezen a böngészőn.

A beküldött kérések nem kerülnek újra a közös GitHub-űrlapra és a közös másolt szövegbe; náluk az egyedi GitHub-link is eltűnik, a szöveg és a JSON továbbra is elérhető. A csoport fölött a **Beküldésre vár: N kérés** felirat mutatja, hány kérés megy az űrlapra, és ha kimaradt valami, hány beküldött kérést hagyott ki. Ha minden beküldött, a felület ezt írja ki, és csak a JSON-mentés marad.

Az admin nem kérdezi le a GitHubot, ezért a tényleges beküldést nem tudja igazolni. A GitHub-űrlap megnyitása vagy a szöveg másolása **nem** beküldés. Utána a felület megkérdezi: **Beküldted a GitHubon?**

- **Igen, beküldtem** – csak akkor nyomd meg, ha a GitHubon a „Create” után látod az új issue számát. A kérés(ek) **Pending · saját jelölés** jelvényt kapnak a dátummal.
- **Nem küldtem be** – megszakított vagy elvetett beküldés; a kérések beküldésre várók maradnak.

Egyenként a kérés alatti **Beküldöttnek jelölöm** gomb ugyanezt teszi, a **Mégsem küldtem be** pedig visszavonja a saját jelölést. A saját jelölés a kérés pontos szövegére vonatkozik: ha beküldés után szerkeszted, az új változat újra beküldendő lesz, a régi jelölés pedig nem vész el. A saját jelölés csak az adott böngészőben látszik (`kapiliget-admin.sent.v1`), más eszközön a kérés addig nem jelenik meg beküldöttként, amíg a fejlesztő nem rögzíti. Ha ez a tároló sérült vagy nem olvasható, a felület nem állítja egyik kérésről sem, hogy nincs beküldve: a fejlesztő által nem rögzített kérések **Ismeretlen beküldés** jelzést kapnak (szaggatott keret, kérdőjel és felirat), és nem kerülnek a közös GitHub-űrlapra, a másolt szövegbe, és egyenként sem kapnak GitHub-linket. A figyelmeztetésben a **Sérült jelölések letöltése** elmenti a sérült nyers értéket, a **Jelölések helyreállítása** pedig listát nyit az ismeretlen kérésekről: nézd meg a GitHubon a beküldött issue-kat, pipáld ki, amit már beküldtél, és mentsd. Csak ez a kifejezett mentés cseréli le a sérült értéket; a **Mégse** nem változtat semmit, és ha közben egy másik lap már megjavította a tárolót, a mentés nem írja felül. A közösen rögzített kérések ilyenkor is beküldöttek maradnak.

### Kérésállapotok

| Jel | Felirat | Jelentés |
| --- | --- | --- |
| zöld pipa ✓ | Átvezetve | A kérés bekerült a játékba. |
| sárga vonás – | Átnézve, nem átvezetve | A fejlesztő átnézte, de nem így került be; az indoklás a megjegyzésben olvasható. |
| sárga kérdőjel ? | Pending | A fejlesztő rögzítette, hogy a kérés beérkezett, de még nem nézte át. |
| szaggatott kör | Helyi piszkozat | Nincs visszaigazolt beküldés. |

A jelölés nem csak színből áll: a felirat és a jel szövegesen is olvasható. Az állapotot kizárólag a fejlesztő rögzíti a tárolóban lévő `dev/admin-status.json` fájlban, és a következő kiadással minden eszközön megjelenik. Az admin oldal nem kérdezi le a GitHubot, és a GitHub-űrlap megnyitását sem tekinti beküldésnek.

A helyi kérésnél a jelölés csak akkor látszik, ha a szövege **betűre megegyezik** egy beküldött tétellel; nem számít hasonlóság, azonosító vagy cím. Ha egy kérést beküldés után szerkesztesz, az új kérés lesz, és **Helyi piszkozat** marad. A beküldött változat állapota ilyenkor is látszik a közös listában. Az #1 issue 19 tételét ugyanígy rögzítettük: 18 átvezetve, a Rántott hús átnézve, nem átvezetve, mert már szerepelt a katalógusban. Az ellenőrzés szerint a szerkesztő ezekből a kérésekből pontosan az issue szövegét állítja elő, ezért a még meglévő, változatlan #1-es piszkozatok a helyi listában is megkapják a jelölést.

A fejlesztő teendője új issue-nál:

```sh
node dev/admin-status.cjs import 2                       # az issue minden tétele Pending lesz
node dev/admin-status.cjs list 2                         # sorszámok
node dev/admin-status.cjs set 2 1,3 applied              # átvezetve
node dev/admin-status.cjs set 2 2 reviewed --note "Indoklás"
node dev/build.cjs                                       # beégetés a docs/admin oldalba
```

Az `import` a `gh` parancssori eszközzel olvassa az issue-t (vagy `--file törzs.txt --title "Cím"` alapján), és csak a szerkesztő által készített szöveget ismeri fel. Újrafuttatáskor csak az új tételeket veszi fel, a meglévő állapotokat nem írja felül.

A kérések csak az adott böngésző `kapiliget-admin.*` helyi tárhelyén vannak. A korábbi, csak ételes változatban mentett kérések és az admin PIN változatlanul megmaradnak; a saját beküldési jelölések külön kulcsra (`kapiliget-admin.sent.v1`, elemei `{text, at}`) kerülnek, a kérések listája nem változik; a JSON-export szerkezete (`version: 1`, `requests`) sem változott, csak új `kind` értékek (`general`, `treasure`, `activity`) és általános kérésnél új `action` értékek (`bug`, `idea`) jelenhetnek meg benne. Nem szinkronizálódnak, és nem részei a játék biztonsági mentésének. A szerkesztő nem olvassa és nem módosítja a szülői PIN-t, a naplókat vagy a családi ételfelülírásokat. Ne írj személyes adatot vagy PIN-t a javaslatokba; a GitHub-issue nyilvános lehet. A webhelyadatok törlése a játékmenetet is érintheti, ezért előtte exportáld a játék mentését és külön az admin kéréseit.

## Fejlesztés

A Családi liget 2. szakaszában elkészült az [elkülönített adatbázis és jogosultsági próba](database/README.md). A helyi játék nem kapcsolódik hozzá.

A Családi liget 0–1. szakaszában a játék helyi mentése külön modulba került. A régi játékállások helyben maradnak. Nem kell fiók vagy költöztetés. A felhős tárhely még nincs bekapcsolva. [Fejlesztési határok és mentési próbák](FEJLESZTOI-ATADAS.md).

Node.js 22 vagy frissebb szükséges a fejlesztői parancsokhoz. Nincs telepítendő npm-függőség. A kész HTML megnyitásához Node.js sem kell. A Codex és más fejlesztői ügynökök először a gyökérben lévő [AGENTS.md](AGENTS.md) szabályait és a [fejlesztői átadást](FEJLESZTOI-ATADAS.md) olvassák el. A kiadási verzió forrása a `package.json`; a build ezt mindkét HTML `application-version` metaadatába beírja. A verzió nem mentési sémaszám.

1. Csomagold ki a projektet, majd a **File → Open Folder** menüvel nyisd meg a `package.json` mappáját.
2. A **Terminal → Run Task → Kapi • Helyi előnézet** felépíti az oldalt, lefuttatja a szabályteszteket és indítja a szervert. A teljes ellenőrzéshez futtasd az `npm run check` parancsot is.
3. Nyisd meg a [helyi előnézetet](http://127.0.0.1:5500/). Változtatás után indítsd a **Run Build Task** feladatot, majd frissítsd a böngészőt. A szerver leállítása Ctrl+C.
4. A chathez a `PROMPTOK.md` feladatai közül válassz egyet. A `dev` mappán dolgozz. A `docs/index.html`, a `docs/admin/index.html` és az `Eteltar.csv` a következő összeállításkor felülíródik.

```sh
node dev/build.cjs
node --test tests/liget.test.cjs
node --test tests/home-layout.test.cjs
node dev/preview.cjs
```

Az `npm run check` a buildet, a szabálytesztet és a böngészős tesztet is futtatja, ebben a sorrendben. A böngészős teszt telepített Chrome-ot vagy Chromiumot használ; eltérő hely esetén a `CHROME_BIN` környezeti változóval adható meg. Böngésző hiányában a teszt kimarad, ami nem tekinthető elvégzett ellenőrzésnek. Ellenőrzi a játék és az admin mobilos elrendezését, valamint a PIN és a kérések kezelését, a lakat tízkoppintásos belépését, a Vissza a játékba gombot (a `/Kapi-liget/admin` alútvonalon is), a mentetlen szerkesztés védelmét, valamint a kérésállapotokat régi és módosított piszkozattal és egy második, üres böngészőtárolóban is. Ha a `KAPI_SCREENSHOTS` változóban megadsz egy mappát, a teszt oda menti többek között a főoldal képeit 320, 390 és 430 px szélességen, valamint a szerkesztő képeit.

### Android-emulátor minden kiadáshoz

Az Android Studio **SDK Manager** alatt telepítsd a Platform-Tools és Android Emulator csomagokat; a **Device Manager** alatt hozz létre egy Pixel telefont Chrome-ot tartalmazó **Google Play** rendszerképpel. Apple Siliconon `arm64-v8a` képet válassz. Indítsd el az emulátort, nyisd meg a Chrome-ot, és fejezd be az első indítást. Teszteléshez külön, családi adatok nélküli emulátort használj. Ha több eszköz fut, az `adb devices` listájából állítsd be az `ANDROID_SERIAL` értékét. Ha az `adb` nincs a `PATH`-on, teljes útvonala az `ADB` változóban adható meg.

1. Kiadás előtt futtasd az `npm run build`, majd az `npm start` parancsot. Másik terminálban: `npm run test:android -- local`. A szkript az `adb reverse` segítségével éri el a helyi előnézetet az Android Chrome-ból.
2. A Pages telepítésének befejezése után futtasd az `npm run test:android -- pages` parancsot is.
3. A szkript ellenőrzi a név méretét, a kapszulákat, a görgetésmentes főoldalt és az admin útvonalat bekapcsolt service workerrel. A jobb felső lakat tíz gyors koppintásával megnyitja a szerkesztőt (előtte egy koppintás és a Mégse a szülői PIN-ablakot is kipróbálja), majd a Vissza a játékba gombbal visszatér. Az admin füleit ideiglenes PIN-nel ki is próbálja (általános hibajelzés, kincsár- és animációkérés, tanulás törlése), majd a készülék meglévő admin PIN-jét és kéréseit változatlanul visszaállítja. A `--standalone` futás a játék kezdőoldalán álló telepített appot keresi: ha egy korábbi futás az admin oldalon hagyta, zárd be, és indítsd újra a kezdőképernyőről. Az adott frissítés érintett funkcióját is próbáld ki az emulátorban. Nézd meg a `.android-screenshots/` mappába írt képeket (másik mappa: `KAPI_SCREENSHOTS`). Az `android-jatek-*.png` közvetlenül a játékot mutatja, az `android-chrome-*.png` a teljes telefonképernyőt. A képek nem kerülnek a repóba.
4. A telepített PWA-ból induló navigáció tesztjéhez telepítsd a játékot a Chrome menüjéből, és indítsd el a kezdőképernyőről. Ezután futtasd a megfelelő parancsot `--standalone` kapcsolóval is, például `npm run test:android -- pages --standalone`. Helyi telepítésnél az `adb reverse tcp:5500 tcp:5500` szükséges a játék megnyitása előtt.

| Fájl | Feladat |
| --- | --- |
| dev/rules.js | Katalógusok, profilok, napok, jutalmak, életkor, számítások |
| dev/foods.json | Beépített ételek azonosítóval és számítási adatokkal |
| dev/diary.js | Kereső, adag, napló, szülői útmutató és forráshivatkozások |
| dev/app.js, dev/events.js, dev/journey.js | Állapot, nézetek, események |
| dev/storage.js | Helyi mentés, ütközésjelzés, útmutató, alaphelyzet, mentésfájlok beolvasása és kiírása |
| dev/parent.js, dev/pantry.js, dev/pin.js, dev/backup.js | Szülői műveletek, PIN, hordozható mentés és adatséma |
| dev/pixel.js, dev/actor.js, dev/icons.js, dev/wardrobe.js | Rajzolás, ruhatár, sportok és ovis jelek |
| dev/index.tpl, dev/base.css, dev/styles.css | HTML-keret és mobilos stílus |
| dev/guide.js, dev/first.css | Útmutató, értesítések, első indítás és mobilos kiegészítések |
| dev/install.js, dev/manifest.json, dev/sw.js | Telepítés, relatív Pages-útvonal, offline gyorsítótár és frissítési stratégia |
| dev/pwa-icon.cjs | Alkalmazásikonok Kapi közeli fejéből (SVG, PNG, maskable, iOS) |
| dev/preview.cjs | Helyi HTTP-előnézet a PWA-erőforrások kiszolgálásával |
| dev/admin.tpl, dev/admin.css, dev/admin.js, dev/admin-model.js | Külön szerkesztői aloldal; a kérésmodell általános, étel-, kincs- és tanulási kérésfajtát ismer |
| dev/admin-catalog.cjs | A buildben a játék szabályaiból kinyeri a szerkesztőnek a kincs- és tanuláslistát |
| dev/admin-status.json, dev/admin-status.cjs | A beküldött kérések közös állapota és a fejlesztői rögzítő szkript |
| dev/feedback.js | Étkezésjelzés, felolvasandó szöveg, előnézeti állapot és gombikonok |
| dev/foodart.js | Ételek pixelgrafikái és az ételválasztó ikonjai |
| dev/voice.js | A hosszú lenyomás felismerése, a normál kattintás elnyomása |
| dev/liget.webp, dev/scenes.webp, dev/font.woff, dev/Nunito-OFL.txt | Háttér, magyar betűkészlet, licenc |
| tests/liget.test.cjs | Automatizált szabály-, adatsor- és grafikai tesztek |
| tests/home-layout.test.cjs | Böngészős főoldali elrendezési és érintési tesztek |

## GitHub Pages

A `docs` mappa azonnal kiadható; a PWA-fájlokat is a `node dev/build.cjs` állítja elő. Tedd a projektet a saját GitHub-tárolódba. A **Settings → Pages → Build and deployment** résznél válaszd a **Deploy from a branch** lehetőséget, a projekt fő ágát és a **/docs** mappát, majd a **Save** gombot. A teljes `docs` mappát commitold; a manifest és service worker relatív címei a Pages `/Kapi-liget/` alútvonalán is működnek. Nem szükséges GitHub Actions. [GitHub útmutató](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

A GitHubra feltöltött kód nyilvánossá válhat. A valódi születési évet, naplót és PIN-t csak a futó játékban add meg. A biztonsági mentést és a kulcsot soha ne tedd a repóba.

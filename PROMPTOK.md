# VS Code • Kapi-liget 4.0

A projekt gyökerét nyisd meg a VS Code-ban, a választott Astra modellel. Az első üzenetbe az alábbi alapot és egy konkrét feladatot másolj. A modell módosításait a Source Control nézetben ellenőrizd. Egy feladatot külön commitban érdemes tartani.

## Minden feladathoz

> Olvasd el a README.md, AGENTS.md és ADATOK.md fájlt. Nézd meg a git status eredményét, őrizd meg a már meglévő helyi módosításaimat. Írd le röviden, mely szabályok és mentett mezők érintettek, majd valósítsd meg a feladatot a dev mappában. A játék magyarul működjön, maradjon egyetlen, külső függőség nélküli HTML. A meglévő azonosítók és mentések maradjanak használhatók. Adj regressziós tesztet a tests/liget.test.cjs fájlhoz. Futtasd a `node --test tests/liget.test.cjs` és `node dev/build.cjs` parancsokat. Felületváltozásnál ellenőrizd 320, 390 és 430 px szélességen. Foglald össze, mit próbáltál ki és mit nem. Ne publikálj és ne használj valós naplót.

## 1. Új tevékenység

> Adj hozzá egy 23. tanulható tevékenységet Kézilabdázás néven. Három egymást követő nap, vagyis 9 energia kelljen hozzá. A hobbyRows bemeneti egysége nap. Rajzolj labdát és kaput, legyen külön lendítés, dobás és hálómozgás. Az eszköz az aktív mancsból induljon. A négy bundával és minden sapkával maradjon olvasható a mozdulat. Egy ismert tevékenység éjszaka se ébressze fel Kapit. Teszteld a megszakítást, a befejezést és a mentés visszatöltését. Frissítsd a katalógus számosságára vonatkozó teszteket is.

## 2. Új kedvenc

> Az Extrák kategóriában jelenjen meg egy 17 csillagos mókus. A meglévő 86 tárgy számozása maradjon változatlan. A mókus pislogjon és mozgassa a farkát, éjjel gömbölyödjön össze. Legyen saját ikonja és egyező előnézete. Ne fedje el Kapi arcát vagy a tanult mozdulatot. Ellenőrizd, hogy elégtelen egyenlegnél nem lehet megvenni, a második kiválasztás ingyenes, és csak az Extra helyét foglalja el.

## 3. Ételadat és ikon hozzáadása

> A mellékelt címkén szereplő adatokkal bővítsd az alaplistát. Ellenőrizd, hogy az étel szerepel-e már név vagy más elnevezés alapján. Használj új, stabil azonosítót, dokumentált egységet és saját pixelgrafikát. A hiányzó fehérjeérték maradjon ismeretlen. Ha nincs hiteles adat vagy hiányzik a címke, kérd el. Adj tesztet az adag, gramm vagy ml, kerekítés és szerkesztés utáni történeti összeg ellenőrzésére. A táblázatot a build hozza létre. A forrást és az új darabszámokat az ADATOK.md is tartalmazza.

## 4. Kiadás előtti ellenőrzés

> Szintetikus tesztadatokkal, külön böngészőprofilban ellenőrizd a budapesti 06:59, 07:00, 10:59, 11:00, 15:59, 16:00, 20:59 és 21:00 állapotokat. Teszteld a háttérből visszatérést, a sávváltás után jóváhagyott reggelit és az ugyanabban a sávban kétszer naplózott almát. Három aznapi jutalmazható étkezés 9 csillagot és összesen 3 tanulási energiát adjon. A kihagyott nap után legyen két választás. A gyári paprika piros ikonját, a módosított étel megőrzött történetét és a törlés visszavonását is ellenőrizd. Külön próbáld ki a normál érintést, a görgetést és a hosszú nyomást telepített magyar beszédhanggal és nélküle. Készíts rövid táblázatot a várt és tényleges eredményekről. Ne módosítsd a készülék rendszeróráját, és a tesztóra ne kerüljön a kiadásba.

## 5. Az első indítás és a visszatérő játékosok

> Izolált tesztprofillal ellenőrizd a tízlépéses bemutatót. Nézd meg kis álló kijelzőn is, takar-e a kártya fókuszban lévő elemet. Ellenőrizd az átugrást, a Hogyan működik? értesítést és a szülői újraindítást. Próbáld ki a négy szőrszínt és mindhárom ételsorrendet. Ellenőrizd az éjszakai animált tanulási bemutatót, majd bezárás után az alvó főnézetet. Új profil 10 csillaggal és díjmentes Tavacskával induljon. A 3.0-ból átvett, már használt profil egyenlege maradjon meg. Mindezt valódi családi adatok és meglévő böngészőállás törlése nélkül teszteld.

## Kiadási sorrend

1. Készíts mentést a régi futó alkalmazásban, ha ott már van családi játékállás.
2. Futtasd a **Kapi • Helyi előnézet** feladatot. Nézd át a terminál eredményét és a változásokat. A `docs/index.html` is frissüljön.
3. Csak a projektet tedd a GitHub-tárolóba. A biztonsági mentés, a hosszú visszaállító kulcs, a saját családi napló és a fejlesztői tesztoldalak maradjanak ki.
4. A kiadás után ugyanabban a böngészőben ellenőrizd a profilváltást és az aktuális napszakot. Az eredeti mentést addig őrizd meg, amíg az átvett adatok helyességét ellenőrzöd.

# Ételadatok és játékmechanika

## Mit jelent a napló száma?

A kijelzett kcal a jóváhagyott és ismert mennyiségű ételek becsült energiatartalma. A kihagyott ételek és az ismeretlen korábbi adagok nincsenek benne. A katalógus tudatosan válogatott, így a napló akár csak a nap egy részéről ad képet. A számokból nem érdemes eldönteni, hogy egy gyerek eleget evett-e.

A WHO a teljes étrend összetételéről és változatosságáról ad ajánlást. Külön „egészséges kalória” kategóriát nem használunk. A játékban a választott ételkör és az adott nap szülői megerősítése számít. Azonos adag több vagy kevesebb energiával ugyanúgy egy egészséges napot érhet. Egy étkezésben legfeljebb három különböző, jutalmazható étel ad 1-1 csillagot; naponta legfeljebb kilenc szerezhető. A jutalom sosem a kcal arányában jár.

## Mi van a katalógusban?

Az alapadat a `dev/foods.json`. A táblázatkezelővel megnyitható `Eteltar.csv` a teljes készlet ellenőrző kivonata. A név, kategória, mérték, forrásadag, receptarány, láthatóság és jutalmazhatóság soronként ellenőrizhető benne. A mentett egyedi ételek a családi készüléken maradnak.

| Csoport | Darab | Példák |
| --- | ---: | --- |
| Zöldség | 28 | Uborka, retek, paprika, paradicsom, brokkoli |
| Gyümölcs | 24 | Alma, banán, eper, mandarin |
| Gabonák és köretek | 20 | Kenyér, zabkása, rizs, bulgur, burgonya |
| Tejtermék | 10 | Kefir, joghurt, túró, mozzarella |
| Hús, hal és tojás | 13 | Csirke, lazac, tojás, virsli (kezdetben rejtett) |
| Hüvelyesek | 9 | Lencse, bab, csicseriborsó, humusz |
| Készételek | 9 | Zöldségleves, lasagne, spagetti |
| Italok | 1 | Víz |
| Házi receptek | 23 | Nyolcféle főzelék, rakott karfiol, túrós tészta, almás zabkása |
| **Összesen** | **137** | **136 azonnal látható** |

A válogatás a hétköznapi magyar családi ételeket és az [MDOSZ gyermekeknek szóló OKOSTÁNYÉR anyagait](https://www.okostanyer.hu/okostanyer-gyermek-husok-halak-tojas-tej-es-tejtermekek/) veszi alapul. A virsli kezdetben a Törölt ételek szűrőben található. A többi étellel azonos módon visszaállítható és szerkeszthető. A víz és a virsli alapbeállítás szerint csak a naplóban szerepelhet, egyik sem ad jutalmat. Az ételtár szerkesztése minden profilnak szól. A saját ételek összetételét a szülő ellenőrzi.

## Tápérték és mértékegységek

- **111 tétel** a [Health Canada 2008-as tápanyagtáblázatának](https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/nutrient-data/nutrient-value-some-common-foods-2008.html) adatait használja. Az eredeti adagmennyiséghez tartozó energia és fehérje a `ref` mezőben szerepel. A tej és kefir esetén a táblázat ml-ben jelölt térfogata az alap, a többi tételnél a gramm. A termékek összetétele és a hazai receptek eltérhetnek.
- **2 konkrét magyar termék** a [Mizo félzsíros túró](https://mizo.hu/hu/termek/mizo-felzsiros-turo-450-g) és a [PICK virsli](https://pick.hu/termek/pick-virsli-mubelben). A tárolt érték 100 grammonként 142 kcal és 16 g fehérje, illetve 245 kcal és 12 g fehérje. A virsli 50 grammos darabja szerkeszthető naplózási közelítés.
- **1 víz** hozzáadott összetevő nélkül. A játékban 0 kcal.
- **23 saját mintarecept** 100 g kész ételre, a megnevezett összetevők tömegarányával. Az összetevőket és arányokat az adagválasztó **Honnan tudjuk?** része mutatja. Más sűrítés, hozzáadott olaj vagy víz esetén változik az érték. A napi becslés megbízhatóságát a választott recept és adag határozza meg.

`k = 100 × forrásadag kcal / forrásadag g vagy ml`. A tárolt energia és fehérje két tizedesre kerekített adat. Adagos bevitelkor a mennyiség a darabszám és az egységtömeg szorzata. A tétel becsült energiája `mennyiség × k / 100`. A napi összeg a megjelenítés előtt összeadott értékekből készül. A darab vagy adag kiindulási becslés, nem javasolt mennyiség.

Például egy referencia-banán ehető része 118 g és 105 kcal. Két ilyen banán 236 g és nagyjából 210 kcal. Ha 80 g volt az adag, a grammos mező megadása pontosabb. A főtt vagy nyers állapot, a víztartalom és a recept egyaránt számít.

A `pr` mező hiányos lehet, amikor csak nyomnyi vagy ismeretlen fehérjéről van adat. Ilyenkor a program az ismert részt összesíti, és részadatot jelez. A `fv` egy helyi becslési szabály. A külön naplózott gyümölcsöt és a kijelölt nem keményítős zöldségeket számítja be. A burgonya, kukorica, zöldborsó és gomba kimarad. A mintareceptből az ismert összetevők aránya számít. Ismeretlen összetételű készételből a program nem talál ki grammokat. Saját ételnél csak a grammban rögzített, tisztán zöldség vagy gyümölcs kategóriájú tétel számít teljes tömegével. Ez a közelítés nem hivatalos WHO-besorolás.

## Szülői korosztályi útmutató

A profilűrlap csak a születési évet kérdezi. A program a kiválasztott évben betöltött kort veszi, nem gyűjt új születési hónapot vagy napot. Egy régi mentésben korábban megadott pontos születési dátum a régi profilban megmaradhat, amíg a profilt el nem mentik. Az új profilban az életkor szándékosan nincs kitöltve. Az energiához 2–17, a fehérjéhez 2–10 éves kor között van hivatkozott táblázat. Az adatok tájékoztatóak, az alkalmazás nem ír elő étrendet.

| Életkor | Zöldség és gyümölcs együtt | Fehérje viszonyítási érték | Energia, lányok korcsoportos átlaga | Energia, fiúk korcsoportos átlaga |
| --- | --- | --- | --- | --- |
| 4 éves | legalább 250 g/nap | 0,86 g/testtömegkg/nap | 1241 kcal/nap | 1360 kcal/nap |
| 7 éves | legalább 350 g/nap | 0,91 g/testtömegkg/nap | 1554 kcal/nap | 1692 kcal/nap |

1. [WHO – Healthy diet](https://www.who.int/news-room/fact-sheets/detail/healthy-diet). Zöldség és gyümölcs együttes mennyisége 2–5 évesen legalább 250 g, 6–9 évesen 350 g, 10 éves kortól 400 g naponta.
2. [FAO/WHO/UNU – Human energy requirements](https://www.fao.org/4/y5686e/y5686e06.htm). A 2004-ben közzétett jelentés 4.2 és 4.3 táblázatának napi energiaigény oszlopa. A 4 éveshez a 4–5 éves sort olvassa. A népességi átlag nem személyes cél vagy felső korlát. Az egyéni igény függ a növekedéstől, aktivitástól és testmérettől is.
3. [FAO/WHO/UNU 2007, fehérje – a 3. táblázatban közölt összehasonlítás](https://doi.org/10.1186/s13023-017-0685-2). Kizárólag a 2007-es általános népességi oszlop adatait vettük át. Életkor alapján nem állapítható meg a pontos napi grammérték. A játék nem kér testsúlyt.

## Kiadás ellenőrzése

A `tests/liget.test.cjs` ellenőrzi az összes forrásadag energiakonverzióját, a 23 recept összetevőinek összegét, a számolt energia-, fehérje- és növényi arányt, illetve a játékszabályokat. A számítások tesztje nem helyettesíti a gyártói címkék ellenőrzését. Az alkalmazásban végzett ételmódosítás megőrzi a korábbi bejegyzésekhez tartozó adatokat. A fejlesztői forrásban módosított gyári adat a még saját másolattal nem rendelkező bejegyzéseket érintheti. Új recepthez új azonosítót használj.

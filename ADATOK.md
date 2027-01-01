# Ételadatok és játékmechanika

## Mit jelent a napló száma?

A kijelzett kcal a jóváhagyott és ismert mennyiségű ételek becsült energiatartalma. A kihagyott ételek és az ismeretlen korábbi adagok nincsenek benne. A katalógus tudatosan válogatott, így a napló akár csak a nap egy részéről ad képet. A számokból nem érdemes eldönteni, hogy egy gyerek eleget evett-e.

A WHO a teljes étrend összetételéről és változatosságáról ad ajánlást. Külön „egészséges kalória” kategóriát nem használunk. A játékban a választott ételkör és az adott nap szülői megerősítése számít. Azonos adag több vagy kevesebb energiával ugyanúgy egy egészséges napot érhet. Egy étkezésben legfeljebb három különböző, jutalmazható étel ad 1-1 csillagot; naponta legfeljebb kilenc szerezhető. A jutalom sosem a kcal arányában jár.

## Mi van a katalógusban?

Az alapadat a `dev/foods.json`. A táblázatkezelővel megnyitható `Eteltar.csv` a teljes készlet ellenőrző kivonata. A név, kategória, mérték, forrásadag, receptarány, láthatóság és jutalmazhatóság soronként ellenőrizhető benne. A mentett egyedi ételek a családi készüléken maradnak.

A `/admin/` szerkesztő ugyanezt a gyári katalógust olvassa, a családi módosítások nélkül. A helyi javaslat az eredeti katalógussort és a kívánt állapotot külön őrzi meg; magát a katalógust nem módosítja. A törlési javaslat elbírálásakor a régi azonosítót és a korábbi naplóadatokat meg kell őrizni. A szerkesztő a kincsek (`shop`: név, kincsfajta, ár csillagban) és a tanulások (`hobbies`: név, napokban kifejezett hossz, állapotszó, buzdítás) gyári listáját is a játék `dev/rules.js` fájljából kapja; a kép- és animációjavaslat szöveges leírás. A képeket az admin a játék saját rajzolóival (`foodart.js`, `actor.js`, `icons.js`) és háttérmintáival készíti, így mindig a kiadott játék képeit mutatja. Új ételnél a kategória elhagyható (`group: null`); elbíráláskor a játékba kerülő ételnek kategóriát kell kapnia. Kincs vagy tanulás azonosítója elbíráláskor sem változhat, mert a profilok `owned`, `wear`, `learned` és `course` mezői hivatkoznak rá. A küldés és a helyi tárolás menetét a [README](README.md#szerkesztői-javaslatok) írja le.

| Csoport | Darab | Példák |
| --- | ---: | --- |
| Zöldség | 28 | Uborka, retek, paprika, paradicsom, brokkoli |
| Gyümölcs | 24 | Alma, banán, eper, mandarin |
| Gabonák és köretek | 24 | Kenyér, kifli, zsemle, zabkása, rizs, bulgur, burgonya |
| Tejtermék | 16 | Kefir, joghurt, 1,5%-os tej, túró, füstölt, trappista, krém- és kockasajt |
| Hús, hal és tojás | 19 | Csirke, lazac, tojás, húsgolyó, bacon, virsli, kolbász, májkrém, párizsi |
| Hüvelyesek | 9 | Lencse, bab, csicseriborsó, humusz |
| Készételek | 21 | Zöldségleves, lasagne, hamburger, lekváros, májkrémes és zsíros kenyér |
| Italok | 9 | Víz, növényi tej, kakaó, natúr ivójoghurt, narancslé, almalé, üdítők |
| Házi receptek | 24 | Nyolcféle főzelék, rakott karfiol, rántott sajt, túrós tészta, almás zabkása |
| Nasik | 21 | Csokoládé, nápolyi, édes keksz, kölesgolyó, édes péksütemény |
| **Összesen** | **195** | **Új játékban 192 választható** |

A korábbi mentésekben elrejtett virsli rejtve marad; a szülő az ételtár szerkesztésében állíthatja vissza. A virsli azonosítója és a korábbi naplóbejegyzések változatlanok.

A régi 2%-os tej és a banános joghurt az új 1,5%-os tej és gyümölcsjoghurt mellett történeti adatként megmarad, de gyári állapotában a választóban már nem jelenik meg. A korábban szülő által módosított változat továbbra is választható, és a régi bejegyzések változatlan névvel és tápértékkel jelennek meg. A sárgadinnye és a vízben eltett tonhal korábban is a kínálat része volt.

A család kérésére (GitHub #1) a Barna zsemle gyári állapotában kikerült a választóból; azonosítója, a régi naplóbejegyzései és a családi módosítása megmarad. A Rántott sajt a Házi receptek közé került. A kért Rántott hús már szerepelt a Hús, hal és tojás csoportban, ezért nem lett belőle második tétel. Az új **Húsgolyó (IKEA)** fagyasztott marha- és sertéshúsos [IKEA HUVUDROLL](https://www.ikea.com/hu/hu/p/huvudroll-husgolyo-fagyasztott-70596884/) példa. A magyar termékoldal nem közöl tápértéket, ezért a 100 grammonkénti 244 kcal és 13 g fehérje az [Open Food Facts közösségi adatlapjáról](https://world.openfoodfacts.org/product/7315121928687) származik; egy második azonos termékadatlap ugyanezt mutatja. Az „adag” 100 g szerkeszthető közelítés. Darált húsból készült húsételként alapból jutalmazható, ezt a szülő az ételtárban átállíthatja.

A válogatás a hétköznapi magyar családi ételeket és az [MDOSZ gyermekeknek szóló OKOSTÁNYÉR anyagait](https://www.okostanyer.hu/okostanyer-gyermek-husok-halak-tojas-tej-es-tejtermekek/) veszi alapul. A szülő szerkesztéskor módosíthatja a játékbeli „egészséges” jelölést; ez a tanulási napot és csillagot adó ételeket jelöli, nem orvosi minősítés. A zöldségek, gyümölcsök, natúr tejtermékek, húsok és a víz alapból jutalmazhatók. A víz is legfeljebb egy csillagot adhat egy étkezésben, és az aznap jóváhagyott víz a tanulási napba is beleszámít. A korábbi vízbejegyzések saját jutalomjelzése változatlan.

A megjelölés **összetételfüggő játékbeli alapérték**, nem ítélet egy ételről vagy a család étrendjéről. A hozzáadott cukor és a finomított gabonás minták alapján a fehér rizs, fehér tészta, kuszkusz, kukoricatortilla, édességek és édes italok alapból nem jutalmazhatók; a barna rizs, teljes kiőrlésű és magvas termékek igen. A keményítő összetett szénhidrát, nem egyszerű cukor. A tej és gyümölcs természetes cukra nem azonos a hozzáadott cukorral. A tartósítószer jelenléte önmagában nem bizonyítja, hogy egy étel egészségtelen.

Határesetek: a panírozott hús, rántott sajt és sütőben sült burgonya alapból jutalmazható a hús-, tejtermék- és zöldségválasztás miatt; az elkészítés és az étrend egésze is számít. A bacon és virsli feldolgozott húsként, a hamburger és hot-dog vegyes készételként alapból nem; a zöldséges csirke, paradicsomleves, zöldséges lasagne és tésztasaláta igen. A ketchup hozzáadott cukrot is tartalmazó ételízesítőként nem jutalmazható. Az édesített kakaó, tejshake és gyümölcsleves nem, a natúr ivójoghurt igen; más recept vagy cukor nélküli változat esetén a szülő átállíthatja. A szűrt húsleves előre nem ismert kész változatként marad nem jutalmazható. A családi felülírások és a korábban naplózott tételek jutalmazása változatlan.

A 100%-os narancslé a család kérésére alapból jutalmazható, de ez játékbeli besorolás, nem az egész gyümölccsel való táplálkozási egyenértékűség. A cukrozott gyümölcsital és a szénsavas üdítő alapból nem jutalmazható. A korábbi Coca-Cola Original gyári tétel azonosítója változatlan; az új választóban Szénsavas üdítő néven jelenik meg, a korábbi naplóadatok és családi módosítások megmaradnak.

## Tápérték és mértékegységek

- **111 tétel** a [Health Canada 2008-as tápanyagtáblázatának](https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/nutrient-data/nutrient-value-some-common-foods-2008.html) adatait használja. Az eredeti adagmennyiséghez tartozó energia és fehérje a `ref` mezőben szerepel. A tej és kefir esetén a táblázat ml-ben jelölt térfogata az alap, a többi tételnél a gramm. A termékek összetétele és a hazai receptek eltérhetnek.
- **2 konkrét magyar termék** a [Mizo félzsíros túró](https://mizo.hu/hu/termek/mizo-felzsiros-turo-450-g) és a [PICK virsli](https://pick.hu/termek/pick-virsli-mubelben). A tárolt érték 100 grammonként 142 kcal és 16 g fehérje, illetve 245 kcal és 12 g fehérje. A virsli 50 grammos darabja szerkeszthető naplózási közelítés.
- **1 víz** hozzáadott összetevő nélkül. A játékban 0 kcal.
- **23 saját mintarecept** 100 g kész ételre, a megnevezett összetevők tömegarányával. Az összetevőket és arányokat az adagválasztó **Honnan tudjuk?** része mutatja. Más sűrítés, hozzáadott olaj vagy víz esetén változik az érték. A napi becslés megbízhatóságát a választott recept és adag határozza meg.
- **9 konkrét nasi és üdítő példa:** [Tesco Finest tejcsokoládé](https://bevasarlas.tesco.hu/shop/hu-HU/products/2005100889531) 597 kcal és 9,9 g fehérje; [Nutella](https://www.nutella.com/hu/hu/termekek/nutella) 539 és 6,3; [Óriás natúr Pöttyös Túró Rudi](https://www.pottyos.hu/termek-turo-rudi-natur-51g.php) 339 és 11; [Tesco sós chips](https://bevasarlas.tesco.hu/shop/hu-HU/products/209851104) 518 és 4; [Coca-Cola Original](https://www.coca-cola.com/hu/hu/brands/coca-cola) 45 és 0; [Tesco vaníliás jégkrém](https://bevasarlas.tesco.hu/shop/hu-HU/products/2005100569942) 213 és 3,7; [Tempo kakaós krémes keksz](https://bevasarlas.tesco.hu/shop/hu-HU/products/105015756) 462 és 5,4; [Tesco gyümölcsízű gumicukor](https://bevasarlas.tesco.hu/shop/hu-HU/products/2005100937071) 379 és 2; [Csipet Ropi sós kisperec](https://bevasarlas.tesco.hu/shop/hu-HU/products/220336185) 373 és 10. Az értékek 100 g-ra, az üdítőnél 100 ml-re vonatkoznak. A Tesco-oldalak tápértékei keresési találatokból voltak ellenőrizhetők; közvetlen letöltésük korlátozott. A gyártók változtathatnak az összetételen: a tényleges termék címkéje az irányadó.
- **28 további étel és ital** konkrét termék vagy nyilvános mintarecept adatait használja; a pontos példát és forrást az adagválasztó **Honnan tudjuk?** része és az `Eteltar.csv` minden sorban mutatja. A [100%-os narancslé példája](https://sparwittner.hu/sio-natura-narancsle-1l) 100 ml-re 44 kcal és 0,7 g fehérje; a [cukrozott gyümölcsitalé](https://ecofamily.hu/p/sio-gyumolcsital-1l-oszibarack-narancs-12) 34 kcal és 0,5 g alatti fehérje, ezért az utóbbi pontos fehérjeértéke ismeretlen. Az italok nem számítanak bele a gyümölcs grammos részösszegébe. A mézes kenyér példája 80 g fehér kenyér és 20 g méz súlyozott összetétele. A kakaós csiga fagyasztott termék címkeadata, a grízes tészta lekváros készétel, az ivójoghurt natúr, a rántott hús csirkemell, a torta csokoládés példa. A gyümölcs- és zöldségkeverékek ismeretlen arányához nem találunk ki `fv` értéket. A kész és sütés előtti termék között is lehet eltérés; a tényleges címke vagy családi recept pontosabb.
- **14 további hétköznapi étel** táblázatos példákon alapul; a soronkénti forrás az ételválasztóban és az `Eteltar.csv` fájlban olvasható. A „Gyümölcslé” almalépélda, a kölesgolyó natúr, a kolbász szárazkolbász. Az adagtömegek csak szerkeszthető becslések; a márka és összetétel eltérhet. A feldolgozott húsok, fehér pékáruk és édes nassolnivalók alapból nem jutalmazhatók; a sajtpéldák, a natúr kölesgolyó és az almalé igen. A szülő az ételtárban módosíthatja a játékbeli besorolást.
- **7 új tétel:** az [1,5%-os Mizo tej](https://bevasarlas.tesco.hu/shop/hu-HU/products/120393325) 45 kcal és 3,2 g fehérje; az [Alpro zabital](https://www.alpro.com/hu/termekeink/italok/zabital) 46 kcal és 0,3 g fehérje 100 ml-ben. Az [Activia epres gyümölcsjoghurt](https://www.activia.com/hu-hu/products/fruits-strawberry/) 87 kcal, 3,8 g fehérje és 9,5% eper; a [Gere briós](https://gerepekseg.hu/termekek/brios/) 319 kcal és 6,61 g fehérje 100 g-ban. Az 1,5%-os tej termékoldala közvetlenül nem volt elérhető, az érték keresési találatban szerepelt. Más márka, növényi ital, gyümölcs vagy péksütemény eltérhet.
- A három kenyérféle saját becslés 100 g-ra: 80% [fehér kenyér](https://kaloriaapp.hu/kaloriatablazat/) és 20% [baracklekvár](https://kaloriatar.hu/baracklekvar-kaloria/); 80% fehér kenyér és 20% [májkrém](https://www.getfitapp.hu/dieta-etrend/kaloriatartalom/majkrem); illetve 90% fehér kenyér és 10% [sertészsír](https://www.kaloriatabla.hu/kaloriatablazat/sertes/serteszsir-kaloria). A lekvár gyümölcsaránya ismeretlen, ezért a növényi részösszeg részadatként jelzi. A kenyérfélék, az édes joghurt és a briós alapból nem jutalmazhatók; a szülő ezt módosíthatja.

Az előző körben felvett édes keksz forrása 100 grammonként 8,2 g fehérjét közöl; a katalógus a megőrzött, egész grammra kerekített 8 g értéket használja. A többi korábbi új tétel forrásoldalán ellenőrizhető a felvett energia- és fehérjeérték.

`k = 100 × forrásadag kcal / forrásadag g vagy ml`. A tárolt energia és fehérje két tizedesre kerekített adat. Adagos bevitelkor a mennyiség a darabszám és az egységtömeg szorzata. A tétel becsült energiája `mennyiség × k / 100`. A napi összeg a megjelenítés előtt összeadott értékekből készül. A darab vagy adag kiindulási becslés, nem javasolt mennyiség.

Például egy referencia-banán ehető része 118 g és 105 kcal. Két ilyen banán 236 g és nagyjából 210 kcal. Ha 80 g volt az adag, a grammos mező megadása pontosabb. A főtt vagy nyers állapot, a víztartalom és a recept egyaránt számít.

A `pr` mező hiányos lehet, amikor csak nyomnyi vagy ismeretlen fehérjéről van adat. Ilyenkor a program az ismert részt összesíti, és részadatot jelez. A `fv` egy helyi becslési szabály. A külön naplózott gyümölcsöt és a kijelölt nem keményítős zöldségeket számítja be. A burgonya, kukorica, zöldborsó és gomba kimarad. A mintareceptből az ismert összetevők aránya számít. Ismeretlen összetételű készételből a program nem talál ki grammokat: csak az útmutatóban jelzi a részösszeget és az érintett tételek számát, étel felvitelekor nem figyelmeztet. Saját ételnél csak a grammban rögzített, tisztán zöldség vagy gyümölcs kategóriájú tétel számít teljes tömegével. Ez a közelítés nem hivatalos WHO-besorolás.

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

A fejlesztői csalókódok bónuszai nem részei a táplálkozási adatoknak. A 3-as mentésben a profil `bonusStars`, illetve a folyamatban lévő tanulás `bonusDays` mezője opcionális; hiányuk 0 bónuszt jelent. A bónusz nem hoz létre ételhez vagy dátumhoz köthető naplóbejegyzést, és a napló összesítéseit sem módosítja.

A csillagegyenleg és a tanulási napok száma nem lehet negatív. Betöltéskor és visszaállításkor a negatív egész bónuszértékek nullára állnak. Ha a korábbi költés nagyobb az addigi csillagoknál, a program a meglévő jóváírási mezőben kiegyenlíti a különbséget. A vásárlások, a napló és a PIN-beállítás ettől nem változnak; más hibás mentési adatokat a program továbbra sem fogad el.

A `tests/liget.test.cjs` ellenőrzi az összes forrásadag energiakonverzióját, a 23 recept összetevőinek összegét, a számolt energia-, fehérje- és növényi arányt, illetve a játékszabályokat. A számítások tesztje nem helyettesíti a gyártói címkék ellenőrzését. Az alkalmazásban végzett ételmódosítás megőrzi a korábbi bejegyzésekhez tartozó adatokat. A fejlesztői forrásban módosított gyári adat a még saját másolattal nem rendelkező bejegyzéseket érintheti. Új recepthez új azonosítót használj.

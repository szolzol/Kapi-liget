# Kapi-liget, fejlesztési alapelvek

A család a játékot telefonon, magyarul használja. Az óvodás képről választ. A szülő ellenőrzi a naplót. Először olvasd el a README.md és az ADATOK.md fájlt. A 4.0 működéséből indulj ki. A mentési séma változatlanul 3-as verziójú.

- A dev könyvtár a forrás. A docs/index.html előállított fájl. A kiadás egyetlen önálló HTML, nincs szerveroldali kód, távoli adatlekérés vagy betöltött külső betűtípus.
- A menü, az adatmezők és a visszajelzések maradjanak magyarul. Tartsd meg a nagy érintési célokat és a csökkentett mozgás támogatását.
- A főképernyő a támogatott 320–430 px széles és 568–915 px magas telefonokon minden játékállapotban görgetésmentes marad, böngészőben és telepített appban is. A kijelző biztonsági pereme mellett előbb a jelenet igazodjon; a név és a tartalomhoz igazodó kapszulák egy sorban maradjanak, a név elsőbbségével.
- A tanulás a kiválasztásakor 0-ról indul, a haladás egymást követő napokra épül; az aznapi egészséges étel a tanulás kiválasztása előtt is beleszámít. Egy naphoz elég egy jóváhagyott, jutalmazható étel. Egy étkezésben legfeljebb 3 különböző jutalmazható étel ad 1-1 csillagot, naponta legfeljebb 9. A PIN-es étel-jóváhagyás alapból bekapcsolt, a szülői menüből kikapcsolható. Alapból 21 és 7 óra között Kapi alszik; a szülő a napirendet beállíthatja. A kiválasztott tevékenység legfeljebb 5 percig tart; alvás közben Kapi csak aludhat. Ne vezess be kalóriacélhoz, mennyiséghez vagy testsúlyhoz kötött jutalmat, büntetést vagy rangsort.
- Profiladatokhoz, profil- és app-törléshez, ételdefinícióhoz és jóváhagyáshoz maradjon meg a szülői ellenőrzés. Naplóbejegyzés törléséhez ne kérj PIN-t. Becenév és bunda bármikor változhat.
- Fejlesztői kivétel: az alsó Kincsek és Tanulás gomb 10 gyors koppintása PIN nélkül adhat játékbónuszt. A +10 csillag nem étkezési jutalom, a +3 tanulási bónusznap nem naplózott egészséges nap; egyik sem módosíthat étel-jóváhagyást vagy egészségesnap-sorozatot.
- Ne változtasd meg egy létező étel vagy tárgy azonosítóját. Ételtár módosításakor őrizd meg a naplózási időpontban érvényes adatokat. A mentési séma maradjon 3-as verziójú; mentés- vagy exportformátum-váltás előtt írj migrációs tesztet.
- A biztonsági mentés egy fájlba exportálja az alkalmazás teljes `kapiliget.*` localStorage-állapotát, a PIN-beállítással együtt. A fájl nem titkosított, az importnak validálnia kell az adatokat, és nem törölheti az origin más alkalmazásainak kulcsait.
- Saját étel és profilnév soha ne kerüljön nyers HTML-be. Valós családi napló, kulcs, PIN és biztonsági másolat ne kerüljön a projektbe vagy a tesztekbe.
- A napi határ Europe/Budapest szerinti. Csak az ismert mennyiségű, jóváhagyott étel számít az összegbe. Az ismeretlen adatot jelöld külön.
- A módosításhoz adj regressziós tesztet. Futtasd a `node --test tests/liget.test.cjs` és a `node dev/build.cjs` parancsot. Nézetmódosításnál ellenőrizd a 320, 390 és 430 px széles elrendezést.
- Írd le magyarul, mely fájlokat módosítottad, mit próbáltál ki és mi maradt ellenőrizetlen. Frissítsd a kész HTML-t is.

<!doctype html>
<html lang="hu">
<!-- THESIS: A játék mellett végzett jegyzetelés, nem játékbeállítás.
OWN-WORLD: Kerek betű, meleg papír, szilvaszínű vonal, zöld műveletek és a Kapi-ikon.
STORY: Hibajelzés vagy keresés, javaslat, helyi mentés, átnézés, kézi továbbítás.
FIRST VIEWPORT: Alacsony fejléc után cím, fülek és az általános hibajelzés két gombja.
FORM: Általános, étel-, kincs- és tanulási kérések külön fülön, fókuszált mező-összehasonlítással. -->
<meta charset="UTF-8">
<meta name="application-version" content="__VERSION__">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#fff9e9">
<meta name="robots" content="noindex">
<meta name="referrer" content="no-referrer">
<title>Szerkesztői javaslatok · Kapi-liget</title>
<!-- Nunito Bold | __OFL__ -->
<style>__STYLE__</style>
<body>
<header><div class="top">
 <a class="back" id="back-to-game" href="../"><svg class="chevron" viewBox="0 0 12 20" width="12" height="20" aria-hidden="true"><path d="M10 2 2 10l8 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg><img src="data:image/svg+xml;base64,__ICON__" width="32" height="32" alt="">Vissza a játékba</a>
 <button type="button" id="lock" hidden>Zárolás</button>
</div></header>
<main>
 <section id="gate" class="sheet" aria-labelledby="gate-title">
  <h1 id="gate-title">Szerkesztői belépés</h1>
  <p id="gate-intro">Admin PIN ellenőrzése…</p>
  <form id="pin-form" hidden>
   <label>Admin PIN <input id="pin" type="password" inputmode="numeric" pattern="[0-9]{4,8}" maxlength="8" required></label>
   <label id="confirm-label" hidden>Admin PIN újra <input id="confirm-pin" type="password" inputmode="numeric" pattern="[0-9]{4,8}" maxlength="8" autocomplete="new-password"></label>
   <button class="primary" id="pin-submit" type="submit">Megnyitás</button>
  </form>
  <p id="gate-error" class="error" role="alert"></p>
  <p class="muted">A PIN csak ezen a böngészőn rejti el a szerkesztőt. Nem fiókvédelem, és nem a játék szülői PIN-je.</p>
 </section>
 <section id="desk" hidden aria-labelledby="desk-title">
  <h1 id="desk-title">Javaslatok a Kapi-ligethez</h1>
  <p class="intro">Jelezd a hibákat, és írd le, min változtatnál. A javaslatok nem módosítják a játékot.</p>
  <nav aria-label="Szerkesztő nézetei">
   <button type="button" id="show-general" aria-pressed="true">Általános</button>
   <button type="button" id="show-catalog" aria-pressed="false">Ételek</button>
   <button type="button" id="show-items" aria-pressed="false">Kincsek és tanulás</button>
   <button type="button" id="show-drafts" aria-pressed="false">Kérések <span id="draft-count">0</span></button>
  </nav>
  <p id="status" role="status"></p>
  <section id="general" class="sheet" aria-labelledby="general-title">
   <h2 id="general-title">Hibák és általános kérések</h2>
   <p class="muted">Bármi, ami nem egy konkrét ételhez, kincshez vagy tanuláshoz tartozik: furcsa működés, elcsúszó gomb, új ötlet a játékhoz.</p>
   <div class="choices">
    <button type="button" id="report-bug" class="primary choice"><strong>Hibát jelzek</strong><span>Valami nem úgy működik, ahogy kellene.</span></button>
    <button type="button" id="request-idea" class="choice"><strong>Kérést írok</strong><span>Új ötlet vagy változtatás a játékban.</span></button>
   </div>
   <p class="muted">Hibánál írd le, mit csináltál, mi történt, és mit vártál helyette. Ne írj bele gyereknevet, naplóadatot vagy PIN-t.</p>
  </section>
  <section id="catalog" class="sheet" hidden aria-labelledby="catalog-title">
   <div class="section-head"><h2 id="catalog-title">Beépített ételtár</h2><button id="add-food" class="primary" type="button">Új ételt javaslok</button></div>
   <div class="filters">
    <label>Étel keresése <input id="search" type="search" placeholder="Név vagy azonosító" autocomplete="off"></label>
    <label>Kategória <select id="category"><option value="">Minden kategória</option></select></label>
    <label>Egészséges-e? <select id="health"><option value="">Minden étel</option><option value="healthy">Egészséges</option><option value="other">Nem egészséges</option></select></label>
   </div>
   <p id="result-count" class="muted count" aria-live="polite"></p>
   <ul class="rows" id="foods"></ul>
  </section>
  <section id="items" class="sheet" hidden aria-labelledby="items-title">
   <div class="section-head"><h2 id="items-title">Kincsek</h2><button id="add-item" class="primary" type="button">Új kincset javaslok</button></div>
   <div class="actions switch" aria-label="Lista">
    <button type="button" id="items-treasure" aria-pressed="true">Kincsek</button>
    <button type="button" id="items-activity" aria-pressed="false">Tanulás</button>
   </div>
   <p class="muted" id="items-intro"></p>
   <div class="filters">
    <label><span id="item-search-label">Kincs keresése</span> <input id="item-search" type="search" placeholder="Név vagy azonosító" autocomplete="off"></label>
    <label>Csoport <select id="item-group"></select></label>
   </div>
   <p id="item-count" class="muted count" aria-live="polite"></p>
   <ul class="rows" id="items-list"></ul>
  </section>
  <section id="drafts" class="sheet" hidden aria-labelledby="drafts-title">
   <h2 id="drafts-title">Mentett kérések</h2>
   <p class="muted">A kérések itt maradnak, amíg nem törlöd őket. A GitHub-űrlapra és a másolt szövegbe csak a még be nem küldött kérések kerülnek. A link csak kitölti az űrlapot: jelentkezz be a GitHubon, küldd el kézzel, majd itt jelöld beküldöttnek. Ne adj meg személyes adatot vagy PIN-t.</p>
   <div id="send-check" class="send-check" role="region" aria-labelledby="send-check-title" hidden>
    <h3 id="send-check-title">Beküldted a GitHubon?</h3>
    <p id="send-check-text"></p>
    <div class="actions"><button type="button" class="primary" id="send-yes">Igen, beküldtem</button><button type="button" id="send-no">Nem küldtem be</button></div>
   </div>
   <div class="actions" id="all-actions"></div>
   <p id="empty-drafts" class="muted">Még nincs kérés. Jelezz egy hibát, vagy válassz egy ételt, kincset vagy tanulást.</p>
   <ul class="rows" id="draft-list"></ul>
   <section id="shared" aria-labelledby="shared-title">
    <h2 id="shared-title">Beküldött kérések állapota</h2>
    <p class="muted">A fejlesztő a GitHubon beküldött kéréseknél rögzíti, mi lett velük. Ez a lista minden eszközön ugyanaz, helyi mentés nélkül is. A fenti kérésnél akkor látszik az állapot, ha a szövege betűre egyezik a beküldöttel.</p>
    <ul class="legend" aria-label="Jelmagyarázat">
     <li><span class="state applied"><span class="mark" aria-hidden="true">✓</span>Átvezetve</span> bekerült a játékba</li>
     <li><span class="state reviewed"><span class="mark" aria-hidden="true">–</span>Átnézve, nem átvezetve</span> átnézve, de nem így került be</li>
     <li><span class="state pending"><span class="mark" aria-hidden="true">?</span>Pending</span> beküldve, átnézésre vár</li>
     <li><span class="state local"><span class="mark" aria-hidden="true"></span>Helyi piszkozat</span> nincs visszaigazolt beküldés</li>
     <li><span class="state unknown"><span class="mark" aria-hidden="true">?</span>Ismeretlen beküldés</span> a saját jelölés nem olvasható</li>
    </ul>
    <p id="shared-empty" class="muted">Még nincs rögzített beküldés.</p>
    <ul class="rows" id="shared-list"></ul>
   </section>
  </section>
 </section>
</main>
<dialog id="editor" aria-labelledby="editor-title">
 <div class="dialog-head"><h2 id="editor-title"></h2><button id="close-editor" type="button">Bezárás</button></div>
 <form id="request-form">
  <p id="editor-picture" class="picture" hidden></p>
  <p id="editor-intro" class="muted"></p>
  <div class="actions" id="request-type" role="group" aria-label="Kérés típusa"></div>
  <div id="fields"></div>
  <label class="note" id="note-label">Megjegyzés <textarea id="note" maxlength="2000" rows="3" placeholder="Miért változtatnál? Ha tudsz, adj meg forrást is."></textarea></label>
  <p class="error" id="request-error" role="alert"></p>
  <button class="primary" type="submit">Kérés mentése</button>
 </form>
</dialog>
<dialog id="delete-dialog" aria-labelledby="delete-title">
 <form method="dialog">
  <h2 id="delete-title">Törlöd a helyi kérést?</h2>
  <p>Ez csak a mentett kérést törli, a játékot nem változtatja meg.</p>
  <div class="actions"><button value="cancel" autofocus>Mégse</button><button class="danger" value="delete">Kérés törlése</button></div>
 </form>
</dialog>
<dialog id="sent-dialog" aria-labelledby="sent-title">
 <form method="dialog">
  <h2 id="sent-title">Beküldési jelölések helyreállítása</h2>
  <p>Nézd meg a GitHubon, melyik kérést küldted már be, és csak azt pipáld ki. A ki nem pipált kérések beküldésre várnak, és a következő GitHub-űrlapra felkerülnek.</p>
  <fieldset class="sent-choices"><legend>Már beküldtem a GitHubon</legend><div id="sent-choices"></div></fieldset>
  <p class="muted">A mentés lecseréli a sérült jelöléseket ezen a böngészőn. Ha meg akarod őrizni őket, előbb töltsd le.</p>
  <div class="actions"><button value="cancel" autofocus>Mégse</button><button class="primary" value="save">Jelölések mentése</button></div>
 </form>
</dialog>
<script>
"use strict";
__CODE__
</script>
</body>
</html>

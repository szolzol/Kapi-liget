<!doctype html>
<html lang="hu">
<!-- THESIS: Az ételtár mellett végzett jegyzetelés, nem játékbeállítás.
OWN-WORLD: Kerek betű, meleg papír, szilvaszínű vonal, zöld műveletek és a Kapi-ikon.
STORY: Keresés, javaslat, helyi mentés, átnézés, kézi továbbítás.
FIRST VIEWPORT: Alacsony fejléc után cím, kereső és az első találatok; a fő művelet az új étel.
FORM: Katalógus és kérések két külön nézetben, fókuszált mező-összehasonlítással. -->
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#fff9e9">
<meta name="robots" content="noindex">
<meta name="referrer" content="no-referrer">
<title>Ételjavaslatok · Kapi-liget</title>
<!-- Nunito Bold | __OFL__ -->
<style>__STYLE__</style>
<body>
<header><div class="top">
 <span class="brand"><img src="data:image/svg+xml;base64,__ICON__" width="36" height="36" alt="">Kapi-liget</span>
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
  <h1 id="desk-title">Ételjavaslatok</h1>
  <p class="intro">Nézd át a beépített ételtárat, és írd le, min változtatnál. A javaslatok nem módosítják a játékot.</p>
  <nav aria-label="Szerkesztő nézetei">
   <button type="button" id="show-catalog" aria-pressed="true">Ételtár</button>
   <button type="button" id="show-drafts" aria-pressed="false">Kérések <span id="draft-count">0</span></button>
  </nav>
  <p id="status" role="status"></p>
  <section id="catalog" class="sheet" aria-labelledby="catalog-title">
   <div class="section-head"><h2 id="catalog-title">Beépített ételtár</h2><button id="add-food" class="primary" type="button">Új ételt javaslok</button></div>
   <div class="filters">
    <label>Étel keresése <input id="search" type="search" placeholder="Név vagy azonosító" autocomplete="off"></label>
    <label>Kategória <select id="category"><option value="">Minden kategória</option></select></label>
   </div>
   <p id="result-count" class="muted count" aria-live="polite"></p>
   <ul class="rows" id="foods"></ul>
  </section>
  <section id="drafts" class="sheet" hidden aria-labelledby="drafts-title">
   <h2 id="drafts-title">Mentett kérések</h2>
   <p class="muted">A kérések itt maradnak, amíg nem törlöd őket. A GitHub-link csak kitölti az űrlapot. Beküldéshez jelentkezz be a GitHubon, és küldd el kézzel. Ne adj meg személyes adatot vagy PIN-t.</p>
   <div class="actions" id="all-actions"></div>
   <p id="empty-drafts" class="muted">Még nincs kérés. Az ételtárban válassz egy ételt, vagy javasolj egy újat.</p>
   <ul class="rows" id="draft-list"></ul>
  </section>
 </section>
</main>
<dialog id="editor" aria-labelledby="editor-title">
 <div class="dialog-head"><h2 id="editor-title"></h2><button id="close-editor" type="button">Bezárás</button></div>
 <form id="request-form">
  <p id="editor-intro" class="muted"></p>
  <div class="actions" id="request-type" aria-label="Kérés típusa">
   <button type="button" id="type-edit" aria-pressed="true">Módosítás</button>
   <button type="button" id="type-remove" aria-pressed="false">Törlés kérése</button>
  </div>
  <div id="fields"></div>
  <label class="note">Megjegyzés <textarea id="note" maxlength="2000" rows="3" placeholder="Miért változtatnál? Ha tudsz, adj meg forrást is."></textarea></label>
  <p class="error" id="request-error" role="alert"></p>
  <button class="primary" type="submit">Kérés mentése</button>
 </form>
</dialog>
<dialog id="delete-dialog" aria-labelledby="delete-title">
 <form method="dialog">
  <h2 id="delete-title">Törlöd a helyi kérést?</h2>
  <p>Ez csak a mentett kérést törli, az ételt nem.</p>
  <div class="actions"><button value="cancel" autofocus>Mégse</button><button class="danger" value="delete">Kérés törlése</button></div>
 </form>
</dialog>
<script>
"use strict";
__CODE__
</script>
</body>
</html>

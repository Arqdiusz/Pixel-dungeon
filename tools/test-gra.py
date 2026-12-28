#!/usr/bin/env python3
"""Automatyczny test bezpieczeństwa gry (smoke test) przed refaktoryzacją.

Sprawdza: start we wsi, ruch, panele, zapis i wczytanie, prolog, walkę turową
(atak i zakończenie tury), rozmowę z NPC (kowal Gniewosz, wybór odpowiedzi),
obóz (odpoczynek), ekwipunek (zdejmij/załóż), motyw jasny/ciemny z zapisem,
układ poziomy i zero błędów w konsoli.
Wymaga: pip install playwright (przeglądarka: /usr/bin/google-chrome albo Playwright).
"""

import functools
import http.server
import json
import os
import socketserver
import sys
import threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME_PATH = next((p for p in ("/usr/bin/google-chrome", "/opt/pw-browsers/chromium") if os.path.exists(p)), "")


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_server():
    handler = functools.partial(QuietHandler, directory=ROOT)
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port


def json_str(s):
    return json.dumps(s, ensure_ascii=False)


def skip_intro(page, frame):
    """Przeklikuje rozmowy startowe i zamyka okno."""
    for _ in range(10):
        btn = frame.query_selector(
            "dialog[open] .choices button, dialog[open] button.cv45next:not([disabled])"
        )
        if not btn:
            break
        btn.click()
        page.wait_for_timeout(150)
    frame.evaluate("try { closeDialog(); } catch (e) {}")
    # v60.8: po pominięciu samouczka wybór broni i zbroi po zbirach (wybor-v60.js)
    frame.evaluate("try { S.scene = null; if (window.Wybor60) Wybor60.wybierz(); closeDialog(); } catch (e) {}")
    page.wait_for_timeout(300)


def wait_idle(page, frame, limit_ms=5000):
    """Czeka, aż skończą się animacje (busy) po akcji gracza."""
    waited = 0
    page.wait_for_timeout(100)
    while frame.evaluate("busy") and waited < limit_ms:
        page.wait_for_timeout(100)
        waited += 100


def click_text(frame, text):
    """Klika widoczny przycisk w otwartym oknie, którego tekst zawiera `text`."""
    return frame.evaluate(
        """t => { const b = [...document.querySelectorAll('dialog[open] button')]
            .find(b => b.offsetParent && !b.disabled && b.textContent.includes(t));
          if (b) b.click(); return !!b; }""",
        text,
    )


def run():
    httpd, port = start_server()
    url = f"http://127.0.0.1:{port}/index.html"
    failures = []
    passed = []

    def check(cond, msg):
        if cond:
            passed.append(msg)
            print(f"OK   {msg}")
        else:
            print(f"BŁĄD {msg}")
            failures.append(msg)

    try:
        with sync_playwright() as pw:
            launch_opts = {"headless": True}
            if os.path.exists(CHROME_PATH):
                launch_opts["executable_path"] = CHROME_PATH
            browser = pw.chromium.launch(**launch_opts)
            context = browser.new_context(
                viewport={"width": 420, "height": 840},
                device_scale_factor=1,
            )
            page = context.new_page()
            errs = []
            page.on("pageerror", lambda e: errs.append(f"pageerror: {e}"))
            page.on(
                "console",
                lambda m: errs.append(f"console.{m.type}: {m.text}")
                if m.type == "error"
                else None,
            )

            page.goto(url, wait_until="networkidle")
            page.wait_for_timeout(800)

            frame = next((f for f in page.frames if "game.html" in f.url), None)
            check(frame is not None, "Załadowano ramkę game.html")
            if frame is None:
                return 1

            # 1. Start gry z pominięciem tutoriala (wieś Brzezina)
            frame.evaluate("start(true)")
            page.wait_for_timeout(400)
            for _ in range(10):
                btn = frame.query_selector(
                    "dialog[open] .choices button, dialog[open] button.cv45next:not([disabled])"
                )
                if not btn:
                    break
                btn.click()
                page.wait_for_timeout(150)
            frame.evaluate("try { closeDialog(); } catch (e) {}")
            page.wait_for_timeout(300)

            state0 = frame.evaluate(
                "({ region: S.region, v41: !!map().v41, x: hero().x, y: hero().y, hp: hero().hp })"
            )
            check(
                state0["v41"] and state0["hp"] > 0,
                f"Start we wsi ({state0})",
            )

            # 2. Ruch bohatera
            moved = frame.evaluate(
                "(() => { const x0 = hero().x, y0 = hero().y; "
                "move(1, 0); if (hero().x !== x0 || hero().y !== y0) return true; "
                "move(0, 1); if (hero().x !== x0 || hero().y !== y0) return true; "
                "move(-1, 0); return hero().x !== x0 || hero().y !== y0; })()"
            )
            page.wait_for_timeout(200)
            state1 = frame.evaluate("({ region: S.region, x: hero().x, y: hero().y })")
            check(moved, f"Ruch bohatera po mapie ({state1})")

            # 3. Panele UI: ekwipunek, zadania, mapa, opcje
            for p_name, label in [
                ("gear", "Ekwipunek"),
                ("quest", "Dziennik zadań"),
                ("map", "Mapa"),
                ("menu", "Opcje"),
            ]:
                frame.evaluate(f"panel('{p_name}')")
                page.wait_for_timeout(250)
                opened = frame.evaluate(
                    "document.getElementById('dialog').open && "
                    "document.getElementById('dialogBody').children.length > 0"
                )
                check(opened, f"Panel '{label}' ({p_name}) otwiera się z treścią")
                frame.evaluate("closeDialog()")
                page.wait_for_timeout(150)

            # 4. Zapis i odtworzenie po przeładowaniu
            frame.evaluate("commit()")
            page.wait_for_timeout(200)
            page.reload(wait_until="networkidle")
            page.wait_for_timeout(800)
            frame2 = next((f for f in page.frames if "game.html" in f.url), None)
            check(frame2 is not None, "Ramka game.html po przeładowaniu")
            frame2.evaluate("continueGame()")
            page.wait_for_timeout(400)
            state2 = frame2.evaluate("({ region: S.region, x: hero().x, y: hero().y })")
            check(
                state2 == state1,
                f"Zapis i wczytanie stanu ({state2} == {state1})",
            )

            # 5. Krótka weryfikacja prologu (start(false))
            frame2.evaluate("start(false)")
            page.wait_for_timeout(400)
            prolog = frame2.evaluate("({ region: S.region, v41: !!map().v41, active: active() })")
            check(
                prolog["active"] and not prolog["v41"],
                f"Start prologu ({prolog})",
            )

            # 5a. Dziennik i sława w prologu są Dobromira (zadania-v49.js)
            dz = frame2.evaluate("(() => { upgradeState33(S); return { z: Zadania.lista().map(q => q.id), s: Zadania.slawaInfo().tytul }; })()")
            check(
                dz["z"] == ["brzeziny79"] and dz["s"] == "Sędziwy rycerz",
                f"Prolog: zadania i sława Dobromira ({dz})",
            )

            # 5a2. Zasadzka wilków: wejście z animacją, potem lekcja; „Zamach” z paska akcji działa (zasadzka-v83.js)
            zs = frame2.evaluate("""(async () => {
              const kopia = JSON.stringify(S), w = {}, spij = (ms) => new Promise((r) => setTimeout(r, ms));
              closeDialog(); S.scene = null; spawnWolves(); render(); resumeScene();
              w.trwa = Zasadzka83.trwa() && !$('dialog').open && !canAct() && !!document.querySelector('#view .zs83');
              for (let i = 0; i < 40 && !$('dialog').open; i++) await spij(100);
              w.potem = !Zasadzka83.trwa() && $('dialog').open && S.scene.kind === 'wolfAmbush' && !document.querySelector('.zs83');
              dismountFree(); S.tutorial.forceSpecial = true; finishScene();
              const b = [...document.querySelectorAll('button.a39')].find((b) => b.textContent.includes('zamach'));
              w.podswietlony = !!b && b.classList.contains('tutorial');
              b && b.click(); await spij(50);
              w.zamach = !tutorialLock() && S.tutorial.done && !$('dialog').open;
              for (let i = 0; i < 50 && busy; i++) await spij(100);
              closeDialog(); S = JSON.parse(kopia); render();
              return w;
            })()""")
            check(
                zs == {"trwa": True, "potem": True, "podswietlony": True, "zamach": True},
                f"Prolog: zasadzka wilków z animacją, „Zamach” w lekcji działa ({zs})",
            )

            # 5a3. Prolog jako samouczek (samouczek-v89.js): plansze, Moc za zamach, obóz z przerwanym noclegiem, napad w nocy, wymuszony odpoczynek do pełna, odkryta Jama wilków
            sam = frame2.evaluate("""(async () => {
              const kopia = JSON.stringify(S), w = {}, spij = (ms) => new Promise((r) => setTimeout(r, ms));
              closeDialog(); start(false); await spij(50);
              w.plansza = S.scene && S.scene.kind === 'plansza89' && !document.getElementById('plansza89').hidden && S.minutes === 18 * 60;
              document.querySelector('#plansza89 [data-pomin]').click();
              w.moc = [S.master.moc, Samouczek89.mocMax(S.master), !!document.querySelector('#bars .moc89')].join(' ');
              S.scene = null; hero().x = 20; hero().y = 14; spawnWolves(); S.scene = null; closeDialog(); dismountFree(); S.tutorial.forceSpecial = true; render();
              for (let i = 0; i < 40 && Zasadzka83.trwa(); i++) await spij(100);
              const wilczek = map().enemies.find((e) => e.id === 'wilczek89');
              attack(2); for (let i = 0; i < 50 && busy; i++) { const b = document.querySelector('#ruch89:not([hidden]) [data-a=pchnij]'); if (b) b.click(); await spij(100); }
              w.wilczek = !!wilczek && wilczek.naZbyszka + ' ' + (wilczek.hp < wilczek.max);
              w.zamach = S.master.moc + ' ' + map().enemies.filter((e) => e.basior && e.ugryzl).length + ' ' + Prolog60.krwawi(S.master);
              S.combat.active = false; map().enemies = []; S.prologue.wolvesWon = true; S.prologue.basior = 'jama'; closeDialog();
              S.scene = { kind: 'wolfVictory', step: 0 }; finishScene();
              // v96: najpierw zejście z traktu, obóz staje dopiero na polanie.
              S.master.effects = []; restAtCamp('nocleg'); w.zejscie = [S.prologue.oboz89, Przewodnik93.teraz()?.l.id, blocked(29, 18)].join(' ');
              { const c = Samouczek89.cel(); hero().x = c.x - 1; hero().y = c.y; move(1, 0); for (let i = 0; i < 20 && S.prologue.oboz89 === 'zejdz'; i++) await spij(50); }
              w.polana = [blocked(29, 18), blocked(31, 18), campRisk(S.map, S.minutes, 8, 1) > 0].join(' ');
              w.oboz = S.prologue.oboz89 + ' ' + $('dialog').open + ' ' + (Przewodnik93.teraz()?.l.id === 'oboz');
              restAtCamp('nocleg'); w.bezJedzenia = S.prologue.oboz89;
              w.gotuj = Meals44.cook('rosol', 1) + S.prologue.oboz89;
              closeDialog(); restAtCamp('nocleg');
              w.sen = [S.prologue.oboz89, S.scene && S.scene.kind, S.master.moc, S.p.effects.some((e) => e.wyp89), S.master.sta < total('sta', S.master)].join(' ');
              closeDialog(); const z83 = Zasadzka83.start; let napis = ''; Zasadzka83.start = (o) => { napis = o.napis; return z83(o); };
              Samouczek89.zacznijNapad(); Zasadzka83.start = z83;
              w.napad = map().enemies.length + ' ' + map().enemies.filter((e) => e.naZbyszka).length + ' ' + S.prologue.swit89 + ' ' + napis;
              Zasadzka83.koniec && Zasadzka83.koniec(true);
              S.combat.active = false; map().enemies = []; S.prologue.oboz89 = 'po-walce'; S.scene = { kind: 'poswicie89' }; busy = false; resumeScene(); await spij(100);
              document.querySelector('#dialog button.cv45skip')?.click();
              await spij(100); const wyb = [...document.querySelectorAll('#dialog .choices button')];
              w.wybor = wyb.map((b) => b.disabled).join(' '); wyb[0] && wyb[0].click();
              w.pelna = [S.prologue.oboz89, S.master.moc, S.master.effects.some((e) => e.wyp89), S.master.sta === total('sta', S.master), Math.floor((S.minutes % 1440) / 60) >= 6].join(' ');
              closeDialog(); S.scene = null; w.zwiniety = blocked(29, 18);
              w.cel = JSON.stringify(Samouczek89.cel());
              w.powrot = [Samouczek89.zamkniete(S.maps.road1.exits.find((e) => e.to === 'road3'), 'road1'), Samouczek89.zamkniete(S.maps.road3.exits.find((e) => e.to === 'road1'), 'road3'), Samouczek89.zamkniete(S.maps.road3.exits.find((e) => e.to === 'village'), 'road3')].join(' ');
              { const x = hero().x, y = hero().y; S.map = 'road3'; hero().x = 20; hero().y = 2; useExit(S.maps.road3.exits.find((e) => e.to === 'forest'));
                const m = document.getElementById('monit89'); w.monit = S.map + ' ' + (!!m && !m.hidden && m.textContent); S.map = 'road1'; hero().x = x; hero().y = y; }
              hero().x = 25; hero().y = 8; move(0, -1); w.jama = Samouczek89.poi('road1').map((p) => p.n).join();
              closeDialog(); S = JSON.parse(kopia); busy = false; render();
              return w;
            })()""")
            check(
                sam == {"plansza": True, "moc": "1 1 true", "zamach": "0 1 true", "wilczek": "true true", "zejscie": "zejdz zejscie false", "polana": "true true true", "oboz": "gotuj false true", "bezJedzenia": "gotuj",
                        "gotuj": "spij", "sen": "swit swit89 0 false true", "napad": "2 1 obrona NAPAD!",
                        "wybor": "false true", "pelna": "po 1 true true true", "zwiniety": False, "cel": '{"map":"road3","x":15,"y":10}', "powrot": "false false true", "monit": "road3 Pan DobromirCzas wrócić na trakt i iść do Brzeziny.", "jama": "Jama wilków"},
                f"Prolog jako samouczek: plansze, Moc, obóz, napad w nocy, odpoczynek do pełna, monit przy bocznym przejściu, Jama wilków ({sam})",
            )

            # 5a4. Samouczki krok po kroku (przewodnik-v93.js): dla każdego stanu właściwy krok i widoczne miejsce, które mruga
            prz = frame2.evaluate("""(async () => {
              const kopia = JSON.stringify(S), w = {}, spij = (ms) => new Promise((r) => setTimeout(r, ms));
              const krok = async () => {
                await spij(30); Przewodnik93.odswiez();
                // Okno potrafi jeszcze przewijać się do celu: ramka ma sekundę, żeby się pokazać.
                for (let i = 0; i < 20 && Przewodnik93.teraz() && !document.querySelector('#mig93 i'); i++) { await spij(50); Przewodnik93.odswiez(); }
                const t = Przewodnik93.teraz(); return (t ? t.l.id + ':' + t.kr.k : 'brak') + ' ' + (document.querySelectorAll('#mig93 i').length > 0); };
              closeDialog(); S.scene = null; busy = false;
              S.prologue.done = true; S.master.alive = false; S.flags.wybor60 = 1; S.flags.prz93 = { lekcje: {} }; S.quest.discovered = true;
              S.map = 'road3'; map().enemies = []; map().drops = []; S.combat.active = false; S.p.mounted = false; S.p.x = 8; S.p.y = 14; S.p.hp = total('hp'); S.p.sta = total('sta'); render();
              w.spokoj = await krok();
              S.p.points = 1; render(); w.awans = await krok(); panel('character'); w.cecha = await krok();
              document.querySelector('[data-cecha]').click(); w.potw = await krok(); document.querySelector('[data-potwierdz]').click(); closeDialog(); w.poAwansie = await krok();
              S.p.sta = 1; render(); w.sen = await krok(); document.querySelector('#prz93 .ok93').click(); w.poSnie = await krok();
              S.p.sta = total('sta');
              map().enemies = [enemy('prz1', 0, 11, 14, true)]; startCombat(['prz1'], 'Test'); if (Zasadzka83.koniec) Zasadzka83.koniec(true); busy = false; render();
              w.tura = await krok(); document.querySelector('#prz93 .ok93').click(); w.dystans = await krok();
              map().enemies[0].x = 9; render(); w.cios = await krok();
              S.p.sta = 0; render(); w.oddech = await krok(); S.p.sta = total('sta');
              S.flags.prz93.lekcje.walka = 1; S.p.hp = 5; render(); w.flaszka = await krok(); document.querySelector('#pas86 .poty86').click(); w.lyk = await krok();
              Ustawienia.set('samouczki', false); w.wylaczone = await krok(); Ustawienia.set('samouczki', true);
              map().enemies = []; S.combat.active = false; S.quest.discovered = false; S.flags.prz93.lekcje.misja = 1; S.p.hp = total('hp');
              S.map = 'village'; const kx = Samouczek89.cel(); S.p.x = kx.x; S.p.y = kx.y + 1; render(); w.ksiadz = await krok();
              S = JSON.parse(kopia); busy = false; render(); return w;
            })()""")
            check(
                prz == {"spokoj": "brak false", "awans": "awans:otworz true", "cecha": "awans:cecha true", "potw": "awans:potw true", "poAwansie": "brak false",
                        "sen": "moc:sen true", "poSnie": "brak false", "tura": "walka:tura true", "dystans": "walka:podejdz true", "cios": "walka:cios true",
                        "oddech": "walka:oddech true", "flaszka": "flaszka:pas true", "lyk": "flaszka:lyk true", "wylaczone": "brak false", "ksiadz": "ksiadz:gadaj true"},
                f"Samouczki: właściwy krok i mrugające miejsce w każdym stanie, wyłącznik działa ({prz})",
            )

            # 5b. Karta Dobromira w prologu i powrót do giermka po jego śmierci (dobromir-v62.js)
            karta = frame2.evaluate(
                """(async () => {
                  const cechy = () => [total('hp'), total('sta'), total('str'), total('regen'), parryChance(hero()), koncentracja()].join();
                  const nowe = cechy(), eqGiermka = JSON.stringify(S.p.eq);
                  // zapis z prologu sprzed v62: bez rzeczy i premii Dobromira
                  const m = S.master;
                  delete m.rzeczy62; m.base = { hp: 110, sta: 90, power: 0, str: 18, regen: 8 }; m.parryBase = 35; m.hp = 61;
                  m.eq = { weapon: { kind: 'gear', slot: 'weapon', name: 'Miecz Dobromira', rarity: 2, stats: {} } };
                  upgradeState33(S); upgradeState33(S);
                  const stary = cechy() + '/' + m.hp;
                  S.scene = null; closeDialog(); panel('gear');
                  const opisy = () => [...document.querySelectorAll('#dialogBody .board40 .fr40')].map(b => b.getAttribute('aria-label')).join('; ');
                  const prolog = opisy(), pusty = document.querySelectorAll('#dialogBody .board40 .fr40.empty').length;
                  const lalka = document.querySelector('.lalka61').innerHTML.includes('postacie/dobromir');
                  // v82: ten sam zestaw slotów co u giermka, pas z flaszkami i krzyżyk; łyk bierze z flaszki Dobromira
                  const rzad = () => [...document.querySelectorAll('#pas40 .fr40')].map(b => b.getAttribute('aria-label')).join('; ');
                  const kon = async () => (await new Promise(r => setTimeout(r, 80)), /Koncentracja/.test(document.querySelector('.pk-pasek').textContent));
                  const pas = { prolog: rzad(), kon: await kon() }, flaszkiGiermka = JSON.stringify(S.p.pas53);
                  const hp0 = m.hp; Items40.drink('belt', 'hp');
                  pas.lyk = [m.hp - hp0, m.pas53.hp.l, JSON.stringify(S.p.pas53) === flaszkiGiermka].join();
                  closeDialog();
                  S.scene = { kind: 'farewell', step: 1 };
                  const bezZmian = JSON.stringify(S.p.eq) === eqGiermka;
                  applyFarewell(); S.scene = null; S.flags.wybor60 = 1; closeDialog(); panel('gear');
                  pas.po = rzad(); pas.konPo = await kon(); pas.giermek = koncentracja();
                  // zapis po prologu sprzed v82: krzyżyk dochodzi raz
                  delete S.p.eq.talizman; delete S.flags.krzyzyk82; upgradeState33(S); pas.stary = (S.p.eq.talizman || {}).uniq;
                  delete S.p.eq.talizman; upgradeState33(S); pas.raz = !S.p.eq.talizman;
                  // pasy ze starych zapisów na monety; trzy talizmany na trzech miejscach, czwarty wymienia pierwszy, zdejmowanie z właściwego
                  const g0 = S.p.gold, pasek = r => ({ kind: 'gear', slot: 'belt', base: 'leather', name: 'Pas skórzany', rarity: r, stats: { sta: 1 }, pots: 3, v40: 1 });
                  S.p.eq.belt = pasek(1); S.p.bag.push(pasek(0), Items40.make('ring', 'amber', { rarity: 1 }));
                  S.p.eq.ring = { ...Items40.makeUnique('kiel78'), slot: 'ring' }; upgradeState33(S);
                  pas.kiel = [S.p.eq.ring, S.p.eq.talizman2].map(i => i ? i.slot + ' ' + i.uniq : '-').join(); delete S.p.eq.talizman2;
                  pas.pasy = [!!S.p.eq.belt, S.p.bag.some(i => i.slot === 'belt' || i.slot === 'ring'), S.p.gold - g0].join();
                  const bag = S.p.bag, eq = S.p.eq; S.p.bag = []; S.p.eq = { ...eq, armor: Items40.make('armor', 'gambeson', { rarity: 0, lvl: 1 }) };
                  const miejsca = u => { S.p.eq.armor.ulep = u; panel('gear'); return document.querySelectorAll('#pas40 [data-flaszka]').length + '+' + document.querySelectorAll('#pas40 .fr40[data-slot^=talizman]').length + '/' + document.querySelectorAll('#pas40 [data-zamek]').length; };
                  pas.miejsca = [0, 2, 3].map(miejsca).join();
                  S.p.eq.armor.ulep = 3;
                  const T = [1, 2, 3, 4].map(n => Object.assign(Items40.makeUnique('krzyzyk_d'), { name: 'T' + n }));
                  T.forEach(t => { S.p.bag.push(t); Items40.wear(t, 'bag'); });
                  Items40.unwear(Items40.miejsce(T[1]));
                  pas.trzy = ['talizman', 'talizman2', 'talizman3'].map(k => (S.p.eq[k] || {}).name || '-').join() + '/' + S.p.bag.map(i => i.name).join();
                  // słabsza zbroja: trzeci talizman zostaje, ale nie działa
                  const zyc = total('hp'); S.p.eq.armor.ulep = 0; pas.slabsza = (zyc - total('hp')) + (S.p.eq.talizman3 ? '+jest' : '');
                  S.p.bag = bag; S.p.eq = eq; closeDialog();
                  const po = opisy(), lalkaPo = document.querySelector('.lalka61').innerHTML.includes('giermek/');
                  closeDialog(); panel('character');
                  const imie = document.querySelector('.ok-im h3').textContent;
                  closeDialog();
                  return { nowe, stary, prolog, pusty, lalka, bezZmian, po, lalkaPo, imie, pas };
                })()"""
            )
            check(
                karta["nowe"] == "110,90,18,8,35,8" and karta["stary"] == "110,90,18,8,35,8/61",
                f"Prolog: cechy Dobromira bez zmian, także w starym zapisie ({karta['nowe']}; {karta['stary']})",
            )
            check(
                karta["lalka"] and karta["pusty"] == 0 and "Miecz Pana Dobromira" in karta["prolog"]
                and "Tarcza Rodu Dobromira" in karta["prolog"],
                "Prolog: Ekwipunek pokazuje rzeczy Dobromira",
            )
            pas = karta["pas"]
            check(
                pas["prolog"].count("Talizman: ") == 3 and "Krzyżyk Pana Dobromira" in pas["prolog"] and pas["kon"]
                and pas["lyk"] == "16,3,true" and "Krzyżyk Pana Dobromira" in pas["po"] and "Pas:" not in pas["po"]
                and pas["konPo"] and pas["giermek"] == 5 and pas["stary"] == "krzyzyk_d" and pas["raz"]
                and pas["miejsca"] == "2+1/3,3+2/1,3+3/0" and pas["slabsza"] == "3+jest"
                and pas["pasy"] == "false,false,15" and pas["kiel"] == "-,talizman kiel78" and pas["trzy"] == "T4,-,T3/T1,T2",
                f"Prolog: flaszki, talizmany i Koncentracja Dobromira, krzyżyk dla Zbyszka ({pas})",
            )
            check(
                karta["bezZmian"] and karta["lalkaPo"] and karta["imie"] == "Zbyszko"
                and "Dobromira" not in karta["po"] and "Nóż" in karta["po"],
                f"Po śmierci Dobromira wraca Zbyszko ze swoimi rzeczami ({karta['po']})",
            )

            # v90: stare mikstury życia i staminy na monety; trudniejsza walka dolewa po łyku, łatwa nie
            v90 = frame2.evaluate("""(() => {
              const kopia = JSON.stringify(S), M = Mikstury53, z = () => M.P().hp.l + ',' + M.P().sta.l, w = {};
              S.p.bag = [potion('hp', 2), potion('power', 1)]; S.p.juki = [potion('sta', 1)]; const g = S.p.gold; render();
              w.stare = [S.p.gold - g, S.p.bag.length, S.p.juki.length].join();
              const walka = (trudna) => { M.P().hp.l = 0; M.P().sta.l = 0;
                S.combat = { active: true, ids: trudna ? ['a', 'b', 'c'] : ['a'], movesUsed: 0, reactions: {}, lost: 0, round: 1 }; render();
                S.combat.active = false; render(); return z(); };
              w.latwa = walka(false); w.trudna = walka(true); render(); w.raz = z();
              // v91.1: opatrunek u Marty kosztuje 4 monety i trafia do sakwy; na drugi nie starcza
              const op = () => S.p.bag.filter((x) => x.kind === 'opatrunek').length;
              S.p.gold = 5; S.p.bag = []; M.kupOpatrunek(); M.kupOpatrunek(); w.opatrunek = [S.p.gold, op()].join(); closeDialog();
              S = JSON.parse(kopia); render(); return w;
            })()""")
            check(v90 == {"stare": "12,1,0", "latwa": "0,0", "trudna": "1,1", "raz": "1,1", "opatrunek": "1,1"},
                  f"Flaszki: stare mikstury na monety, ciężka walka dolewa po łyku, opatrunek u Marty za 4 monety ({v90})")

            # X na karcie „Więcej” wraca do Ekwipunku; zbroja pokazuje miejsca przy pasie; Postać ma belkę cech i pasek „Koń”.
            frame2.evaluate("S.p.eq.armor = Items40.make('armor', 'gambeson'); panel('gear')")
            frame2.click("[data-slot=armor]")
            frame2.click(".pkc-more")
            wiecej = frame2.evaluate("document.querySelector('.pkp').innerText")
            frame2.click("#closeDialog")
            po_x = frame2.evaluate("[document.querySelector('dialog#dialog').open, !document.querySelector('.pkp, .pkc'), !!document.querySelector('.board40')].join()")
            frame2.evaluate("panel('character')")
            postac = frame2.evaluate("[...document.querySelectorAll('.ok-pas>span, .ok-belka small')].map(x => x.textContent).join()")
            frame2.evaluate("closeDialog()")
            check(
                po_x == "true,true,true" and "Flaszki" in wiecej and "Talizmany" in wiecej
                and "Koń" in postac and "Chaber" not in postac and "Koncentracja" in postac,
                f"X na karcie „Więcej” wraca do Ekwipunku, cechy pasa w zbroi, belka cech w Postaci ({po_x}, {postac})",
            )

            # Nowa gra we wsi do testów walki, rozmowy, obozu i ekwipunku.
            frame2.evaluate("start(true)")
            page.wait_for_timeout(400)
            skip_intro(page, frame2)
            f = frame2

            # 6. Walka turowa: atak i zakończenie tury
            setup = f.evaluate(
                """(() => {
                  const a = hero();
                  const c = [[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy]) => ({x: a.x+dx, y: a.y+dy}))
                    .find(p => !blocked(p.x, p.y) && !occupied(p.x, p.y));
                  if (!c) return null;
                  const e = enemy('test6', 0, c.x, c.y, true);
                  e.hp = e.max = 999;  // walka nie może skończyć się po jednym ciosie
                  map().enemies.push(e);
                  startCombat([e.id], 'Test walki.');
                  return { fighting: fighting(), round: S.combat.round };
                })()"""
            )
            check(
                setup is not None and setup["fighting"] and setup["round"] == 1,
                f"Walka: start z przeciwnikiem obok ({setup})",
            )
            if setup:
                wait_idle(page, f)
                before = f.evaluate(
                    "({ sta: hero().sta, ehp: map().enemies.find(e => e.id === 'test6').hp, "
                    "round: S.combat.round, logs: S.messages.length })"
                )
                belka = f.evaluate(
                    "({ noz: !!document.querySelector('#act39 [data-m=\"3\"] use[href=\"#ic-noz\"]'), oboz: !!document.querySelector('#pas86 use[href=\"#ic-camp\"]'), sakwa: !!document.querySelector('#pas86 [aria-label=Ekwipunek]') })"
                )
                check(belka == {"noz": True, "oboz": False, "sakwa": True}, f"Sterowanie: w walce nóż jest przy ciosach, a obozu nie ma ({belka})")
                hp0 = f.evaluate("(() => { const h = hero().hp; hero().hp = 5; Mikstury53.P().hp.l = 1; render(); return h; })()")
                f.click("#pas86 .poty86")
                f.click("#pas86 [data-f='hp']")
                lyk = f.evaluate("({ hp: hero().hp, l: Mikstury53.P().hp.l, zwiniete: !document.querySelector('#pas86 [data-f]') })")
                check(lyk["hp"] > 5 and lyk["l"] == 0 and lyk["zwiniete"], f"Sterowanie: poty rozwijają się na belce, łyk działa ({lyk})")
                f.evaluate(f"hero().hp = {hp0}; Mikstury53.P().hp.l = 1; render();")
                f.click("#controls button.a39.primary")  # główny atak (pieszo „Atak”, konno „Cios z siodła”)
                wait_idle(page, f)
                after = f.evaluate(
                    """(() => { const e = map().enemies.find(e => e.id === 'test6');
                      const txt = S.messages.slice(-12).map(m => typeof m === 'string' ? m : (m.text || m.t || JSON.stringify(m))).join(' | ');
                      return { sta: hero().sta, ehp: e ? e.hp : null, round: S.combat.round,
                               fighting: fighting(), hit: /Atak → .*(obrażeń|PUDŁO)/.test(txt), hp: hero().hp }; })()"""
                )
                check(
                    after["hit"] and after["ehp"] is not None and after["ehp"] <= before["ehp"],
                    f"Walka: zwykły atak trafia albo pudłuje (HP wroga {before['ehp']} → {after['ehp']})",
                )
                check(
                    after["round"] == before["round"] + 1 and after["fighting"],
                    f"Walka: po ataku tura przechodzi na wroga i wraca (runda {before['round']} → {after['round']})",
                )
                r0 = after["round"]
                f.click("#controls button.a39[aria-label='Obrona']")  # „Kończy turę”
                wait_idle(page, f)
                after2 = f.evaluate("({ round: S.combat.round, guard: hero().guard, hp: hero().hp })")
                check(
                    after2["round"] == r0 + 1 and after2["hp"] > 0,
                    f"Walka: „Obrona” kończy turę (runda {r0} → {after2['round']})",
                )
                # Kursor w walce (v87): strzałka przesuwa kwadrat, nie bohatera; duży przycisk zależy od pola; dotyk rozwija łuk
                kursor = f.evaluate(
                    """(() => { const w = {}, a = hero(), e = map().enemies.find((e) => e.id === 'test6'), g = () => $('act39').querySelector('[data-m=g]').getAttribute('aria-label').split(/[,:]/)[0];
                      e.x = a.x; e.y = a.y; for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) if (!blocked(a.x + dx, a.y + dy) && !occupied(a.x + dx, a.y + dy)) { e.x = a.x + dx; e.y = a.y + dy; break; }
                      render(); const x0 = a.x, y0 = a.y; w.start = g(); w.naWrogu = Kursor87.pole.x === e.x && Kursor87.pole.y === e.y;
                      Kursor87.rusz(a.x - e.x, a.y - e.y); w.ja = g(); w.mocny = $('act39').querySelector('[data-m="1"]').disabled;
                      const stuk = (x, y) => { const r = $('world').getBoundingClientRect(); Kursor87.dotknij(r.left + ((x + .5) * T - cam.x) * cam.scale, r.top + ((y + .5) * T - cam.y) * cam.scale); };
                      stuk(e.x, e.y); w.lukWrog = [...document.querySelectorAll('#luk87 small')].map((b) => b.textContent).join();
                      const p = [...Ruch39.reachable().keys()][0].split(',').map(Number); stuk(...p); w.pole = g(); w.lukPole = [...document.querySelectorAll('#luk87 small')].map((b) => b.textContent).join();
                      w.stoi = a.x === x0 && a.y === y0; w.cel = p.join(); return w; })()"""
                )
                f.press("body", "Enter")
                wait_idle(page, f)
                kursor["doszedl"] = f.evaluate("hero().x + ',' + hero().y") == kursor.pop("cel")
                check(
                    kursor["start"] in ("Zwykły atak", "Cios z siodła") and kursor["naWrogu"] and kursor["ja"] == "Brak opcji" and kursor["mocny"]
                    and "cios" in kursor["lukWrog"] and kursor["pole"] == "Idź na wskazane pole" and kursor["lukPole"] == "idź" and kursor["stoi"] and kursor["doszedl"],
                    f"Walka: kursor, opcje zależne od pola i łuk po dotknięciu ({kursor})",
                )
                f.evaluate(
                    "map().enemies = map().enemies.filter(e => e.id !== 'test6'); "
                    "S.combat.active = false; S.combat.ids = []; target = null; render();"
                )
                check(not f.evaluate("fighting()"), "Walka: zakończona po usunięciu przeciwnika")

            # 7. Rozmowa z NPC we wsi: otwarcie i wybór opcji (kowal Gniewosz)
            f.evaluate(
                """(() => { const n = map().npcs.find(n => n.id === 'gniewosz');
                  for (const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
                    const x = n.x+dx, y = n.y+dy;
                    if (!blocked(x, y) && !occupied(x, y)) { hero().x = x; hero().y = y; render(); return; } } })()"""
            )
            f.click("#controls button.a39[aria-label='Rozmowa']")
            page.wait_for_timeout(300)
            talk0 = f.evaluate(
                "({ open: $('dialog').open, title: $('dialogTitle').textContent, "
                "opts: [...document.querySelectorAll('dialog[open] .choices button')].map(b => b.textContent.trim()), "
                "krok: S.flags.rodz.krok, slawa: S.slawa.pkt })"
            )
            check(
                talk0["open"] and "Gniewosz" in talk0["title"] and len(talk0["opts"]) >= 2,
                f"Rozmowa: okno z kowalem i listą odpowiedzi ({talk0['opts']})",
            )
            first = f.query_selector("dialog[open] .choices button")
            if first:
                first.click()
                page.wait_for_timeout(200)
            steps = 0
            for _ in range(20):
                if not f.evaluate("$('dialog').open"):
                    break
                btn = f.query_selector(
                    "dialog[open] .choices button, dialog[open] button.cv45next:not([disabled])"
                )
                if not btn:
                    break
                btn.click()
                steps += 1
                page.wait_for_timeout(150)
            talk1 = f.evaluate(
                "({ open: $('dialog').open, krok: S.flags.rodz.krok, slawa: S.slawa.pkt })"
            )
            check(
                talk1["krok"] == talk0["krok"] + 1 and talk1["slawa"] == talk0["slawa"] + 1,
                f"Rozmowa: wybór „Pokaż miecz Dobromira” ma skutek (krok {talk0['krok']} → {talk1['krok']}, "
                f"sława {talk0['slawa']} → {talk1['slawa']})",
            )
            check(not talk1["open"], f"Rozmowa: kończy się i zamyka okno ({steps} kliknięć)")

            # 7b. Sterowanie (v86): belka, komendy dla konia, medalion głównej akcji
            miejsca = f.evaluate(
                """(() => { const g = $('act39'), l = (m) => g.querySelector(`[data-m="${m}"]`)?.textContent.trim();
                  return { glowny: g.querySelector('[data-m=g]').getAttribute('aria-label'), kon: [1, 2, 3, 4].map(l),
                    belka: [...document.querySelectorAll('#pas86 button')].map((b) => b.querySelector('small')?.textContent),
                    sakwa: $('menu39').getAttribute('aria-label') === 'Opcje', opcje: ($('menu39').click(), !!document.querySelector('dialog[open] .opt47sec')) }; })()"""
            )
            check(miejsca["glowny"] == "Rozmowa", f"Sterowanie: przy kowalu główna akcja to rozmowa ({miejsca['glowny']})")
            check(
                miejsca["kon"][1] in (None, "zostań", "zagwiżdż") and miejsca["kon"][2] == "nakarm" and miejsca["kon"][3] in ("wsiądź", "zsiądź")
                and miejsca["belka"] == ["obóz", "ekwipunek", "cofnij"],
                f"Sterowanie: poza walką komendy dla konia, na belce obóz i ekwipunek ({miejsca['kon']}, {miejsca['belka']})",
            )
            f.evaluate("closeDialog()")
            check(miejsca["sakwa"] and miejsca["opcje"], "Sterowanie: w nagłówku Opcje zamiast Ekwipunku")
            f.evaluate(
                "window.npc86 = map().npcs; map().npcs = []; window.fg86 = S.forage; S.forage = null; render();"
            )
            pusto = f.evaluate("$('act39').querySelector('[data-m=g]').getAttribute('aria-label')")
            f.evaluate("map().npcs = window.npc86; S.forage = window.fg86; render();")
            check(pusto == "Czekaj", f"Sterowanie: gdy nikogo obok, główna akcja to czekanie ({pusto})")
            # 7c. Nagłówek i kronika (v94): paski w nagłówku, kronika nad belką, nic nie leży na oknie gry
            kr = f.evaluate(
                """(() => { log('Test kroniki v94.'); render(); const v = $('view').getBoundingClientRect(), k = $('kron94').getBoundingClientRect(),
                    p = $('pas86').getBoundingClientRect();
                  return { pod: k.top >= v.bottom - 1 && k.bottom <= p.top + 1, tekst: $('kron94').textContent.includes('Test kroniki v94.'),
                    paski: $('head39').contains($('bars')), stare: !!($('log39') || $('dymki72') || $('tyt72')),
                    otwiera: ($('kron94').click(), $('dialog').open && $('dialogBody').classList.contains('kron72')) }; })()"""
            )
            f.evaluate("closeDialog()")
            check(kr["pod"] and kr["tekst"] and kr["paski"] and not kr["stare"] and kr["otwiera"], f"Nagłówek i kronika: paski w nagłówku, kronika nad belką otwiera okno Kroniki ({kr})")
            # Joystick (v86.1): gałka rusza bohatera, przesunięcie palca zmienia kierunek, środek zatrzymuje
            f.evaluate("window.kroki86 = []; window.move86 = move; move = (x, y) => { kroki86.push(x + ',' + y); }; 0")
            pad = f.query_selector("#pad").bounding_box()
            sx, sy = pad["x"] + pad["width"] / 2, pad["y"] + pad["height"] / 2
            page.mouse.move(sx, sy)
            page.mouse.down()
            r0 = pad["width"] * 0.3
            page.mouse.move(sx + pad["width"] * 0.2, sy)
            martwa = f.evaluate("[heldDirection, /translate/.test(document.querySelector('.galka86').style.transform)]")
            page.mouse.move(sx + r0, sy + 4)
            trzyma = f.evaluate("heldDirection && heldDirection.join()")
            page.mouse.move(sx + r0, sy + r0 * 0.8)
            skos = f.evaluate("heldDirection && heldDirection.join()")
            page.mouse.move(sx + 4, sy + r0)
            dol = f.evaluate("[heldDirection.join(), kroki86[0], !!document.querySelector('#pad .on86[data-dy=\"1\"]')]")
            page.mouse.move(sx, sy)
            srodek = f.evaluate("heldDirection")
            page.mouse.up()
            f.evaluate("move = window.move86; stopHold();")
            check(
                martwa == [None, True] and trzyma == "1,0" and skos is None and dol == ["0,1", "1,0", True] and srodek is None,
                f"Sterowanie: joystick w czterech kierunkach ({trzyma}, na skosie {skos}, {dol}, środek {srodek})",
            )
            zle = f.evaluate(
                """[...document.querySelectorAll('#act39 button, #pas86 button, #pad button')].filter((b) => {
                  const r = b.getBoundingClientRect();
                  return r.width < 40 || r.height < 40 || r.right > innerWidth || r.bottom > innerHeight; }).length"""
            )
            check(zle == 0, "Sterowanie: każdy przycisk ma co najmniej 40 px i mieści się w ramce")

            # 8. Obóz: krótki odpoczynek (we wsi ryzyko 0%)
            f.evaluate("hero().sta = 5; render();")
            f.click("#controls button.a39[aria-label='Obóz']")
            page.wait_for_timeout(250)
            camp0 = f.evaluate("({ open: $('dialog').open, title: $('dialogTitle').textContent, "
                               "min: S.minutes, sta: hero().sta })")
            check(camp0["open"] and camp0["title"] == "Obóz", "Obóz: panel otwiera się przyciskiem „Obóz”")
            f.click("#dialogBody [data-tryb='postoj']")
            rest = f.query_selector("#dialogBody [data-spij]")
            rest_label = rest.text_content().strip() if rest else ""
            if rest:
                rest.click()
            wait_idle(page, f)
            camp1 = f.evaluate("({ min: S.minutes, sta: hero().sta, view: $('dialog').dataset.view, "
                               "txt: $('dialogBody').textContent })")
            check(
                "Postój 2 godz." in rest_label
                and camp1["min"] == camp0["min"] + 120
                and camp1["sta"] > camp0["sta"],
                f"Obóz: postój 2 h (czas {camp0['min']} → {camp1['min']} min, STA {camp0['sta']} → {camp1['sta']})",
            )
            check(
                camp1["view"] == "campEnd" and "Postój, 2 godz." in camp1["txt"] and "Flaszki" in camp1["txt"],
                "Obóz: po odpoczynku pokazuje się podsumowanie",
            )
            f.evaluate("try { closeDialog(); } catch (e) {}")

            # 8b. Głodu nie ma (v70): po dwóch dobach bez posiłku nic nie ubywa, a sen leczy życie i moc jak zwykle.
            glod = f.evaluate("""(() => {
                const a = hero(), hp0 = a.hp = 5;
                addTime(2 * 1440 + 300);
                const poCzasie = a.hp;
                a.sta = 1; S.p.horse.power = 1;
                recoverHours(2);
                const poSnie = a.hp;
                forceFullRecovery(); render();
                return { hp0, poCzasie, poSnie, pelnia: a.hp === total('hp') };
            })()""")
            check(
                glod["poCzasie"] == glod["hp0"] and glod["poSnie"] > glod["hp0"] and glod["pelnia"],
                f"Bez jedzenia: życie nie ubywa, a sen leczy ({glod})",
            )

            # 8c. Gotowanie: strawa z resztek, zapamiętana potrawa, porcje na drogę, bonus zostaje po strawie
            f.evaluate("""(() => {
                Items40.takeFood('meat', 99); Items40.takeFood('veggie', 99); Items40.takeFood('mushroom', 99); Items40.takeFood('fruit', 99); Items40.takeFood('roast', 99); Items40.takeFood('ration', 99);
                Items40.addFood('meat', 4); Items40.addFood('veggie', 3); S.meals.sat = 0; hero().hp = 5; panel('camp');
            })()""")
            f.click("#dialogBody [data-zak='g']")
            f.click("#dialogBody [data-dan='roast']")
            f.click("#dialogBody [data-ile='1']")
            f.click("#dialogBody [data-gotuj]")
            page.wait_for_timeout(100)
            g1 = f.evaluate("({ porcje: Items40.countFood('roast'), mieso: Items40.countFood('meat') })")
            f.click("#dialogBody [data-zjedz]")
            page.wait_for_timeout(100)
            g2 = f.evaluate("({ hp: hero().hp, bonus: S.meals.last })")
            f.click("#dialogBody [data-dan='strawa']")
            f.click("#dialogBody [data-gotuj]")
            page.wait_for_timeout(100)
            g3 = f.evaluate("({ hp: hero().hp, bonus: S.meals.last, warzywa: Items40.countFood('veggie'), sat: S.meals.sat, ost: S.meals.ost })")
            check(g1 == {"porcje": 2, "mieso": 0}, f"Gotowanie: dwie porcje pieczonego mięsa naraz ({g1})")
            check(
                g2["hp"] > 5 and g2["bonus"] == "roast" and g3["hp"] > g2["hp"] and g3["bonus"] == "roast"
                and g3["warzywa"] == 0 and g3["sat"] == 2 and g3["ost"] == "strawa",
                f"Gotowanie: porcja daje bonus, strawa leczy i go nie rusza ({g2} → {g3})",
            )
            f.evaluate("closeDialog(); S.meals.sat = 0; S.meals.last = null; forceFullRecovery(); render()")

            # 8d. Chaber w obozie: karmienie idzie przez Chaber69
            # Chaber musi być przy giermku: wcześniejsze kroki czasem zostawiają go pieszo z koniem daleko (test był niestabilny).
            f.evaluate("Items40.addFood('fruit', 1); S.p.horse.power = 5; S.karma69 = null; S.p.mounted = true; syncHorse(); panel('camp')")
            f.click("#dialogBody [data-zak='c']")
            f.click("#dialogBody [data-pasza='fruit']")
            page.wait_for_timeout(100)
            ch = f.evaluate("({ energia: S.p.horse.power, owoce: Items40.countFood('fruit') })")
            check(ch["energia"] == 9 and ch["owoce"] == 0, f"Obóz: karmienie Chabra od razu ({ch})")
            f.evaluate("closeDialog(); S.karma69 = null; forceFullRecovery(); render()")

            # 9. Ekwipunek: zdjęcie części rynsztunku do sakwy i ponowne założenie
            #    (rynsztunek startowy jest losowy, więc bierzemy pierwszy zajęty slot)
            slot = f.evaluate(
                "['left', 'armor', 'gloves', 'boots', 'helm'].find(k => S.p.eq[k])"
            )
            check(slot is not None, f"Ekwipunek: jest założona część rynsztunku ({slot})")
            if slot:
                item0 = f.evaluate(f"S.p.eq['{slot}'].name")
                f.evaluate("panel('gear')")
                page.wait_for_timeout(250)
                f.click(f"#dialogBody [data-slot='{slot}']")
                page.wait_for_timeout(200)
                click_text(f, "Zdejmij")
                page.wait_for_timeout(250)
                eq1 = f.evaluate(
                    f"({{ on: S.p.eq['{slot}'] ? S.p.eq['{slot}'].name : null, "
                    f"inBag: S.p.bag.findIndex(i => i && i.name === {json_str(item0)}) }})"
                )
                check(
                    eq1["on"] is None and eq1["inBag"] >= 0,
                    f"Ekwipunek: „{item0}” zdjęty do sakwy (miejsce {eq1['inBag']})",
                )
                if eq1["inBag"] >= 0:
                    f.evaluate("closeDialog(); panel('gear')")
                    page.wait_for_timeout(250)
                    f.click(f"#dialogBody [data-k='bag:{eq1['inBag']}']")
                    page.wait_for_timeout(200)
                    click_text(f, "Załóż")
                    page.wait_for_timeout(250)
                eq2 = f.evaluate(f"S.p.eq['{slot}'] ? S.p.eq['{slot}'].name : null")
                check(eq2 == item0, f"Ekwipunek: „{item0}” założony z powrotem ({eq2})")
                f.evaluate("try { closeDialog(); } catch (e) {}")

            # 9a. Zapis sprzed v67: slot „Nogi” znika, spodnie przechodzą w buty z tymi samymi cechami
            nogi = f.evaluate(
                """(() => {
                  const sp = (o) => ({ kind: 'gear', slot: 'pants', base: 'leather', name: 'Skórzane spodnie', rarity: 1, stats: { hp: 2, sta: 2 }, lvl: 2, str: 4, q: 0, aff: [], v40: 1, ...o });
                  const st = JSON.parse(JSON.stringify(S));
                  st.p.eq.boots = Items40.make('boots', 'shoes');
                  st.p.eq.pants = sp({ base: 'worn', name: 'Znoszone portki', stats: { sta: 1 } });
                  st.p.bag.push(sp()); st.p.juki.push(sp());
                  upgradeState33(st); upgradeState33(st);
                  return { pants: 'pants' in st.p.eq, but: st.p.eq.boots.name, sta: st.p.eq.boots.stats.sta,
                           bag: st.p.bag.at(-1), juki: st.p.juki.at(-1).slot, start: S.p.eq.boots && S.p.eq.boots.name };
                })()"""
            )
            check(
                not nogi["pants"] and nogi["but"] == "Znoszone portki i trzewiki" and nogi["sta"] == 3
                and nogi["bag"]["slot"] == "boots" and nogi["bag"]["stats"] == {"hp": 2, "sta": 2} and nogi["juki"] == "boots",
                f"Stary zapis: spodnie przechodzą w buty bez straty cech ({nogi})",
            )

            # 9b. Grafiki (grafiki-v61.js): kolejność warstw giermka, migracja nazw, wszystkie obrazy się wczytują
            graf = f.evaluate(
                """(async () => {
                  const eq = { armor: { base: 'gambeson' }, boots: { base: 'boots' }, helm: { base: 'hood' } };
                  const l = Grafiki61.warstwy(eq).join(' ');
                  const st = JSON.parse(JSON.stringify(S));
                  st.p.bag.push({ kind: 'gear', slot: 'armor', uniq: 'armor_d', name: 'Napierśnik Pana Dobromira', stats: {}, v40: 1 });
                  upgradeState33(st);
                  const nazwa = st.p.bag.find(i => i.uniq === 'armor_d').name;
                  const html = [Chars39.svgFor('hero', 'karta'), Chars39.svgFor('chaber', 'full')]
                    .concat(TYPES.map((t, i) => Chars39.svgFor({ id: 'g' + i, type: i }, 'karta')))
                    .concat(...Object.entries(Grafiki61.MINY).map(([k, m]) => m.map(x => `href="assets/images/portrety/${k}-${x}.png"`)))
                    .concat(['sword_d', 'shield_d', 'helm_d', 'armor_d'].map(u => Chars39.itemSVG(Items40.makeUnique(u)))).join('');
                  const src = [...new Set([...html.matchAll(/href="([^"]+)"/g)].map(m => m[1]))];
                  const zle = (await Promise.all(src.map(u => fetch(u).then(r => r.ok ? null : u)))).filter(Boolean);
                  return { l, nazwa, ile: src.length, zle };
                })()"""
            )
            check(
                graf["l"] == "cialo-lysy buty-zboja przeszywanica dlon-tylna dlon-przednia glowa-kaptur wlosy-kaptur"
                and graf["nazwa"] == "Zbroja Pana Dobromira" and graf["ile"] > 40 and not graf["zle"],
                f"Grafiki: warstwy giermka, nazwa zbroi w starym zapisie, obrazy ({graf['ile']}, brak: {graf['zle']})",
            )

            # 9c. Zakładki Postać i Ekwipunek (design/ui-zlota-kuta/): kolumny slotów, lalka, karta flaszki, karta sławy
            f.evaluate("panel('gear')")
            page.wait_for_timeout(200)
            eqt = f.evaluate(
                """({ kol: [...document.querySelectorAll('.kol61')].map(k => [...k.querySelectorAll('.fr40')].map(b => b.dataset.slot).join(' ')),
                     lalka: document.querySelectorAll('.lalka61 image').length, pas: document.querySelectorAll('#pas40 .fr40').length })"""
            )
            f.click("[data-flaszka='hp']")
            flaszka = f.evaluate("Card39.isOpen()")
            f.evaluate("Card39.close(); panel('character')")
            page.wait_for_timeout(200)
            f.click("button.ok-tytul")
            slawa = f.evaluate("!!document.querySelector('#card39 .slawa49')")
            f.evaluate("Card39.close(); closeDialog()")
            check(
                eqt["kol"] == ["weapon left podreczna", "helm armor gloves boots"] and eqt["lalka"] > 3
                and eqt["pas"] == 6 and flaszka and slawa,
                f"Karta postaci: sloty po bokach, pas, flaszka i sława ({eqt}, {flaszka}, {slawa})",
            )

            # 9c2. Awans z „Potwierdź”, karmienie z zakładki Chaber, okno juk (okno-v74.js)
            f.evaluate(
                """window.__kopia74 = JSON.stringify(S); locked = false; S.scene = null; closeDialog();
                const h = S.p.horse; S.p.mounted = false; Object.assign(h, { map: S.map, x: S.p.x + 1, y: S.p.y, power: 5 });
                S.karma69 = null; S.p.points = 1; S.p.juki = []; S.p.bag = [Items40.make('weapon', 'club', { q: 0 }), Items40.foodItem('fruit', 2)];
                panel('character')"""
            )
            kon0 = f.evaluate("S.p.base.kon")
            f.click("[data-cecha='kon']")
            f.click("[data-potwierdz]")
            awans = f.evaluate("S.p.base.kon + '/' + S.p.points") == f"{kon0 + 1}/0"
            f.click(".tabs40 button:nth-child(4)")
            f.click("[data-karm='fruit']")
            karm = f.evaluate("S.p.horse.power === 9 && Items40.countFood('fruit') === 1")
            f.click(".ok-juki")
            f.click("[data-rzecz='bag:0']")
            f.click("[data-przeloz]")
            f.click("[data-wszystko]")
            juki = f.evaluate("S.p.juki.map(i => i.kind).join() + '|' + S.p.bag.length")
            f.evaluate("Card39.close(); closeDialog(); S = JSON.parse(__kopia74); render()")
            check(awans and karm and juki == "gear,food|0", f"Zakładki: awans, karmienie i okno juk ({awans}, {karm}, {juki})")

            # 9c3. Umiejętności i biegłość broni (umiejetnosci-v95.js, bieglosc-v95.js)
            um = f.evaluate(
                """(() => { const kopia = JSON.stringify(S), w = {}; S.scene = null; closeDialog(); S.p.mounted = false; S.combat.active = false;
                  S.p.eq.weapon = Items40.make('weapon', 'club', { q: 0 }); delete S.p.bieg95; delete S.um95;
                  const p0 = parryChance(S.p), c0 = attackCost(1);
                  S.p.bieg95 = { obuchy: 60 }; w.poz2 = [parryChance(S.p) - p0, c0 - attackCost(1)].join();
                  S.p.eq.weapon = Items40.make('weapon', 'sword', { q: 0 }); w.inna = attackCost(1) === c0;
                  S.p.eq.weapon = Items40.make('weapon', 'club', { q: 0 }); S.p.bieg95 = { obuchy: 300 };
                  S.p.counter = true; w.riposta = attackCost(0); S.p.counter = false; w.bez = attackCost(0);
                  S.p.bieg95 = { obuchy: 19 }; S.combat = { active: true, ids: [], reactions: {}, round: 1, movesUsed: 0 };
                  for (let i = 0; i < 20; i++) Bieglosc95.punkty(2);
                  w.limit = S.p.bieg95.obuchy; w.nowe = Umiej95.saNowe(); S.combat.active = false;
                  Forage43.fs().xp = 44; panel('character'); w.kropka = !!document.querySelector('.cztery95 em'); w.postac = !document.querySelector('.ok-ataki');
                  document.querySelector('.cztery95 button:nth-child(2)').click();
                  w.karty = document.querySelectorAll('.um-k').length + '/' + document.querySelectorAll('.um-w').length + '/' + document.querySelectorAll('.ok-ataki .c39Atk').length;
                  w.zbier = document.querySelector('[data-um=zbier] .um-xp').textContent; w.po = Umiej95.saNowe();
                  document.querySelector('[data-um=obuchy]').click(); w.szuflada = Card39.el.querySelectorAll('.um-lv li').length;
                  Card39.close(); closeDialog(); S = JSON.parse(kopia); render(); return w; })()"""
            )
            check(
                um == {"poz2": "4,1", "inna": True, "riposta": 0, "bez": 5, "limit": 31, "nowe": True, "kropka": True, "postac": True, "karty": "4/4/4", "zbier": "14/50", "po": False, "szuflada": 5},
                f"Umiejętności: zakładka, szuflada, biegłość broni i riposta ({um})",
            )

            # 9d. Materiały: stosy, migracja skór, rozbiórka, handel i dopasowanie u rzemieślników (materialy-v66.js)
            mat = f.evaluate(
                """(() => {
                  const kopia = JSON.stringify(S), I = Items40, M = Materialy66, w = {};
                  S.p.bag = S.p.bag.filter(i => i.kind === 'quest'); S.p.juki = []; S.p.gold = 100;
                  I.addMat('plotno', 7);
                  w.stosy = [...S.p.bag, ...S.p.juki].filter(i => i.kind === 'mat').map(i => i.qty).join('+');
                  const st = JSON.parse(JSON.stringify(S)); st.hunt = { ...(st.hunt || {}), skins: 6 };
                  upgradeState33(st); w.skory = I.countMat('skora', st.p) + '/' + st.hunt.skins;
                  S.p.bag.push(I.make('weapon', 'spear'), I.make('armor', 'gambeson'));
                  M.rozbierz(M.doRozbiorki('gniewosz')); M.rozbierz(M.doRozbiorki('c3'));
                  w.poRozbiorce = [I.countMat('zelazo'), I.countMat('plotno'), S.p.gold].join(' ');
                  w.kupno = [1, 2, 3, 4, 5].map(() => M.kup('c3', 'plotno')).join(' ');
                  const c = I.make('armor', 'gambeson'); c.cudzy = 1; S.p.eq.armor = c;
                  w.dopasowanie = M.dopasuj(c) && !c.cudzy;
                  w.wszystko = Object.entries(I.CAT).filter(([s]) => s !== 'ring').flatMap(([s, b]) => Object.keys(b).map(k => s + ':' + k)).filter(k => !M.ROZBIORKA[k] && !k.startsWith('podreczna'));
                  S = JSON.parse(kopia); upgradeState33(S); render();
                  return w;
                })()"""
            )
            check(
                mat == {"stosy": "5+2", "skory": "6/0", "poRozbiorce": "1 11 96", "kupno": "true true true true false", "dopasowanie": True, "wszystko": []},
                f"Materiały: stosy, skóry ze starego zapisu, rozbiórka, zapas dzienny, dopasowanie ({mat})",
            )
            f.evaluate("S.p.gold = 50; S.p.bag.push(Items40.make('weapon', 'club'))")
            rozm = {}
            for npc, tekst in [("gniewosz", "Rozbierz rzeczy"), ("c3", "materiały na handel"), ("merchant", "materiały na handel")]:
                f.evaluate(
                    f"(() => {{ closeDialog(); const n = map().npcs.find(n => n.id === '{npc}'); hero().x = n.x; hero().y = n.y; talk(n); }})()"
                )
                for _ in range(8):
                    page.wait_for_timeout(80)
                    nx = f.query_selector("dialog[open] button.cv45next:not([disabled])")
                    if not nx or f.query_selector("dialog[open] .choices button"):
                        break
                    nx.click()
                ok = click_text(f, tekst)
                page.wait_for_timeout(150)
                rozm[npc] = ok and f.evaluate("$('dialog').open")
            f.evaluate("closeDialog()")
            check(all(rozm.values()), f"Materiały: opcje w rozmowach z rzemieślnikami ({rozm})")

            # 9f. EXP: walka, awans z punktem, „pierwszy raz” tylko raz, stare zapisy (exp-v67.js)
            exp = f.evaluate(
                """(() => {
                  const kopia = JSON.stringify(S), w = {};
                  S.p.xp = 95; S.p.level = 1; S.p.points = 0; S.flags.exp67 = {};
                  const e = enemy('exp1', 0, 1, 1); map().enemies.push(e); defeat(e);
                  w.walka = [S.p.xp, S.p.level, S.p.points].join(' ');
                  Exp67.raz('polowanie'); Exp67.raz('polowanie'); w.raz = S.p.xp;
                  Exp67.daj(500, 'test'); w.dwa = [S.p.level, S.p.points].join(' ');
                  const st = JSON.parse(kopia); delete st.p.xp; delete st.flags.exp67; st.p.level = 2; st.p.points = 0;
                  delete st.p.base.kon; st.p.base.regen = 4; st.p.base.hp = 32; st.p.base.sta = 28; st.p.parryBase = 15; st.p.parryTraining = 4;
                  st.flags.milestones = { chalice: true }; st.quest.stage = 'completed'; st.flags.rodz = null;
                  upgradeState33(st); upgradeState33(st); w.stary = [st.p.xp, st.p.level, st.p.points].join(' ');
                  w.kon = [st.p.base.kon, st.p.base.regen, st.p.base.hp, st.p.base.sta, st.p.parryTraining].join(' ');
                  S.p.points = 1; S.p.base.kon = 5; S.p.base.regen = 1; S.p.eq = {}; S.p.effects = [];
                  spendPoint('kon'); closeDialog();
                  w.cechy = [S.p.points, total('regen', S.p), parryChance(S.p), unikChance(S.p), kontraProc(S.p)].join(' ');
                  S = JSON.parse(kopia); render(); panel('character');
                  w.pasek = [...document.querySelectorAll('.ok-pas > span')].some(x => /EXP/.test(x.textContent)); closeDialog();
                  return w;
                })()"""
            )
            check(
                exp == {"walka": "101 2 1", "raz": 111, "dwa": "4 3", "stary": "100 2 0", "kon": "5 2 35 30 0", "cechy": "0 4 28 6 32", "pasek": True},
                f"EXP: walka, awans, Koncentracja, pierwszy raz, stary zapis, pasek ({exp})",
            )

            # 9g. Trakt zamkowy: kupiec we wsi, dojazd pod bramę, nagroda (pełna i obrana), wieczór, wygląd NPC (trakt-v68.js)
            trakt = f.evaluate(
                """(async () => {
                  const kopia = JSON.stringify(S), w = {}, T8 = Trakt68, z = () => T8.Z();
                  S.quest.discovered = true; // samouczek (v89) zawraca z bocznych przejść do rozmowy z księdzem
                  const idz = (map, x, y) => { S.map = map; hero().x = x; hero().y = y; hero().mounted = false; };
                  const gada = () => talk(map().npcs.find((n) => T8.KUPCY[n.id]));
                  const klik = async (t) => { for (let i = 0; i < 6; i++) { await new Promise((r) => setTimeout(r, 40)); const b = [...document.querySelectorAll('#dialogBody .choices button, #dialogBody .cv45choices button')].find((x) => x.textContent.includes(t)); if (b) { b.click(); return true; } const d = document.querySelector('.cv45next'); if (!d) return false; d.click(); } return false; };
                  const start = (dzien) => { closeDialog(); S.minutes = dzien * 1440 + 480; idz('village', 20, 24); S.trakt68 = { ...(S.trakt68 || {}), stan: null, nast: dzien, nr: 0, pomoc: (S.trakt68 || {}).pomoc || {} }; render(); };
                  start(20); w.czeka = z().stan + ' ' + S.maps.village.npcs.filter((n) => T8.KUPCY[n.id]).length;
                  idz('village', 10, 4); gada(); w.zgoda = await klik('Pojadę przodem'); closeDialog(); w.jedzie = z().stan;
                  Zadania.sync(S); w.dziennik = S.zadania.trakt68.etap;
                  const ex = map().exits.find((e) => e.to === 'capital'); useExit(ex); w.los = z().los + ' ' + S.map + ' ' + blocked(hero().x, hero().y);
                  map().enemies = []; const p0 = Items40.countMat('plotno'), xp = S.p.xp; idz('capital', 33, 12); render();
                  w.brama = z().stan + z().obrany; gada(); await klik('Płótno'); w.nagroda = Items40.countMat('plotno') - p0 + ' ' + (S.p.xp - xp) + ' ' + z().stan;
                  start(23); w.taniej = T8.cena('gerard68', 10); z().stan = 'jedzie'; idz('capital', 16, 44); map().enemies = [enemy('t1', 0, 40, 30)]; idz('capital', 33, 13); render();
                  w.obrany = z().stan + z().obrany;
                  start(26); z().stan = 'jedzie'; S.minutes = 26 * 1440 + 18 * 60; render(); w.wieczor = z().stan + ' ' + S.maps.village.npcs.filter((n) => T8.KUPCY[n.id]).length;
                  w.ludziki = ['priest', 'merchant'].map((i) => Ludziki.kto(S.maps.village.npcs.find((n) => n.id === i))).concat(Ludziki.kto(S.maps.tower.npcs[0])).join(' ');
                  closeDialog(); S = JSON.parse(kopia); target = null; render();
                  return w;
                })()"""
            )
            check(
                trakt == {"czeka": "czeka 1", "zgoda": True, "jedzie": "jedzie", "dziennik": "jedzie", "los": "1 capital false", "brama": "brama0", "nagroda": "4 20 handel",
                          "taniej": 8, "obrany": "brama1", "wieczor": "zawrocil 0", "ludziki": "ksiadz kupiec straznik"},
                f"Trakt zamkowy: kupiec, dojazd, nagroda, obrany wóz, wieczór, ludziki NPC ({trakt})",
            )

            # 9h. Chaber je: zadanie Wojtka, energia od razu, bez limitu, obóz (chaber-v69.js, v88)
            chaber = f.evaluate(
                """(async () => {
                  const kopia = JSON.stringify(S), w = {}, C = Chaber69, h = () => S.p.horse, I = Items40;
                  const klik = async (t) => { for (let i = 0; i < 8; i++) { await new Promise((r) => setTimeout(r, 40)); const b = [...document.querySelectorAll('#dialogBody .choices button')].find((x) => x.textContent.includes(t)); if (b) { b.click(); return !b.disabled; } const d = document.querySelector('.cv45next'); if (!d) return false; d.click(); } return false; };
                  closeDialog(); S.map = 'village'; S.minutes = 40 * 1440 + 480; S.p.bag = []; S.p.juki = []; delete S.karma69; delete S.flags.kon69; S.flags.exp67.kon69 = S.flags.exp67.karmienie = 0;
                  const n = map().npcs.find((x) => x.id === 'c2'), a = hero(); a.x = n.x; a.y = n.y; a.mounted = false; Object.assign(h(), { map: 'village', x: n.x, y: n.y, power: 5, maxPower: 30 });
                  const xp = S.p.xp; talk(n); w.jablka = I.countFood('fruit') + S.flags.kon69; w.klik = await klik('Daj Chabrowi'); closeDialog(); render();
                  w.zadanie = S.flags.kon69 + ' ' + S.zadania.kon69.etap + ' ' + (S.p.xp - xp) + ' ' + I.countFood('fruit');
                  w.odrazu = h().power; addTime(120); w.potem = h().power;
                  I.addFood('owies', 1); w.owies = C.nakarm('owies') + h().power; w.trzecie = C.nakarm('fruit') + h().power + ' ' + C.nakarm('fruit') + h().power;
                  I.addFood('meat', 1); w.mieso = C.nakarm('meat').slice(0, 14) + I.countFood('meat');
                  h().power = 30; I.addFood('fruit', 1); w.pelny = C.nakarm('fruit').slice(0, 19);
                  h().power = 0; S.meals.fed = S.minutes; S.survival.hunger = 'full'; const p = previewRest('drzemka'); w.podglad = p.zyski.chaber === Math.min(30, Math.ceil(30 * 0.35 * p.godziny));
                  h().power = 5; S.combat.active = true; w.walka = C.nakarm('fruit').slice(0, 9); S.combat.active = false;
                  h().map = 'forest'; w.daleko = C.nakarm('fruit').slice(0, 21);
                  S = JSON.parse(kopia); render();
                  return w;
                })()"""
            )
            check(
                chaber == {"jablka": "3karm", "klik": True, "zadanie": "koniec koniec 30 2", "odrazu": 9, "potem": 9,
                           "owies": "21", "trzecie": "25 29", "mieso": "Chaber parska 1", "pelny": "Chaber jest wypoczę", "podglad": True,
                           "walka": "Nie w tra", "daleko": "Chaber jest za daleko"},
                f"Chaber je: zadanie Wojtka, energia od razu, bez limitu, obóz ({chaber})",
            )

            # 9h2. Koń (v88): cios z siodła 8 STA i 12 energii, 2 ciosy na wypoczętym, chodzenie za giermkiem, Zostań, gwizd
            kon88 = f.evaluate(
                """(async () => {
                  const kopia = JSON.stringify(S), w = {}, h = () => S.p.horse, a = hero();
                  const czekaj = async () => { for (let i = 0; i < 100 && (busy || replay); i++) await new Promise((r) => setTimeout(r, 50)); };
                  closeDialog(); S.map = 'village'; map().enemies = []; S.combat.active = false; a.mounted = false;
                  const wolne = (x, y) => !blocked(x, y) && !occupied(x, y);
                  let st = null;
                  for (let y = 3; y < map().h - 3 && !st; y++) for (let x = 3; x < map().w - 8 && !st; x++)
                    if ([0, 1, 2, 3, 4, 5, 6].every((d) => wolne(x + d, y) && wolne(x + d, y + 1))) st = { x, y };
                  a.x = st.x; a.y = st.y; a.dir = 'right';
                  Object.assign(h(), { map: 'village', x: st.x, y: st.y, power: 30, maxPower: 30, level: 1, wprawa88: 0, zostan: false, typ: undefined });
                  a.mounted = true; syncHorse(); a.sta = total('sta');
                  const rng0 = rng; rng = (lo, hi) => hi; // bez losowego strącenia z siodła
                  const e = enemy('kon88', 0, st.x + 1, st.y, true); e.hp = e.max = 999; map().enemies.push(e); target = e.id;
                  const koszt = attackCost(0); attack(0); await czekaj();
                  w.raz = h().power + ' ' + koszt;
                  attack(0); await czekaj(); w.dwa = h().power;
                  attack(0); await czekaj(); w.trzy = h().power;
                  map().enemies = []; S.combat = { active: false, ids: [], movesUsed: 0, reactions: {}, lost: 0, round: 1 }; target = null; rng = rng0; await czekaj(); await new Promise((r) => setTimeout(r, 300)); await czekaj(); render();
                  S.flags.thief = true; w.moze = canAct(); toggleMount(); /* thief: losowy złodziej we wsi przerwałby kroki */ w.zsiadl = !a.mounted + ' ' + (Math.abs(h().x - a.x) + Math.abs(h().y - a.y)) + ' ' + Kon88.idzie();
                  for (let i = 0; i < 3; i++) move(1, 0);
                  w.zaMna = Math.abs(h().x - a.x) + Math.abs(h().y - a.y) <= 1;
                  Kon88.zostan(); for (let i = 0; i < 3; i++) move(1, 0);
                  w.zostal = Math.abs(h().x - a.x) + Math.abs(h().y - a.y) > 1 && h().zostan;
                  h().power = 0; Kon88.zagwizdz(); draw(); const d0 = Math.hypot(ChodKonia.stan.pkt[0].x - a.x, ChodKonia.stan.pkt[0].y - a.y);
                  await new Promise((r) => setTimeout(r, 1500));
                  w.gwizd = (d0 >= 2) + ' ' + (Math.abs(h().x - a.x) + Math.abs(h().y - a.y) <= 1) + ' ' + Kon88.idzie();
                  { // v89: obraz konia idzie płynnie po śladzie: bez skoków i zawsze blisko giermka
                    let skok = 0, dal = 0, o = null; const kl = [...Array(4)].map(() => [-1, 0]);
                    for (const [dx, dy] of kl) { move(dx, dy); for (let t = performance.now(); performance.now() - t < 165;) { await new Promise((r) => requestAnimationFrame(r));
                      const g = entityVisual(a, 'actor'), k = ChodKonia.poz(h(), g, true), n = performance.now();
                      if (o) skok = Math.max(skok, Math.hypot(k.x - o.x, k.y - o.y) / Math.max(16, n - o.n)); dal = Math.max(dal, Math.hypot(k.x - g.x, k.y - g.y)); o = { x: k.x, y: k.y, n }; } }
                    w.plynnie = skok < 0.0125 && dal < 1.8;
                  }
                  toggleMount(); w.bezSil = a.mounted;
                  a.sta = 1; S.p.zmeczony88 = false; const m0 = S.minutes, x0 = a.x; move(-1, 0); const m1 = S.minutes, x1 = a.x; move(-1, 0);
                  w.wolno = (m1 - m0) + ' ' + (x1 - x0) + ' ' + (a.x - x1);
                  S = JSON.parse(kopia); target = null; render();
                  return w;
                })()"""
            )
            check(
                kon88 == {"raz": "18 8", "dwa": 6, "trzy": 6, "moze": True, "zsiadl": "true 1 true", "zaMna": True, "zostal": True, "gwizd": "true true true", "plynnie": True, "bezSil": False, "wolno": "2 -1 0"},
                f"Koń: 2 ciosy z siodła, chodzi za giermkiem, Zostań, gwizd, bez energii nie wsiądziesz, zmęczony idzie wolniej ({kon88})",
            )

            # 9i. Gniewosz: „Stare graty”, dopasowanie za żelazo, „Prawdziwa robota” i poziom 2 (kowal-v70.js)
            kowal = f.evaluate(
                """(async () => {
                  const kopia = JSON.stringify(S), w = {}, I = Items40, K = Kowal70;
                  const klik = async (t) => { for (let i = 0; i < 8; i++) { await new Promise((r) => setTimeout(r, 40)); const b = [...document.querySelectorAll('#dialogBody .choices button')].find((x) => x.textContent.includes(t)); if (b) { b.click(); return !b.disabled; } const d = document.querySelector('.cv45next'); if (!d) return false; d.click(); } return false; };
                  closeDialog(); S.map = 'village'; S.minutes = 50 * 1440 + 480; S.p.bag = [{ kind: 'quest', questId: 'tren60', name: 'Miecz treningowy', rarity: 0 }, { kind: 'quest', questId: 'tunika60', name: 'Stara tunika', rarity: 0 }]; S.p.juki = [];
                  for (const k of ['graty70', 'robota70']) { delete S.flags[k]; delete S.flags.exp67[k]; } S.flags.exp67.dopasowanie = S.flags.exp67['rodz-miecz'] = 1; S.flags.rodz && (S.flags.rodz.krok = 1);
                  S.p.gold = 0; S.p.level = 1; const br = S.p.eq.weapon = I.make('weapon', 'club', { rarity: 0 }); br.cudzy = 1; S.p.eq.left = S.p.eq.helm = null;
                  const n = map().npcs.find((x) => x.id === 'gniewosz'), a = hero(); a.x = n.x; a.y = n.y; a.mounted = false;
                  const xp = S.p.xp; talk(n); await klik('Mam stary miecz'); w.graty = await klik('Rozbierz jedno'); w.mat = I.countMat('zelazo') + ' ' + I.countMat('plotno') + ' ' + S.p.bag.some((i) => i.kind === 'quest') + ' ' + S.flags.graty70;
                  await klik('Dobrze');
                  w.dop = await klik('Dopasuj do mnie'); await klik('Dziękuję'); w.wroc = !!document.querySelector('#dialogBody .choices'); closeDialog(); render(); w.po = [!br.cudzy, br.rarity, I.countMat('zelazo'), S.p.gold, S.flags.graty70, S.p.xp - xp].join();
                  w.wczesnie = K.opcje(n).map((o) => o.disabled).join() + K.ulepsz(br);
                  S.p.level = 3; S.p.gold = 40; I.addMat('zelazo', 5); w.anna = K.opcje({ id: 'c3' }).length;
                  talk(n); w.robota = await klik('Da się z mojej broni'); await klik('Zobaczmy'); w.etap = (S.zadania.robota70 || {}).etap; const s0 = br.dmg[1], p0 = br.stats.parry || 0; await klik('Pałka'); closeDialog(); render();
                  w.p2 = [br.dmg[1] - s0, br.stats.parry - p0, br.ulep, br.rarity, I.countMat('zelazo'), S.p.gold, S.flags.robota70, K.koszt(br)].join();
                  const ar = S.p.eq.armor = I.make('armor', 'gambeson'); w.anna2 = K.opcje({ id: 'c3' }).length; I.addMat('plotno', 3); I.addMat('skora', 1); const h0 = ar.stats.hp; w.zbroja = K.ulepsz(ar) && ar.stats.hp - h0;
                  S = JSON.parse(kopia); render();
                  return w;
                })()"""
            )
            check(
                kowal == {"graty": True, "mat": "2 1 false zlom", "dop": True, "wroc": True, "po": "true,1,1,0,koniec,30", "wczesnie": "truefalse", "anna": 0, "robota": True, "etap": "materialy",
                          "p2": "1,1,2,2,3,25,koniec,", "anna2": 1, "zbroja": 2},
                f"Gniewosz: stare graty, dopasowanie za żelazo, poziom 2 od 3. poziomu ({kowal})",
            )

            # 9i2. Obrażenia broni (v92): broń + połowa Siły, cudzy −20%, brak Siły −25% za punkt, stary zapis bez Siły z broni, zastaw
            bron = f.evaluate(
                """(() => {
                  const kopia = JSON.stringify(S), I = Items40, w = {};
                  S.p.base.str = 4; S.p.effects = []; S.p.mounted = false; S.p.counter = false; S.p.eq = { armor: S.p.eq.armor };
                  w.piesc = damage(0).join('-');
                  S.p.eq.weapon = I.make('weapon', 'short', { name: 'Miecz treningowy', lvl: 1, str: 0, rarity: 0 }); w.tren = damage(0).join('-') + ' ' + damage(1).join('-') + ' ' + damage(2).join('-');
                  S.p.eq.weapon = I.make('weapon', 'club', { rarity: 0 }); w.palka = damage(0).join('-') + ' ' + total('str');
                  S.p.eq.weapon.cudzy = 1; w.cudzy = damage(0).join('-');
                  S.p.eq.weapon = I.make('weapon', 'sword', { q: 1 }); w.dobry = damage(0).join('-');
                  const stary = { kind: 'gear', slot: 'weapon', base: 'axe', name: 'Topór', tier: 3, q: 0, aff: ['Dzika'], stats: { str: 8, hp: 2 }, v40: 1, lvl: 1, str: 0 };
                  S.p.bag.push(stary); upgradeState33(S); w.stary = [stary.stats.str === undefined, stary.dmg.join('-')].join(' ');
                  w.zastaw = zastaw(S.p);
                  S = JSON.parse(kopia); render();
                  return w;
                })()"""
            )
            check(
                bron == {"piesc": "3-4", "tren": "4-6 8-12 4-7", "palka": "5-8 4", "cudzy": "4-7", "dobry": "6-8", "stary": "true 7-11", "zastaw": 48},
                f"Obrażenia broni: broń + połowa Siły, cudzy, stary zapis, zastaw ({bron})",
            )

            # 9j. Radosz: zupa, gulasz i miska (radosz-v72.js); Stach: dzik w kapuście (stach-v72.js)
            zupa = f.evaluate(
                """(async () => {
                  const kopia = JSON.stringify(S), w = {}, I = Items40, spij = (ms) => new Promise((r) => setTimeout(r, ms));
                  const klik = async (t) => { for (let i = 0; i < 9; i++) { await spij(40); const b = [...document.querySelectorAll('#dialogBody button')].find((x) => x.textContent.includes(t)); if (b) { b.click(); await spij(40); return !b.disabled; } const d = document.querySelector('.cv45next'); if (!d) return false; d.click(); } return false; };
                  const gadaj = (mapa, id) => { closeDialog(); S.map = mapa; S.p.horse.map = mapa; const n = map().npcs.find((x) => x.id === id), a = hero(); a.x = n.x; a.y = n.y; a.mounted = false; S.p.horse.x = n.x + 1; S.p.horse.y = n.y; talk(n); };
                  closeDialog(); S.p.bag = []; S.p.juki = []; for (const k of ['zupa72', 'dzik72', 'mieso72', 'miska72']) delete S.flags[k];
                  S.meals.known = ['roast']; S.flags.exp67.gotowanie = 1; S.p.level = 1; const xp = S.p.xp || 0, s0 = S.slawa.pkt;
                  w.las = S.maps.tower.forage43.length >= 6; w.imie = S.maps.tower.npcs.find((n) => n.id === 'guard').name;
                  gadaj('tower', 'guard'); await klik('Przyniosę');
                  gadaj('tower', 'guard'); w.pusto = await klik('Gotujmy zupę');
                  I.addFood('mushroom', 4); I.addFood('veggie', 4); gadaj('tower', 'guard'); await klik('Gotujmy zupę'); await klik('Do garnka'); await klik('Ugotuj'); w.zupa = S.flags.zupa72; await klik('Zakończ');
                  gadaj('village', 'stach'); await klik('Zajmę się nim'); const g = map().hunt43.find((x) => x.dzik72); w.slady = g.slady.length > 5 && !g.slady.some(([x, y]) => blocked(x, y));
                  Forage43.act({ g }); await klik('Wejdź w trzciny'); Zasadzka83.koniec(true); const e = map().enemies.find((x) => x.id === 'dzik72'); w.walka = fighting() && Ludziki.kto(e);
                  defeat(e); S.combat.active = false; w.ubity = S.flags.dzik72; gadaj('village', 'stach'); await klik('Radosz pod wieżą'); w.lup = I.countFood('meat') + ' ' + I.countMat('skora') + ' ' + S.flags.mieso72;
                  gadaj('tower', 'guard'); await klik('Gotujmy gulasz'); await klik('Do garnka'); await klik('Ugotuj'); w.gulasz = S.flags.zupa72; await klik('Zakończ'); render();
                  w.kapalin = [...S.p.bag, ...S.p.juki].filter((i) => i.name === 'Pęknięty kapalin').map((i) => i.stats.hp).join(); w.exp = (S.p.xp || 0) - xp; w.slawa = S.slawa.pkt - s0;
                  S.p.hp = 3; gadaj('tower', 'guard'); w.miska = await klik('Poproszę miskę') && S.p.hp > 3; gadaj('tower', 'guard'); w.druga = await klik('Poproszę miskę');
                  S.flags.mieso72 = 'wies'; w.cena = Stach72.cena(); S.stach72 = null; gadaj('village', 'bogdan'); await spij(80); w.dzieki = document.querySelector('#dialogBody').textContent.includes('podzieliłeś się dzikiem');
                  closeDialog(); S = JSON.parse(kopia); render();
                  return w;
                })()"""
            )
            check(
                zupa == {"las": True, "imie": "Radosz, strażnik traktu", "pusto": False, "zupa": "gulasz", "slady": True, "walka": "dzik", "ubity": "ubity", "lup": "4 2 radosz", "gulasz": "koniec",
                         "kapalin": "1", "exp": 118, "slawa": 3, "miska": True, "druga": False, "cena": 1, "dzieki": True},
                f"Radosz i Stach: zupa, dzik, gulasz, miska i podział mięsa ({zupa})",
            )

            # 9k. Radosz: maruderzy spod palisady, list do Mateusza i los Wróbla (maruderzy-v73.js)
            marud = f.evaluate(
                """(async () => {
                  const kopia = JSON.stringify(S), w = {}, spij = (ms) => new Promise((r) => setTimeout(r, ms));
                  const klik = async (t) => { for (let i = 0; i < 9; i++) { await spij(40); const b = [...document.querySelectorAll('#dialogBody button')].find((x) => x.textContent.includes(t)); if (b) { b.click(); await spij(40); return !b.disabled; } const d = document.querySelector('.cv45next'); if (!d) return false; d.click(); } return false; };
                  const gadaj = (mapa, id) => { closeDialog(); S.map = mapa; const n = map().npcs.find((x) => x.id === id), a = hero(); a.x = n.x; a.y = n.y; a.mounted = false; talk(n); };
                  const zeruj = () => { for (const k of ['marud73', 'wrobel73', 'tarcza73']) delete S.flags[k]; delete S.flags.exp67.marud73; };
                  closeDialog(); S.flags.zupa72 = 'koniec'; S.meals.known = ['roast']; S.p.bag = []; S.p.juki = []; S.p.level = 1; S.quest.stage = 'completed'; w.los = [];
                  for (const [los, opcja] of [['oddany', 'Pójdziesz ze mną'], ['puszczony', 'Idź i nie wracaj'], ['zabity', 'Zabij go']]) {
                    zeruj(); S.story.bossDefeated = false; S.p.bag = []; S.maps.tower.drops = [];
                    gadaj('tower', 'guard'); await klik('Co to za dym'); await klik('Pójdę tam'); await klik('Zakończ');
                    const es = map().enemies.filter(Maruderzy73.maruder); w.trzech = es.length === 3 && es.every((e) => !blocked(e.x, e.y)) && Maruderzy73.pali(); w.kto = es.map((e) => Ludziki.kto(e)).join();
                    startCombat([es[0].id]); w.razem = S.combat.ids.length; es.forEach(defeat); S.combat.active = false; w.lup = map().drops.some((d) => d.item.mat === 'mosiadz') && S.flags.marud73;
                    const xp = S.p.xp || 0, sl = S.slawa.pkt, zl = S.p.gold; gadaj('tower', 'wrobel73'); await klik(opcja); await klik('Zakończ');
                    gadaj('tower', 'guard'); await klik('Zakończ'); render();
                    w.los.push([S.flags.wrobel73 === los, S.flags.marud73, S.p.xp - xp, S.slawa.pkt - sl, S.p.gold - zl, (S.zadania.tarcza73 || {}).etap || '', map().npcs.some((n) => n.id === 'wrobel73')].join(' '));
                  }
                  gadaj('village', 'priest'); await klik('Dobrze.'); w.list = S.p.bag.some((i) => i.questId === 'list73');
                  closeDialog(); S = JSON.parse(kopia); render();
                  return w;
                })()"""
            )
            check(
                marud == {"los": ["true koniec 60 2 10  false", "true koniec 60 0 0 szukaj false", "true koniec 60 -1 0 szukaj false"], "trzech": True, "kto": "kolek,pniak,szczurek", "razem": 3, "lup": "wrobel", "list": False},
                f"Maruderzy: walka, trzy losy Wróbla i list do Mateusza ({marud})",
            )

            # 9l. Sześć zadań wsi z v78.0: młyn i owies, ule, barwnik, dłużnik (siłą i robotą), wóz, wilcza jama, proca
            misje = f.evaluate(
                """(async () => {
                  const kopia = JSON.stringify(S), w = {}, I = Items40, spij = (ms) => new Promise((r) => setTimeout(r, ms));
                  const klik = async (t) => { for (let i = 0; i < 12; i++) { await spij(30); const b = [...document.querySelectorAll('#dialogBody button')].find((x) => x.textContent.includes(t)); if (b) { const ok = !b.disabled; b.click(); await spij(30); return ok; } const d = document.querySelector('.cv45next'); if (!d) return false; d.click(); } return false; };
                  const gadaj = (mapa, id) => { closeDialog(); S.map = mapa; S.p.horse.map = mapa; render(); const n = map().npcs.find((x) => x.id === id), a = hero(); if (!n) throw Error('brak NPC ' + id + ' na ' + mapa); a.x = n.x; a.y = n.y; a.mounted = false; talk(n); };
                  const bij = (re) => { const es = map().enemies.filter((e) => re.test(e.id)); startCombat([es[0].id]); const n = S.combat.ids.length; [...es].forEach(defeat); S.combat.active = false; map().drops = []; render(); return n; };
                  const zle = []; const krok = async (...t) => { for (const x of t) if (!(await klik(x))) zle.push(x + ' @' + $('dialogTitle').textContent); };
                  const exp = () => S.p.xp || 0, od = [exp(), S.slawa ? S.slawa.pkt : 0];
                  closeDialog(); S.p.bag = []; S.p.juki = []; S.p.gold = 200; S.quest.stage = 'completed'; S.flags.graty70 = 'koniec'; S.flags.kon69 = 'koniec'; S.flags.kupiecPoznal60 = 1; delete S.flags.zosia78;
                  for (const k of ['mlyn78', 'owies78', 'ule78', 'olek78', 'barwnik78', 'dluznik78', 'jakub78', 'woz78', 'zaplata78', 'jama78', 'futro78']) delete S.flags[k]; S.misje78 = {}; S.bandy66 = {};
                  try {
                    // młyn
                    gadaj('mill', 'miller'); await krok('Zajmę się tym', 'Zakończ'); w.stoi = !Mlyn78.chodzi();
                    I.addMat('zelazo', 3); gadaj('village', 'gniewosz'); await krok('Roch potrzebuje', 'Weź moje', 'Zakończ'); w.zel = I.countMat('zelazo');
                    gadaj('village', 'gniewosz'); w.wczesnie = await klik('Czop do młyna'); addTime(1440); gadaj('village', 'gniewosz'); await krok('Czop do młyna', 'Zakończ');
                    gadaj('mill', 'miller'); await krok('Zakończ'); w.mlyn = [S.flags.mlyn78, I.countFood('owies'), M44()].join(' ');
                    gadaj('mill', 'miller'); await krok('Sprzedaj mi owies', 'Kup: owies', 'Wróć'); w.owies = I.countFood('owies');
                    const mx = S.p.horse.maxPower; gadaj('village', 'c2'); await krok('Roch miele', 'cały worek', 'Zakończ'); w.kon = [S.p.horse.maxPower - mx, I.countFood('owies')].join(' ');
                    // ule
                    gadaj('village', 'c0'); await krok('Masz jakąś robotę', 'Znajdę go', 'Zakończ'); gadaj('village', 'marysia'); await krok('Widziałaś kogoś', 'Zakończ'); gadaj('mill', 'miller'); await krok('Kręci się tu', 'Zakończ');
                    S.minutes = Math.floor(S.minutes / 1440) * 1440 + 21 * 60; gadaj('mill', 'olek'); await krok('Roch potrzebuje rąk', 'Zakończ'); gadaj('village', 'c0'); await krok('Zakończ'); render();
                    w.ule = [S.flags.ule78, S.maps.mill.npcs.some((n) => n.id === 'olek'), S.maps.village.npcs.some((n) => n.id === 'olek')].join(' ');
                    S.minutes += 3 * 1440; gadaj('mill', 'miller'); await krok('Jak się sprawuje', 'Zakończ'); w.worek = I.countFood('owies');
                    // barwnik
                    gadaj('village', 'c3'); await krok('zmartwioną', 'Dowiem się', 'Zakończ'); gadaj('village', 'marysia'); await krok('Annie zginął', 'Zakończ'); gadaj('village', 'zosia'); await krok('Pokaż ręce', 'nowe jagody', 'Zakończ');
                    I.addFood('fruit', 10); gadaj('village', 'c3'); await krok('mam dla ciebie jagody', 'Zakończ'); w.barwnik = [S.flags.barwnik78, I.countMat('plotno'), I.countFood('fruit'), Mlyn78.cenaOwsa()].join(' ');
                    // wóz i dłużnik
                    gadaj('village', 'merchant'); await krok('Co z twoim wozem', 'Pomogę', 'Zakończ'); gadaj('village', 'bogdan'); await krok('Ponuro', 'Pójdę', 'Zakończ');
                    const kopia2 = JSON.stringify(S);
                    gadaj('village', 'jakub'); await krok('Bogdan pyta', 'Oddasz dziś'); w.bojka = map().enemies.map((e) => Ludziki.kto(e)).join(); w.wWalce = fighting(); [...map().enemies].forEach(defeat); S.combat.active = false; render();
                    w.sila = [S.flags.dluznik78, Misje78.ma('dlug78'), map().npcs.some((n) => n.id === 'jakub'), map().enemies.length].join(' '); gadaj('village', 'bogdan'); await krok('Zakończ'); w.sila += ' ' + S.flags.dluznik78;
                    I.addMat('zelazo', 4); gadaj('village', 'jakub'); await krok('Odejdź'); gadaj('village', 'gniewosz'); await krok('Zrób też koło', 'Zakończ'); S.minutes += 2 * 1440; gadaj('village', 'gniewosz'); await krok('Koło gotowe', 'Zakończ'); w.kolo = Misje78.ma('kolo78');
                    closeDialog(); S = JSON.parse(kopia2);
                    gadaj('village', 'jakub'); await krok('Bogdan pyta', 'Kupiec Wojciech potrzebuje', 'Zakończ'); S.minutes += 3 * 1440; gadaj('village', 'bogdan'); await krok('Zakończ'); w.robota = [S.flags.dluznik78, Misje78.ma('kolo78')].join(' ');
                    I.addMat('zelazo', 2); gadaj('village', 'gniewosz'); await krok('Wykuj oś', 'Zakończ'); w.woz = S.flags.woz78; closeDialog(); S.map = 'road1';
                    w.wilki = bij(/^woz78-/) + ' ' + S.flags.woz78; gadaj('road1', 'wojciech60'); await krok('Zostaw monety', 'Wracaj'); render();
                    w.woz += ' ' + S.flags.woz78 + ' ' + S.p.bag.some((i) => i.uniq === 'gonca') + ' ' + Prolog60.cena(4) + Prolog60.cena(12) + ' ' + S.maps.road1.obstacles.some((o) => o.x === 50 && o.y === 17) + ' ' + Misje78.ma('os78');
                    // jama
                    gadaj('meadow', 'shepherd'); w.siemek = map().npcs.find((n) => n.id === 'shepherd').name; await krok('Pójdę po niego', 'Zakończ'); gadaj('forest', 'hunter'); await krok('Idę na Basiora', 'Dobrze'); closeDialog(); S.map = 'road1';
                    w.wataha = map().enemies.filter((e) => /^jama/.test(e.id)).map((e) => Ludziki.kto(e) + blocked(e.x, e.y)).join(); bij(/^jama78-/); w.jama = S.flags.jama78;
                    const kopia3 = JSON.stringify(S); gadaj('meadow', 'shepherd'); await krok('Weź futro', 'Zakończ'); w.siemekFutro = S.flags.jama78 + ' ' + S.p.bag.filter((i) => i.base === 'proca').map((i) => i.ulep); closeDialog(); S = JSON.parse(kopia3);
                    gadaj('village', 'merchant'); w.kupiec = await klik('Kupisz futro') && S.flags.futro78; closeDialog(); S = JSON.parse(kopia3);
                    gadaj('forest', 'hunter'); await krok('Zrobisz coś z futra', 'Zakończ'); gadaj('forest', 'hunter'); await krok('Oprawisz mi', 'Dziękuję'); S.minutes += 3 * 1440; gadaj('forest', 'hunter'); await krok('Kaftan gotowy', 'Dziękuję'); gadaj('meadow', 'shepherd'); await krok('Zakończ');
                    w.koniec = S.flags.jama78 + ' ' + S.p.bag.filter((i) => i.kind === 'gear').map((i) => i.uniq || i.base).join(); render();
                    const pr = S.p.bag.find((i) => i.base === 'proca'); S.p.eq.podreczna = pr; S.map = 'forest'; const a = hero(); a.x = 16; a.y = 40; map().enemies = []; const p = Misje78.wolne('forest', 16, 37), e = Misje78.postawWroga('forest', 'proba', 0, p.x, p.y); startCombat([e.id]); w.proca = [S.combat.okazja === 'proba', AkcjeWalki()[0].disabled].join(' '); const h0 = e.hp; Okazja60.pchnij(); await spij(1200); w.proca += ' ' + (e.hp < h0) + ' ' + S.combat.okazjaUzyta; S.combat.active = false;
                    w.exp = exp() - od[0]; w.slawa = S.slawa.pkt - od[1]; w.ikony = ['czop78', 'os78', 'kolo78', 'futro78', 'kiel78', 'dlug78'].every((q) => Chars39.itemSVG({ kind: 'quest', questId: q }).includes('images/drobne/'));
                  } catch (e) { w.BLAD = e.stack.slice(0, 400); }
                  w.zle = zle; closeDialog(); S = JSON.parse(kopia); render();
                  return w;
                  function M44() { return Meals44.MISKA; }
                })()"""
            )
            check(
                not misje["zle"] and "BLAD" not in misje and misje["mlyn"] == "koniec 3 2" and misje["kon"] == "2 3" and misje["ule"] == "koniec true false"
                and misje["barwnik"] == "koniec 2 0 2" and misje["sila"] == "oddaj true true 0 koniec" and misje["robota"] == "koniec true"
                and misje["woz"] == "woz koniec true 310 false false" and misje["wilki"] == "2 naprawa" and misje["siemekFutro"] == "koniec 2" and misje["kupiec"] == "kupiec"
                and misje["koniec"] == "koniec gonca,kiel78,alpha,proca" and misje["proca"] == "true false true true" and misje["slawa"] == 16 and misje["ikony"],
                f"Zadania wsi: młyn, ule, barwnik, dłużnik, wóz i wilcza jama do końca ({misje})",
            )

            # 9m. Drugie zadania z v79.0: złodziejka u Anny, list do zamku, niedźwiedź nie winien
            drugie = f.evaluate(
                """(async () => {
                  const kopia = JSON.stringify(S), w = {}, I = Items40, spij = (ms) => new Promise((r) => setTimeout(r, ms));
                  const klik = async (t) => { for (let i = 0; i < 12; i++) { await spij(30); const b = [...document.querySelectorAll('#dialogBody button')].find((x) => x.textContent.includes(t)); if (b) { const ok = !b.disabled; b.click(); await spij(30); return ok; } const d = document.querySelector('.cv45next'); if (!d) return false; d.click(); } return false; };
                  const gadaj = (mapa, id) => { closeDialog(); S.map = mapa; S.p.horse.map = mapa; render(); const n = map().npcs.find((x) => x.id === id), a = hero(); if (!n) throw Error('brak NPC ' + id + ' na ' + mapa); a.x = n.x; a.y = n.y; a.mounted = false; talk(n); };
                  const bij = (re) => { const es = map().enemies.filter((e) => re.test(e.id)); startCombat([es[0].id]); const n = S.combat.ids.length; [...es].forEach(defeat); S.combat.active = false; map().drops = []; render(); return n; };
                  const zle = []; const krok = async (...t) => { for (const x of t) if (!(await klik(x))) zle.push(x + ' @' + $('dialogTitle').textContent); };
                  const exp = () => S.p.xp || 0, od = [exp(), S.slawa ? S.slawa.pkt : 0];
                  closeDialog(); S.p.bag = []; S.p.juki = []; S.p.gold = 100; S.quest.stage = 'completed';
                  Object.assign(S.flags, { barwnik78: 'koniec', zosia78: 'przemilczana', marud73: 'koniec', wrobel73: 'oddany', zupa72: 'koniec', jama78: 'koniec', futro78: 'siemek' });
                  for (const k of ['sznur79', 'mila79', 'list79', 'naCzas79', 'mis79', 'misLos79']) delete S.flags[k]; S.misje78 = {}; S.bandy66 = {};
                  const doba = () => Math.floor(S.minutes / 1440) * 1440;
                  try {
                    // sznur
                    gadaj('village', 'c3'); await krok('Coś cię trapi', 'Popilnuję', 'Zakończ'); S.minutes = doba() + 12 * 60; render(); w.dzien = S.maps.village.npcs.some((n) => n.id === 'mila79');
                    S.minutes = doba() + 22 * 60; render(); w.noc = S.maps.village.npcs.some((n) => n.id === 'mila79');
                    const k1 = JSON.stringify(S);
                    gadaj('village', 'mila79'); w.bezJedzenia = await klik('Masz, zjedz'); closeDialog(); S = JSON.parse(k1);
                    I.addFood('ration', 1); gadaj('village', 'mila79'); await krok('Masz, zjedz', 'Zakończ'); render(); gadaj('village', 'c3'); await krok('Zakończ');
                    w.nakarm = [S.flags.sznur79, S.flags.mila79, I.countFood('ration'), I.countMat('plotno'), S.maps.village.npcs.some((n) => n.id === 'mila79')].join(' '); closeDialog(); S = JSON.parse(k1);
                    gadaj('village', 'mila79'); await krok('Pogadam z Anną', 'Zakończ'); gadaj('village', 'c3'); await krok('Zakończ'); S.minutes = doba() + 1440 + 12 * 60; render();
                    w.praca = [S.flags.sznur79, S.flags.mila79, I.countMat('plotno'), S.maps.village.npcs.some((n) => n.id === 'mila79'), Materialy66.RZEM.c3.sprzedaje.plotno[1]].join(' ');
                    // list
                    gadaj('tower', 'guard'); await krok('Potrzebujesz czegoś', 'Zaniosę', 'Zakończ'); w.list = [S.flags.list79, Misje78.ma('list79')].join(' ');
                    const k2 = JSON.stringify(S);
                    S.minutes += 600; gadaj('capital', 'brama68'); await krok('Mam meldunek', 'Zakończ'); gadaj('tower', 'guard'); await krok('Wezmę stal', 'Zakończ');
                    w.naCzas = [S.flags.list79, S.flags.naCzas79, I.countMat('stal'), Misje78.ma('odp79')].join(' '); closeDialog(); const zl = S.p.gold; S = JSON.parse(k2);
                    S.minutes += 2000; gadaj('capital', 'brama68'); await krok('Mam meldunek', 'Zakończ'); const g0 = S.p.gold; gadaj('tower', 'guard'); await krok('Zakończ');
                    w.poCzasie = [S.flags.list79, S.flags.naCzas79, S.p.gold - g0].join(' ');
                    // niedźwiedź
                    gadaj('forest', 'hunter'); await krok('Jakieś wieści', 'Obejrzę', 'Zakończ'); gadaj('meadow', 'shepherd'); await krok('Pokaż, gdzie', 'Zakończ');
                    closeDialog(); S.map = 'forest'; w.zlodzieje = map().enemies.filter((e) => /^mis79-z/.test(e.id)).map((e) => TYPES[e.type].name + blocked(e.x, e.y)).join(); w.grupa = bij(/^mis79-z/); w.mis = [S.flags.mis79, Misje78.ma('skora79')].join(' ');
                    const k3 = JSON.stringify(S);
                    gadaj('forest', 'hunter'); await krok('Zostawmy go', 'Zakończ'); render(); w.spokoj = [S.flags.mis79, S.flags.misLos79, Bandy66.KRAINY.forest.grupy.some((g) => Array.isArray(g[2]) && g[2].includes(Bandy66.NIEDZWIEDZ))].join(' '); closeDialog(); S = JSON.parse(k3);
                    gadaj('forest', 'hunter'); await krok('Ubijmy go', 'Zakończ'); closeDialog(); S.map = 'forest'; const sk = I.countMat('skora'); bij(/^mis79-mis/); render();
                    w.skory = [S.flags.mis79, S.flags.misLos79, Misje78.ma('skora79')].join(' ');
                    w.exp = exp() - od[0]; w.slawa = S.slawa.pkt - od[1];
                    w.dziennik = ['sznur79', 'list79', 'mis79'].map((k) => S.zadania[k] && S.zadania[k].etap).join();
                  } catch (e) { w.BLAD = e.stack.slice(0, 400); }
                  w.zle = zle; closeDialog(); S = JSON.parse(kopia); render();
                  return w;
                })()"""
            )
            check(
                not drugie["zle"] and "BLAD" not in drugie and not drugie["dzien"] and drugie["noc"] and drugie["nakarm"] == "koniec nakarmiona 0 3 false"
                and drugie["praca"] == "koniec praca 3 true 5" and drugie["naCzas"] == "koniec true 1 false" and drugie["poCzasie"] == "koniec false 5"
                and drugie["grupa"] == 2 and drugie["spokoj"] == "koniec spokoj false" and drugie["skory"] == "koniec skory false" and drugie["dziennik"] == "koniec,koniec,koniec",
                f"Drugie zadania: sznur Anny, list do zamku, niedźwiedź ({drugie})",
            )

            # 9e. Wędrowne bandy (bandy-v66.js): każda grupa staje daleko od bohatera i daje łup z materiałami
            bandy = f.evaluate(
                """(() => {
                  const kopia = JSON.stringify(S), w = { grupy: 0, blisko: 0, mapy: [] }, los = Math.random;
                  for (const id of Object.keys(Bandy66.KRAINY)) {
                    const we = Object.values(S.maps).flatMap(m => m.exits).find(e => e.to === id);
                    S.map = id; hero().x = we.tx; hero().y = we.ty; let ok = true;
                    for (const g of Bandy66.KRAINY[id].grupy) {
                      map().enemies = map().enemies.filter(e => !e.banda66);
                      const typy = typeof g[2] === 'function' ? Bandy66.bandaZJaru(5) : g[2];
                      const ids = Bandy66.postaw(map(), typy); if (!ids) { ok = false; continue; }
                      w.grupy++;
                      const es = map().enemies.filter(e => e.banda66);
                      if (es.length !== typy.length || es.some(e => blocked(e.x, e.y) || Math.abs(e.x - hero().x) + Math.abs(e.y - hero().y) < 9)) w.blisko++;
                    }
                    w.mapy.push(id + ':' + ok);
                    map().enemies = map().enemies.filter(e => !e.banda66);
                  }
                  w.sklad = [1, 2, 3, 4, 5].every(p => Array.from({ length: 200 }, () => Bandy66.bandaZJaru(p)).every(t => t.length >= 2 && t.length <= 5
                    && t.reduce((n, x) => n + Bandy66.JAR.find(j => j.typ === x).cena, 0) <= Bandy66.BUDZET[p]));
                  S.map = 'forest'; map().drops = [];
                  defeat(enemy('mis', Bandy66.NIEDZWIEDZ, 5, 5));
                  w.mis = map().drops.map(d => d.item.name + d.item.qty).join(' ');
                  map().enemies = []; hero().mounted = false;
                  const pole = [[2, 0], [-2, 0], [0, 2], [0, -2]].map(([x, y]) => [hero().x + x, hero().y + y]).find(([x, y]) => !blocked(x, y));
                  const mis = enemy('mis66', Bandy66.NIEDZWIEDZ, pole[0], pole[1]); map().enemies.push(mis);
                  startCombat([mis.id]); render(); w.walka = fighting();
                  S = JSON.parse(kopia); closeDialog(); render();
                  return w;
                })()"""
            )
            check(
                bandy['walka'] and bandy['sklad'] and bandy["blisko"] == 0 and all(m.endswith("true") for m in bandy["mapy"]) and bandy["mis"] == "Mięso4 Skóra3",
                f"Bandy: rozstawienie w krainach i łup z niedźwiedzia ({bandy})",
            )

            # 10. Motyw jasny/ciemny z panelu Opcje i zapis ustawienia
            def theme_state(fr):
                return fr.evaluate(
                    "({ dark: document.documentElement.classList.contains('ciemny'), "
                    "saved: JSON.parse(localStorage.getItem('giermekUstawienia') || '{}').motyw })"
                )

            # Łup na planszy (v81.2): dotknięcie z daleka pokazuje zawartość, „Podejdź” prowadzi na miejsce
            lup = f.evaluate(
                """async () => {
                  const czekaj = ms => new Promise(r => setTimeout(r, ms));
                  closeDialog(); if (Card39.isOpen()) Card39.close();
                  S.scene = null; S.flags.thief = true; map().drops = [];
                  const a = hero(), k = [[2, 0], [-2, 0], [0, 2], [0, -2]].find(([x, y]) => !heroBlocked(a.x + x, a.y + y) && !heroBlocked(a.x + x / 2, a.y + y / 2));
                  if (!k) return { brak: true };
                  const pole = { x: a.x + k[0], y: a.y + k[1] };
                  map().drops.push({ ...pole, item: Items40.foodItem('meat', 1) });
                  Lupy82.klik(pole);
                  const zdaleka = !document.querySelector('[data-wez]') && !!document.querySelector('[data-a=idz]');
                  document.querySelector('[data-a=idz]').click();
                  for (let i = 0; i < 40 && !Card39.isOpen(); i++) await czekaj(100);
                  const doszedl = hero().x === pole.x && hero().y === pole.y, wez = !!document.querySelector('[data-wez]');
                  document.querySelector('[data-a=all]')?.click();
                  return { zdaleka, doszedl, wez, zostalo: map().drops.length };
                }"""
            )
            check(
                lup == {"zdaleka": True, "doszedl": True, "wez": True, "zostalo": 0},
                f"Łup: podgląd z daleka, „Podejdź” i zabranie ({lup})",
            )

            for mode, dark in [("ciemny", True), ("jasny", False)]:
                f.evaluate("panel('menu')")
                page.wait_for_timeout(250)
                f.click(f"#dialogBody .motyw46 button[data-m='{mode}']")
                page.wait_for_timeout(200)
                pressed = f.get_attribute(f"#dialogBody .motyw46 button[data-m='{mode}']", "aria-pressed")
                ts = theme_state(f)
                check(
                    ts["dark"] == dark and ts["saved"] == mode and pressed == "true",
                    f"Motyw: przełącznik „{mode}” działa i zapisuje się ({ts}, aria-pressed={pressed})",
                )
                f.evaluate("closeDialog()")
            # Ciemny po przeładowaniu strony
            f.evaluate("Motyw.set('ciemny'); commit();")
            page.reload(wait_until="networkidle")
            page.wait_for_timeout(800)
            f = next((fr for fr in page.frames if "game.html" in fr.url), None)
            ts = theme_state(f)
            check(ts["dark"] and ts["saved"] == "ciemny", f"Motyw: ciemny zostaje po przeładowaniu ({ts})")
            f.evaluate("Motyw.set('jasny')")
            check(not theme_state(f)["dark"], "Motyw: powrót do jasnego")

            # 11. Zmiana układu
            page.set_viewport_size({"width": 844, "height": 390})
            page.wait_for_timeout(400)
            is_land = page.evaluate(
                "document.getElementById('game').contentDocument.documentElement.classList.contains('poziom')"
            )
            check(is_land, "Automatyczny układ poziomy przy 844x390")

            check(len(errs) == 0, f"Zero błędów w konsoli (znaleziono: {len(errs)})")
            if errs:
                for e in errs[:10]:
                    print("   ERR:", e)

            browser.close()
    finally:
        httpd.shutdown()

    total = len(passed) + len(failures)
    pct = round(100 * len(passed) / total) if total else 0
    print(f"Wynik: {len(passed)}/{total} ({pct}%)")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(run())

#!/usr/bin/env python3
"""Automatyczny test bezpieczeństwa gry (smoke test) przed refaktoryzacją."""

import functools
import http.server
import os
import socketserver
import sys
import threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME_PATH = "/usr/bin/google-chrome"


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


def run():
    httpd, port = start_server()
    url = f"http://127.0.0.1:{port}/index.html"
    failures = []

    def check(cond, msg):
        if cond:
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

            # 1. Start gry z pominięciem tutoriala (wieś Brzeziny)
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

            # 6. Zmiana motywu i układu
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

    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(run())

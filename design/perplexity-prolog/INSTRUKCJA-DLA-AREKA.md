# Instrukcja: audyt dialogów prologu w Perplexity

Pliki w tym folderze:
- `CZESC-1-swiat-fabula-prompt.md` (polecenie dla Perplexity, świat, postacie, zarys fabuły, konsekwencje),
- `CZESC-2-dialogi.md` (wszystkie kwestie i wybory z identyfikatorami),
- `CZESC-3-zaleznosci.md` (drzewo zależności, flagi, lista podejrzanych miejsc, start audytu).

Kroki:
1. Otwórz nowy czat w Perplexity (najlepiej tryb z mocniejszym modelem, bez wyszukiwania w sieci, bo wynik ma wynikać tylko z wklejonego tekstu).
2. Wklej CZĘŚĆ 1 w całości. Perplexity odpowie „Czekam na część 2”.
3. Wklej CZĘŚĆ 2, potem CZĘŚĆ 3. Po trzeciej części ruszy audyt.
4. Gdy odpowiedź jest niepełna, napisz „Kontynuuj od ostatniego ID, tym samym formatem tabel”.
5. Skopiuj całą odpowiedź (obie tabele, pięć najważniejszych spraw, pytania) i wklej ją do tego wątku z dopiskiem, co z tego chcesz wdrożyć (np. „wszystkie poprawki językowe” albo „tylko 1–10”). Zmiany fabuły (kolumna „Czy zmienia fabułę?” = tak) zatwierdzasz sam. Poprawki językowe naniosę po polsku w kodzie i w `design/PROLOG.md`, jako osobna wersja.

Gdyby Perplexity nie przyjął części w jednej wiadomości (limit), podziel część 2 na dwie przy nagłówku „## G.”.

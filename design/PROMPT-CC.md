# Prompty dla Claude Code: wdrożenie fabuły i zadań (9.12.2026)

Wklejaj po jednym na sesję, w tej kolejności. Przed każdą sesją Claude Code czyta `CLAUDE.md`, `design/KOLEJKA.md` i `design/STYL.md`. Zasady z `CLAUDE.md` obowiązują (korekta polszczyzny, jasny i ciemny motyw, pion i poziom, migracja zapisów, bump wersji, commit i push).

## Sesja 1. Grafiki (Opus, projekt do oceny w artefakcie, jeszcze bez kodu gry)
```
Zrób następne z kolejki: punkt „2. Grafiki”. Przeczytaj design/STYL.md i design/ZADANIA.md (sekcja „Co trzeba dorysować”). Narysuj do oceny w artefakcie po 3 warianty:
1. Bogna (szefowa łaźni, ok. 40 lat): portret i postać na mapie. Atrakcyjna, zgrabna, pełna sylwetka: szerokie biodra, wąska talia, wyraźny duży biust (styl „Sylwetki kobiet”, postać ubrana, fartuch, chustka, pęk kluczy). Zmrużone oczy po Dobromirze.
2. Jagna (20 lat, córka Bogny): drobniejsza, filigranowa piękność z wyraźnym biustem proporcjonalnym do szczupłej figury. Sprawdź, czy istniejący portret (`HEROES.jagna`) pasuje, i dorysuj postać na mapie. Sylwetki Bogny i Jagny mają się wyraźnie różnić (Bogna okazalsza, Jagna lekka i smukła), z rodzinnym podobieństwem twarzy.
3. Stach (rolnik), Olek (chudy głodny chłopak), Jakub Bednarz (bednarz): wzorce z „Osiłki pół-chibi”.
4. Grób Dobromira: kopiec pod starym dębem przy trakcie.
5. Ikony przedmiotów: „Przepisany wpis”, napierśnik dopasowany, trzewiki gońca, skóra Alfy, kaftan z Alfy.
Wszystkie kolory ze zmiennych theme.css. Po mojej akceptacji dopiero wdrożenie do gry. Na koniec zaktualizuj Status w CLAUDE.md.
```

## Sesja 2. Dziennik zadań i sława (Opus, najpierw plan)
```
Zrób następne z kolejki: punkt „3. Dziennik zadań i sława”. Najpierw plan do mojej akceptacji, potem kod. Przeczytaj design/ZADANIA.md (sekcje „Sława” i tabela zadań), design/ZARYS.md i design/DIALOGI-ZADANIA.md (formaty wpisów w dzienniku). Wymagania: stan `S.flags.slawa` i liczniki przydomków (litosc, chciwosc, srogosc), progi sławy 0/10/25 (Gołowąs, Zbrojny, Rycerz z Brzezin), dziennik zadań z wpisami (start, w trakcie, koniec), ekran w pionie i w poziomie, migracja starych zapisów.
```

## Sesja 3. Linia rodziny z łaźni (Opus)
```
Zrób następne z kolejki: punkt „4. Rodzina z łaźni”. Przeczytaj design/ZARYS.md, design/ZADANIA.md, design/PROLOG.md oraz dialogi: design/DIALOGI-RODZINA.md (kroki 1–3), design/DIALOGI-RODZINA-2.md (kroki 4–6, romans R1–R4), design/BOGNA-WIECZERZA.md (obiad u Bogny, opcja). Najpierw plan: stan `S.flags.rodz` z migracją, nowi NPC (Bogna, Jagna przed łaźnią), wyzwalacze rozmów (Gniewosz, Bogna, Jagna, Marta, Mateusz, Dorota), kopiec Dobromira na mapie, nowe przedmioty. Wdrażaj etapami: najpierw kroki 1–3, potem 4–6, na końcu romans i obiad u Bogny. Teksty dokładnie z plików (po korekcie), nic nie skracaj. Nowych elementów graficznych używaj tylko zaakceptowanych z sesji 1.
```

## Sesja 4. Zadania wioski A–F (Opus, można dzielić na kilka sesji)
```
Zrób następne z kolejki: punkt „Zadania wioski A–F”. Przeczytaj design/DIALOGI-ZADANIA.md i design/ZADANIA.md (tabela). Najpierw plan: stan `S.quest43`, NPC (Stach, Olek, Jakub Bednarz), mechaniki: czuwanie nocne w jednym miejscu (A), eskorta idąca za graczem (C), wilk alfa jako boss (F), wykorzystanie polowania i zbieractwa z v43 (B, E). Zacznij od zadań na gotowych mechanikach: B, E, D. Teksty dokładnie z pliku, liczby (ceny, nagrody) traktuj jako propozycje do strojenia.
```

## Uwagi do wszystkich sesji
- Pełne korekty tekstów: po wdrożeniu przeczytaj każdą kwestię drugi raz jako korektor (CLAUDE.md). Zgłoś zdania, które w grze brzmią sztucznie, w osobnym pliku `design/UWAGI-TEKST.md`, żebym je poprawił na czacie.
- Treści dla dorosłych (romans, obiad u Bogny) bez dosłowności: przyciemnienie ekranu, żadnej nagości, ubrane postacie.

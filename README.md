# Decybele LAB 2.0 — Kartkówka Edition

Statyczna aplikacja po polsku, przeznaczona do nauki przeliczania jednostek dB na bazie przesłanych materiałów: dwóch przykładowych kartkówek, dziesięciu odręcznych zadań oraz metody szybkiego liczenia (+3/+6/+10/+20 dB).

## Uruchom lokalnie

Rozpakuj ZIP i otwórz `index.html` w przeglądarce. Nie potrzebujesz serwera ani instalacji. Aplikacja działa offline.

## Publikacja na GitHub Pages

1. Otwórz https://github.com/new i utwórz repozytorium `decybele-lab` (Public).
2. Otwórz repozytorium → **Add file → Upload files**. Wgraj **zawartość** rozpakowanego ZIP-a, tak aby `index.html`, `app.js`, `styles.css` i oba PDF-y leżały w głównym katalogu (root), **nie** w dodatkowym folderze.
3. Kliknij **Commit changes**.
4. Wejdź do **Settings → Pages → Build and deployment**. Ustaw **Deploy from a branch → main → /(root)** i kliknij **Save**.
5. Po publikacji odwiedź `https://TWOJ-LOGIN.github.io/decybele-lab/`, podstawiając swój login GitHuba. Publikacja może potrwać kilka minut.

Jeśli masz już repozytorium z wersją 1: nadpisz stare pliki nowymi (`index.html` + dodaj `app.js`, `styles.css` i PDF-y), kliknij Commit. Nie musisz tworzyć nowego repozytorium ani ponownie konfigurować Pages.

## Co się zmieniło w v2?

- Trening oparty na **dwóch arkuszach po 10 zadań** z przesłanego PDF-a.
- Osobny zestaw zadań **ze zdjęcia** (z wyraźnym ostrzeżeniem o zadaniu 20 mW → dBµV, które wymaga R).
- Zestaw **„Metoda prowadzącego”**, m.in. 250 mW → 24 dBm i 86 dBµV → 20 mV (wyniki przybliżone, pokazujemy też dokładne).
- Symulacja kartkówki 10/10 i obliczanie punktów wraz z rozwiązaniami krok po kroku.
- Losowe zadania, bilans łącza i kalkulator W/mW/µW/kW ↔ dBW/dBm/dBµW, V/mV/µV ↔ dBV/dBmV/dBµV, z opcjonalnym R.
- PDF podręcznika i jednostronicowa ściąga do pobrania bezpośrednio na stronie.
- Offline, bez reklam, bibliotek, zbierania danych i konta. Statystyki zapisują się wyłącznie lokalnie w przeglądarce.

## Zasady sprawdzania

Aplikacja przyjmuje przecinki i kropki. Tolerancja odpowiedzi liczbowych: ±0,27 dB lub ±2,5% wartości liniowej (dla ćwiczeń, aby zaakceptować sensowne zaokrąglenia). Prowadzący może wymagać innej dokładności. 20 mW → dBµV bez R nie ma jednej odpowiedzi.

## Pliki

- `index.html` — struktura strony.
- `styles.css` — responsywny wygląd.
- `app.js` — generowanie zadań, wzory, kalkulator i wynik kartkówki.
- `Decybele_w_pigulce_KARTKOWKA.pdf` — pełne opracowanie (17 stron).
- `Decybele_SCIAGA_KARTKOWKA_A4.pdf` — szybka ściąga (1 strona).

# NiezłyŚmiech

Gotowa aplikacja Node.js z publiczną stroną i panelem administratora.

## Co robi
- Strona główna: `/`
- Panel administratora: `/admin.html`
- IP, data/godzina i podstawowa informacja o przeglądarce są zapisywane **dopiero po kliknięciu przycisku zgody**.
- Historia ograniczona do 500 ostatnich wpisów.
- Panel administratora chroniony hasłem.

## Uruchomienie lokalne
1. Zainstaluj Node.js 18 lub nowszy.
2. W terminalu, w folderze projektu, uruchom: `npm install`
3. Ustaw hasło administratora:
   - macOS/Linux: `export ADMIN_PASSWORD='TwojeMocneHaslo'`
   - Windows PowerShell: `$env:ADMIN_PASSWORD='TwojeMocneHaslo'`
4. Uruchom: `npm start`
5. Otwórz `http://localhost:3000`

## Publikacja w internecie
Wgraj cały folder projektu do hostingu obsługującego aplikacje Node.js (np. Render lub Railway), ustaw komendę startową `npm start` i zmienną środowiskową `ADMIN_PASSWORD`.
Upewnij się, że hosting zapewnia trwały dysk, jeśli chcesz zachować historię po ponownym uruchomieniu aplikacji. Bez trwałego dysku plik historii może zniknąć przy redeployu.

Po publikacji:
- publiczny adres: adres przydzielony przez hosting
- panel: ten sam adres z końcówką `/admin.html`

## Prywatność i bezpieczeństwo
Adres IP może być daną osobową. Przed publikacją przygotuj odpowiednią informację o administratorze, celu i okresie przechowywania danych oraz podstawie prawnej zgodnie z przepisami, które mają zastosowanie. Ten przykład zapisuje dane dopiero po kliknięciu zgody, ale sam przycisk nie zastępuje pełnej oceny prawnej. Nie publikuj hasła administratora ani pliku `data/visits.json`.

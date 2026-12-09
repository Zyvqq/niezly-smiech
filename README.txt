NIEZŁYŚMIECH - NOWA STRONA

Uruchomienie lokalne:
1. Zainstaluj Node.js.
2. Otwórz terminal w tym folderze.
3. Wpisz: npm install
4. Ustaw hasło administratora:
   Windows PowerShell: $env:ADMIN_PASSWORD="TWOJE_MOCNE_HASLO"
   macOS/Linux: export ADMIN_PASSWORD="TWOJE_MOCNE_HASLO"
5. Wpisz: npm start
6. Strona: http://localhost:3000
   Panel: http://localhost:3000/admin

Render:
- New Web Service
- Build Command: npm install
- Start Command: npm start
- Dodaj zmienną środowiskową ADMIN_PASSWORD z mocnym, unikalnym hasłem.
- Dla trwałego przechowywania pliku data/visits.jsonl skonfiguruj trwały dysk (Persistent Disk)
  i zamontuj go tak, aby folder data był na tym dysku. Bez trwałego dysku dane mogą zniknąć
  po ponownym wdrożeniu lub restarcie instancji.

WAŻNE:
- Aplikacja zapisuje IP dopiero po kliknięciu „Akceptuj i kontynuuj”.
- Sam serwer/hosting może prowadzić własne logi techniczne niezależnie od tej aplikacji.
- Przed publikacją uzupełnij na stronie dane administratora i kontakt do niego oraz zweryfikuj
  podstawę prawną, obowiązek informacyjny i zgodność regulaminu z przepisami dotyczącymi
  prywatności. Nie traktuj kliknięcia jako automatycznej zgody na każdy rodzaj przetwarzania.
- W tej wersji adresy IP są przechowywane maksymalnie 30 dni.
- Nie udostępniaj hasła administratora i nie umieszczaj go w kodzie.

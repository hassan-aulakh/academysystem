# MERIT SCIENCE ACADEMY LAYYAH – Academy Management App

Offline Android app (WebView). Koi internet / server nahi chahiye. Sara data aap ke phone mein (IndexedDB) rehta hai.
APK GitHub Actions khud banata hai – aap sirf code push karte hain.

Footer: `© (current year) HASSAN AULAKH | All Rights Reserved` (saal khud badalta hai).

---------------------------------------------------------------
## 1. Features
- Splash screen (logo + academy ka naam), Light/Dark animated toggle, Urdu (RTL) / English
- Dashboard: graphs (fee, attendance, class-wise), defaulters, aaj ke absent
- Students: ek baar add karein -> data har jagah (fees, attendance, cards, results, sheets)
  (naam, walid ka naam, apna/walid ka phone, city, address, photo, blood group OPTIONAL)
- Fees: items (monthly, test, send-up...), partial payment, receipt, challan (1 student ya poori class), fee history PDF, pending list, monthly fee report
- Attendance: P/A/L, dashboard (best / lowest / zyada chuttiyan), monthly PDF register
- Holidays: editable sheet + PDF (Sunday khud off)
- Results: exam banayein, marks bharein -> class result sheet (position, pass/fail), subject-wise sheet, board-pattern result card
- Sheets: koi bhi editable sheet (syllabus, date sheet, timetable, fee structure) -> PDF share/print
- ID Cards: 3 designs, front + back, photo, LOCK, PNG share, PDF/print, poori class ek click mein
- Staff & Salary: salary slip PDF (month, amount, date)
- Profit: income, kharche, salaries, net profit, unpaid-fee loss (optional Profit PIN)
- Left students, Pre-9th (agle saal ke admissions)
- Settings: academy profile, 3 logos + apna logo, theme/accent, classes, fee items, grades, PIN, backup/restore

---------------------------------------------------------------
## 2. Pehli dafa Termux setup (sirf ek baar)
```
pkg update -y && pkg upgrade -y
pkg install -y git nodejs
git config --global user.name "Hassan"
git config --global user.email "aapki-email@example.com"
termux-setup-storage
```
(`nodejs` sirf code check ke liye hai, zaroori nahi.)

### GitHub login (token)
1. GitHub.com -> Settings -> Developer settings -> Personal access tokens -> Tokens (classic) -> Generate new token.
2. Scope: **repo** (aur **workflow**) tick karein. Token copy kar lein.
3. Push ke waqt password ki jagah yeh token paste karein.
   Ya remote mein token daal dein:
```
git remote set-url origin https://YOUR_USERNAME:TOKEN@github.com/YOUR_USERNAME/YOUR_REPO.git
```

> **Repository PRIVATE rakhein.** Build ek signing key (`keystore/merit.jks`) repo mein save karta hai
> taake update karne par purana data na urray. Public repo mein yeh key sab dekh sakte hain.

---------------------------------------------------------------
## 3. Purana code delete karna aur naya dalna
Termux mein apne repo folder mein jayen (`ls` se folder dekh lein):
```
cd ~/YOUR_REPO_FOLDER
git remote -v
find . -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
```
Phir chat se diye gaye **pieces ek ek karke** paste karein (har piece alag Enter ke saath).
Aakhri piece check chalata hai aur push karta hai.

Agar push mein "rejected / non-fast-forward" aaye:
```
git push -u origin HEAD --force
```

---------------------------------------------------------------
## 4. APK kahan se milega
1. GitHub repo -> **Actions** tab -> "Build APK" chal raha hoga (3-6 minute).
2. Green tick aane par repo ke **Releases** (right side) mein jayen -> latest release -> `academy.apk` download.
3. Phone mein install karein (Settings -> "Install unknown apps" allow karna pare ga).
4. Har push par naya release (v1.0.N) banta hai. Naya APK purane par install hota hai, **data bacha rehta hai**
   (agar app uninstall na karein).

Manual build: Actions -> Build APK -> **Run workflow**.

---------------------------------------------------------------
## 5. App kaise use karein (pehli dafa)
1. **Settings -> Academy profile**: naam, address, phone, session, principal ka naam, **sign** aur **stamp** ki photo.
   Yeh sab result, challan, slip, card par khud lag jata hai.
2. **Settings -> Logo**: 3 logos mein se chunein ya "Upload own logo". Splash aur har PDF/card mein khud lag jata hai.
3. **Settings -> Classes & fees**: 9th / 10th ki monthly fee set karein. **Fee items** mein test fee, send-up fee wagera.
4. **Students -> +**: har student add karein (Roll No khud aata hai). Photo yahin se lagayein.
5. **Fees**: student par tap -> items chunein -> "Receive & save" -> receipt PDF share.
6. **Attendance**: roz class chunein, P/A/L dabayein ("All present" se sab).
7. **Results**: + -> exam ka naam, class, board, subjects (har line: `English, 75`) -> marks bharein (absent ke liye `A`).
8. **ID Cards**: student chunein, design chunein, Photo, Lock, Share PNG ya Print/PDF.

### Lock card
"Lock card" us waqt ka data card mein freeze kar deta hai. Baad mein student ka data badle to card nahi badlega.
Unlock karne par dobara live data aa jata hai.

### PDF share / print
Har jagah "Share PDF" (WhatsApp wagera), "Save PDF" (Downloads/MeritAcademy), "Print" (Android print dialog -> Save as PDF / printer).

### Pass / grade
Default: A+ >= 80, A >= 70, B >= 60, C >= 50, D >= 40, F < 40. Overall pass 40%, har subject 33%.
Settings -> Grades & pass se badal sakte hain.

---------------------------------------------------------------
## 6. Backup (bohat zaroori)
Settings -> **Backup (share)** -> file WhatsApp / Drive par bhej dein. Haftay mein ek dafa.
Naye phone par: Settings -> **Restore** -> backup file chunein.
App 7 din baad khud yaad dilata hai.
**App uninstall karne se sara data ud jata hai** – pehle backup lein.

---------------------------------------------------------------
## 7. Masail (Troubleshooting)
| Masla | Hal |
|---|---|
| Actions red cross | Actions -> run -> "Build APK" step ka log dekhein. Aksar internet/permission masla hota hai; "Re-run all jobs" karein |
| "Resource not accessible by integration" | Repo Settings -> Actions -> General -> Workflow permissions -> **Read and write** |
| `tools/check.sh` MISSING | Koi piece paste nahi hua; woh file dobara paste karein |
| Push "Authentication failed" | Password ki jagah token use karein (section 2) |
| APK install nahi hota | "Unknown apps" allow karein; purana debug APK uninstall karein (key alag thi) |
| Blank/white screen | App band karke dobara kholein; phir bhi ho to Android System WebView update karein (Play Store) |
| Share PDF kaam na kare | "Save PDF" use karein, file Downloads/MeritAcademy mein hogi |
| Photo choose nahi hoti | Gallery/Files app ki permission dein |
| Urdu text kat jaye | Settings -> Language -> English/Urdu dobara chunein |

---------------------------------------------------------------
## 8. Project structure
```
www/index.html        app shell
www/css/app.css       glass UI (light/dark/RTL)
www/js/core.js        data (IndexedDB), settings, logos, helpers
www/js/ui.js          screens, forms, sheets, PIN lock
www/js/charts.js      SVG charts
www/js/pdf.js         PDF/PNG engine (no libraries)
www/js/docs.js        challan, receipt, result, slip templates
www/js/v1.js..v5.js   dashboard/students, fees/attendance, results/sheets/cards, staff/profit/settings, award list + auto-fill
www/js/docstyle.js    10 sheet styles + fonts
www/js/logo.js        academy logo (base64)
www/css/fonts.css     font-face (fonts tools/fonts.sh se aate hain)
tools/fonts.sh        fonts download (build ke waqt)
www/js/i18n.js        Urdu translations
www/js/boot.js        start-up
android/              manifest, MainActivity (WebView), ShareProvider, build.sh, icon generator
.github/workflows/apk.yml   automatic APK build
tools/check.sh        file + syntax check
```
Build tools: GitHub Actions `checkout@v4`, `setup-java@v4` (Temurin 17), `setup-node@v4`, `upload-artifact@v4`,
Android SDK platform 34 / build-tools 34.0.0, `qrcode-generator@2.0.4` (QR, MIT licence) npm se build ke waqt aata hai.
Package: `com.merit.academy`, minSdk 24 (Android 7+).

## 8b. Naye features (update)
- Har sheet (challan, result, slip, award list, attendance...) ke **10 styles** + 12 fonts; preview mein chips se badlein.
- Preview mein **Edit sheet** dabayen: kisi bhi text par tap karke badlein; A-/A+, B/I/U. Share/Save/Print/Image mein edit shamil hota hai.
- Sheets > **Award list / Attendance sheet** aur **New sheet from class (auto fill)**: class chunen, naam + walid ka naam khud aa jata hai.
- Logos: asli academy logo + 3 naye badge; Settings > Logo se badlein ya apna upload karein.
- ID card: principal ka number (Settings > Profile > Principal phone), student CNIC/B-Form, poora academy naam.
- Fonts git mein nahi hote; GitHub Actions ka "Get fonts" step npm se laata hai.

## 9. Code update karna
Koi file badalni ho to naya piece paste karein (`cat > file <<'__EOF__'`), phir:
```
git add -A && git commit -m "update" && git push
```
Naya APK khud ban jayega.

© HASSAN AULAKH

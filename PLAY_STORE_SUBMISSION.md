# KK MindForge — Google Play Store Submission Guide

## 1. App Identity & Technical Details
- **App Name**: `KK MindForge`
- **Package ID**: `kkguess.vercel.app`
- **Version Code / Name**: `1` / `1.0`
- **Min SDK / Target SDK**: `26` (Android 8.0) / `37`
- **Privacy Policy URL**: `https://kkguess.vercel.app/privacy.html`

---

## 2. Store Listing Copy (Ready to Paste)

### Short Description (max 80 characters)
`6,300+ number guessing, math quizzes & brain training games in 4 languages!`

### Full Description
`Sharpen your logic, math speed, and memory with KK MindForge — an engaging educational puzzle and brain-training game built for students and puzzle lovers.`

`GAME MODES`
`- Number Guess Arena (6,300 Levels across 4 Categories):`
`  * Easy (50 Levels, 1-50)`
`  * Medium (250 Levels, 1-250)`
`  * Hard (1,000 Levels, 1-1000) — unlocks after Easy & Medium`
`  * Extreme (5,000 Levels, 1-5000, timed Boss mode) — unlocks after Easy & Medium`
`  Use mathematical clues, heat proximity hints, and Hint Bulbs to crack each secret number.`
`- Maths Academy: Practice 20+ topics including arithmetic, fractions, geometry, time, money, and word problems.`
`- Brain Games: Train memory grids, sequences, patterns, and quick calculation speed.`
`- Daily Challenge: Complete a 3-quest daily mix every 24 hours to build your streak.`

`REWARDS & CUSTOMIZATION`
`- Earn +1 Star, +10 Coins, and +1 Hint Bulb on wins and correct answers.`
`- Complete every level in a category for a +5 free Hint Bulb bonus (20 bonus bulbs total).`
`- Spend Coins in the Rewards Shop to unlock exclusive Hero Mascots and Hint Packs.`

`MULTILINGUAL & OFFLINE-FRIENDLY`
`- Available in English, Tamil (தமிழ்), Malayalam (മലയാളം), and Hindi (हिन्दी).`
`- Works offline with local progress saving, plus optional Google Sign-In and JSON progress backup.`

---

## 3. Data Safety Answers (Play Console)
- **Does your app collect or share any of the required user data types?**: **Yes** (only if the user chooses optional Google Sign-In via Firebase Authentication).
- **Is all user data collected encrypted in transit?**: **Yes** (Firebase Authentication uses HTTPS/TLS).
- **Do you provide a way for users to request that their data be deleted?**: **Yes** — users can clear all local data via **Settings -> Reset Progress Data**, sign out via **Logout**, or uninstall the app.
- **Data types**:
  - *Personal info -> Name & User ID*: Collected **optionally** (only when user signs in with Google), used **solely for App functionality / personalization**, **not shared** with third parties, **not used for advertising**.
- **Third-party ads**: **No** (the app contains zero ad SDKs).

---

## 4. Content Rating & Target Audience
- **Category**: Educational / Puzzle
- **Content Rating**: Complete the IARC questionnaire (no violence, no gambling, no user-generated public chat, no ads -> expected **Everyone / PEGI 3**).
- **Target Audience**:
  - If selecting **Ages 13+** (or 13-15 / 16-17 / 18+): standard review.
  - If selecting **Under 13**: ensure you opt into Google Play's **Designed for Families** requirements and verify your privacy policy URL and Google Sign-In disclosures match Play Families rules.

---

## 5. Required Store Graphics & Screenshots
- **App Icon**: `512 × 512` px PNG (32-bit, no alpha transparency issues).
- **Feature Graphic**: `1024 × 500` px PNG or JPEG.
- **Phone Screenshots**: At least 2 (recommended 4-6) 9:16 screenshots showing:
  1. Login / Welcome screen
  2. Home Lobby (`KK MindForge`)
  3. Number Guess Arena (`4 Categories` & active puzzle screen)
  4. Maths Academy / Brain Games
  5. Rewards Shop & Language Selector

---

## 6. Testing & Production Release Steps
1. Build signed bundle: `cd android && ./gradlew bundleRelease` (output: `android/app/build/outputs/bundle/release/app-release.aab`) or **Android Studio -> Build -> Generate Signed Bundle / APK**.
2. Upload `.aab` to **Internal Testing** first and test on your Android phone.
3. For personal Google Play developer accounts, create a **Closed Testing** track and recruit at least **12 testers opted-in for 14 continuous days** before applying for **Production access**.
4. After uploading to Play Console, copy the **App signing key SHA-1** from **Play Console -> Setup -> App integrity -> App signing** and add it to **Firebase Console (`number-guess-e4191`) -> Project Settings -> Android app (`kkguess.vercel.app`)**.

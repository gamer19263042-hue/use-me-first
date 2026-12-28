# Google Play Store Launch Checklist — Use Me First v1.0

This project (`/home/antigravity/use-me-first`) is a **complete, offline-capable PWA** structured for wrapping into a native Android app (`.aab`) with **Capacitor**.

## 1. Test on Your Android Phone Right Now (5 Minutes)
Host the `public/` folder on any HTTPS host (Netlify Drop, Vercel, Cloudflare Pages, or GitHub Pages):
1. Open the HTTPS URL in **Chrome on Android**.
2. Tap **⋮ Menu → Install app / Add to Home screen**.
3. It launches full-screen like a native app with the custom emerald icon, offline caching, real camera photo capture, and persistent saved data!

## 2. Wrap Into an Android App Bundle (`.aab`) for Google Play
On your computer (with **Node.js 20+** and **Android Studio** installed):
```bash
cd use-me-first
npm install
npx cap add android
npx cap sync android
npx cap open android
```
Inside **Android Studio**:
1. Wait for Gradle sync to finish.
2. Connect your Android phone with USB debugging enabled and press **Run** to test natively.
3. For Google Play upload: **Build → Generate Signed Bundle / APK → Android App Bundle (`.aab`)**.
   - Back up your upload keystore (`.jks`) securely — you need it for every future update.

## 3. Google Play Console Requirements Before Publishing
- [ ] **Google Play Developer account** ($25 USD one-time fee).
- [ ] **Privacy Policy URL:** Host `PRIVACY_POLICY.md` at a public URL (replace `support@yourdomain.com` first).
- [ ] **Data Safety Form:** Declare no third-party data sharing; local-only storage (update if you add Firebase/cloud AI OCR).
- [ ] **App Content:** Target audience (13+ or general), no ads declaration (update if adding ads), food-safety disclaimer.
- [ ] **Store Listing Assets:**
  - App icon: `public/icons/icon-512.png` (ready!)
  - Feature graphic: `1024×500` PNG
  - 4–8 phone screenshots (`1080×1920` or `9:16`)
  - Short description (max 80 chars) & full description
- [ ] **Closed Testing:** New personal Play Console accounts require **12+ testers opted in for 14 continuous days** before production rollout.
- [ ] **Real AI Vision / Receipt OCR (recommended before paid launch):** Connect a backend proxy (e.g., Cloud Function calling Gemini/Vision API) to replace the demo scan candidates with real live photo recognition. Never embed API keys directly in client-side code.
- [ ] **Native Local Notifications (optional upgrade):** Install `@capacitor/local-notifications` to schedule real background alarms at the user's chosen alert time even when the app is closed.

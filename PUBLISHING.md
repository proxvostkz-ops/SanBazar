# Publishing SanBazar

## GitHub

This folder contains the Android Studio project and a public privacy policy in `privacy-policy.html`. Keep upload keys, passwords, `local.properties` and private Gradle properties outside the repository. The `.gitignore` excludes build outputs and keys. Choose a repository license before granting others permission to reuse the code.

After pushing the repository, enable GitHub Pages for the root directory on the default branch. Check that `privacy-policy.html` opens at a public HTTPS URL. Use that exact URL in Play Console. Review the text against the final AdMob configuration.

## Android build

Use JDK 21, SDK 36, Gradle 8.14.7 and Android Studio. `gradlew assembleDebug` builds a test APK. `gradlew bundleRelease` builds an Android App Bundle. The repository contains no release signing key. A Google Play submission needs a signed AAB created with your own upload key. Preserve the key and password for future updates.

For release ads, configure both private Gradle properties, `SANBAZAR_ADMOB_APP` and `SANBAZAR_ADMOB_OPEN`. The debug build uses Google's test IDs. A release build with either property missing requests no ad. Set up consent messages in AdMob. Google chooses the format of the App Open creative.

## Play Console

The package name is `kz.sanbazar.app`. Keep it unchanged after the first publication. The app is free and contains ads. Complete the privacy policy, ads, data safety, content rating and target audience declarations based on the final signed build. Add contact details, the store listing, icon and screenshots. Test on a real phone and use a Play testing track before production. Increase `versionCode` for each later upload.

The `shared` and `ios-apple` directories are starting points. They are not part of the Android release. See `tests/all-amounts.cjs` and `tests/screens.cjs` for the gameplay and layout checks.

For the browser checks, install Node.js and Chrome, then run `npm install` and `npm test` from the repository root. The screen test covers receipt assembly including 335525 and checks for overflow across seven phone and tablet viewport sizes.

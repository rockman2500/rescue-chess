# Rescue Chess — GitHub Pages / Progressive Web App

## Publish
1. Extract this ZIP into a folder. The files inside the ZIP are the web root.
2. Create or open a public GitHub repository named `rescue-chess`.
3. In the repository, use Add file > Upload files. Upload the **contents** of the extracted folder, including the icons and images folders (not the outer folder). The ZIP itself must not be uploaded as a substitute for extracting it. The `.nojekyll` file is optional for this static site; include it if your upload tool shows it.
4. Commit changes. In Settings > Pages, under Build and deployment choose Deploy from a branch, select main and / (root), and Save.
5. Wait for deployment and open the published address: https://YOUR-USERNAME.github.io/rescue-chess/

## Add character images
The game checks both White/Black and white/black folder names, preferring uppercase when both exist. The game provides normal chess symbols immediately. Imported images stay in browser local storage. Use Pieces & images to choose individual PNGs from the tablet. The board has team frames and role letters even if you choose identical PNGs for both sides.
Only publish images you are permitted to distribute publicly. If you have that permission, the optional paths are:
`images/white/Chase.png`, `Marshall.png`, `Rubble.png`, `Skye.png`, `Rocky.png`, `Zuma.png` and the same six under `images/black/`. GitHub Pages sites are public; importing locally is a private alternative.

## Fire Max 11
1. Connect to Wi-Fi and open the published address in Silk.
2. Wait for the game to indicate that offline caching is ready. If it says setup pending, reload while online.
3. If an Install game button appears, press it. Otherwise look for Install app or Add to Home screen in the browser menu; availability depends on Silk/Fire OS. A bookmark is a fallback.
4. Import the character images if desired.
5. Turn on airplane mode, close the page/app, and reopen. Test playing a move and a computer reply. If offline startup fails, reconnect and reload. Use the native APK project if dependable offline access is essential.
6. Cached files/images can be removed by the browser or system, including when storage is cleared. Revisit online to restore them. Private image imports are not synced, and clearing site data removes them. Chess game progress is not saved between sessions.

## Updates
Replace the web files in GitHub and commit. For future changes to the cached shell, increment the cache version in sw.js (currently v2) so an updated worker installs and deletes only this app's prior cache.

## Validation
Existing engine tests and simulated UI tests passed. TEST-pwa.cjs is a Node.js simulated service-worker test: `node TEST-pwa.cjs`. It tests first install with optional images absent, cached offline navigation, cached image and script responses, reconnection, and scoped cleanup. No real browser, GitHub deployment, Silk install, or physical tablet test was performed here. The test file and README are optional uploads.

# Movie Shelf: seller guide

Movie Shelf is a phone web app. Buyers open it from a link, add it to their Home Screen, and it then behaves like an app. Their collection and wishlist are stored on their own phone, in the browser's on-device database (IndexedDB). There is no server, account or cloud database, and nothing is uploaded.

## What's in this folder

| Path | What it is |
|---|---|
| `index.html` | The whole app |
| `manifest.webmanifest`, `icons/` | Name and icons for when it's added to a Home Screen |
| `sw.js` | Offline support. After the first visit, the app opens with no internet. |
| `vendor/` | Barcode scanner (ZXing) and text reader (Tesseract) with its English data, all bundled so nothing loads from other websites |
| `fonts/` | The Oswald heading font |
| `licenses/` | Open-source licenses. These must ship with the app. |
| `BUYER-GUIDE.md` | Instructions to give buyers |

## 1. Put it online (free)

The camera and offline mode only work from an `https://` address, so the folder has to be hosted. Any static host works. Two easy free options:

- **Netlify Drop:** on a computer, open app.netlify.com/drop and drag this whole folder onto the page. You get an https link right away. Create a free account so the link doesn't expire.
- **GitHub Pages:** create a repository, upload the contents of this folder, then go to Settings → Pages → Deploy from branch → `main` / root. Your link will be `https://<username>.github.io/<repo>/`.

Later you can attach your own domain to either one.

## 2. Test it on your phone

1. Open the link in Safari (iPhone) or Chrome (Android).
2. Add it to the Home Screen: on iPhone, tap Share, then Add to Home Screen; on Android, open the menu and tap Install app.
3. Open it from the Home Screen icon and tap **Scan a movie**. Allow the camera and point it at a barcode.
4. Take a photo of a back cover and check what it fills in. The first photo takes longer while the text reader loads (about 7 MB, downloaded once).
5. Turn on airplane mode, close the app and reopen it. It should still open, with your movies still there.

## 3. Sell it on Etsy

Etsy accepts digital downloads. Your listing's file would be a short PDF made from `BUYER-GUIDE.md`, with your link filled in. Before you list it:

- **Movies only:** say in the title or description that it tracks movies (DVD, Blu-ray, 4K, digital codes) and that TV seasons aren't supported yet.
- **Copying:** anyone who has the link can use the app, and you can't stop people passing it along. Price it with that in mind. Updates you publish reach everyone who has the link.
- **Name:** "Movie Shelf" is a placeholder. Search Etsy, both app stores and the USPTO trademark database before you choose a final name.
- **Etsy's rules:** read Etsy's current policy on digital items and make sure the listing describes exactly what the buyer gets, which is a link to a web app plus instructions.
- **Your job:** if you're employed, check your employer's policy on outside business.
- **Privacy:** state it in the listing. Suggested wording: *"Your collection is stored only on your device and is never uploaded. To fill in movie details, the app looks up titles and cast names on Wikidata, a free public database. The optional AI feature sends case photos and movie titles to Anthropic using your own API key."*

## 4. Renaming or rebranding

Change the name in four places:

- `APP_NAME` near the top of the script in `index.html`
- `<title>` in `index.html`
- `apple-mobile-web-app-title` in `index.html`
- `name` and `short_name` in `manifest.webmanifest`

Replace the PNGs in `icons/` with your own artwork, at the same sizes.

## 5. Publishing an update

Upload the changed files, then change `VERSION` in `sw.js` (for example to `movie-shelf-v2`). Without that step, people who already have the app keep the old version.

Buyers can turn off **Settings > Updates > Automatic updates**. Their app then stays on the version they have, works offline as before, and turns away new versions until they switch it back on. If a phone clears its saved website data, the app reloads whatever version is online at your link, so keep the link working.

## 6. How the features work

- **Adding a movie:** Scan a movie opens the camera straight away for a photo of the back of the case. If the back isn't enough to identify the film, the app asks for the front cover. Barcode scanning is optional: a "Scan barcode (optional)" button reads it with the live camera, and the barcode is also read from the back photo when it's sharp enough. Barcodes are used to spot duplicates; there's no online barcode lookup.
- **Reading the case:** the text reader runs on the phone. From the back it reads the specs line (year, B&W or color, runtime, aspect ratio, formats) and the description, and pulls out names and title phrases ("Bing Crosby", "Danny Kaye", "White Christmas"). Each phrase is checked once on Wikidata to see whether it's an actor, director, other person (composer, lyricist) or a film title. It also reads the "Title © year" line in the fine print, which almost every case has, and the title lettering at the top (with a contrast boost for light text on dark or colored backgrounds). If an exact title search finds nothing, it tries Wikidata's full-text search, so "Crown Christmas" still finds Crown for Christmas. TV movies (Hallmark, Lifetime) count as movies. Films starring two of the actors found, or matching a title named on the case, are scored, and a clear winner fills in automatically; otherwise the likely matches are shown to tap. Front covers get extra passes: smaller copies for big title lettering, and contrast-boosted copies for light text on colored backgrounds. Stylized or distressed title art (High Noon's, for example) may still not read, which is why the back comes first. Every field can be edited.
- **Movie details from Wikidata (free):** once the app knows the title, or the stars and director from the back cover's credits, it looks up the film on Wikidata and offers matches. One tap fills in the year, director, cast, runtime, color and, where known, aspect ratio. Typing a title shows suggestions as you type, and Settings → Fill in missing details updates movies already saved. Wikidata's data is public domain (CC0), so commercial use is allowed and no key or account is needed. The lookup runs from the buyer's phone and sends only the title or names being looked up. Buyers can turn it off in Settings.
- **Optional AI fill-in:** under Settings, a buyer can paste their own Anthropic API key. Case photos then go to Claude, which identifies the movie and fills in every field, including details that aren't printed on the case. Anthropic bills the buyer's account directly, so it costs you nothing. The model name is `AI_MODEL` in `index.html`. Check that it is still a current model before each release.
- **What should I watch?:** a random pick from the collection, filtered by time available (under 90 min, 2 hours or 2½ hours) and color or black-and-white. It works through the whole list before repeating, remembers the last filters used, and says how many movies were left out for missing runtime or color.
- **Sharing the wishlist:** Share wishlist link puts the whole wishlist (title, year, formats, priority, edition, director; never the private notes) inside the link itself, compressed, so nothing is uploaded and no server is needed. Opening the link shows a read-only page that can be sorted, filtered by format and searched. A link is a snapshot, so buyers send a new one after adding movies. A 150-movie wishlist makes a link of about 1,800 characters, which messaging apps handle fine.
- **Backup:** Settings → Save backup file exports everything as a `.json` file, and Restore from file reads it back. This is how buyers move to a new phone.

## 7. Known limits to tell buyers

- **Movies only.** TV seasons and series aren't supported in this version. The app says so on the add screen and in Settings → About, and shows a notice if a case reads like a TV release ("Season 1", "The Complete Series", "18 episodes"). Say "movies only" in your Etsy listing too.

- Data lives on one phone in one browser. Deleting the Home Screen app, or clearing website data, erases it, so remind buyers to save backups.
- On iPhone, use the app from the Home Screen icon. Safari can clear storage for websites that haven't been visited in a while, but Home Screen apps are kept.
- The text reader only knows what's printed on the case. Without the AI option, some fields will have to be typed in.

## 8. Licenses

ZXing, Tesseract.js, the Tesseract English data and the Oswald font are open source. Their licenses allow commercial use as long as the license files ship with the app, so keep the `licenses/` folder and the credit line under Settings → About.

## 9. Roadmap ideas (not in this version)

- **TV seasons and series.** This version is movies only, and says so in the app and the instructions.
- **Friends' lists.** Let someone who also has Movie Shelf save a shared wishlist inside their own app, in a "Friends' lists" section.
- **Live shared wishlists and "I'm buying this."** These need an online service to keep lists in sync between people, so they'd likely be a paid upgrade, and they change the "everything stays on your phone" promise.

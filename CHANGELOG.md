# Changelog

All notable changes to Quiet Signal are documented here. Format loosely follows
[Keep a Changelog](https://keepachangelog.com/); the project uses [SemVer](https://semver.org/).

## [Unreleased]

## [0.5.1] - 2026-12-18

### Changed
- Tresor (#71): Beim Sperren verschwinden die bereits entschlüsselten Einträge und Bücher auch aus dem Arbeitsspeicher; ein Ladevorgang, der beim Sperren noch läuft, schreibt nichts mehr zurück.
- „Jetzt sperren“ sperrt jetzt auch den Tresor: Der Schlüssel wird aus dem Speicher entfernt, danach braucht es PIN und Tresor-Passwort. Bisher blieb der Tresor offen und die PIN allein reichte.

### Added
- Versionshinweise für 0.5.1 unter „Was ist neu“.
- Tests für die Eingangstore: Sperrbildschirm (`SecurityProvider`: PIN, Tresor, beides zusammen, „Jetzt sperren“), Import/Export-Seite (JSON/CSV-Backup, Kindle, Readwise, Export und Wiedereinlesen des eigenen Backups) und zusätzliche Fälle für das Teilen-Ziel (Titel + Text + Link, leerer Inhalt, Weiterleitungen).

### Fixed
- Entwicklung: `npm run lint` schlägt nach `npm run coverage` nicht mehr fehl; der Ordner `coverage/` wird von ESLint und Git ignoriert.

## [0.5.0] - 2026-12-18

### Added
- Absturzschutz (#59): Fehler in einer Seite zeigen einen ruhigen Hinweis mit „Neu laden“, statt die ganze App leer zu lassen; ein veralteter Seitenteil nach einem Update wird einmal automatisch neu geladen.
- Speicher (#59): Sobald die Sammlung Einträge hat, bittet die App den Browser einmal um dauerhaften Speicher (und fragt nicht, wenn er schon dauerhaft ist).
- Versionshinweise für 0.5.0 unter „Was ist neu“.

### Changed
- Menü: Beim Öffnen springt der Fokus nicht mehr ins Suchfeld (keine aufpoppende Tastatur), sondern auf das Menü selbst; nur die aktuelle Seite ist als aktiv markiert und sieht nicht mehr aus wie die Erfassen-Taste.
- Löschen vereinheitlicht: „Löschen“ auf der Detailseite legt den Eintrag jetzt wie auf Heute in den Papierkorb (mit Rückgängig) statt ihn nach Rückfrage endgültig zu löschen; endgültig gelöscht wird nur noch im Papierkorb.
- Klarere Namen: Die Seite „Rauschen“ heißt jetzt „Klären“ (Titel und Navigation; der Status heißt weiter Rauschen), „Werkzeuge“ heißt jetzt „Menü“.
- Stöbern ist wirklich nur Ansehen: Die Leiste zeigt nur Gedanke und Weiter, Wischen nach links/rechts blättert nur, ↓ und Löschen gibt es dort nicht; nichts wird geliked, verschoben oder ruhen gelassen. Hinweis: „Nur ansehen – nichts wird verschoben.“
- Heute: Die Aktionsleiste zeigt unter den Symbolen kurze Beschriftungen (Öfter · Gedanke · Seltener · Ruhen · Aktionen).
- Klären: Wischen nach unten löscht nicht mehr, sondern legt den Eintrag in die Stille (mit Rückgängig, zurück ins Rauschen); Löschen in den Papierkorb gibt es nur noch über die eigene Löschen-Taste.
- README now leads with what Quiet Signal is for (collecting and revisiting quotes and thoughts for reflection) and why it was built.

### Fixed
- Tresor (#59): Große Einträge (Fotos, Sprachaufnahmen) werden stückweise kodiert und lassen sich wieder verschlüsselt speichern.
- Aufnahme (#59): Das Mikrofon wird freigegeben, wenn der Rekorder geschlossen wird; ein zweiter Tipp auf Start während des Öffnens wird ignoriert.
- Erfassen (#59): Doppeltes Speichern ist gesperrt; schlägt das Speichern fehl, sagt die App das und behält den Text. Ein Fehler nur beim Neuladen gilt nicht mehr als Speicherfehler.
- Import (#59): Importierte Datumsangaben werden geprüft und vereinheitlicht; ungültige gespeicherte Daten bringen die Datumslogik nicht mehr zum Absturz.
- Menü: Auf schmalen Bildschirmen (320 px) werden Suchfeld und Schließen-Taste nicht mehr abgeschnitten.
- Spanisch: Satzfragment in der Gestenübersicht ergänzt.
- Klären: Der Hinweis nach ↓ lautet „In der Stille.“ wie die Taste, nicht „Ruht jetzt.“.
- Klären: Die ↑-Aktion heißt „Details“ (statt „Klären“, wie die Seite) – in allen Sprachen.
- Anführungszeichen: Einträge mit Autor stehen in den typografischen Zeichen der Sprache („…“, “…”, «…», « … »); eigene Notizen ohne Autor erscheinen ohne Anführungszeichen.
- Texte: Reste alter Begriffe (Review-/Daily-/Swipe-Stapel, Highlights, Likes, Book Intelligence, „Zitate“) in allen vier Sprachen durch Tagesstapel, Einträge und „Ähnliche Bücher“ ersetzt; die Bücher-Einleitung verspricht keine Wiederkehr-Steuerung mehr, sondern beschreibt Gruppieren, Umbenennen und Zusammenführen.
- Was ist neu: „Rückblick“ steht in Englisch, Spanisch und Französisch nicht mehr unübersetzt in den Notizen, Likes werden nicht mehr erwähnt; der Zähler heißt „× öfter gewünscht“.
- Einführung: „Weiter“ geht jetzt wirklich zum nächsten Schritt statt die Einführung zu beenden; beendet wird nur im letzten Schritt, „Überspringen“ schließt sie jederzeit. Sie hat nur noch drei kurze Schritte (Rauschen/Signal/Stille, Erfassen mit +, Heute) und passt auf kleine Bildschirme.
- Installationshinweis: erscheint erst ab dem zweiten Nutzungstag (Datum der ersten Nutzung wird lokal gemerkt) und nie über der Einführung.

### Removed
- Aufgeräumt: 21 ungenutzte Übersetzungstexte (u. a. alter Quiet-Mode-Hinweis) in allen vier Sprachen entfernt; ein Test verhindert neue Leichen.
- Nur ein Erfassen-Weg: Die Rand-Wischgesten (von oben erfassen, vom linken Rand Klären, vom rechten Rand Menü) samt Randmarken und die Erfassen-Pille im Leerzustand von Heute sind weg; erfasst wird über das + unten.

## [0.4.0] - 2026-11-22

### Added
- Update notice (#43): the app registers its service worker itself and, once a new version has taken over, shows a calm, non-blocking "Neue Version da · Neu laden" notice below the header (never an automatic reload). While open it checks for updates every hour and whenever it becomes visible again.
- Release notes for 0.4.0 in the "What's new" sheet (#43), and a documented release routine in CONTRIBUTING.md.
- Signal lifecycle: a signal can be let go quiet (new status *Rest* / *Stille*) and woken again, restarting at a 1-day interval. Rested entries keep their thoughts and appear under a "Rest" filter in the library.
- Dated thoughts on every signal (add, edit, delete), a resurfacing hint on cards, and "Keep as thought" to turn the former note into a dated thought (with undo).
- "Browse anyway" on an empty daily stack: shuffles through all signals without changing any interval or due date.
- Action bar on the Today deck (less often, thought, rest, more often) next to the swipe gestures; the gesture help page and onboarding now explain noise, signal and rest.
- Age hint for noise that has been waiting unclarified for a week or more (never deleted automatically), a first-thought field and a clarifying question on the Clarify page.
- Favourites (#35): a "Favoriten" tab first in the library (with its own empty state), a "Favoriten" entry in the tools drawer that opens it, a filled accent heart on library cards and a small heart on the Today card.

### Changed
- Rückblick rebuilt around your thoughts (#38): "Was du gedacht hast" shows the thoughts written in the week/month as loose notes (newest first, weekday and the entry's author/book, tap opens the entry, "aus früherer Notiz" for adopted notes), with an empty hint for quiet periods. Below, a small tide strip (days, or weeks in the month view): dots above the line for →, a ring on days with a new thought, dots below for ↓, plus one line like „2 durften ruhen · 5 wolltest du öfter sehen“ (counting cards, not swipes). The month view labels each column with its days and the page rolls over at midnight. Markdown export now contains the period's thoughts with dates and their quote. The Today nudge counts the week's thoughts.
- Activity log per entry (#38): →, ←, ↓, wake (also resting or waking via the edit form) and new thoughts are recorded inside the entry (encrypted with it under the vault, last 200 events); undo of →/←/↓ removes exactly the event it logged. JSON import/export carries it (validated, sorted, capped); CSV ignores it. Markdown export escapes thought and quote lines that would otherwise become headings, rules, lists or quotes.
- Settings (#40): "Lokaler Zustand" is now two quiet notices that only appear when needed (no or overdue backup with a download action, no PIN/vault with a shortcut to the security section); a single version line ("Quiet Signal 0.3.0") closes the page.
- Sample data (#40) moved from Settings to the empty states: Today (empty library) and Sammlung (empty collection) offer "Mit Beispielen ausprobieren".
- One way to capture (#39): the "Eintrag erfassen" page is gone. `/add` now redirects to Today and opens the capture sheet; shortcuts, share target and the + button all start as noise. The detail page's edit form is unchanged.
- Clarify details form (#39): shows Text, Autor, Buch, Tags and Erster Gedanke; Personen, Zeitpunkt, Werk, Jahr, Quelle and Beschreibung sit behind "Mehr Details", which opens by itself when one of them already has a value or gets one other than the picked book's title (picking a book alone keeps it closed).
- A favourite never stays away longer than 30 days (#35): → and ← cap its interval at 30 days (← still at least 14), and marking an entry as favourite pulls a review further away than 30 days in to day 30. Resting and waking are unchanged. Older favourites whose stored date lies further away are treated as due 30 days after their last review (stored data is not rewritten).
- Today gestures: → more often (interval ×1.5), ← less often (×4, at least 14 days), ↑ add a thought, ↓ let it rest; long-press opens the actions menu. Clarify gestures are unchanged.
- Intervals are now adaptive per entry (`reviewIntervalDays`, 1 to 365 days) instead of a fixed table; the next review is set to 06:00 local time.
- The daily stack shows only due signals and is no longer padded from the backlog, so it can be empty.
- The entry's "note" is now shown as "Description".
- Onboarding tagline and terminology: Rauschen / Signal / Stille (Noise / Signal / Rest), each with its guiding question; README documents the lifecycle.
- Dependency updates: React 19.3, Dexie 4.4.7, Zustand 5.1 and other minor/patch updates (#19); Vite 8 (#21); lucide-react 1.x (#22).

### Removed
- Rückblick (#38): the generated letter, signal/noise count tiles, time pattern, top tag, tag and book lists, "Satz der Zeit" and "Als Signal speichern" (already saved reflections stay as entries).
- Trim pass (#40): the Klären page shows only the title, the clarify question and the stack (no eyebrow, intro or duplicated "Rauschen klären / Klärungsstapel" header); Settings drops the "Lokaler Zustand" count tiles, "Datenschutz & Vertrauen", "Release-Status" and the sample-data panel; the support heart button leaves the page header (support stays in the tools drawer and Settings); decorative eyebrows above the page titles are gone.
- The random daily mode and the `dailyMode` setting.
- Unused weighting knobs (#34): signal strength, book frequency ("how often a book resurfaces"), entry kind ("Was ist es?") and location capture are gone from all forms, cards, detail pages, book pages, settings and the reflections ("Arten", "Orte"). They no longer influence the daily stack or the reflections' top signal. Likes and their score bonus stay.
- The like counter with its minus button on library and book cards; the like count now shows quietly as "♥ N" on the detail page.
- Existing stored values for strength, kind, location and book weight are kept untouched in rows and backups and pass through import/export unchanged; no schema change (merging duplicate books carries the strongest stored weight to the kept book).
- Like and unlike buttons in the library and on the detail page: a like now only comes from swiping → on the Today deck (#34).

## [0.3.0] - 2026-11-20

### Added
- Test infrastructure (Vitest, jsdom, Testing Library, fake-indexeddb) with `npm test`, `npm run test:watch` and `npm run coverage`; first tests for the CSV parser.
- Test fixture library (`makeQuote`, `makeBook`, `readFixture`, synthetic Kindle fixtures) and characterization tests for the Kindle clippings import.
- Synthetic Readwise CSV fixtures and characterization tests for the Readwise CSV import (header aliases, tag splitting, book merging, duplicate skipping, invalid dates).
- Synthetic backup fixtures (current, legacy, malicious) and characterization tests for the JSON/CSV/Markdown import and export, including media-URL and ID sanitizing.
- Characterization tests for the PIN lock and vault encryption (PIN verify/clear, AES-GCM roundtrip for quotes and books, unique IVs, locked/unlock behavior).
- Characterization tests for the database layer against fake-indexeddb (defaults, normalization, trash, legacy v1 schema upgrade, encryption roundtrip and locked behavior, corrupt-row and double-enable data-safety cases).
- Characterization tests for the spaced-repetition review algorithm (interval table, `applyReview`, daily stack selection and determinism), including local-day behavior around midnight.
- Characterization tests for reflections, book merge suggestions, backup state, release notes and quote search/filtering, including local-date behavior.
- GitHub Actions CI workflow (lint, typecheck, tests, build on push to `main` and on pull requests) and a CI status badge in the README.
- `docs/ARCHITECTURE.md` (layers, data flow, Dexie versions 1–5, review algorithm, security model, known limitations), updated `CONTRIBUTING.md` (test-first rule, test commands, fixtures convention, changelog and bug-label rules) and a "Development & tests" section in the README.
- Dependabot configuration for npm and GitHub Actions with weekly, grouped minor/patch updates.

### Changed
- Moved build-only packages `vite-plugin-pwa` and `@vitejs/plugin-react` from `dependencies` to `devDependencies`.
- Split the translations file into one file per language under `src/i18n/locales/`; public exports are unchanged, and a missing key in any language now fails type checking. Added tests for key parity across languages.
- Resolved the React-hooks lint warnings in the shell components (AppShell, CommandDrawer, ConfirmSheet, InstallPrompt, Onboarding, WhatsNew, ZeroCaptureSheet) and the pages (BookDetailPage, InboxPage, TodayPage, TrashPage), each covered by new component tests and without visible behavior change apart from the quick-capture draft fix listed under Fixed; `useI18n` now lives in `src/i18n/useI18n.ts` (the `I18nProvider` module only exports the provider). `npm run lint` now fails on warnings (`--max-warnings 0`). The quote store exposes a `loadedAt` timestamp so the inbox can hide snoozed entries without reading the clock while rendering.
- Split `SettingsPage` (683 lines) into one component per settings section under `src/components/settings/` and focused hooks (`useEncryptionSettings`, `usePinLock`, `useReminderSettings`, `useShortcutCopy`, `useBackupStatus`, `useSecurityStatus`, `useClearAllData`); the page is now about 100 lines. No visible behavior change; covered by new page and hook tests.
- Split `InboxPage` (465 lines) into deck components under `src/components/deck/` (`ClarifyDeckStack`, `ClarifyActionBar`, `ClarifyDetailsForm`, `InboxCaptureForm`) and hooks (`useInboxQueue`, `useClarifyDraft`, `useClarifyActions`, `useQuickCapture`); the page is now about 140 lines. No visible behavior change; covered by new page and hook tests.
- Split `TodayPage` (470 lines) into components under `src/components/today/` (`TodayHeader`, `TodayDeckStack`, `TodayTopCard`, `TodayContextMenu`, `TodayBookEditor`) and hooks (`useDailySession`, `useTodayActions`); the page is now about 110 lines. No visible behavior change; covered by extended page tests and new hook tests.

### Fixed
- Undo after discarding a daily card now brings the card back to the deck at its previous position (#18).
- Quick-capture sheet no longer discards the draft when the app re-renders while it is open.
- CSV export now quotes fields containing a carriage return (`\r`), so they survive a CSV export/import roundtrip instead of splitting into extra rows (#13).
- Import no longer produces `NaN` for non-numeric `reviewCount`/`audioDurationMs` (now 0/unset), and empty or `null` location coordinates are no longer turned into `0`; an explicit `0` is kept (#12).
- Book duplicate detection now treats `ß` as `ss`, so "Der Prozess" and "Der Prozeß" are suggested as duplicates (#11).
- Daily review now uses the local calendar day instead of the UTC date (#2): an entry read the previous evening no longer counts as read today after local midnight, and the daily stack seed changes at local midnight (so the stack order shifts once for users between 00:00 and the UTC offset).
- Backup file names now use the local date instead of the UTC date (#8).
- Reflection Markdown now prints local dates; a week starting Monday 00:00 local time prints that Monday instead of the Sunday before (#9).
- Weekly reflection range now ends on Sunday 23:59:59.999 local time even in weeks with a daylight-saving change (#10).
- One undecryptable encrypted row no longer makes the whole library unreadable (#3): it is skipped with a console warning while all other quotes and books load; encrypt-all/decrypt-all now abort instead of silently dropping such rows.
- Enabling encryption twice no longer overwrites the salt and key (which made all encrypted rows unreadable); `enableEncryption` now rejects with "Encryption is already enabled." and leaves the vault untouched (#4).
- Enabling or disabling encryption no longer deletes quotes in the trash; they stay in the trash and can still be restored (#14).
- Enabling/disabling encryption is now atomic (rows are only rewritten inside one transaction, and the encryption record is removed only after the rewrite committed), refuses to run on a locked vault, and Settings shows an error toast instead of failing silently (refs #3, #14).
- A failed attempt to enable encryption (e.g. storage full) no longer leaves the vault switched on with plaintext rows; the vault stays off, the error toast is accurate and enabling can simply be retried.
- Enabling or disabling encryption no longer drops an entry that was created or changed while the rewrite was running; rows are now replaced by id instead of clearing the tables first.
- Entries created, changed or deleted while encryption is being enabled or disabled are no longer overwritten, left unreadable or brought back; such writes now wait until the rewrite has finished, and the rewrite waits for writes already in progress.
- Kindle import now handles Windows line endings (CRLF): clippings parsed from a CRLF file are identical to those from an LF file, including the added date (#5).
- Kindle import now reads German "Hinzugefügt am" dates (e.g. "Montag, 3. März 2025 10:15:00") as local time, so clippings from German Kindles keep their added date (#6).
- Kindle import now keeps only the longer highlight when a later clipping extends an earlier, shorter one of the same book (previously both were imported when the shorter one came first) (#7).
- Keeping a daily card no longer loses the like: concurrent updates to the same quote (like and review) are now serialized per quote, so neither overwrites the other's fields (#16).
- Discarding a daily card (swipe down or "delete noise") no longer skips the next card; the following card now takes its place and the discarded card disappears at once instead of snapping back until saving finishes (#17).
- If discarding a daily card fails to save, the card now reappears with an error toast instead of staying hidden without feedback.

### Security
- Security improvements for the encrypted vault.
- Key rotation for vaults created with earlier versions.
- Ran `npm audit fix` (no breaking changes): `npm audit --omit=dev` now reports 0 vulnerabilities (previously 17, incl. 8 high, e.g. in `vite`, `react-router`, `source-map-js`).

## [0.2.0] - 2026-05-28

### Added
- **Unified gesture grammar** across both swipe decks (Heute & Klären): → keep, ← snooze (until next morning), ↓ discard, ↑ details — built on a shared `useSwipeDeck` hook.
- **Trash** with soft-delete: discarding moves entries to a trash you can restore from or empty manually, with an immediate **undo toast**.
- **Real snooze**: deferred entries reappear the next morning instead of just being skipped.
- **Onboarding & discoverability**: a one-time in-context gesture coachmark on the first card and a re-accessible **Gestures** reference page.
- **Support & "What's New"**: a quiet support sheet (Ko-fi + PayPal) reachable from a header heart on every page except the daily deck, and a version-gated "What's New" card shown once per update.

### Changed
- New tagline ("Ruhig sammeln. Klar behalten."), a refreshed "signal ping" wordmark and PWA icons, consistent vocabulary, and corrected German diacritics throughout.
- Added an ESLint + Prettier setup with `lint` / `format` / `typecheck` scripts; extracted the deck sub-components into focused files.
- Renamed internal persistence identifiers from `commonplace` to `quiet-signal`.

### Removed
- The "Quiet Signal Plus" premium framing — the app is and stays fully free; there is no paid tier.

## [0.1.0]

- Initial local-first PWA: capture (text/photo/voice), daily spaced-repetition review, books, reflections, Kindle/Readwise import, JSON/CSV/Markdown export, optional PIN lock and AES-GCM encryption, German/English/Spanish/French.

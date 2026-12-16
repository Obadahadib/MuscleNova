# MuscleNova • local development edition

A web application for one trusted local computer. It runs with Node.js 24.24 (tested) and has no runtime package downloads, cloud requirements, analytics, billing or outbound AI calls. Use sample data during evaluation. This version is unsuitable for public hosting or storing sensitive client information.

## Start

1. Install [Node.js 24](https://nodejs.org/en/download) for your operating system using the installer defaults. You only need Node to run the app.
2. Download the [development ZIP](https://github.com/Obadahadib/MuscleNova/archive/refs/heads/development.zip). Extract it into a new folder. Keep any existing project folder and database separate.
3. Open the extracted folder containing `server.js` and `package.json`.
   - **Windows** — Click the address bar in File Explorer, type `cmd` and press Enter.
   - **Mac** — Press Command + Space, type Terminal and press Return. Type `cd` followed by a space, drag the folder from Finder into Terminal and press Return.
   - **Linux** — Right-click the folder and choose Open in Terminal if available.
4. Type each command below and press Enter after each. The first should show a version starting with `v24.`. The second starts the local server.

```sh
node --version
node server.js
```

5. Leave that window open and visit [http://127.0.0.1:3000](http://127.0.0.1:3000) in your browser. Select **Build my plan**. Use fictional information and a unique test password of at least 12 characters.
6. Select **Create my plan**, pick training days, generate, review and save. Use **Log session** with sample values. Open **Progress** to see the saved session. At smaller widths use **Menu** to access the other screens.
7. Press Ctrl+C in the terminal to stop. Restart from the same folder with `node server.js` to keep using its local database. A new copy in a fresh folder starts with a separate database.

## Explore anatomy and exercises

1. Open **Anatomy → Shoulders → Infraspinatus**. Select a region using a category button or the schematic map. Each entry has a local page that can be bookmarked and reopened while signed in. Save it with the star and find it under **Saved muscles** on the map.
2. Select **Open filtered library**. Primary targets appear first, followed by exercises in which the selected muscle assists and then related anatomy. A related entry can be part of a larger muscle group or a nearby structure. This label does not mean the movement isolates it.
3. In **Exercises**, combine search, primary category, specific muscle and collection. **More filters** includes resistance, equipment, difficulty, exercise type, movement pattern and training goal. Press **Apply filters**. Choose **Reset** to clear the filters.
4. Open **View details** on two or more exercises and choose **Add to comparison** each time. Use **Compare** above the cards. Scroll sideways inside the comparison on small screens. Comparisons last for this page session. Favorites and recent views persist for each local account.
5. The local demo coaches and research links are available from the details. Illustrated textbook chapters and two external machine demonstrations open only on request and need internet access.

## Upgrading an existing sample database

Stop the old server with Ctrl+C and make a backup before using the new version. To try the upgrade safely, extract the new project into a separate folder. Before starting it, **copy** the stopped project's `nova.sqlite` into the new folder only if there is no database there. Keep the original and its backup separate. If you have configured a different database path, use a separate copy of that database instead.

Version 3 adds exercise links and starter content. It retains existing record IDs and local edits, and does not recreate deleted original entries. Existing installations may have different counts. A legacy exercise with an unmatched or ambiguous muscle name keeps its text. Review those records in Admin and assign the correct muscle. The automated upgrade tests use artificial examples only.

## Account settings

Open the round initial at the top right or choose **Settings** from the menu. Save each section before switching tabs.

- **Profile** lets you edit your first name, sample notes and local updates. The sign-in email and role are read-only.
- **Training** saves your experience, preferred split, equipment, schedule and other planning defaults. Select at least one day. The next plan form uses these choices. Existing workouts stay unchanged.
- **Security** shows the session count and when the current session expires. Open a separate browser profile to test a second sign-in. Choose **Refresh sessions** and **Sign out other sessions** to keep only the current sign-in. Tabs sharing one cookie share a session. Changing your password requires the current password and signs out all sessions.
- **Data** lets you download your records as JSON or permanently delete the account after confirming its password. Protect local exports and backups separately.

## Forgotten password on the trusted local computer

1. Choose **Sign in → Forgot password?**. Leave the app running.
2. The trusted operator opens a second terminal in the same project folder using step 3 above. Confirm the account owner before issuing a code. Substitute the account's registered email in this example.

```sh
node recovery.js alex@example.test
```

3. Enter the email, the private code from the last line and a new test password twice. Choose **Reset password** and sign in again.
4. A code is valid once for 15 minutes. A new code replaces the previous one. Password changes and resets invalidate outstanding codes and end all sessions for that account. The database stores a digest of the code. Keep the terminal output private.

Anyone with local operator access to this database can issue a code. This flow assumes one trusted computer. There is no email delivery or email verification.

## Administrator and trainer

Register separate local accounts for staff and members. From the project directory, with the same database selected, substitute the registered address in one of these commands. Reload the page after changing roles.

```sh
node role.js owner@example.org admin
node role.js coach@example.org trainer
node role.js formerstaff@example.org member
```

Admin opens content management. Choose a collection, click Open collection, then Edit or Create. Disabled coaches do not answer. Prompt edits are stored for future use. Demo answers use keywords and catalog entries. Members can contact staff through Trainer. All staff share every client thread and staff note. Staff may respond after a member initiates contact. Use separate browser profiles to test both roles. Reload to see new messages. Notes are hidden from members. Appointments are requests in local time without conflict detection. Plan assignments are messages.

For anatomy edits, choose the **muscle** collection in Admin. Add a location, function, movement, origin and insertion. For the **exercise** collection, choose one primary muscle, then any supporting muscles and related anatomy. The primary muscle determines the exercise category. Select each muscle only once. You can also link published research articles. Save a draft first and review it before publishing. The editor blocks deletion or a category move while a muscle is linked. A muscle used by a published exercise must remain published.

The original direct operator reset also remains available. In Bash run

```sh
read -rs -p 'New password: ' new_password
printf '%s' "$new_password" | node reset.js member@example.org
unset new_password
```

## Configuration and migrations

PORT defaults to 3000 and DB to nova.sqlite relative to the project root. Set these in your shell or copy .env.example to .env and run node --env-file=.env server.js. Use the same flag with role.js, recovery.js and reset.js. Restrict database file permissions to the operator. SQLite is local and unencrypted. Stop the process before copying the database for backups. The first launch runs db/001.sql and db/seed.js inside a transaction, then sets SQLite user_version to 1. The next transaction applies db/002.sql and sets user_version to 2. This also upgrades existing version 1 databases on first use, adding a recovery code table and a session index. The next transaction applies db/003.sql and db/upgrade-library.js, then sets user_version to 3. Later launches keep changes. For new migrations add a version check and transaction in db/store.js, increment user_version after success and test upgrades against a backup. Point DB to a new filename to make an independent empty instance with starter content.

## Architecture

- web/ contains browser ES modules, responsive CSS, a procedural scene using canvas projection, and original vector artwork. ui.js contains shared controls, navigation, homepage and dashboard templates. account.js renders sign-in and settings forms. preferences.js shares planning choices and validation with the server. library.js contains the catalog filters, member views and editor controls. planner.js is a pure scheduling module. See mobile/README.md for the native boundary.
- server.js serves an allowlist of assets and same-origin POST /api requests using JSON with an action field. Authentication uses scrypt hashes with per-user salts and a random, hashed, HttpOnly SameSite session lasting one day. The server checks roles on each request.
- state returns the signed-in user's catalog, own entries and permitted threads. register, login, logout, close and profile handle accounts. session and logoutOthers manage active sessions. changePassword and recover replace passwords through db/accounts.js. save and remove operate on user-owned entries. contact and decision handle staff workflows. content requires administrator rights. See tests/local.test.js for example payloads.
- db/ stores users, sessions, catalog documents, owner-scoped records and coaching separately. Catalog and entry fields are JSON. This supports local iteration, with fewer database constraints than a normalized PostgreSQL design. For scaling, normalize movements, joins, sets, ingredients, messages and coach versions, migrate transactionally and verify record counts and access boundaries.
- ai/ holds local responses and a provider interface. Configuration and data live on the server. No secret belongs in web/ or Git.

## Run tests on the development branch

The app still starts with Node alone. Browser tests use the locked Playwright development dependency. No GitHub login, production account, API key, hosting or separate server is needed.

1. Download the [development ZIP](https://github.com/Obadahadib/MuscleNova/archive/refs/heads/development.zip). Extract it into a fresh folder.
2. Open the folder containing package.json. On Windows type `cmd` into File Explorer’s address bar and press Enter. On Mac open Terminal, type `cd ` with a space, drag this folder into Terminal and press Return.
3. With Node 24 installed, enter these commands one at a time. The first two download the test dependencies and Chromium. Run them once per fresh checkout or browser version change.

```sh
npm ci
npm run browser:install
npm run test:all
```

For later runs, `npm run test:all` runs the Node checks followed by the browser suite. Both sections should report zero failures. Use `npm test` for the Node checks alone or `npm run test:browser` for browser checks alone. The original Node checks use port 3189. Run one copy of the Node checks at a time.

Browser tests choose a temporary loopback port and SQLite file per viewport. They use fictional accounts, reject external page requests and stop their servers automatically. Screenshots go into test-results by width, ignored by Git. Each successful run replaces the previous screenshots with the same names. See [the browser verification report](BROWSER-BASELINE.md) for what the checks cover and what still needs work.

If Chromium downloads are unavailable and an existing compatible Chromium is available, set CHROMIUM to the full executable path before running the browser tests. In Windows Command Prompt use `set "CHROMIUM=C:\path\to\chrome.exe"`. In macOS or Linux use `export CHROMIUM="/path/to/chromium"`. Replace the example with the actual executable path. The default installation is preferred when available.

## GitHub checkout

Clone the project into a new directory and run the test suite with Node 24 before starting the server.

```sh
git clone --branch development https://github.com/Obadahadib/MuscleNova.git
cd MuscleNova
node --test tests/*.test.js
node server.js
```

This repository is public. Keep environment files, private records, databases and local backups out of commits. Use a separate branch for changes and inspect the staged diff before publishing.

## Release boundaries

See DELIVERY.md before considering deployment. Keep loopback binding and origin checks for development. A production release requires an independently reviewed HTTPS deployment, secure cookies, a strict public host allowlist, protected database and backups, staff assignment boundaries, email recovery, content review, abuse monitoring, privacy controls and a tested retention policy. No hosting or commercial service is active.

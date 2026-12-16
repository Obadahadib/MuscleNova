# MuscleNova • local development edition

A web application for one trusted local computer. It runs with Node.js 24.24 (tested) and has no runtime package downloads, cloud requirements, analytics, billing or outbound AI calls. Use sample data during evaluation. This version is unsuitable for public hosting or storing sensitive client information.

## Start

Extract the complete archive. Open a terminal in the MuscleNova directory containing package.json. Run

```sh
node server.js
```

Open [the local app](http://127.0.0.1:3000), use Get started, enter a test email and a unique password of at least 12 characters. Choose Create my plan, pick the days, generate, review and save. Use Log session to record actual weights and repetitions. Press Ctrl+C in the terminal to stop. Keep the same database to retain your data.

## Administrator and trainer

Register separate local accounts for staff and members. From the project directory, with the same database selected, substitute the registered address in one of these commands. Reload the page after changing roles.

```sh
node role.js owner@example.org admin
node role.js coach@example.org trainer
node role.js formerstaff@example.org member
```

Admin opens content management. Choose a collection, click Open collection, then Edit or Create. Disabled coaches do not answer. Prompt edits are stored for future use. Demo answers use keywords and catalog entries. Members can contact staff through Trainer. All staff share every client thread and staff note. Staff may respond after a member initiates contact. Use separate browser profiles to test both roles. Reload to see new messages. Notes are hidden from members. Appointments are requests in local time without conflict detection. Plan assignments are messages.

The trusted machine operator can reset a local password, revoking the user's sessions. In Bash run

```sh
read -rs -p 'New password: ' new_password
printf '%s' "$new_password" | node reset.js member@example.org
unset new_password
```

No email verification or self-service recovery is connected.

## Configuration and migrations

PORT defaults to 3000 and DB to nova.sqlite relative to the project root. Set these in your shell or copy .env.example to .env and run node --env-file=.env server.js. Use the same flag with role.js and reset.js. Restrict database file permissions to the operator. SQLite is local and unencrypted. Stop the process before copying the database for backups. The first launch runs db/001.sql and db/seed.js inside a transaction, then sets SQLite user_version to 1. Later launches keep changes. For new migrations add a version check and transaction in db/store.js, increment user_version after success and test upgrades against a backup. Point DB to a new filename to make an independent empty instance with starter content.

## Architecture

- web/ contains browser ES modules, responsive CSS, a procedural scene using canvas projection, and original vector artwork. planner.js is a pure scheduling module. See mobile/README.md for the native boundary.
- server.js serves an allowlist of assets and same-origin POST /api requests using JSON with an action field. Authentication uses scrypt hashes with per-user salts and a random, hashed, HttpOnly SameSite session lasting one day. The server checks roles on each request.
- state returns the signed-in user's catalog, own entries and permitted threads. register, login, logout, close and profile handle accounts. save and remove operate on user-owned entries. contact and decision handle staff workflows. content requires administrator rights. See tests/local.test.js for example payloads.
- db/ stores users, sessions, catalog documents, owner-scoped records and coaching separately. Catalog and entry fields are JSON. This supports local iteration, with fewer database constraints than a normalized PostgreSQL design. For scaling, normalize movements, joins, sets, ingredients, messages and coach versions, migrate transactionally and verify record counts and access boundaries.
- ai/ holds local responses and a provider interface. Configuration and data live on the server. No secret belongs in web/ or Git.

## Run tests

```sh
node --test tests/*.test.js
```

The tests use disposable SQLite storage and port 3189. Template tests render strings without a browser. An optional Playwright script is included for browser testing. It needs a separately installed Playwright and its Chromium browser, or CHROMIUM set to an existing executable. Start a disposable server with PORT=3190 DB=browser-test.sqlite node server.js, then run node tests/browser.cjs in a second terminal. The script creates an account. It was not verified here.

## GitHub checkout

Clone the project into a new directory and run the test suite with Node 24 before starting the server.

```sh
git clone https://github.com/Obadahadib/MuscleNova.git
cd MuscleNova
node --test tests/*.test.js
node server.js
```

This repository is public. Keep environment files, private records, databases and local backups out of commits. Use a separate branch for changes and inspect the staged diff before publishing.

## Release boundaries

See DELIVERY.md before considering deployment. Keep loopback binding and origin checks for development. A production release requires an independently reviewed HTTPS deployment, secure cookies, a strict public host allowlist, protected database and backups, staff assignment boundaries, email recovery, content review, abuse monitoring, privacy controls and a tested retention policy. No hosting or commercial service is active.

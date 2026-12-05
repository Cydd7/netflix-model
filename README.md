# Netflix Model

A Netflix clone built with React, Redux Toolkit and Firebase. It pulls real movie and TV data from [TMDb](https://www.themoviedb.org/), plays trailers in the hero banner and on hover, supports multiple profiles per account, and puts the catalogue behind a Stripe subscription.

**Live demo:** <https://netflix-model.web.app>. The sign-in form is pre-filled with a guest account, so you can just click **Sign In**.

## Features

- **Intro sequence:** an "Enter" screen with a sound toggle, followed by the logo animation (skipped on iPhone).
- **Accounts:** email/password sign-in and sign-up with Firebase Authentication.
- **Profiles:** a "Who's watching?" picker where you can add, rename and delete profiles and choose from 21 avatars. Profiles are saved per account in Cloud Firestore.
- **Subscriptions:** plans come from Stripe and subscribing goes through Stripe Checkout. Accounts without a subscription see the plans page instead of the home screen.
- **Home screen:** a hero banner that autoplays the trailer of a random title (with a mute toggle; it pauses when you scroll down), and scrollable rows for Trending Now, Netflix Originals, Top Rated, Action, Comedy, Horror, Romance and Documentaries.
- **Hover previews:** resting the pointer on a title plays its trailer inline.
- **Account page:** member-since date, email, current plan and profiles.

## Tech stack

| Area | Tools |
| --- | --- |
| UI | React 19, Create React App (`react-scripts` 5), React Router 8 |
| State | Redux Toolkit, React Redux |
| Backend | Firebase Authentication, Cloud Firestore, Firebase Hosting |
| Payments | Stripe Checkout through the [Run Payments with Stripe](https://extensions.dev/extensions/stripe/firestore-stripe-payments) Firebase extension |
| Content | [TMDb API](https://developer.themoviedb.org/docs/getting-started) via Axios; YouTube trailers via `react-player` |

## Getting started

### Prerequisites

- Node.js 24.12 or newer, which Firebase 13 requires (tested with Node 24 and npm 11)
- A TMDb API key: create a free account and follow [TMDb's getting-started guide](https://developer.themoviedb.org/docs/getting-started)
- Optional: [mkcert](https://github.com/FiloSottile/mkcert), to run the dev server over HTTPS

### 1. Install

```bash
git clone https://github.com/Cydd7/netflix-model.git
cd netflix-model
npm install
```

### 2. Configure

```bash
cp .env-sample .env
```

Then fill in `.env`:

| Variable | Needed for | Notes |
| --- | --- | --- |
| `REACT_APP_TMDB_API_KEY` | All content | Your TMDb **API key**: the short key sent as `api_key=`, not the longer API Read Access Token. The banner and every row load from TMDb. |
| `REACT_APP_FIREBASE_*` | Your own Firebase project | Not read by default; see [Using your own Firebase project](#using-your-own-firebase-project). |
| `HTTPS`, `SSL_CRT_FILE`, `SSL_KEY_FILE` | HTTPS in development | See below. |

> [!WARNING]
> Every `REACT_APP_*` value is compiled into the JavaScript that browsers download. Only put public keys in `.env`. Your Stripe **secret** key belongs in the Stripe extension's configuration, never here.

#### HTTPS in development

The sample file turns HTTPS on and expects `localhost.pem` and `localhost-key.pem` in the project root. If they are missing, `npm start` stops with *"You specified SSL_CRT_FILE in your env, but the file … can't be found."* Either create them with mkcert (both files are git-ignored):

```bash
mkcert -install
mkcert localhost
```

or delete the `HTTPS`, `SSL_CRT_FILE` and `SSL_KEY_FILE` lines from `.env` to use plain HTTP.

### 3. Run

```bash
npm start
```

Then open <https://localhost:3000>, or <http://localhost:3000> if you removed the HTTPS lines.

## Available scripts

| Command | What it does |
| --- | --- |
| `npm start` | Starts the development server on port 3000 with hot reloading. |
| `npm run build` | Creates an optimized production build in `build/`. |
| `npm test` | Runs Jest in watch mode. There are no tests yet. |

## Using your own Firebase project

Out of the box the app connects to the `netflix-model` Firebase project, whose config is hard-coded in [`src/Auth/firebase.js`](src/Auth/firebase.js). To use your own project instead:

1. In the [Firebase console](https://console.firebase.google.com/), create a project, enable **Authentication → Sign-in method → Email/Password**, and create a **Cloud Firestore** database.
2. Register a web app and copy its config values into the `REACT_APP_FIREBASE_*` variables in `.env`.
3. In `src/Auth/firebase.js`, uncomment the `process.env`-based `firebaseConfig` and delete the hard-coded one.
4. Let each user read and write their own profiles by adding this rule inside `match /databases/{database}/documents`, alongside the rules from the Stripe extension's setup guide:

   ```text
   match /customers/{uid}/allProfiles/{profileId} {
     allow read, write: if request.auth != null && request.auth.uid == uid;
   }
   ```

5. Set up subscriptions as described in the next section.

## Subscriptions with Stripe

The app has no server code of its own. Payments are handled by the [Run Payments with Stripe](https://extensions.dev/extensions/stripe/firestore-stripe-payments) Firebase extension, which syncs Stripe products and subscriptions into Firestore and creates Checkout sessions.

1. Install the extension (it requires the Firebase **Blaze** plan) and follow its setup guide for API keys, the webhook and security rules. Keep the default collection names, `products` and `customers`.
2. In Stripe, create a product with a recurring price for each plan. Give each product a `firebaseRole` metadata value that also appears in the product's name, for example a product named **Premium** with `firebaseRole` set to `premium`. The Account page matches the subscription's role against product names to mark the current plan, and fails to render if a subscription has no role.
3. Checkout needs a version of the extension that writes the Checkout Session's `url` to each checkout session document; current versions do. The app sends the user to that `url`, so no Stripe key goes in `.env`.

## How it works

Before any route is reachable, the app walks the user through a fixed sequence of screens ([`src/Components/App.js`](src/Components/App.js)):

```mermaid
flowchart LR
  intro["Intro"] --> signedIn{"Signed in?"}
  signedIn -- no --> login["Sign in / Sign up"]
  login --> hasProfile
  signedIn -- yes --> hasProfile{"Profile chosen?"}
  hasProfile -- no --> picker["Who's watching?"]
  picker --> subscribed
  hasProfile -- yes --> subscribed{"Subscribed?"}
  subscribed -- yes --> home["Home"]
  subscribed -- no --> plans["Account: choose a plan"]
```

Once a profile is chosen, these routes are available:

| Route | Screen |
| --- | --- |
| `/` | Home if subscribed, otherwise the Account page with plans |
| `/account` | Account details, plans and profiles |
| `/profile` | Profile picker |
| `/manageProfiles` | Edit or delete profiles |

Data lives in Cloud Firestore:

| Path | Written by | Contents |
| --- | --- | --- |
| `customers/{uid}/allProfiles/{id}` | App | Each profile's `name` and `logoNo` (avatar 1–21) |
| `customers/{uid}/checkout_sessions/{id}` | App, then the extension | The app writes `price`, `success_url` and `cancel_url`; the extension adds the Checkout Session's `url` (or an `error`) and the app redirects to it |
| `customers/{uid}/subscriptions/{id}` | Extension | The app reads `status`, `role`, `current_period_start` and `current_period_end` |
| `products/{id}` and `products/{id}/prices/{id}` | Extension | The active plans listed on the Account page |

## Project structure

```text
src/
├── index.js              # Entry point: renders <App /> inside the Redux <Provider>
├── app/store.js          # Redux store
├── Auth/
│   ├── firebase.js       # Firebase app and Firestore setup
│   ├── axios.js          # Axios instance for the TMDb API
│   └── requests.js       # TMDb endpoints behind each row
├── Components/           # App (screen sequence and routes), Nav, Banner, Row, Footer
├── Features/             # Redux slices: user, subscription, allProfiles, activeProfile, muteStatus
├── Screens/
│   ├── Loader/           # Intro: "Enter" screen and logo animation
│   ├── User/             # Sign in / sign up, Account, Plans
│   ├── Profile-Manager/  # Profile picker, add / edit / delete, avatar picker
│   └── Navigation/       # Home screen
└── Media/                # Images, fonts, intro video, avatars
public/                   # HTML shell, favicon, global CSS
firebase.json             # Firebase Hosting config
.env-sample               # Template for .env
```

## Deployment

The project is set up for Firebase Hosting: `firebase.json` serves the `build/` folder and rewrites every path to `index.html`, so client-side routes keep working on refresh.

```bash
npm install -g firebase-tools
firebase login
npm run build
firebase deploy --only hosting
```

`.env` values are baked in at build time, so build with the `.env` you want to ship. `.firebaserc` targets the `netflix-model` project; run `firebase use --add` to deploy to your own.

## Known limitations

- The banner's **Play** and **My list +** buttons are placeholders, `MyListScreen` is empty, and the search box in the nav bar is commented out.
- Layouts are built for desktop; most stylesheets still carry "make responsive" TODOs.
- There are no automated tests yet.

## Disclaimer

This product uses the TMDB API but is not endorsed or certified by TMDB.

This project is not affiliated with, endorsed by, or sponsored by Netflix, Inc. Netflix and its related names, logos and marks belong to Netflix, Inc.

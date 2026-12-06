# Quiz Creator

Quiz Creator is a responsive Next.js web application for creating and browsing multiple-choice quiz questions. Questions are stored in Firebase Realtime Database and appear in a saved-questions panel after submission.

## Features

- Create a question with four answer options
- Select one correct answer
- Save questions to Firebase Realtime Database
- Load and view the saved question collection
- Responsive quiz-builder interface
- Loading, success, error, and unconfigured-Firebase states

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Firebase Realtime Database
- ESLint

## Prerequisites

- Node.js 20 or newer
- npm
- A Firebase project with Realtime Database enabled

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a local environment file:

   ```bash
   Copy-Item .env.example .env.local
   ```

3. Add the Firebase web app configuration values from **Firebase Console > Project settings > General > Your apps** to `.env.local`:

   ```dotenv
   NEXT_PUBLIC_FIREBASE_API_KEY=
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
   NEXT_PUBLIC_FIREBASE_DATABASE_URL=
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
   NEXT_PUBLIC_FIREBASE_APP_ID=
   ```

   The app considers Firebase configured only when the API key, database URL, project ID, and app ID are present.

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000).

## Firebase Setup

Create a Realtime Database and allow the required read and write access for your environment. The application reads and writes questions under the `questions` database node.

Example development rules:

```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

These open rules are suitable only for local development. For deployment, restrict access with Firebase Authentication and appropriate rules.

## Available Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |

## Project Structure

```text
app/
  globals.css  # Application styles
  layout.tsx   # Root layout and metadata
  page.tsx     # Quiz creator and saved-question UI
lib/
  firebase.ts  # Firebase initialization and configuration check
```

## License

No license has been specified for this project.

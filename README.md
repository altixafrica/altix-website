# Altix Africa website

React + Vite website with an Express API, admin dashboard, contact forms and careers form.

## Local development

```bash
npm install
npm run dev:full
```

The website runs at `http://localhost:5173`; the API runs at `http://localhost:4000`. Without `DATABASE_URL` or GitHub settings, development data is stored in `server/data.json`.

## GitHub data storage

The live API can save its JSON data file to a **separate private GitHub repository**. Do not use the public website repository for submissions: the file contains contact and applicant details, and Git commits retain prior versions.

1. Create a private repository for the data, such as `yourname/altix-website-data`, and initialize it with a README so its default branch exists.
2. Create a fine-grained personal access token limited to that repository, with **Contents: Read and write** permission. Keep the token private.
3. Copy `.env.example` to `.env` and set:

```text
GITHUB_DATA_REPO=yourname/altix-website-data
GITHUB_DATA_FILE=data.json
GITHUB_DATA_BRANCH=main
GITHUB_TOKEN=your-fine-grained-token
ADMIN_EMAIL=your-admin-email
ADMIN_PASSWORD=a-unique-password-at-least-12-characters
JWT_SECRET=a-random-secret-at-least-32-characters-long
CORS_ORIGIN=https://your-live-domain.example
```

Leave `DATABASE_URL` empty. The first API start creates the JSON file and seeds the initial venture records. Each successful form submission or admin edit makes a commit in the private data repository. Keep the token only in the host's secret/environment settings, never in source code or a public repo.

GitHub works for a small site with occasional submissions. It is not a full database: each write creates a commit, deleted personal data remains in Git history until history is rewritten, and simultaneous writes or high traffic are not a good fit. Use a proper database if submissions become frequent or need strict retention/deletion controls.

## Docker deployment

Configure the production environment variables above on the host, then build and run:

```bash
docker compose up --build -d
```

The single container serves both the built website and API on port `4000`. It requires a persistent `GITHUB_TOKEN`, `GITHUB_DATA_REPO`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `JWT_SECRET`. Use HTTPS at the hosting provider or reverse proxy, and set `CORS_ORIGIN` to the exact website origin. The API also works with PostgreSQL if `DATABASE_URL` is configured instead of GitHub storage.

## Useful commands

```bash
npm run build
npm start
```

Admin login is available at `/admin/login`. The initial admin email/password come from environment variables. Do not deploy with the example credentials or JWT secret.

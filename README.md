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
3. Set these variables in your local `.env` file or your hosting provider's Environment Variables settings:

```text
GITHUB_DATA_REPO=yourname/altix-website-data
GITHUB_TOKEN=your-fine-grained-token
GITHUB_DATA_FILE=data.json
GITHUB_DATA_BRANCH=main
ADMIN_EMAIL=your-admin-email
ADMIN_PASSWORD=a-unique-password-at-least-12-characters
JWT_SECRET=a-random-secret-at-least-32-characters-long
CORS_ORIGIN=https://altix-website-one.vercel.app
DATABASE_URL=
```

| Variable | Required? | What to enter |
| --- | --- | --- |
| `GITHUB_DATA_REPO` | Yes for GitHub storage | Private repo in `owner/repository` format, e.g. `yourname/altix-website-data` |
| `GITHUB_TOKEN` | Yes for GitHub storage | Fine-grained token with access to that repo and **Contents: Read and write** |
| `GITHUB_DATA_FILE` | No | Data file path in the private repo. Default: `data.json` |
| `GITHUB_DATA_BRANCH` | No | Branch to write to. Default: `main` |
| `ADMIN_EMAIL` | Yes in production | Email used to sign in at `/admin/login` |
| `ADMIN_PASSWORD` | Yes in production | Unique password, at least 12 characters |
| `JWT_SECRET` | Yes in production | Random secret, at least 32 characters |
| `CORS_ORIGIN` | For cross-domain API use | Exact public site origin, no trailing slash, e.g. `https://altix-website-one.vercel.app` |
| `DATABASE_URL` | No with GitHub storage | Leave blank to use GitHub. If set, PostgreSQL is used instead. |
| `PORT` | No | API port. Defaults to `4000`. |

Leave `DATABASE_URL` empty when using GitHub storage. The first API start creates the JSON file and seeds the initial venture records. Each successful form submission or admin edit makes a commit in the private data repository. Keep the token only in the host's secret/environment settings, never in source code or a public repo. Do not commit your real `.env` file.

GitHub works for a small site with occasional submissions. It is not a full database: each write creates a commit, deleted personal data remains in Git history until history is rewritten, and simultaneous writes or high traffic are not a good fit. Use a proper database if submissions become frequent or need strict retention/deletion controls.

If a password, JWT secret, or GitHub token is shared in a chat or committed file, replace it before deployment. Configure the new values as private environment variables in the hosting provider; never add real credentials to this README or `.env.example`.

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

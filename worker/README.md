# notes.atitbimali.com.np — Cloudflare Worker

Live GitHub Markdown Notes Reader and D1-backed Newsletter API for [atitbimali.com.np](https://atitbimali.com.np).

## How It Works

- **Zero permanent note storage:** Markdown files, directory trees, and code files are fetched live from `raw.githubusercontent.com` and the GitHub REST API, with short edge cache TTLs (`60s` for repo metadata/trees, `30s` for file contents). Append `?refresh=1` or click **Refresh** in the reader to bypass cache immediately.
- **Featured & auto-discovered repos:** `linux-kernel-internal` is always featured on the hub. Any other public repository under `AtitBimali` tagged with the GitHub topic `notes` (or `kernel-notes`) appears automatically on `notes.atitbimali.com.np` and in the portfolio's **Notes & Updates** section via `/api/feed`.
- **Direct access to any public repo:** Visiting `https://notes.atitbimali.com.np/<repo>` or `https://notes.atitbimali.com.np/<repo>/<path>` renders any public `AtitBimali` repository directly.
- **Connected `.md` links:** Relative links (`./boot.md`, `../memory/paging.md#tables`) and same-repo GitHub links (`https://github.com/AtitBimali/<repo>/blob/<branch>/<path>`) automatically rewrite so navigation stays inside `notes.atitbimali.com.np`. Relative images resolve directly to `raw.githubusercontent.com`.

## Adding a New Notes Repository

1. Create a public repo under `AtitBimali` with a `README.md` and connected `.md` files.
2. Add the GitHub topic `notes` to the repository.
3. It will show up automatically on `notes.atitbimali.com.np` and `atitbimali.com.np` within ~60 seconds.

## Newsletter Database (Cloudflare D1)

Database name: `atit-newsletter-db` (binding: `DB`).

Schema lives in [`schema.sql`](./schema.sql). To view subscribers:

```sql
SELECT email, name, source, created_at FROM subscribers ORDER BY created_at DESC;
```

## Optional: Higher GitHub API Rate Limit

If you browse many repositories heavily, set an optional fine-grained read-only GitHub token as a Worker secret:

```bash
npx wrangler secret put GITHUB_TOKEN
```

Raw Markdown fetches (`raw.githubusercontent.com`) do not consume the GitHub REST API rate limit.

# Laty's Foundation

The official website for the Noah Latimer Foundation — honoring Noah's memory and empowering young athletes through scholarships and community events.

**Live site:** [noahlatimer.ca](https://noahlatimer.ca)

## Pages

- **Home** — Foundation overview and mission
- **About** — The story behind the foundation
- **Story** — Noah's legacy
- **Events** — Past and upcoming events (Fore Laty tournament, Laps 4 Laty)
- **Scholarships** — Application info and forms
- **Merch** — Limited edition Fore Laty collection
- **Donate** — Support the foundation via Stripe
- **Contact** — Get in touch

## Tech Stack

- Static HTML/CSS with Tailwind CSS (via CDN)
- Netlify for hosting and serverless functions
- Stripe for payment processing
- Supabase for data persistence

## Local Development

```bash
npm install
```

The site is static HTML — open any `.html` file in your browser, or use a local server. Serverless functions run on Netlify and require environment variables (see Netlify dashboard).

## Deployment

Deployed automatically via Netlify on push to `main`. Configuration is in `netlify.toml`.

### Environment Variables (set in Netlify)

| Variable | Purpose |
|---|---|
| `STRIPE_SECRET_KEY` | Stripe payment processing |
| `SUPABASE_URL` | Database connection |
| `SUPABASE_ANON_KEY` | Database auth |
| `EMAIL_USER` | SMTP sender address |
| `EMAIL_PASSWORD` | SMTP credentials |
| `ADMIN_PASSWORD` | Admin dashboard access |

## License

All rights reserved. This project is not open source.

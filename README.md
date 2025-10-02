# 📰 Quantium Gas

Automated news monitoring for the Australia and New Zealand gas & oil industry. Collects, enriches, and deduplicates articles daily.

## Tech Stack

- Next.js, TypeScript, Tailwind CSS
- PostgreSQL with pgvector, Prisma ORM
- Exa Websets API, OpenAI API

## Setup

**Prerequisites:** Node.js 18+, PostgreSQL with pgvector, Exa API key, OpenAI API key

```bash
npm install
cp .env.example .env.local  # Fill in API keys and DATABASE_URL
npx prisma generate
npx prisma db push
npm run setup:websets
npm run setup:webhook
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## Configuration

Edit `scripts/setup-websets.js` to customize websets. Currently monitors Australia and New Zealand gas & oil news with enrichments for summaries, companies, and sentiment.

After changes, re-run `npm run setup:websets` or use `npm run delete:websets` to reset.

## How It Works

**Deduplication:** Articles are deduplicated using a two-stage process:
1. pgvector similarity search on OpenAI embeddings (7-day lookback)
2. LLM verification (GPT-4o-mini) to confirm semantic duplicates

**Updates:** Websets run daily via monitors with webhook delivery to `/api/webhook`
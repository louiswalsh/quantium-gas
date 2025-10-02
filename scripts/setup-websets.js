import * as dotenv from "dotenv";
import Exa from "exa-js";

dotenv.config({ path: '.env.local' });
if (!process.env.EXA_API_KEY) {
  throw new Error("EXA_API_KEY is not set in the environment variables.");
}

const websets = [
  {
    name: "Australia Gas & Oil News",
    query: "news article about gas or oil industry",
    criteria: [
      {
        description: "article is about gas or oil industry developments, projects, or news in Australia",
      },
      {
        description: "article is from the last 30 days",
      },
    ],
    enrichments: [
      {
        description: "One sentence summary of the article",
        format: "text",
      },
      {
        description: "Key companies mentioned in the article",
        format: "text",
      },
      {
        description: "Sentiment of the article (positive, negative, or neutral)",
        format: "options",
        options: [
          { label: "positive" },
          { label: "negative" },
          { label: "neutral" }
        ],
      },
    ],
  },
  {
    name: "New Zealand Gas & Oil News",
    query: "news article about gas or oil industry",
    criteria: [
      {
        description: "article is about gas or oil industry developments, projects, or news in New Zealand",
      },
      {
        description: "article is from the last 30 days",
      },
    ],
    enrichments: [
      {
        description: "One sentence summary of the article",
        format: "text",
      },
      {
        description: "Key companies mentioned in the article",
        format: "text",
      },
      {
        description: "Sentiment of the article (positive, negative, or neutral)",
        format: "options",
        options: [
          { label: "positive" },
          { label: "negative" },
          { label: "neutral" }
        ],
      },
    ],
  },
];

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function createWithRetry(createFn, itemName, maxRetries = 10, baseDelay = 30000) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await createFn();
    } catch (error) {
      if (error.statusCode === 403 && error.message?.includes('maximum number of concurrent requests')) {
        const delay = baseDelay + (attempt - 1) * 30000; // 30s, 60s, 90s, etc up to 10 mins
        console.log(`⚠️  Rate limited creating ${itemName}, retrying in ${delay/1000}s (attempt ${attempt}/${maxRetries})`);
        if (attempt < maxRetries) {
          await sleep(delay);
          continue;
        }
      }
      throw error;
    }
  }
}

async function main() {
  const exa = new Exa(process.env.EXA_API_KEY);

  console.log('\n--- Creating websets ---');
  const createdWebsets = [];
  for (const { name, query, criteria, enrichments } of websets) {
    const webset = await createWithRetry(async () => {
      return await exa.websets.create({
        search: {
          query,
          criteria,
          entity: { type: "article" },
          behavior: "append",
          count: 50,
        },
        enrichments,
        metadata: {
          name,
          app: "quantium-gas"
        }
      });
    }, `webset "${name}"`);

    createdWebsets.push(webset);
    console.log(`✓ Created webset "${name}" with ID: ${webset.id}`);
  }

  console.log('\n--- Creating monitors for websets ---');
  for (const webset of createdWebsets) {
    const monitor = await exa.websets.monitors.create({
      websetId: webset.id,
      behavior: { type: "search", config: { count: 10 } },
      cadence: {
        cron: "0 0 * * *", // Every day
        timezone: "UTC"
      }
    })
    console.log(`✓ Created monitor for webset "${webset.metadata?.name}" with ID: ${monitor.id}`);
  }

  console.log('\n✅ Websets setup complete!');
}

main();
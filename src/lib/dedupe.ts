import { prisma } from '@/lib/prisma';
import { openai } from "./openai";
import { zodTextFormat } from "openai/helpers/zod";
import { z } from "zod";
import outdent from "outdent";

async function getSimilarItems(queryVector: number[], websetId: string, limit: number = 10) {
  const query = outdent`
    SELECT id, title, "publishedAt", embedding <+> $1::vector AS distance
    FROM "WebsetItem"
    WHERE "websetId" = $2 AND "publishedAt" >= NOW() - INTERVAL '7 days'
    ORDER BY embedding <+> $1::vector
    LIMIT $3;
  `;
  return await prisma.$queryRawUnsafe<Array<{
    id: string;
    title: string;
    publishedAt: Date;
    distance: number;
  }>>(query, queryVector, websetId, limit);
}

const DuplicateCheck = z.object({
  is_duplicate: z.boolean(),
});

async function checkSemanticDuplicate(titleQuery: string, similarTitles: string[]): Promise<boolean> {
  const response = await openai.responses.parse({
    model: "gpt-4.1-mini",
    input: [
      {
        role: "system",
        content: outdent`
          You are a news deduplication assistant. Determine if a given news story is a duplicate of any stories in a provided list.
          Stories are considered duplicates if theay are about the same event or topic, even if they are worded differently.
          The stories will end up in a news aggregator, and we don't want to show users highly related stories.
        `
      },
      {
        role: "user",
        content: outdent`
          Is this story a duplicate of any in the list below?
          
          Query story: "${titleQuery}"
          
          Similar stories:
          ${similarTitles.join('\n')}
        `
      }
    ],
    text: {
      format: zodTextFormat(DuplicateCheck, "duplicate_check"),
    },
  });

  if (response.output_parsed == null) {
    console.error("Failed to parse LLM response:", response);
    throw new Error("LLM response parsing error");
  }
  
  return response.output_parsed.is_duplicate;
}

export async function isDuplicate(titleQuery: string, websetId: string, embedding: number[]): Promise<boolean> {
  const webset = await prisma.webset.findUnique({ where: { websetId: websetId } });
  if (!webset) {
    console.error(`Webset ${websetId} not found`);
    return false;
  }

  const results = await getSimilarItems(embedding, websetId, 10);

  if (results.length === 0) {
    return false;
  }

  const similarTitles = results.map(item => item.title).filter(Boolean) as string[];
  return await checkSemanticDuplicate(titleQuery, similarTitles);
}
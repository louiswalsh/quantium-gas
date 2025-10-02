'use client';

import { WebsetItem } from '@prisma/client';
import { formatDistanceToNowStrict } from 'date-fns';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ImageIcon } from 'lucide-react';

function formatAuthor(author: string): string {
  let cleanAuthor = author;

  if (cleanAuthor.toLowerCase().startsWith('by ')) {
    cleanAuthor = cleanAuthor.substring(3);
  }

  const dashIndex = cleanAuthor.indexOf(' – ');
  if (dashIndex !== -1) {
    cleanAuthor = cleanAuthor.substring(0, dashIndex);
  } else {
    const regularDashIndex = cleanAuthor.indexOf(' - ');
    if (regularDashIndex !== -1) {
      cleanAuthor = cleanAuthor.substring(0, regularDashIndex);
    }
  }

  return cleanAuthor.trim();
}


interface WebsetItemsResponse {
  items: WebsetItem[];
  hasMore: boolean;
  page: number;
  limit: number;
}

export default function WebsetItems({ websetId, page = 1 }: { websetId: string, page?: number }) {
  const [data, setData] = useState<WebsetItemsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set());

  useEffect(() => {
    async function fetchItems() {
      try {
        setLoading(true);
        const response = await fetch(`/api/websets/${websetId}/items?page=${page}`);
        if (!response.ok) {
          throw new Error('Failed to fetch items');
        }
        const result = await response.json();
        setData(result);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
        setData(null);
      } finally {
        setLoading(false);
      }
    }

    if (websetId) {
      fetchItems();
    }
  }, [websetId, page]);

  if (loading) {
    return null;
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="text-red-500 mt-4">Error: {error}</div>
      </div>
    );
  }

  if (!data || data.items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto">
        <p className="text-gray-500 mt-4">No items found for this webset.</p>
      </div>
    );
  }

  const { items, hasMore } = data;

  const handleImageError = (itemId: string) => {
    setFailedImages(prev => new Set(prev).add(itemId));
  };

  return (
    <div className="max-w-4xl mx-auto mt-4">
      <div className="space-y-3">
        {items.map((item, index) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex gap-4 p-4 bg-gray-800 border border-gray-700 rounded-xl hover:bg-gray-750 hover:border-gray-600 transition-all cursor-pointer group animate-fade-in"
            style={{
              animationDelay: `${index * 50}ms`,
              animationFillMode: 'both'
            }}
          >
            {/* Text content on the left */}
            <div className="flex-1 min-w-0 flex flex-col justify-between">
              <div>
                <h3 className="font-medium text-base mb-1 line-clamp-2 text-gray-100 group-hover:text-blue-400 transition-colors">
                  {item.title || 'Untitled'}
                </h3>

                {item.description && (
                  <p className="text-sm text-gray-400 line-clamp-1">
                    {item.description}
                  </p>
                )}

                {/* Enrichments */}
                {item.enrichments && Array.isArray(item.enrichments) && (() => {
                  const completedEnrichments = item.enrichments.filter(
                    (e: any) => e.status === 'completed' && e.result
                  );

                  if (completedEnrichments.length === 0) return null;

                  return (
                    <div className="mt-2 flex gap-3">
                      <div className="w-1 bg-gray-600 rounded-full flex-shrink-0"></div>
                      <div>
                        <div className="text-xs font-medium text-gray-300 mb-1">Enrichments</div>
                        <ul className="space-y-1 text-xs text-gray-400 list-disc pl-4">
                          {completedEnrichments.map((enrichment: any, idx: number) => {
                          const value = Array.isArray(enrichment.result)
                            ? enrichment.result[0]
                            : enrichment.result;

                          if (enrichment.format === 'options') {
                            return (
                              <li key={idx}>
                                <span className="font-medium text-gray-300">Sentiment:</span> {value}
                              </li>
                            );
                          } else {
                            return (
                              <li key={idx}>
                                {value}
                              </li>
                            );
                          }
                        })}
                        </ul>
                      </div>
                    </div>
                  );
                })()}
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-500 mt-2 text-gray-400">
                {/* {item.faviconUrl && (
                  <img
                    src={item.faviconUrl}
                    alt=""
                    className="w-4 h-4 rounded flex-shrink-0"
                  />
                )} */}
                {item.author && (
                  <span className="truncate max-w-[150px]">{formatAuthor(item.author)}</span>
                )}
                {item.author && item.publishedAt && <span>•</span>}
                {item.publishedAt && (
                  <time dateTime={new Date(item.publishedAt).toISOString()} className="whitespace-nowrap">
                    {formatDistanceToNowStrict(new Date(item.publishedAt), { addSuffix: true })}
                  </time>
                )}
              </div>
            </div>

            {/* Image on the right */}
            {item.imageUrl && !failedImages.has(item.id) ? (
              <div
                className="relative w-28 h-20 flex-shrink-0 bg-gray-800 rounded-xl overflow-hidden self-center"
              >
                <Image
                  src={item.imageUrl}
                  alt={item.title || 'Article image'}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 112px, 224px"
                  priority={index < 5}
                  onError={() => handleImageError(item.id)}
                />
              </div>
            ) : (
              <div className="w-28 h-20 flex-shrink-0 rounded-xl bg-gray-800 flex items-center justify-center text-gray-600 self-center">
                <ImageIcon className="w-8 h-8" />
              </div>
            )}
          </a>
        ))}
      </div>
      
      {/* More button - only show if we have the full page of items and there are more */}
      {items.length === data.limit && hasMore && (
        <div className="my-4 text-center">
          <Link
            href={`/?websetId=${websetId}&page=${page + 1}`}
            className="text-gray-300 hover:text-blue-400 transition-colors"
          >
            More
          </Link>
        </div>
      )}
    </div>
  );
}
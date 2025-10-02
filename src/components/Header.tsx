'use client';

import Link from 'next/link';
import { Webset } from '@prisma/client';
import { useState } from 'react';
import { Info, X } from 'lucide-react';

interface HeaderProps {
  websets?: Webset[];
  selectedWebsetId?: string;
}

export default function Header({ websets = [], selectedWebsetId }: HeaderProps) {
  const [isAboutOpen, setIsAboutOpen] = useState(false);

  return (
    <>
      <div className="border-b border-gray-700">
        <div className="max-w-4xl mx-auto py-4">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-medium text-white">
              Quantium Gas
            </h2>
            {websets.length > 0 && (
              <div className="flex flex-col items-end gap-2">
                <div className="flex border border-gray-700 rounded-xl overflow-hidden">
                  {websets.map((webset, index) => (
                    <Link
                      key={webset.id}
                      href={`/?websetId=${webset.websetId}`}
                      className={`flex-shrink-0 px-4 py-1.5 text-sm transition-colors cursor-pointer ${
                        selectedWebsetId === webset.websetId
                          ? 'bg-blue-700 text-white font-medium'
                          : 'hover:bg-gray-700 text-gray-300'
                      } ${index > 0 ? 'border-l border-gray-700' : ''}`}
                    >
                      {webset.name}
                    </Link>
                  ))}
                </div>
                <button
                  onClick={() => setIsAboutOpen(true)}
                  className="px-3 py-1 text-xs bg-gray-700 border border-gray-600 text-gray-300 hover:bg-gray-600 hover:text-white transition-colors rounded-xl flex items-center gap-1.5"
                >
                  <Info size={12} />
                  About this project
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* About Modal */}
      {isAboutOpen && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50 p-6 bg-black bg-opacity-50"
          onClick={() => setIsAboutOpen(false)}
        >
          <div
            className="bg-gray-800 border border-gray-700 rounded-xl max-w-2xl w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-medium text-white">About this project</h3>
              <button
                onClick={() => setIsAboutOpen(false)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4 text-gray-300">
              <div>
                <h4 className="font-medium text-white mb-2">Update Frequency</h4>
                <p className="text-sm">Websets update every 24 hours (daily cadence at midnight UTC)</p>
              </div>

              <div>
                <h4 className="font-medium text-white mb-2">Enrichments:</h4>
                <ul className="text-sm space-y-1 list-disc pl-5">
                  <li>One sentence summary of the article</li>
                  <li>Key companies mentioned in the article</li>
                  <li>Sentiment analysis (positive, negative, or neutral)</li>
                </ul>
              </div>

              <div>
                <h4 className="font-medium text-white mb-2">Data Sources</h4>
                <p className="text-sm">
                  News articles about gas and oil industry developments in Australia and New Zealand,
                  collected and enriched using the Exa Websets API.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
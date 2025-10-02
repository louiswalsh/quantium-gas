'use client';

import Link from 'next/link';
import { Webset } from '@prisma/client';

interface WebsetNavProps {
  websets: Webset[];
  selectedWebsetId: string;
}

export default function WebsetNav({ websets, selectedWebsetId }: WebsetNavProps) {
  if (websets.length === 0) {
    return (
      <div className="max-w-4xl mx-auto py-4">
        <p className="text-gray-500">No websets found.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-4">
      <div className="flex gap-2 overflow-x-auto">
        {websets.map((webset) => (
          <Link
            key={webset.id}
            href={`/?websetId=${webset.websetId}`}
            className={`flex-shrink-0 px-3 py-1 rounded-full text-sm transition-colors cursor-pointer ${selectedWebsetId === webset.websetId
              ? 'bg-blue-500 text-white font-bold'
              : 'hover:border-gray-300 border border-secondary-default'
              }`}
          >
            {webset.name}
          </Link>
        ))}
      </div>
    </div>
  );
}
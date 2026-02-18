"use client";

import { useState } from "react";

interface RecentPublicationCardProps {
  title: string;
  authors: string[];
  abstract: string | null;
}

export default function RecentPublicationCard({
  title,
  authors,
  abstract,
}: RecentPublicationCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const hasAbstract = abstract && abstract.trim().length > 0;

  return (
    <div
      className="flex-1 min-w-0 max-w-5xl rounded-lg border border-border bg-card p-4 transition-all duration-300 hover:shadow-md hover:border-primary/50"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <h3 className="text-base font-semibold text-foreground mb-1 line-clamp-2">
        {title}
      </h3>
      <p className="text-xs text-muted-foreground">
        {authors.join(", ")}
      </p>
      {hasAbstract && (
        <div
          className="grid transition-[grid-template-rows] duration-300 ease-out"
          style={{ gridTemplateRows: isHovered ? "1fr" : "0fr" }}
        >
          <div className="overflow-hidden">
            <p className="text-sm text-muted-foreground mt-3 pt-3 border-t border-border min-h-0 max-h-48 overflow-y-auto">
              {abstract}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

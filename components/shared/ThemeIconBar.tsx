"use client";

import { useState } from "react";

interface Theme {
  id: string;
  name: string;
  icon: string | null;
  description: string | null;
}

interface ThemeIconBarProps {
  themes: Theme[];
}

export default function ThemeIconBar({ themes }: ThemeIconBarProps) {
  // Filter to only show themes with images (URLs or local paths, not emojis)
  const imageThemes = themes.filter(
    (theme) => theme.icon && (theme.icon.startsWith("http") || theme.icon.startsWith("/"))
  );

  // Select first theme by default
  const [selectedId, setSelectedId] = useState<string | null>(
    imageThemes.length > 0 ? imageThemes[0].id : null
  );

  const selectedTheme = imageThemes.find((theme) => theme.id === selectedId);

  if (imageThemes.length === 0) {
    return (
      <p className="text-muted-foreground text-center py-8">
        No research areas with images available yet.
      </p>
    );
  }

  return (
    <div className="space-y-8">
      {/* Icon Bar - horizontally scrollable on mobile, extra padding to avoid cut-off */}
      <div className="flex overflow-x-auto overflow-y-visible justify-start md:justify-center gap-6 md:gap-8 py-4 pb-2 -mx-4 px-4 md:mx-0 md:px-0 snap-x snap-mandatory [scrollbar-width:thin]">
        {imageThemes.map((theme) => (
          <button
            key={theme.id}
            onClick={() => setSelectedId(theme.id)}
            className="group flex flex-col items-center gap-3 transition-all duration-300 flex-shrink-0 snap-center"
            aria-label={`Select ${theme.name}`}
          >
            {/* Icon Container */}
            <div
              className={`
                relative w-20 h-20 md:w-24 md:h-24 rounded-2xl overflow-hidden
                border-2 transition-all duration-300
                ${
                  selectedId === theme.id
                    ? "border-[#9b9443] ring-4 ring-[#9b9443]/20 scale-110"
                    : "border-border group-hover:border-[#9b9443]/60 group-hover:scale-105"
                }
                bg-white
              `}
            >
              <img
                src={theme.icon!}
                alt={theme.name}
                className="absolute inset-0 w-full h-full object-cover"
                loading="eager"
                decoding="async"
              />
            </div>

            {/* Theme Name */}
            <span
              className={`
                text-sm md:text-base font-medium text-center max-w-[120px]
                transition-colors duration-300
                ${
                  selectedId === theme.id
                    ? "text-[#9b9443] font-semibold"
                    : "text-foreground group-hover:text-[#9b9443]"
                }
              `}
            >
              {theme.name}
            </span>
          </button>
        ))}
      </div>

      {/* Scrollable card under selected row - smooth transition, scrollable content */}
      <div
        className="mx-auto max-w-3xl min-h-[220px] max-h-[320px] overflow-y-auto rounded-xl bg-muted/30 p-6 md:p-8 border border-border/50 flex flex-col justify-center transition-all duration-300 ease-out [scrollbar-width:thin]"
        key={selectedTheme?.id ?? "none"}
      >
        {selectedTheme ? (
          <>
            <h3 className="text-lg font-semibold mb-3 text-[#9b9443]">
              {selectedTheme.name}
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              {selectedTheme.description || ""}
            </p>
          </>
        ) : (
          <p className="text-muted-foreground text-center">Select a theme above</p>
        )}
      </div>
    </div>
  );
}

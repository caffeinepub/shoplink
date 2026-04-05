import { Platform } from "../backend";

const PLATFORM_CONFIG = {
  [Platform.flipkart]: { label: "Flipkart", bg: "#2874f0" },
  [Platform.amazon]: { label: "Amazon", bg: "#ff9900" },
  [Platform.meesho]: { label: "Meesho", bg: "#f43397" },
};

export function PlatformBadge({ platform }: { platform: Platform }) {
  const config = PLATFORM_CONFIG[platform];
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded-full text-white text-xs font-semibold"
      style={{ backgroundColor: config.bg }}
    >
      {config.label}
    </span>
  );
}

export function getPlatformColor(platform: Platform): string {
  return PLATFORM_CONFIG[platform].bg;
}

export function getPlatformLabel(platform: Platform): string {
  return PLATFORM_CONFIG[platform].label;
}

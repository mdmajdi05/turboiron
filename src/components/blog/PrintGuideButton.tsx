"use client";

import { Icon } from "@/components/ui/Icon";

export function PrintGuideButton() {
  return (
    <button className="guide-print-button" type="button" onClick={() => window.print()}>
      <Icon name="file-text" size={16} />
      <span>Print / Save PDF</span>
    </button>
  );
}

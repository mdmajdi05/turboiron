"use client";
import { useState } from "react";
import type { FAQ } from "@/types";
import { Icon } from "@/components/ui/Icon";

export function FaqAccordion({ items, idPrefix = "faq" }: { items: FAQ[]; idPrefix?: string }) {
  const [openIndex, setOpenIndex] = useState(0);
  return (
    <div className="faq-list">
      {items.map((item, index) => {
        const open = index === openIndex;
        const panelId = `${idPrefix}-answer-${index}`;
        return (
          <div className={`faq-item ${open ? "is-open" : ""}`} key={`${item.question}-${index}`}>
            <h3>
              <button
                type="button"
                className="faq-trigger"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenIndex(open ? -1 : index)}
              >
                <span className="faq-trigger-left">
                  <span className="faq-num">{String(index + 1).padStart(2, "0")}</span>
                  <span className="faq-question-text">{item.question}</span>
                </span>
                <span className="faq-toggle-icon" aria-hidden="true">
                  <Icon name={open ? "minus" : "plus"} size={16} />
                </span>
              </button>
            </h3>
            {open && <div className="faq-answer" id={panelId}>{item.answer}</div>}
          </div>
        );
      })}
    </div>
  );
}

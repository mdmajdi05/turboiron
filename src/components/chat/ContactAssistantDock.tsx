"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useQuote } from "@/components/enquiry/QuoteProvider";
import { Icon } from "@/components/ui/Icon";
import type { ChatQuickAction } from "@/types";

type ContactDetails = { phone: string; salesEmail: string; generalEmail: string; whatsappUrl: string; address: string };
type ChatMessage = { role: "user" | "assistant"; text: string; sources?: { label: string; href: string }[]; rfqEntityId?: string; rfqBrand?: string };
const greeting = "Hello! Welcome to TurboIron I am the parts assistant. How can I help you today?";

function RobotAvatarIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <line x1="16" y1="3" x2="16" y2="7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="16" cy="3" r="2" fill="#60a5fa" />
      <rect x="6" y="7" width="20" height="17" rx="6" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="2" />
      <rect x="9.5" y="12" width="13" height="6.5" rx="3" fill="#0a1b36" />
      <circle cx="13" cy="15.2" r="1.4" fill="#60a5fa" />
      <circle cx="19" cy="15.2" r="1.4" fill="#60a5fa" />
      <path d="M12.5 21H19.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M4 13.5V17.5M28 13.5V17.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function ContactAssistantDock({ contacts, quickActions }: { contacts: ContactDetails; quickActions: ChatQuickAction[] }) {
  const { isOpen: quoteOpen, openQuote } = useQuote();
  const [chatOpen, setChatOpen] = useState(false);
  const [dialOpen, setDialOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);
  const dialRef = useRef<HTMLDivElement>(null);
  const contactButtonRef = useRef<HTMLButtonElement>(null);
  const chatButtonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const chatRequestRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!chatOpen && !dialOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (chatOpen) { setChatOpen(false); chatButtonRef.current?.focus(); }
        else if (dialOpen) { setDialOpen(false); contactButtonRef.current?.focus(); }
      }
      if (event.key === "Tab") {
        const container = chatOpen ? panelRef.current : dialOpen ? dialRef.current : null;
        if (!container) return;
        const nodes = container.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), a[href]');
        const first = nodes[0], last = nodes[nodes.length - 1];
        if (first && last && event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (first && last && !event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [chatOpen, dialOpen]);
  useEffect(() => { if (chatOpen) inputRef.current?.focus(); }, [chatOpen]);
  useEffect(() => { if (dialOpen) dialRef.current?.querySelector<HTMLElement>('a[href], button:not([disabled])')?.focus(); }, [dialOpen]);

  if (quoteOpen) return null;

  function addAssistantMessage(text: string, sources?: { label: string; href: string }[]) {
    setMessages((current) => [...current, { role: "assistant", text, sources }]);
  }
  function quickAction(actionId: string) {
    setError("");
    if (actionId === "search-parts") {
      window.location.href = "/parts#catalog-search";
      return;
    }
    if (actionId === "request-quote") {
      setChatOpen(false);
      openQuote();
      return;
    }
    if (actionId === "contact-info") {
      addAssistantMessage(`TurboIron contact details:\nAddress: ${contacts.address}\nPhone: ${contacts.phone}\nSales: ${contacts.salesEmail}\nGeneral: ${contacts.generalEmail}`, [{ label: "Open contact page", href: "/contact" }]);
      return;
    }
    if (actionId === "documentation") {
      addAssistantMessage("You can request a Certificate of Conformity (CoC), release certificate or inspection documentation. Document availability and applicability are confirmed by quote.", [{ label: "Request documentation with a quote", href: "/contact" }]);
      return;
    }
    if (actionId === "shipping-info") {
      addAssistantMessage("Shipping is coordinated from Houston, TX. Add your destination and packing or export-document requirements to your request; arrangements and applicable documents are confirmed by quote.", [{ label: "Contact TurboIron", href: "/contact" }]);
      return;
    }
    if (actionId === "urgent-requirement") {
      setChatOpen(false);
      openQuote({ urgent: true, message: "Urgent requirement" });
    }
  }

  async function sendMessage(event?: FormEvent<HTMLFormElement>, value?: string) {
    event?.preventDefault();
    const text = (value ?? draft).replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, 500);
    if (!text || typing) return;
    chatRequestRef.current?.abort();
    const controller = new AbortController();
    chatRequestRef.current = controller;
    setMessages((current) => [...current, { role: "user", text }]);
    setDraft(""); setTyping(true); setError("");
    try {
      const response = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: text }), signal: controller.signal });
      const data = await response.json();
      if (!response.ok) throw new Error("Chat request failed");
      setMessages((current) => [...current, { role: "assistant", text: data.answer, sources: data.sources ?? [], rfqEntityId: data.rfqEntityId, rfqBrand: data.rfqBrand }]);
    } catch (requestError) {
      if (requestError instanceof DOMException && requestError.name === "AbortError") return;
      setError("The assistant is unavailable right now. Use Request Quote for a part-specific enquiry.");
    } finally {
      if (chatRequestRef.current === controller) {
        chatRequestRef.current = null;
        setTyping(false);
      }
    }
  }

  function refreshChat() {
    chatRequestRef.current?.abort();
    chatRequestRef.current = null;
    setMessages([]);
    setDraft("");
    setTyping(false);
    setError("");
    inputRef.current?.focus();
  }

  const currentPageText = typeof document !== "undefined" ? document.title : "the catalogue";
  const whatsappHref = `${contacts.whatsappUrl}?text=${encodeURIComponent(`Hello TurboIron, I would like to ask about ${currentPageText}`)}`;

  return <div className="assistant-dock">
    {!chatOpen && <div className="contact-speed-dial-wrap">
      {dialOpen && <div className="speed-dial" role="menu" aria-label="Contact options" ref={dialRef}>
        <a role="menuitem" href={whatsappHref} target="_blank" rel="noreferrer"><Icon name="message-circle"/>WhatsApp</a>
        <a role="menuitem" href={`tel:${contacts.phone.replace(/[^+0-9]/g, "")}`}><Icon name="phone"/>Call</a>
        <a role="menuitem" href={`mailto:${contacts.salesEmail}`}><Icon name="mail"/>Email</a>
        <button role="menuitem" type="button" onClick={() => { setDialOpen(false); openQuote(); }}><Icon name="file-check"/>Request Quote</button>
        <button role="menuitem" className="speed-dial-close" type="button" onClick={() => setDialOpen(false)}>Close</button>
      </div>}
      <button ref={contactButtonRef} className={`dock-contact-button dock-contact-improved ${dialOpen ? "is-open" : ""}`} type="button" aria-expanded={dialOpen} aria-label="Open contact options" onClick={() => setDialOpen((value) => !value)}>
        <Icon name={dialOpen ? "x" : "phone"} size={20}/>
        {!dialOpen && <span className="dock-contact-label">Contact</span>}
      </button>
    </div>}
    {chatOpen && <section className="chat-panel chat-panel-redesign" aria-label="TurboIron parts assistant" aria-modal="false" ref={panelRef}>
      <header className="chat-header chat-header-redesign">
        <div className="chat-avatar chat-avatar-robot"><RobotAvatarIcon size={24}/></div>
        <div className="chat-header-info">
          <strong>TurboIron AI Assistant</strong>
          <span><em className="chat-online-dot" /> Online · Parts &amp; RFQ Desk</span>
        </div>
        <div className="chat-header-actions"><button className="icon-button chat-refresh-button" type="button" aria-label="Refresh chat" title="Refresh chat" onClick={refreshChat}><Icon name="refresh" size={16}/></button><button className="icon-button" type="button" aria-label="Close assistant" onClick={() => setChatOpen(false)}><Icon name="x" size={18}/></button></div>
      </header>
      <div className="chat-messages" aria-live="polite">
        <div className="chat-welcome"><p>{greeting}</p><div className="chat-quick-actions" aria-label="Quick actions">{quickActions.map((action) => <button type="button" key={action.id} onClick={() => quickAction(action.id)}>{action.label}</button>)}</div></div>
        {messages.map((message, index) => <div key={`${message.role}-${index}`} className={`chat-message ${message.role}`}>
          <p>{message.text}</p>
          {message.sources?.length ? <div className="chat-sources">{message.sources.slice(0,3).map((source) => <a key={source.href} href={source.href}>{source.label}<Icon name="arrow-up-right" size={13}/></a>)}</div> : null}
          {message.rfqEntityId && <button type="button" className="button button-primary button-small" onClick={() => { setChatOpen(false); openQuote({ entityId: message.rfqEntityId, brand: message.rfqBrand }); }}>Request Quote<Icon name="arrow-right" size={14}/></button>}
        </div>)}
        {typing && <div className="chat-message assistant typing-indicator"><span/><span/><span/><em>Checking part references</em></div>}
        {error && <p className="chat-error" role="alert">{error}</p>}
      </div>
      <form className="chat-input-row" onSubmit={(event) => sendMessage(event)}><input ref={inputRef} value={draft} onChange={(event) => setDraft(event.target.value.replace(/[\u0000-\u001F\u007F]/g, "").slice(0,500))} placeholder="Ask about a part, brand, or how to quote..." maxLength={500} aria-label="Ask the TurboIron parts assistant"/><button type="submit" aria-label="Send message" disabled={!draft.trim() || typing}><Icon name="send" size={18}/></button></form>
      <div className="chat-disclaimer">Pricing, stock, fitment and lead time are confirmed by quote.</div>
    </section>}
    <button ref={chatButtonRef} className="dock-chat-button dock-robot-btn" type="button" aria-label={chatOpen ? "Close assistant" : "Open parts assistant"} aria-expanded={chatOpen} onClick={() => { setChatOpen((value) => !value); setDialOpen(false); }}>
      {chatOpen ? <Icon name="x" size={22}/> : <RobotAvatarIcon size={26}/>}
    </button>
    {!chatOpen && <span className="dock-chat-tooltip">AI Parts Assistant</span>}
  </div>;
}

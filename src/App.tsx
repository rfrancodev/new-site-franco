import React, { useCallback, useEffect, useRef, useState } from "react";
import { LucideIcon } from "./components/LucideIcon";
import { PipelineVivo } from "./components/PipelineVivo";
import content from "./content/content.json";

const WHATSAPP_URL = `https://wa.me/${content.site.whatsappNumber}?text=${encodeURIComponent(
  content.site.whatsappDefaultMessage
)}`;

const SECTIONS = [
  { id: "inicio", label: "Início" },
  { id: "solucoes", label: "Soluções" },
  { id: "como-funciona", label: "Como funciona" },
  { id: "resultados", label: "Resultados" },
  { id: "sobre", label: "Sobre" },
  { id: "duvidas", label: "Dúvidas" },
  { id: "contato", label: "Contato" },
];

const SOLUTIONS = [
  {
    icon: "Sparkles",
    title: "IA aplicada",
    description: "IA trabalhando no atendimento e nas tarefas do dia a dia.",
    gain: "Para quem quer mais horas no dia.",
  },
  {
    icon: "LayoutGrid",
    title: "Sistema web",
    description: "Sistema sob medida para organizar sua operação num lugar só.",
    gain: "Para quem quer ganhar tempo.",
  },
  {
    icon: "MessageSquare",
    title: "Automação e WhatsApp",
    description: "Atendimento e tarefas repetitivas rodando sem você parar.",
    gain: "Para quem quer vender mais.",
  },
  {
    icon: "BarChart3",
    title: "BI e dashboards",
    description: "Indicadores da empresa numa tela, sem depender de planilha solta.",
    gain: "Para quem quer tomar decisão certa.",
  },
  {
    icon: "Globe",
    title: "Criação de sites",
    description: "Site profissional com prévia gratuita e entrega rápida após a confirmação.",
    gain: "Para quem quer ser encontrado e chamado.",
  },
  {
    icon: "Nfc",
    title: "Cartão NFC",
    description: "Encostou o celular, caiu na avaliação do Google. Envio para todo o Brasil.",
    gain: "Pedir pelo WhatsApp →",
    href: WHATSAPP_URL,
  },
];

const STEPS = [
  { title: "Diagnóstico", description: "Analiso sua operação e elimino o gargalo." },
  { title: "Implantação", description: "Aplico automação para gerar escala." },
  { title: "Resultado", description: "Você acompanha o resultado, sem esforço." },
];

const RESULTS = [
  { icon: "Globe", title: "Site", description: "Cliente te encontra no Google e chama no WhatsApp." },
  { icon: "MessageSquare", title: "Automação", description: "Resposta na hora, você assume quando quiser." },
  { icon: "BarChart3", title: "Painel de indicadores", description: "Decisão com número na tela, sem planilha solta." },
  { icon: "LayoutGrid", title: "Sistema sob medida", description: "Processo organizado, tarefa repetitiva fora da sua mão." },
];

const FAQ_ITEMS = [
  {
    question: "Quanto custa?",
    answer:
      "Custa menos do que perder tempo, cliente e oportunidade todo mês no manual. Site com prévia gratuita, sem compromisso. Sistemas e automação: orçamento fechado depois do diagnóstico, sem surpresa.",
  },
  {
    question: "Como o cartão NFC ajuda meu negócio?",
    answer:
      "É o jeito mais fácil de transformar cliente satisfeito em avaliação no Google. Mais avaliações, mais confiança em quem procura, e seu negócio aparece mais nas buscas.",
  },
  {
    question: "Em quanto tempo meu site fica pronto?",
    answer:
      "Depois da confirmação, a entrega é em 24 horas. Você aprova a prévia gratuita, eu publico no seu domínio e entrego pronto para divulgar no Instagram, no Google e no WhatsApp.",
  },
  {
    question: "Além de site, o que você faz?",
    answer:
      "Sistemas web sob medida, automação de processos e de WhatsApp, dashboards de BI e IA aplicada ao atendimento e à operação. A ideia é a mesma: sua empresa no automático.",
  },
  {
    question: "Como começo?",
    answer:
      "Me chama no WhatsApp ou responda o contato em poucos cliques aqui do site. Eu mesmo retorno, sem robô de vendas.",
  },
];

const SERVICE_OPTIONS = [
  "Site",
  "Automação e WhatsApp",
  "Sistema sob medida",
  "BI e dashboards",
  "Cartão NFC",
  "Outro",
];

function Reveal({
  index,
  children,
  className = "",
  as: Tag = "div",
}: {
  index: number;
  children: React.ReactNode;
  className?: string;
  as?: any;
  key?: React.Key;
}) {
  return (
    <Tag className={`reveal ${className}`} style={{ "--d": `${Math.min(index, 6) * 120}ms` } as React.CSSProperties}>
      {children}
    </Tag>
  );
}

function Carousel({
  children,
  label,
}: {
  children: React.ReactNode[];
  label: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeDot, setActiveDot] = useState(0);

  const onScroll = () => {
    const el = trackRef.current;
    if (!el || el.children.length === 0) return;
    const card = el.children[0] as HTMLElement;
    const step = card.offsetWidth + 16;
    setActiveDot(Math.max(0, Math.min(children.length - 1, Math.round(el.scrollLeft / step))));
  };

  const goTo = (i: number) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.children[i] as HTMLElement | undefined;
    if (card) el.scrollTo({ left: card.offsetLeft - el.offsetLeft, behavior: "smooth" });
  };

  return (
    <div className="carousel-wrap">
      <div ref={trackRef} className="carousel" onScroll={onScroll} aria-label={label}>
        {children}
      </div>
      <div className="carousel-dots" aria-label={`Posição em ${label}`}>
        {children.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Ir para o card ${i + 1} de ${label}`}
            aria-current={activeDot === i}
            className={activeDot === i ? "dot active" : "dot"}
            onClick={() => goTo(i)}
          />
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState(1);
  const [menuOpen, setMenuOpen] = useState(false);
  const [enhanced, setEnhanced] = useState(false);
  const scrollerRef = useRef<HTMLElement>(null);
  const activeRef = useRef(0);

  useEffect(() => {
    setEnhanced(true);
    const root = scrollerRef.current;
    if (!root) return;
    const panels = Array.from(root.querySelectorAll<HTMLElement>("[data-panel]"));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.55) {
            const idx = Number((entry.target as HTMLElement).dataset.panel);
            if (idx !== activeRef.current) {
              setDirection(idx > activeRef.current ? 1 : -1);
              activeRef.current = idx;
              setActive(idx);
            }
          }
        }
      },
      { root, threshold: [0.55, 0.75] }
    );
    panels.forEach((p) => observer.observe(p as unknown as Element));
    return () => observer.disconnect();
  }, []);

  const goTo = useCallback((idx: number) => {
    const root = scrollerRef.current;
    const panel = root?.querySelector<HTMLElement>(`[data-panel="${idx}"]`);
    setMenuOpen(false);
    panel?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <div className={`app ${enhanced ? "enhanced" : ""}`}>
      <div
        className="glow"
        aria-hidden="true"
        style={{
          transform: `translate(${[-30, 45, -45, 35, -20, 50, 0][active]}vw, ${[-25, -10, 15, -20, 10, -15, 20][active]}vh)`,
        }}
      />

      <header className="header">
        <button type="button" className="brand" onClick={() => goTo(0)} aria-label="Rafael Franco, voltar ao início">
          <img src="/logo-640.jpg" alt="" width={38} height={38} />
          <span>Rafael Franco</span>
        </button>
        <div className="header-actions">
          <a className="header-cta" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
            <LucideIcon name="MessageSquare" size={16} />
            <span>WhatsApp</span>
          </a>
          <button
            type="button"
            className="menu-button"
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <LucideIcon name={menuOpen ? "X" : "Menu"} size={20} />
          </button>
        </div>
      </header>

      {menuOpen && (
        <nav className="menu" aria-label="Seções do site">
          {SECTIONS.map((section, i) => (
            <button
              key={section.id}
              type="button"
              className={active === i ? "menu-item active" : "menu-item"}
              onClick={() => goTo(i)}
            >
              <span className="menu-number">{String(i + 1).padStart(2, "0")}</span>
              {section.label}
            </button>
          ))}
        </nav>
      )}

      <main ref={scrollerRef} className="scroller">
        {/* 1 — Início */}
        <section id="inicio" data-panel={0} className={`panel ${active === 0 ? "active" : ""}`} aria-label="Início">
          <div className="panel-inner hero">
            <div className="hero-copy">
            <Reveal index={0} as="h1" className="hero-title">
              <span className="hero-line">Sua empresa</span>
              <span className="hero-line accent">no automático,</span>
              <span className="hero-line accent">com IA.</span>
            </Reveal>
            <Reveal index={1} as="p" className="hero-subtitle">
              Sistemas e automação sob medida para o seu negócio.
            </Reveal>
            <Reveal index={2} className="hero-actions">
              <a className="button button-whatsapp" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                <LucideIcon name="MessageSquare" size={19} />
                Falar no WhatsApp
              </a>
              <button type="button" className="button button-outline" onClick={() => goTo(1)}>
                Ver soluções
              </button>
            </Reveal>
            </div>
            <PipelineVivo active={active === 0} />
          </div>
        </section>

        {/* 2 — Soluções */}
        <section id="solucoes" data-panel={1} className={`panel ${active === 1 ? "active" : ""}`} aria-label="Soluções">
          <div className="panel-inner solutions-inner">
            <Reveal index={0} as="p" className="eyebrow">Soluções</Reveal>
            <Reveal index={1} as="h2" className="panel-title">
              Seu problema, <span className="accent">resolvido.</span>
            </Reveal>
            <Reveal index={2}>
              <Carousel label="Soluções">
                {SOLUTIONS.map((item) => (
                  <article key={item.title} className="card solution-card">
                    <span className="card-icon">
                      <LucideIcon name={item.icon} size={24} />
                    </span>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    {item.href ? (
                      <a className="card-gain card-link" href={item.href} target="_blank" rel="noopener noreferrer">
                        {item.gain}
                      </a>
                    ) : (
                      <p className="card-gain">{item.gain}</p>
                    )}
                  </article>
                ))}
              </Carousel>
            </Reveal>
          </div>
        </section>

        {/* 3 — Como funciona */}
        <section id="como-funciona" data-panel={2} className={`panel ${active === 2 ? "active" : ""}`} aria-label="Como funciona">
          <div className="panel-inner">
            <Reveal index={0} as="p" className="eyebrow">Como funciona</Reveal>
            <Reveal index={1} as="h2" className="panel-title">
              Diagnóstico preciso, <span className="accent">entrega rápida.</span>
            </Reveal>
            <div className="steps">
              {STEPS.map((step, i) => (
                <Reveal key={step.title} index={2 + i} className="card step-card">
                  <span className="step-number">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </div>
                </Reveal>
              ))}
            </div>
            <Reveal index={5} as="p" className="panel-note">
              Passos/MG e região: contato direto.
              <br />
              Resto do Brasil: remoto.
            </Reveal>
          </div>
        </section>

        {/* 4 — Resultados */}
        <section id="resultados" data-panel={3} className={`panel ${active === 3 ? "active" : ""}`} aria-label="Resultados">
          <div className="panel-inner results-inner">
            <Reveal index={0} as="p" className="eyebrow">Resultados</Reveal>
            <Reveal index={1} as="h2" className="panel-title">
              O que muda <span className="accent">na sua empresa.</span>
            </Reveal>
            <Reveal index={2}>
              <Carousel label="Resultados">
                {RESULTS.map((item) => (
                  <article key={item.title} className="card result-card">
                    <span className="card-icon">
                      <LucideIcon name={item.icon} size={24} />
                    </span>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </article>
                ))}
              </Carousel>
            </Reveal>
          </div>
        </section>

        {/* 5 — Sobre */}
        <section id="sobre" data-panel={4} className={`panel about-panel ${active === 4 ? "active" : ""}`} aria-label="Sobre">
          <div className="about-media" aria-hidden="true">
            <img src="/images/sobre.jpg" alt="" loading="lazy" decoding="async" />
          </div>
          <div className="panel-inner about">
            <div className="about-heading">
              <Reveal index={0} as="p" className="eyebrow">Sobre</Reveal>
              <Reveal index={1} as="h2" className="panel-title about-title">
                Você fala diretamente com <span className="accent">quem faz.</span>
              </Reveal>
            </div>
            <div className="about-body">
              <div className="about-text">
                <Reveal index={3} as="h3" className="about-name">Rafael Franco</Reveal>
                <ul className="proofs">
                  {[
                    "Analista de sistemas, formado em ADS",
                    "Operação industrial e BI na prática",
                    "Sistemas em produção, usados de verdade",
                  ].map((proof, i) => (
                    <Reveal key={proof} index={4 + i} as="li">
                      <LucideIcon name="Check" size={17} />
                      <span>{proof}</span>
                    </Reveal>
                  ))}
                </ul>
                <Reveal index={7} className="about-links">
                  <a href="https://www.linkedin.com/in/rafa-franco" target="_blank" rel="noopener noreferrer">
                    LinkedIn →
                  </a>
                  <a href="https://www.instagram.com/rafafranco.ia" target="_blank" rel="noopener noreferrer">
                    Instagram →
                  </a>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        {/* 6 — Dúvidas */}
        <section id="duvidas" data-panel={5} className={`panel ${active === 5 ? "active" : ""}`} aria-label="Dúvidas">
          <div className="panel-inner faq-layout">
            <div className="faq-heading">
              <Reveal index={0} as="p" className="eyebrow">Dúvidas</Reveal>
              <Reveal index={1} as="h2" className="panel-title">
                Perguntas <span className="accent">diretas.</span>
              </Reveal>
            </div>
            <Reveal index={2} className="faq-column">
              <Faq />
            </Reveal>
          </div>
        </section>

        {/* 7 — Contato */}
        <section id="contato" data-panel={6} className={`panel ${active === 6 ? "active" : ""}`} aria-label="Contato">
          <div className="panel-inner contact">
            <div className="contact-copy">
            <Reveal index={0} as="p" className="eyebrow">Contato</Reveal>
            <Reveal index={1} as="h2" className="panel-title contact-title">
              <span className="hero-line">Sua empresa</span>
              <span className="hero-line accent">no automático,</span>
              <span className="hero-line accent">com IA.</span>
            </Reveal>
            <Reveal index={2} as="p" className="contact-subtitle">
              Controle e informação na sua mão, empresa no automático com segurança. Comece hoje.
            </Reveal>
            <Reveal index={3} className="contact-whatsapp-desktop">
              <a className="button button-whatsapp button-large" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                <LucideIcon name="MessageSquare" size={20} />
                Falar no WhatsApp
              </a>
            </Reveal>
            </div>
            <Reveal index={3} className="contact-form-column">
              <ContactForm />
            </Reveal>
            <Reveal index={4} className="contact-links">
              <a href="mailto:rfrancodev@gmail.com">rfrancodev@gmail.com</a>
              <a href="https://www.instagram.com/rafafranco.ia" target="_blank" rel="noopener noreferrer">Instagram</a>
              <a href="https://www.linkedin.com/in/rafa-franco" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            </Reveal>
            <Reveal index={5} as="p" className="copyright">
              © 2026 Rafael Franco. Todos os direitos reservados.
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="bottom-bar" aria-label="Navegação entre seções">
        <span className="counter" aria-label={`Seção ${active + 1} de 7`}>
          <span key={active} className={direction > 0 ? "counter-number slide-up" : "counter-number slide-down"}>
            {String(active + 1).padStart(2, "0")}
          </span>
          <span className="counter-total">/07</span>
        </span>
        <div className="segments">
          {SECTIONS.map((section, i) => (
            <button
              key={section.id}
              type="button"
              aria-label={`Ir para ${section.label}`}
              aria-current={active === i}
              className={`segment ${active === i ? "active" : ""} ${i < active ? "done" : ""}`}
              onClick={() => goTo(i)}
            >
              <span />
            </button>
          ))}
        </div>
        <button
          type="button"
          className="nav-back"
          aria-label="Seção anterior"
          disabled={active === 0}
          onClick={() => goTo(Math.max(0, active - 1))}
        >
          <LucideIcon name="ArrowLeft" size={18} />
        </button>
        {active < SECTIONS.length - 1 ? (
          <button type="button" className="nav-next" onClick={() => goTo(active + 1)}>
            <span>{SECTIONS[active + 1].label}</span>
            <LucideIcon name="ArrowDown" size={17} />
          </button>
        ) : (
          <a className="nav-next nav-whatsapp" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
            <span>WhatsApp</span>
            <LucideIcon name="MessageSquare" size={17} />
          </a>
        )}
      </footer>
    </div>
  );
}

function Faq() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="faq">
      {FAQ_ITEMS.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.question} className={`faq-item ${isOpen ? "open" : ""}`}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : i)}
            >
              <span>{item.question}</span>
              <span className="faq-chevron">
                <LucideIcon name="ChevronDown" size={19} />
              </span>
            </button>
            <div className="faq-answer" hidden={!isOpen}>
              <p>{item.answer}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ContactForm() {
  const [open, setOpen] = useState(() => typeof window !== "undefined" && window.innerWidth >= 1024);
  const [step, setStep] = useState(0);
  const [service, setService] = useState("");
  const [nameCompany, setNameCompany] = useState("");
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");

  const whatsappSummary = () => {
    const lines = [
      `Olá Rafael! Meu nome é ${nameCompany.trim()}.`,
      `Preciso de: ${service || "Solução Digital"}.`,
    ];
    if (message.trim()) lines.push(`Detalhe: ${message.trim()}`);
    return `https://wa.me/${content.site.whatsappNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
  };

  const next = () => {
    setError("");
    if (step === 1 && nameCompany.trim().length < 3) {
      setError("Me conta seu nome e o da empresa para eu saber com quem estou falando.");
      return;
    }
    if (step === 2) {
      const value = contact.trim();
      const digits = value.replace(/\D/g, "");
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      if (!isEmail && (digits.length < 10 || digits.length > 15)) {
        setError("Insira um WhatsApp válido com DDD ou um e-mail válido.");
        return;
      }
    }
    setStep((s) => Math.min(3, s + 1));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot) {
      setStatus("success");
      return;
    }
    setStatus("sending");
    setError("");
    const contactValue = contact.trim();
    const isEmail = contactValue.includes("@");
    // Mesmo payload/contrato do formulário anterior: Worker de notificação
    // como caminho principal e gravação paralela em /api/leads (D1).
    const payload = {
      id: `lead_${Date.now()}`,
      name: nameCompany.trim(),
      whatsapp: contactValue,
      phone: contactValue,
      company: "não informada",
      service,
      budget: "Não informado",
      email: isEmail ? contactValue : "",
      message: message.trim(),
      source: "Formulário do Site (francorafael.com) - fluxo em etapas",
    };
    try {
      const response = await fetch("https://site-webhook-processor.francorafael.workers.dev", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      let apiBaseUrl = import.meta.env.VITE_API_URL || "";
      const hostname = window.location.hostname;
      if (hostname !== "localhost" && hostname !== "127.0.0.1" && !hostname.includes("us-west2.run.app")) {
        apiBaseUrl = "";
      }
      fetch(`${apiBaseUrl}/api/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }).catch((err) => console.warn("Envio para D1 em segundo plano:", err));

      let success = false;
      let errorMsg = "";
      try {
        const result = await response.json();
        success = response.ok && result.success;
        if (!success) errorMsg = result.message || result.error || "";
      } catch {
        success = response.ok;
      }
      if (success) {
        setStatus("success");
      } else {
        setError(errorMsg || "Não foi possível enviar agora. Tente de novo ou fale pelo WhatsApp.");
        setStatus("error");
      }
    } catch {
      setError("Não foi possível conectar ao servidor. Verifique sua conexão ou fale pelo WhatsApp.");
      setStatus("error");
    }
  };

  if (!open) {
    return (
      <div className="contact-actions">
        <a className="button button-whatsapp button-large" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
          <LucideIcon name="MessageSquare" size={20} />
          Falar no WhatsApp
        </a>
        <button type="button" className="button button-outline button-large" onClick={() => setOpen(true)}>
          Contato em poucos cliques →
        </button>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div className="form-card form-success" role="status">
        <span className="success-icon">
          <LucideIcon name="Check" size={26} />
        </span>
        <h3>Recebido. Obrigado!</h3>
        <p>Eu mesmo retorno. Se quiser adiantar, já cai no meu WhatsApp com tudo preenchido.</p>
        <a className="button button-whatsapp" href={whatsappSummary()} target="_blank" rel="noopener noreferrer">
          <LucideIcon name="MessageSquare" size={18} />
          Falar no WhatsApp agora
        </a>
      </div>
    );
  }

  return (
    <form className="form-card" onSubmit={submit}>
      <input
        type="text"
        name="_honeypot"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        autoComplete="off"
        tabIndex={-1}
        aria-hidden="true"
        style={{ display: "none" }}
      />
      <div className="form-progress">
        <span>Passo {step + 1} de 4</span>
        <div className="form-progress-track">
          <div style={{ width: `${((step + 1) / 4) * 100}%` }} />
        </div>
      </div>

      {step === 0 && (
        <fieldset className="form-step">
          <legend>O que você quer resolver?</legend>
          <div className="option-grid">
            {SERVICE_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                className={`option ${service === option ? "selected" : ""}`}
                onClick={() => {
                  setService(option);
                  setError("");
                  setStep(1);
                }}
              >
                {option}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {step === 1 && (
        <div className="form-step">
          <label htmlFor="name-company">Seu nome e o da empresa</label>
          <input
            id="name-company"
            type="text"
            autoComplete="name"
            value={nameCompany}
            onChange={(e) => setNameCompany(e.target.value)}
            placeholder="Ex.: Maria, da Clínica Sorriso"
          />
        </div>
      )}

      {step === 2 && (
        <div className="form-step">
          <label htmlFor="contact-value">Seu WhatsApp ou e-mail</label>
          <input
            id="contact-value"
            type="text"
            autoComplete="tel"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="(DDD) 99999-9999 ou voce@empresa.com"
          />
        </div>
      )}

      {step === 3 && (
        <div className="form-step">
          <label htmlFor="detail">Me conta rapidinho o que você precisa</label>
          <textarea
            id="detail"
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ex.: hoje o atendimento é todo manual e quero automatizar..."
          />
        </div>
      )}

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {status === "error" && (
        <a className="form-fallback" href={whatsappSummary()} target="_blank" rel="noopener noreferrer">
          Enviar pelo WhatsApp com as respostas prontas →
        </a>
      )}

      <div className={`form-nav ${step === 0 ? "form-nav-first" : ""}`}>
        <button
          type="button"
          className="button button-ghost"
          onClick={() => {
            setError("");
            if (step === 0) setOpen(false);
            else setStep(step - 1);
          }}
        >
          ← Voltar
        </button>
        {step > 0 && step < 3 && (
          <button type="button" className="button button-amber" onClick={next}>
            Continuar
          </button>
        )}
        {step === 3 && (
          <button type="submit" className="button button-amber" disabled={status === "sending"}>
            {status === "sending" ? "Enviando..." : "Enviar"}
          </button>
        )}
      </div>
    </form>
  );
}

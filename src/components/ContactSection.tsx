import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { LucideIcon } from "./LucideIcon";
import content from "../content/content.json";

// Fluxo de contato em etapas (uma pergunta por vez), inspirado na redução de
// atrito: sem e-mail obrigatório, sem faixa de investimento e sem textão.
// O lead continua sendo registrado no backend (Worker + D1) e o visitante
// termina no WhatsApp com o resumo já preenchido.
const SERVICE_OPTIONS = [
  { label: "Site ou landing page", value: "Desenvolvimento de Site", icon: "Globe" },
  { label: "Automação de processos", value: "Automação de Processos", icon: "Cpu" },
  { label: "Dashboard / BI", value: "Dashboard Power BI", icon: "BarChart3" },
  { label: "Sistema sob medida", value: "Sistema Web Sob Medida", icon: "LayoutGrid" },
  { label: "IA / chatbot", value: "Inteligência Artificial", icon: "Sparkles" },
  { label: "Outro", value: "Outro", icon: "HelpCircle" },
];

const GOAL_OPTIONS = [
  "Conseguir mais clientes ou vendas",
  "Sair do manual e economizar tempo",
  "Organizar dados e indicadores",
  "Deixar o negócio mais profissional",
  "Outro objetivo",
];

const TOTAL_STEPS = 4;

export function ContactSection() {
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState({
    name: "",
    whatsapp: "",
    service: "",
    goal: "",
    message: "",
    _honeypot: "", // Honeypot field for bot protection
  });

  useEffect(() => {
    const handleSelectService = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      if (customEvent.detail) {
        setFormData((prev) => ({ ...prev, service: customEvent.detail }));
        // Serviço já escolhido nas seções acima: pula direto para o objetivo.
        setStep((prev) => (prev === 0 ? 1 : prev));
      }
    };
    window.addEventListener("select-service", handleSelectService);
    return () => {
      window.removeEventListener("select-service", handleSelectService);
    };
  }, []);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [countdown, setCountdown] = useState(3);
  const [generatedWhatsappUrl, setGeneratedWhatsappUrl] = useState("");

  const formatWhatsApp = (value: string) => {
    const clean = value.replace(/\D/g, "");
    if (clean.length === 0) return "";
    if (clean.length <= 2) return `(${clean}`;
    if (clean.length <= 6) return `(${clean.slice(0, 2)}) ${clean.slice(2)}`;
    if (clean.length <= 10) return `(${clean.slice(0, 2)}) ${clean.slice(2, 6)}-${clean.slice(6)}`;
    return `(${clean.slice(0, 2)}) ${clean.slice(2, 7)}-${clean.slice(7, 11)}`;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name === "whatsapp") {
      setFormData((prev) => ({ ...prev, whatsapp: formatWhatsApp(value) }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const pickService = (value: string) => {
    setFormData((prev) => ({ ...prev, service: value }));
    setErrorMessage("");
    setStep(1);
  };

  const pickGoal = (value: string) => {
    setFormData((prev) => ({ ...prev, goal: value }));
    setErrorMessage("");
    setStep(2);
  };

  const goNextFromContact = () => {
    if (formData.name.trim().length < 3) {
      setErrorMessage("Me conta seu nome para eu saber com quem estou falando.");
      return;
    }
    const cleanPhone = formData.whatsapp.replace(/\D/g, "");
    if (cleanPhone.length < 10 || cleanPhone.length > 15) {
      setErrorMessage("Insira um WhatsApp válido com DDD (exemplo: (35) 99999-9999).");
      return;
    }
    setErrorMessage("");
    setStep(3);
  };

  const buildLeadMessage = useCallback(() => {
    const parts = [`Objetivo: ${formData.goal || "não informado"}.`];
    if (formData.message.trim()) parts.push(formData.message.trim());
    return parts.join(" ");
  }, [formData.goal, formData.message]);

  const buildWhatsAppSummaryUrl = useCallback(() => {
    const name = formData.name.trim();
    const lines = [
      `Olá Rafael! Meu nome é ${name}.`,
      `Preciso de: ${formData.service || "Solução Digital"}.`,
      `Objetivo: ${formData.goal || "não informado"}.`,
    ];
    if (formData.message.trim()) lines.push(`Detalhe: ${formData.message.trim()}`);
    return `https://wa.me/${content.site.whatsappNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
  }, [formData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData._honeypot) {
      setSubmitStatus("success"); // Silently ignore spam bots
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus("idle");
    setErrorMessage("");

    try {
      const WORKER_API_URL = "https://site-webhook-processor.francorafael.workers.dev";

      const payload = {
        id: `lead_${Date.now()}`,
        name: formData.name.trim(),
        whatsapp: formData.whatsapp.trim(),
        phone: formData.whatsapp.trim(),
        company: "não informada",
        service: formData.service,
        budget: "Não informado",
        email: "",
        message: buildLeadMessage(),
        source: "Formulário do Site (francorafael.com) - fluxo em etapas",
      };

      const response = await fetch(WORKER_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      // Gravação paralela no banco Cloudflare D1
      let apiBaseUrl = import.meta.env.VITE_API_URL || "";
      const hostname = window.location.hostname;
      const isLocal = hostname === "localhost" || hostname === "127.0.0.1";
      const isStudioPreview = hostname.includes("us-west2.run.app");
      if (!isLocal && !isStudioPreview) {
        apiBaseUrl = "";
      } else if (!apiBaseUrl && isStudioPreview) {
        apiBaseUrl = "https://ais-pre-dwwk7tdp3w422qgquzvkxx-6392973582.us-west2.run.app";
      }
      fetch(`${apiBaseUrl}/api/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }).catch((err) => {
        console.warn("Envio para D1 em segundo plano:", err);
      });

      let isSuccess = false;
      let errorMsg = "";
      let whatsappUrl = "";
      try {
        const result = await response.json();
        isSuccess = response.ok && result.success;
        if (isSuccess) {
          whatsappUrl = result.data?.whatsappUrl || "";
        } else {
          errorMsg = result.message || result.error || content.contact.form.errorText;
        }
      } catch (jsonErr) {
        if (response.ok) {
          isSuccess = true;
        } else {
          errorMsg = "Erro ao processar a resposta do servidor.";
        }
      }

      if (isSuccess) {
        setSubmitStatus("success");
        setGeneratedWhatsappUrl(whatsappUrl || buildWhatsAppSummaryUrl());
      } else {
        setErrorMessage(errorMsg || content.contact.form.errorText);
        setSubmitStatus("error");
      }
    } catch (err) {
      console.error("Erro ao enviar formulário:", err);
      setErrorMessage("Não foi possível conectar ao servidor. Verifique sua conexão ou fale pelo WhatsApp.");
      setSubmitStatus("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData({ name: "", whatsapp: "", service: "", goal: "", message: "", _honeypot: "" });
    setStep(0);
    setSubmitStatus("idle");
    setErrorMessage("");
    setGeneratedWhatsappUrl("");
  };

  const handleWhatsAppDirect = () => {
    const name = formData.name.trim();
    const service = formData.service || "Solução Digital";
    const customText = name
      ? `Olá Rafael! Meu nome é ${name}. Gostaria de solicitar um orçamento para: ${service}.`
      : `Olá Rafael! Gostaria de solicitar um orçamento para: ${service}.`;
    const url = `https://wa.me/${content.site.whatsappNumber}?text=${encodeURIComponent(customText)}`;
    window.open(url, "_blank");
  };

  const getWhatsAppFallbackUrl = useCallback(() => buildWhatsAppSummaryUrl(), [buildWhatsAppSummaryUrl]);

  const handleWhatsAppFallback = useCallback(() => {
    const url = getWhatsAppFallbackUrl();
    const isIframe = window.self !== window.top;
    const newWindow = window.open(url, "_blank");
    if (!newWindow || newWindow.closed || typeof newWindow.closed === "undefined") {
      if (!isIframe) {
        window.location.href = url;
      } else {
        try {
          const link = document.createElement("a");
          link.href = url;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        } catch (e) {
          console.error("Erro ao simular clique no iframe:", e);
        }
      }
    }
  }, [getWhatsAppFallbackUrl]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (submitStatus === "error") {
      setCountdown(3);
      interval = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [submitStatus]);

  useEffect(() => {
    if (submitStatus === "error" && countdown === 0) {
      handleWhatsAppFallback();
    }
  }, [countdown, submitStatus, handleWhatsAppFallback]);

  const optionButtonClass = (selected: boolean) =>
    `w-full text-left px-5 py-4 rounded-xl border font-bold transition-all cursor-pointer flex items-center justify-between gap-3 ${
      selected
        ? "border-emerald-500 bg-emerald-500/10 text-white"
        : "border-slate-800 bg-slate-950/50 text-slate-300 hover:border-emerald-500/60 hover:text-white"
    }`;

  const inputClass =
    "w-full pl-10 pr-4 py-3.5 rounded-xl border border-slate-800 bg-slate-950/50 hover:border-slate-700 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-white placeholder-slate-600 transition-all duration-200";

  return (
    <section id="contato" className="py-24 bg-slate-950 relative overflow-hidden">
      <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-1/3 left-1/4 w-[250px] h-[250px] bg-teal-500/5 rounded-full blur-[80px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
            className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white font-display"
          >
            {content.contact.title}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mt-4 text-base sm:text-lg text-slate-400 leading-relaxed"
          >
            {content.contact.subtitle}
          </motion.p>
        </div>

        <div className="max-w-3xl mx-auto mb-10 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-8 text-sm sm:text-base">
          <a
            href="tel:+5535999057566"
            className="flex items-center gap-2 text-slate-300 hover:text-emerald-400 font-semibold transition-colors"
          >
            <LucideIcon name="Phone" size={16} className="text-emerald-400" />
            <span>(35) 99905-7566</span>
          </a>
          <a
            href="mailto:rfrancodev@gmail.com"
            className="flex items-center gap-2 text-slate-300 hover:text-emerald-400 font-semibold transition-colors"
          >
            <LucideIcon name="Mail" size={16} className="text-emerald-400" />
            <span>rfrancodev@gmail.com</span>
          </a>
        </div>

        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="bg-slate-900/30 rounded-3xl border border-slate-900 p-6 sm:p-10 shadow-2xl backdrop-blur-md relative overflow-hidden"
          >
            <input
              type="text"
              name="_honeypot"
              value={formData._honeypot}
              onChange={handleChange}
              className="hidden"
              autoComplete="off"
              style={{ display: "none" }}
            />

            <AnimatePresence mode="wait">
              {submitStatus === "success" ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="text-center py-12 flex flex-col items-center"
                >
                  <div className="h-20 w-20 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-6 animate-bounce">
                    <LucideIcon name="Check" size={40} />
                  </div>
                  <h3 className="text-2xl font-black text-white font-display">
                    {content.contact.form.successTitle}
                  </h3>
                  <p className="mt-4 text-slate-300 max-w-md mx-auto leading-relaxed text-sm sm:text-base">
                    {content.contact.form.successText.replace("{name}", formData.name)}
                  </p>
                  <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-xl">
                    <button
                      onClick={() => {
                        if (generatedWhatsappUrl) {
                          window.open(generatedWhatsappUrl, "_blank");
                        } else {
                          handleWhatsAppDirect();
                        }
                      }}
                      className="w-full sm:w-auto px-8 py-3.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black rounded-xl flex items-center justify-center space-x-2 transition-all cursor-pointer whitespace-nowrap shadow-lg shadow-emerald-500/10 hover:shadow-xl hover:shadow-emerald-500/20 transform hover:-translate-y-0.5"
                    >
                      <LucideIcon name="MessageSquare" size={18} />
                      <span>Falar no WhatsApp Agora</span>
                    </button>
                    <button
                      onClick={handleReset}
                      className="w-full sm:w-auto px-8 py-3.5 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white font-bold rounded-xl border border-slate-800 transition-all cursor-pointer whitespace-nowrap transform hover:-translate-y-0.5"
                    >
                      Enviar Nova Solicitação
                    </button>
                  </div>
                </motion.div>
              ) : submitStatus === "error" ? (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 0.95 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="text-center py-12 flex flex-col items-center"
                >
                  <div className="h-20 w-20 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-6 relative">
                    <div className="absolute inset-0 rounded-full border-2 border-emerald-500/10 border-t-emerald-400 animate-spin" />
                    <span className="text-xl font-black font-display text-emerald-400">{countdown}s</span>
                  </div>
                  <h3 className="text-2xl font-black text-white font-display max-w-md mx-auto leading-tight">
                    Sua mensagem será redirecionada automaticamente em {countdown}s
                  </h3>
                  <p className="mt-4 text-slate-300 max-w-lg mx-auto leading-relaxed text-sm sm:text-base">
                    Detectamos uma instabilidade temporária em nossa integração automática pelo site.
                    <br />
                    <span className="text-emerald-400 font-bold">Mas suas respostas já estão prontas para envio!</span>
                  </p>
                  {countdown === 0 && (
                    <motion.p
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-6 text-sm text-emerald-400 max-w-md mx-auto bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-4 leading-relaxed"
                    >
                      Se a página do WhatsApp não abriu automaticamente devido ao bloqueador de pop-ups do seu navegador,{" "}
                      <a
                        href={getWhatsAppFallbackUrl()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline font-black text-emerald-300 hover:text-emerald-200 transition-colors inline-flex items-center gap-1"
                      >
                        clique aqui para iniciar a conversa <LucideIcon name="MessageSquare" size={14} />
                      </a>
                    </motion.p>
                  )}
                  <div className="mt-8 flex justify-center w-full max-w-sm">
                    <button
                      onClick={() => setSubmitStatus("idle")}
                      className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white font-bold rounded-xl border border-slate-800 transition-all cursor-pointer"
                    >
                      Voltar e Tentar Novamente
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.form key="contact-form" onSubmit={handleSubmit} className="space-y-6">
                  {/* Progresso */}
                  <div>
                    <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-widest font-mono mb-2">
                      <span>Passo {step + 1} de {TOTAL_STEPS}</span>
                      <span>Leva menos de 1 minuto</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                        style={{ width: `${((step + 1) / TOTAL_STEPS) * 100}%` }}
                      />
                    </div>
                  </div>

                  <AnimatePresence mode="wait">
                    {step === 0 && (
                      <motion.div
                        key="step-service"
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -24 }}
                        transition={{ duration: 0.25 }}
                        className="space-y-3"
                      >
                        <h3 className="text-xl sm:text-2xl font-black text-white font-display pb-2">
                          Com o que você precisa de ajuda?
                        </h3>
                        {formData.service &&
                          !SERVICE_OPTIONS.some((o) => o.value === formData.service) && (
                            <button
                              type="button"
                              onClick={() => pickService(formData.service)}
                              className={optionButtonClass(true)}
                            >
                              <span>{formData.service}</span>
                              <LucideIcon name="Check" size={18} className="text-emerald-400" />
                            </button>
                          )}
                        {SERVICE_OPTIONS.map((option) => (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => pickService(option.value)}
                            className={optionButtonClass(formData.service === option.value)}
                          >
                            <span className="flex items-center gap-3">
                              <LucideIcon name={option.icon} size={18} className="text-emerald-400" />
                              {option.label}
                            </span>
                            {formData.service === option.value && (
                              <LucideIcon name="Check" size={18} className="text-emerald-400" />
                            )}
                          </button>
                        ))}
                      </motion.div>
                    )}

                    {step === 1 && (
                      <motion.div
                        key="step-goal"
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -24 }}
                        transition={{ duration: 0.25 }}
                        className="space-y-3"
                      >
                        <h3 className="text-xl sm:text-2xl font-black text-white font-display pb-2">
                          Qual é o seu objetivo principal?
                        </h3>
                        {GOAL_OPTIONS.map((goal) => (
                          <button
                            key={goal}
                            type="button"
                            onClick={() => pickGoal(goal)}
                            className={optionButtonClass(formData.goal === goal)}
                          >
                            <span>{goal}</span>
                            {formData.goal === goal && (
                              <LucideIcon name="Check" size={18} className="text-emerald-400" />
                            )}
                          </button>
                        ))}
                      </motion.div>
                    )}

                    {step === 2 && (
                      <motion.div
                        key="step-contact"
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -24 }}
                        transition={{ duration: 0.25 }}
                        className="space-y-5"
                      >
                        <h3 className="text-xl sm:text-2xl font-black text-white font-display">
                          Como te chamo no WhatsApp?
                        </h3>
                        <div className="space-y-2">
                          <label htmlFor="name" className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">
                            {content.contact.form.nameLabel}
                          </label>
                          <div className="relative">
                            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500 pointer-events-none">
                              <LucideIcon name="User" size={16} />
                            </span>
                            <input
                              id="name"
                              type="text"
                              name="name"
                              autoComplete="name"
                              value={formData.name}
                              onChange={handleChange}
                              placeholder={content.contact.form.namePlaceholder}
                              className={inputClass}
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label htmlFor="whatsapp" className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">
                            {content.contact.form.phoneLabel}
                          </label>
                          <div className="relative">
                            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500 pointer-events-none">
                              <LucideIcon name="Phone" size={16} />
                            </span>
                            <input
                              id="whatsapp"
                              type="tel"
                              name="whatsapp"
                              autoComplete="tel"
                              inputMode="tel"
                              value={formData.whatsapp}
                              onChange={handleChange}
                              placeholder={content.contact.form.phonePlaceholder}
                              className={inputClass}
                            />
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={goNextFromContact}
                          className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black rounded-xl flex items-center justify-center space-x-2 transition-all shadow-lg shadow-emerald-500/10 cursor-pointer"
                        >
                          <span>Continuar</span>
                          <LucideIcon name="ArrowUpRight" size={18} />
                        </button>
                      </motion.div>
                    )}

                    {step === 3 && (
                      <motion.div
                        key="step-detail"
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -24 }}
                        transition={{ duration: 0.25 }}
                        className="space-y-5"
                      >
                        <h3 className="text-xl sm:text-2xl font-black text-white font-display">
                          Quer adiantar algum detalhe? <span className="text-slate-500 text-base font-bold">(opcional)</span>
                        </h3>
                        <div className="rounded-xl border border-slate-800 bg-slate-950/50 px-5 py-4 text-sm text-slate-300 space-y-1">
                          <p><span className="text-slate-500 font-bold">Preciso de:</span> {formData.service}</p>
                          <p><span className="text-slate-500 font-bold">Objetivo:</span> {formData.goal}</p>
                          <p><span className="text-slate-500 font-bold">Contato:</span> {formData.name} · {formData.whatsapp}</p>
                        </div>
                        <textarea
                          id="message"
                          name="message"
                          rows={3}
                          value={formData.message}
                          onChange={handleChange}
                          placeholder="Ex.: tenho uma clínica em Passos e hoje só uso Instagram..."
                          className="w-full px-4 py-3.5 rounded-xl border border-slate-800 bg-slate-950/50 hover:border-slate-700 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-white placeholder-slate-600 transition-all duration-200 resize-none"
                        />
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-800 text-slate-950 disabled:text-slate-500 font-black rounded-xl flex items-center justify-center space-x-2 transition-all shadow-lg shadow-emerald-500/10 hover:shadow-xl hover:shadow-emerald-500/20 transform hover:-translate-y-0.5 cursor-pointer disabled:transform-none disabled:shadow-none"
                        >
                          {isSubmitting ? (
                            <>
                              <LucideIcon name="Loader2" className="animate-spin" size={18} />
                              <span>{content.contact.form.submittingButton}</span>
                            </>
                          ) : (
                            <>
                              <LucideIcon name="MessageSquare" size={18} />
                              <span>{content.contact.form.submitButton}</span>
                            </>
                          )}
                        </button>
                        <p className="text-center text-xs text-slate-500">
                          Sem compromisso. Eu mesmo respondo no WhatsApp, sem robô de vendas.
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {errorMessage && submitStatus === "idle" && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-start space-x-2.5"
                    >
                      <span className="mt-0.5"><LucideIcon name="HelpCircle" size={16} /></span>
                      <span>{errorMessage}</span>
                    </motion.div>
                  )}

                  {step > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setErrorMessage("");
                        setStep(step - 1);
                      }}
                      className="text-sm font-bold text-slate-500 hover:text-white transition-colors cursor-pointer"
                    >
                      ← Voltar
                    </button>
                  )}
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>

      <div className="fixed bottom-6 right-6 z-40">
        <motion.button
          onClick={handleWhatsAppDirect}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="h-14 w-14 rounded-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 flex items-center justify-center shadow-2xl shadow-emerald-500/30 border border-emerald-400/20 cursor-pointer relative group transition-all duration-300"
          aria-label="Falar no WhatsApp"
        >
          <span className="absolute inset-0 rounded-full bg-emerald-500/20 animate-ping pointer-events-none" />
          <LucideIcon name="MessageSquare" size={26} />
          <span className="absolute right-16 scale-0 group-hover:scale-100 bg-slate-900 border border-slate-800 text-white font-bold text-xs py-2 px-3.5 rounded-xl whitespace-nowrap shadow-xl transition-all duration-200 origin-right">
            Dúvidas? Fale direto no WhatsApp! 💬
          </span>
        </motion.button>
      </div>
    </section>
  );
}

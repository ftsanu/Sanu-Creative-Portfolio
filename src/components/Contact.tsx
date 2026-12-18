import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Copy,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Send,
} from 'lucide-react';
import { SITE_CONFIG } from '../data/portfolio';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

interface FormErrors {
  name?: string;
  email?: string;
  projectType?: string;
  message?: string;
}

export function Contact() {
  const prefersReduced = usePrefersReducedMotion();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [projectType, setProjectType] = useState<string>(SITE_CONFIG.projectTypes[0]);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (name.trim().length < 2) {
      nextErrors.name = 'Please enter your name (at least 2 characters).';
    }
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!emailOk) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!projectType.trim()) {
      nextErrors.projectType = 'Please choose a project type.';
    }
    if (message.trim().length < 10) {
      nextErrors.message = 'Tell me a bit about your project (at least 10 characters).';
    }
    return nextErrors;
  };

  const buildMailtoHref = () => {
    const subject = encodeURIComponent(
      `[Portfolio Inquiry] ${projectType} — ${name.trim() || 'New Project'}`
    );
    const body = encodeURIComponent(
      `Name: ${name.trim()}\nEmail: ${email.trim()}\nProject Type: ${projectType}\n\nProject Brief:\n${message.trim()}`
    );
    return `mailto:${SITE_CONFIG.contact.email}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMessage('');
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    // If a real backend endpoint is configured in portfolio.ts, submit to it.
    if (SITE_CONFIG.formEndpoint) {
      setSubmitting(true);
      try {
        const res = await fetch(SITE_CONFIG.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ name, email, projectType, message }),
        });
        if (!res.ok) {
          throw new Error('Form endpoint rejected submission');
        }
        setStatusMessage('Inquiry sent via configured form endpoint.');
        setName('');
        setEmail('');
        setMessage('');
      } catch {
        setStatusMessage(
          'Unable to reach the configured form endpoint. Please use the direct email option below.'
        );
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // No backend configured yet: launch mailto composer directly without faking a backend success.
    window.location.href = buildMailtoHref();
    setStatusMessage(
      'No backend form service is connected yet — your default email app has been opened with this inquiry pre-filled.'
    );
  };

  const handleCopyBrief = async () => {
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const text = `To: ${SITE_CONFIG.contact.email}\nProject Type: ${projectType}\nFrom: ${name} (${email})\n\n${message}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setStatusMessage('Clipboard unavailable — please use the Open in Email button.');
    }
  };

  return (
    <section
      id="contact"
      className="relative bg-[#0B0B0B] py-24 sm:py-32 border-t border-white/10 overflow-hidden"
    >
      {/* Subtle warm ambient accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 left-1/2 -translate-x-1/2 h-[420px] w-[640px] rounded-full bg-[#F2D34F]/8 blur-[150px]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        {/* Heading */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="pb-14 border-b border-white/10"
        >
          <p className="font-mono text-xs tracking-[0.22em] text-[#F2D34F] mb-4">
            {SITE_CONFIG.sections.contact.eyebrow}
          </p>
          <h2 className="font-display font-extrabold text-4xl sm:text-6xl lg:text-7xl tracking-[-0.03em] leading-[0.95] text-[#F5F5F0] max-w-4xl">
            {SITE_CONFIG.sections.contact.heading}
          </h2>
          <p className="mt-6 font-serif italic text-2xl sm:text-3xl text-[#F5F5F0]/85 max-w-3xl">
            “{SITE_CONFIG.sections.contact.supportingLine}”
          </p>
        </motion.div>

        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Direct Channels Column */}
          <div className="lg:col-span-5 space-y-8">
            <div className="border border-white/12 bg-[#141414] rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-[#F2D34F] animate-pulse" />
                <span className="font-mono text-[11px] tracking-[0.18em] text-[#F5F5F0]">
                  {SITE_CONFIG.availability.toUpperCase()}
                </span>
              </div>
              <div className="flex items-center gap-2 font-mono text-xs text-[#929292]">
                <MapPin className="h-4 w-4 text-[#F2D34F]" />
                <span>BASED IN {SITE_CONFIG.location.toUpperCase()} • AVAILABLE WORLDWIDE</span>
              </div>
            </div>

            <div className="divide-y divide-white/10 border-y border-white/10">
              <a
                href={`mailto:${SITE_CONFIG.contact.email}`}
                className="group flex items-center justify-between py-4 hover:text-[#F2D34F] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-[#F2D34F]" />
                  <div>
                    <span className="block font-mono text-[10px] tracking-[0.18em] text-[#929292]">
                      EMAIL
                    </span>
                    <span className="text-sm sm:text-base text-[#F5F5F0] group-hover:text-[#F2D34F]">
                      {SITE_CONFIG.contact.email}
                    </span>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[#929292] group-hover:text-[#F2D34F]" />
              </a>

              <a
                href={SITE_CONFIG.contact.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between py-4 hover:text-[#F2D34F] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <MessageCircle className="h-4 w-4 text-[#F2D34F]" />
                  <div>
                    <span className="block font-mono text-[10px] tracking-[0.18em] text-[#929292]">
                      WHATSAPP
                    </span>
                    <span className="text-sm sm:text-base text-[#F5F5F0] group-hover:text-[#F2D34F]">
                      {SITE_CONFIG.contact.whatsappNumber}
                    </span>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[#929292] group-hover:text-[#F2D34F]" />
              </a>

              <a
                href={SITE_CONFIG.contact.instagram}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between py-4 hover:text-[#F2D34F] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Instagram className="h-4 w-4 text-[#F2D34F]" />
                  <div>
                    <span className="block font-mono text-[10px] tracking-[0.18em] text-[#929292]">
                      INSTAGRAM
                    </span>
                    <span className="text-sm sm:text-base text-[#F5F5F0] group-hover:text-[#F2D34F]">
                      {SITE_CONFIG.contact.instagramHandle}
                    </span>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[#929292] group-hover:text-[#F2D34F]" />
              </a>

              <a
                href={SITE_CONFIG.contact.linkedin}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between py-4 hover:text-[#F2D34F] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Linkedin className="h-4 w-4 text-[#F2D34F]" />
                  <div>
                    <span className="block font-mono text-[10px] tracking-[0.18em] text-[#929292]">
                      LINKEDIN
                    </span>
                    <span className="text-sm sm:text-base text-[#F5F5F0] group-hover:text-[#F2D34F]">
                      {SITE_CONFIG.contact.linkedinLabel}
                    </span>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-[#929292] group-hover:text-[#F2D34F]" />
              </a>
            </div>
          </div>

          {/* Interactive Contact Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="border border-white/12 bg-[#141414] rounded-xl p-6 sm:p-8 space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10">
                <span className="font-mono text-xs tracking-[0.18em] text-[#F5F5F0]">
                  START A PROJECT BRIEF
                </span>
                {!SITE_CONFIG.formEndpoint && (
                  <span className="font-mono text-[10px] tracking-[0.14em] text-[#F2D34F]">
                    MAILTO MODE ACTIVE (INTEGRATE ENDPOINT IN portfolio.ts)
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-mono text-[10px] tracking-[0.18em] text-[#929292] mb-2"
                  >
                    YOUR NAME *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    aria-invalid={Boolean(errors.name)}
                    className="w-full rounded-lg border border-white/15 bg-[#0B0B0B] px-4 py-3 text-sm text-[#F5F5F0] placeholder:text-[#929292]/50 focus:border-[#F2D34F] focus:outline-none"
                  />
                  {errors.name && (
                    <p className="mt-1.5 font-mono text-[11px] text-[#F2D34F]">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-mono text-[10px] tracking-[0.18em] text-[#929292] mb-2"
                  >
                    EMAIL ADDRESS *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@studio.com"
                    aria-invalid={Boolean(errors.email)}
                    className="w-full rounded-lg border border-white/15 bg-[#0B0B0B] px-4 py-3 text-sm text-[#F5F5F0] placeholder:text-[#929292]/50 focus:border-[#F2D34F] focus:outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1.5 font-mono text-[11px] text-[#F2D34F]">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-type"
                  className="block font-mono text-[10px] tracking-[0.18em] text-[#929292] mb-2"
                >
                  PROJECT TYPE *
                </label>
                <select
                  id="contact-type"
                  value={projectType}
                  onChange={(e) => setProjectType(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-[#0B0B0B] px-4 py-3 text-sm text-[#F5F5F0] focus:border-[#F2D34F] focus:outline-none"
                >
                  {SITE_CONFIG.projectTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                {errors.projectType && (
                  <p className="mt-1.5 font-mono text-[11px] text-[#F2D34F]">
                    {errors.projectType}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block font-mono text-[10px] tracking-[0.18em] text-[#929292] mb-2"
                >
                  TELL ME ABOUT THE STORY *
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your timeline, shoot location, deliverables, or references..."
                  aria-invalid={Boolean(errors.message)}
                  className="w-full rounded-lg border border-white/15 bg-[#0B0B0B] px-4 py-3 text-sm text-[#F5F5F0] placeholder:text-[#929292]/50 focus:border-[#F2D34F] focus:outline-none resize-y"
                />
                {errors.message && (
                  <p className="mt-1.5 font-mono text-[11px] text-[#F2D34F]">
                    {errors.message}
                  </p>
                )}
              </div>

              {statusMessage && (
                <div
                  role="status"
                  className="rounded-lg border border-[#F2D34F]/40 bg-[#F2D34F]/10 px-4 py-3 font-mono text-xs text-[#F5F5F0]"
                >
                  {statusMessage}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2.5 rounded-lg bg-[#F2D34F] px-6 py-4 font-mono text-xs font-semibold tracking-[0.18em] text-[#0B0B0B] hover:bg-[#F5F5F0] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  {SITE_CONFIG.formEndpoint
                    ? submitting
                      ? 'SENDING...'
                      : 'SEND INQUIRY'
                    : 'OPEN IN EMAIL APP'}
                </button>

                <button
                  type="button"
                  onClick={handleCopyBrief}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-[#0B0B0B] px-5 py-4 font-mono text-xs tracking-[0.16em] text-[#F5F5F0] hover:border-[#F2D34F] hover:text-[#F2D34F] transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#F2D34F]" /> COPIED BRIEF
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> COPY BRIEF
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

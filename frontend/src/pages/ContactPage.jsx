import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Lock,
  Mail,
  Send,
} from "lucide-react";
import SeoHead from "@/components/seo/SeoHead";
import { sendContactMessage } from "@/services/contact.service";
import { getErrorMessage } from "@/services/api";
import { createBreadcrumbSchema } from "@/utils/seo";
import { QUICK_CONTACT, SITE_PROFILE } from "@/constants/siteData";
import { useSiteContent } from "@/context/SiteContentContext";
import { SERVICE_OFFERINGS } from "@/data/servicesData";
import { prefetchRoute } from "@/utils/prefetchRoute";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  service: "",
  message: "",
};

const ContactPage = () => {
  const { contact } = useSiteContent();
  const activeEmail = contact?.email || QUICK_CONTACT.email;
  const activePhone = contact?.phone || QUICK_CONTACT.phone;
  const activeWhatsapp = contact?.whatsapp || QUICK_CONTACT.whatsapp;
  const activeLocation = contact?.location || SITE_PROFILE.location;
  const activeSla = contact?.responseSla || "Within 12-24h";

  const [formData, setFormData] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleChange = (event) => {
    setFormData((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  };

  const selectService = (serviceName) => {
    setFormData((previous) => ({
      ...previous,
      service: previous.service === serviceName ? "" : serviceName,
    }));
  };

  const handleCopyEmail = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(activeEmail).catch(() => {});
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 1800);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    setFormSuccess("");

    if (formData.name.trim().length < 2) {
      setFormError("Please enter a valid name (at least 2 characters).");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setFormError("Please enter a valid email address.");
      return;
    }

    if (formData.phone && !/^[0-9+\-\s]{8,18}$/.test(formData.phone.trim())) {
      setFormError("Please enter a valid phone number (8-18 digits).");
      return;
    }

    if (formData.message.trim().length < 10) {
      setFormError("Message should be at least 10 characters long.");
      return;
    }

    setSubmitting(true);

    try {
      await sendContactMessage({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        service: formData.service.trim(),
        message: formData.message.trim(),
      });
      setFormSuccess(
        "Thank you! Your message has been sent successfully. I will get back to you within 12-24 hours.",
      );
      setFormData(initialForm);
    } catch (error) {
      setFormError(
        getErrorMessage(
          error,
          "Could not send your message. Please try again or reach out directly via email.",
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Contact | Nikhil Agrahari"
        noTitleSuffix
        description="Contact Nikhil Agrahari for internships, full-stack software development, SOC analyst roles, or technical collaboration."
        pathname="/contact"
        imageAlt="Contact Nikhil Agrahari — Full-Stack Developer & SOC Analyst"
        keywords={[
          "contact Nikhil Agrahari",
          "full stack engineer lucknow",
          "full stack developer prayagraj",
          "hire developer Lucknow Prayagraj",
          "freelance web developer contact",
        ]}
        jsonLd={createBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />

      <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-16 sm:px-6 sm:pt-12 sm:pb-20 lg:px-10">
        {/* Editorial Page Header */}
        <header className="pb-8">
          <h1 className="font-serif text-4xl font-normal leading-[1.08] tracking-[0.01em] text-slate-900 sm:text-5xl dark:text-[#eef0f5]">
            Contact
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-[15px] dark:text-[#a3a9b8]">
            Open for full-stack internships, junior developer roles, freelance product builds, and collaborations.
          </p>

          {/* Direct Channels Inline Strip (Matches Home Hero Contact Style) */}
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs text-slate-500 dark:text-[#8b93a7]">
            <div className="inline-flex items-center gap-1.5">
              <a
                href={`mailto:${activeEmail}`}
                className="text-slate-800 transition-colors hover:text-emerald-700 dark:text-[#eef0f5] dark:hover:text-emerald-400"
              >
                {activeEmail}
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                aria-label={copiedEmail ? "Email copied" : "Copy email"}
                className="inline-flex h-6 w-6 items-center justify-center rounded text-slate-400 transition-colors hover:bg-black/[0.05] hover:text-slate-800 dark:text-[#6e778c] dark:hover:bg-white/[0.06] dark:hover:text-white"
              >
                {copiedEmail ? (
                  <Check size={13} strokeWidth={1.6} className="text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Copy size={13} strokeWidth={1.5} />
                )}
              </button>
            </div>

            <a
              href={`tel:${activePhone.replace(/\s+/g, "")}`}
              className="tabular-nums transition-colors hover:text-slate-900 dark:hover:text-[#eef0f5]"
            >
              {activePhone}
            </a>

            <span>{activeLocation} · IST</span>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <a
              href={`mailto:${activeEmail}`}
              className="btn-craft inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 text-xs font-medium text-white hover:bg-slate-800 sm:text-sm dark:bg-[#eef0f5] dark:text-[#090a0f] dark:hover:bg-white"
            >
              <Mail size={14} strokeWidth={1.5} />
              <span>Direct email</span>
            </a>

            {activeWhatsapp ? (
              <a
                href={activeWhatsapp}
                target="_blank"
                rel="noreferrer"
                className="group btn-craft inline-flex h-9 items-center gap-1.5 rounded-lg border border-black/[0.10] bg-white px-3.5 font-mono text-xs text-slate-700 hover:border-black/[0.22] hover:text-slate-950 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:border-white/[0.22] dark:hover:text-[#eef0f5]"
              >
                <span>WhatsApp</span>
                <ArrowUpRight size={13} strokeWidth={1.5} className="btn-icon-ext" />
              </a>
            ) : null}

            <Link
              to="/services"
              onMouseEnter={() => prefetchRoute("/services")}
              className="group btn-craft inline-flex h-9 items-center gap-1.5 rounded-lg border border-black/[0.10] bg-white px-3.5 font-mono text-xs text-slate-700 hover:border-black/[0.22] hover:text-slate-950 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:border-white/[0.22] dark:hover:text-[#eef0f5]"
            >
              <span>Packages</span>
              <ArrowRight size={13} strokeWidth={1.5} className="btn-icon-right" />
            </Link>
          </div>
        </header>

        {/* Project Brief Form Section */}
        <section aria-labelledby="contact-form-heading" className="pb-12">
          <div className="flex items-center justify-between border-y border-black/[0.08] py-3.5 dark:border-white/[0.08]">
            <h2
              id="contact-form-heading"
              className="font-mono text-xs font-medium text-slate-500 sm:text-sm dark:text-[#8b93a7]"
            >
              Send a message
            </h2>
            <span className="font-mono text-xs text-emerald-700 dark:text-emerald-400">
              {activeSla} reply
            </span>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-[#d1d5df]"
                >
                  Your name <span className="text-emerald-700 dark:text-emerald-400">*</span>
                </label>
                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="h-10 w-full rounded-lg border border-black/[0.10] bg-white px-3.5 text-sm text-slate-900 outline-none transition-colors focus:border-emerald-600 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#eef0f5] dark:focus:border-emerald-500"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-[#d1d5df]"
                >
                  Email address <span className="text-emerald-700 dark:text-emerald-400">*</span>
                </label>
                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="h-10 w-full rounded-lg border border-black/[0.10] bg-white px-3.5 text-sm text-slate-900 outline-none transition-colors focus:border-emerald-600 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#eef0f5] dark:focus:border-emerald-500"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="contact-phone"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-[#d1d5df]"
                >
                  Phone{" "}
                  <span className="font-normal text-slate-400 dark:text-[#7a8296]">
                    (optional)
                  </span>
                </label>
                <input
                  id="contact-phone"
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="h-10 w-full rounded-lg border border-black/[0.10] bg-white px-3.5 text-sm text-slate-900 outline-none transition-colors focus:border-emerald-600 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#eef0f5] dark:focus:border-emerald-500"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-service"
                  className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-[#d1d5df]"
                >
                  Topic{" "}
                  <span className="font-normal text-slate-400 dark:text-[#7a8296]">
                    (optional)
                  </span>
                </label>
                <select
                  id="contact-service"
                  name="service"
                  value={formData.service}
                  onChange={handleChange}
                  className="h-10 w-full rounded-lg border border-black/[0.10] bg-white px-3.5 text-sm text-slate-900 outline-none transition-colors focus:border-emerald-600 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#eef0f5] dark:focus:border-emerald-500"
                >
                  <option value="">Select a topic</option>
                  {SERVICE_OFFERINGS.map((item) => (
                    <option key={item.slug} value={item.name}>
                      {item.name}
                    </option>
                  ))}
                  <option value="Custom Project Scope">Custom Project Scope</option>
                </select>
              </div>
            </div>

            {/* Topic Pills */}
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {SERVICE_OFFERINGS.map((item) => {
                const isSelected = formData.service === item.name;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => selectService(item.name)}
                    className={`rounded-lg border px-3 py-1 text-xs font-medium transition-colors duration-150 ${
                      isSelected
                        ? "border-emerald-600/45 bg-emerald-500/[0.08] text-slate-950 dark:border-emerald-500/45 dark:bg-emerald-500/12 dark:text-white"
                        : "border-black/[0.08] bg-white text-slate-600 hover:border-black/[0.18] hover:text-slate-950 dark:border-white/[0.08] dark:bg-[#11141c] dark:text-[#a3a9b8] dark:hover:border-white/[0.18] dark:hover:text-[#eef0f5]"
                    }`}
                  >
                    {item.name}
                  </button>
                );
              })}
            </div>

            {/* Message Input */}
            <div>
              <label
                htmlFor="contact-message"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-[#d1d5df]"
              >
                Project brief or message{" "}
                <span className="text-emerald-700 dark:text-emerald-400">*</span>
              </label>
              <textarea
                id="contact-message"
                name="message"
                value={formData.message}
                onChange={(e) => {
                  handleChange(e);
                  e.target.style.height = "auto";
                  e.target.style.height = `${Math.max(120, e.target.scrollHeight)}px`;
                }}
                rows={4}
                className="min-h-[120px] w-full resize-none overflow-hidden rounded-lg border border-black/[0.10] bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition-[height,border-color] duration-150 focus:border-emerald-600 dark:border-white/[0.10] dark:bg-[#11141c] dark:text-[#eef0f5] dark:focus:border-emerald-500"
                required
              />
            </div>

            {formError ? (
              <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs font-medium text-rose-700 dark:text-rose-300">
                {formError}
              </p>
            ) : null}

            {formSuccess ? (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-600/35 bg-emerald-500/10 p-3.5 text-xs font-medium text-emerald-800 dark:border-emerald-500/35 dark:text-emerald-300">
                <CheckCircle2
                  size={16}
                  strokeWidth={1.5}
                  className="shrink-0 text-emerald-700 dark:text-emerald-400"
                />
                <span>{formSuccess}</span>
              </div>
            ) : null}

            <div className="flex flex-col justify-between gap-3 pt-2 sm:flex-row sm:items-center">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-500 dark:text-[#7a8296]">
                <Lock size={13} strokeWidth={1.5} className="text-emerald-700 dark:text-emerald-400" />
                Confidential inquiry
              </span>

              <button
                type="submit"
                disabled={submitting}
                className="btn-craft inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50 sm:w-auto sm:text-sm dark:bg-[#eef0f5] dark:text-[#090a0f] dark:hover:bg-white"
              >
                <span>{submitting ? "Sending..." : "Submit inquiry"}</span>
                <Send size={14} strokeWidth={1.5} />
              </button>
            </div>
          </form>
        </section>

        {/* What Happens Next (Hairline rows, no outer card) */}
        <section aria-labelledby="next-steps-heading">
          <div className="flex items-center justify-between border-y border-black/[0.08] py-3.5 dark:border-white/[0.08]">
            <h2
              id="next-steps-heading"
              className="font-mono text-xs font-medium text-slate-500 sm:text-sm dark:text-[#8b93a7]"
            >
              What happens next
            </h2>
            <Link
              to="/services"
              className="group inline-flex items-center gap-1.5 font-mono text-xs text-slate-600 transition-colors hover:text-slate-950 dark:text-[#a3a9b8] dark:hover:text-[#eef0f5]"
            >
              <span>Fixed packages</span>
              <ArrowRight size={13} strokeWidth={1.5} className="btn-icon-right" />
            </Link>
          </div>

          <div className="divide-y divide-dashed divide-black/[0.10] dark:divide-white/[0.12]">
            {[
              {
                step: "01",
                title: "Inquiry review",
                desc: "I review your requirements, scope, and timeline within 12 hours.",
              },
              {
                step: "02",
                title: "Quick discovery chat",
                desc: "We align on deliverables, architecture, and milestones over email or call.",
              },
              {
                step: "03",
                title: "Clear proposal & kickoff",
                desc: "Fixed timeline, transparent cost, and sprint kickoff.",
              },
            ].map(({ step, title, desc }) => (
              <div key={step} className="flex items-baseline gap-4 py-4">
                <span className="font-mono text-xs font-medium tabular-nums text-emerald-700 dark:text-emerald-400">
                  {step}
                </span>
                <div>
                  <h3 className="font-serif text-lg font-normal text-slate-900 sm:text-xl dark:text-[#eef0f5]">
                    {title}
                  </h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-[#a3a9b8]">
                    {desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
};

export default ContactPage;

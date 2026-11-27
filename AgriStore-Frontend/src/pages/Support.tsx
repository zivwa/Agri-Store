import { ResilientImage } from "../components/ResilientImage";
import { api } from "../commerce/services/api";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Truck,
  MapPin,
  FileText,
  MessagesSquare,
  Languages,
  ShoppingCart,
  Package,
  UserRound,
  ShieldCheck,
  CheckCircle,
  Headphones,
  Phone,
  Mail,
  Sprout,
  ArrowRight,
  Search,
  Send,
  LockKeyhole,
} from "lucide-react";
import { TrustStrip } from "../components/ui";
import { useStore } from "../context/Store";
import { useLanguage } from "../context/Language";
const topics = [
  [
    "Track Your Order",
    "Get real-time order status and delivery updates",
    Truck,
  ],
  ["Delivery Information", "Coverage, timelines and shipping partners", MapPin],
  [
    "Product Usage Guides",
    "Dosage, application and safety instructions",
    FileText,
  ],
  ["FAQs", "Find quick answers to common questions", MessagesSquare],
] as const;
const faqs = [
  [
    "How can I track my order?",
    "Use your order number and registered phone number. Real-time tracking will be available after the order service is connected.",
  ],
  [
    "How do returns and refunds work?",
    "Return eligibility depends on product condition and the published policy. Contact support with your order number.",
  ],
  [
    "Where do you deliver?",
    "Pan-India delivery is planned. Final serviceability and delivery estimates will be confirmed for your PIN code at checkout.",
  ],
  [
    "How should I use crop protection products?",
    "Follow the approved manufacturer label for crop, dose, application method, protective equipment and harvest interval.",
  ],
  [
    "How do I choose a product for my crop?",
    "Share your crop, growth stage and symptoms with an agronomist. Do not rely on a photo alone for treatment decisions.",
  ],
  [
    "Can I sign in and manage my profile?",
    "The frontend is ready for authentication integration. Sign in and password recovery require your backend or Firebase setup.",
  ],
];
export default function Support() {
  const { language, setLanguage, t } = useLanguage();
  const [params] = useSearchParams(),
    store = useStore();
  const [topic, setTopic] = useState(params.get("topic") || ""),
    [query, setQuery] = useState(""),
    [sent, setSent] = useState(""),
    [sending, setSending] = useState(false);
  return (
    <>
      <div className="support-hero-wrap">
        <div className="support-hero">
          <ResilientImage src="/assets/support-header.webp" alt="" />
          <div className="support-hero-copy">
            <h1>{t("Help & Support")}</h1>
            <p>
              {t("Find answers about orders, delivery, returns, and product use.")}
            </p>
          </div>
        </div>
        <form
          className="support-search"
          onSubmit={(e) => {
            e.preventDefault();
            setTopic("FAQs");
          }}
        >
          <Search size={21} />
          <input
            aria-label={t("Search help")}
            placeholder={t("Search for help (e.g., track order, return, product usage, payment...)")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="button green">
            {t("Search")} <Search size={16} />
          </button>
        </form>
        <div className="popular-topics">
          <b>{t("Popular:")}</b>
          {["Track Order", "Product Usage", "Delivery", "Contact Support"].map(
            (topicName) => (
              <button key={topicName} onClick={() => setTopic(topicName)}>
                {t(topicName)}
              </button>
            ),
          )}
        </div>
      </div>
      <main className="support-page">
        <div className="help-topic-grid">
          {topics.map(([name, description, Icon]) => (
            <button
              className={topic === name ? "active" : ""}
              key={name}
              onClick={() => setTopic(name)}
            >
              <Icon size={46} />
              <span>
                <h2>{t(name)}</h2>
                <p>{t(description)}</p>
              </span>
              <ArrowRight size={20} />
            </button>
          ))}
        </div>
        {topic && (
          <section className="help-detail panel">
            <button
              className="close-inline"
              onClick={() => {
                setTopic("");
              }}
            >
              {t("Close")} ✕
            </button>
            <h2>{topic}</h2>
            {/Track/.test(topic) ? (
              <Link className="button green" to="/my-orders">
                {t("View and track your orders")}
              </Link>
            ) : (
              <div className="faq-list">
                {faqs
                  .filter(
                    ([q, a]) =>
                      !query ||
                      (q + " " + a).toLowerCase().includes(query.toLowerCase()),
                  )
                  .map(([q, a]) => (
                    <details key={q}>
                      <summary>{t(q)}</summary>
                      <p>{t(a)}</p>
                    </details>
                  ))}
                {query &&
                  !faqs.some(([q, a]) =>
                    (q + " " + a).toLowerCase().includes(query.toLowerCase()),
                  ) && (
                    <p>
                      {t("No matching answer. Try “delivery”, “returns”, “track” or contact our team below.")}
                    </p>
                  )}
              </div>
            )}
          </section>
        )}
        <div className="support-dashboard">
          <section className="language-support panel">
            <h2>
              <Languages />
              {t("Multilingual Support")}
            </h2>
            <p>{t("Get help in your preferred language.")}</p>
            <div className="language-buttons">
              {[
                ["en", "English"],
                ["hi", "हिंदी"],
              ].map(([code, label]) => (
                <button
                  className={language === code ? "active" : ""}
                  key={code}
                  type="button"
                  lang={code}
                  aria-pressed={language === code}
                  onClick={() => setLanguage(code as "en" | "hi")}
                >
                  {label}
                  {language === code && <ArrowRight size={14} />}
                </button>
              ))}
            </div>
          </section>
          <section className="faq-category-section">
            <h2>
              <MessagesSquare />
              {t("FAQ Categories")}{" "}
              <button onClick={() => setTopic("FAQs")}>
                {t("View All FAQs")} <ArrowRight size={13} />
              </button>
            </h2>
            <div>
              {[
                [ShoppingCart, "Orders & Payments"],
                [Package, "Delivery & Shipping"],
                [Sprout, "Products & Usage"],
                [UserRound, "Account & Profile"],
                [ShieldCheck, "Safety & Compliance"],
              ].map(([Icon, title]) => {
                const I = Icon as typeof ShoppingCart;
                return (
                  <button
                    key={title as string}
                    onClick={() => {
                      setTopic(title as string);
                      setQuery("");
                    }}
                  >
                    <I size={36} />
                    <b>{t(title as string)}</b>
                  </button>
                );
              })}
            </div>
          </section>
          <section className="help-steps">
            <h2>
              <Sprout />
              {t("Step-by-Step Help Center")}
            </h2>
            {[
              ["Browse the topic or search your question", Search],
              ["Follow simple, visual step-by-step guides", FileText],
              ["Still need help? Contact our support team", Headphones],
            ].map(([step, Icon], i) => {
              const I = Icon as typeof Search;
              return (
                <div key={i}>
                  <b>{i + 1}</b>
                  <span>{t(step as string)}</span>
                  <I size={35} />
                </div>
              );
            })}
          </section>
          <section className="expert-support">
            <h2>
              <UserRound />
              {t("Get Expert Support")}
            </h2>
            {[
              [
                "WhatsApp Support",
                "Chat instantly for order, product or general help",
                "Chat Now",
                "https://wa.me/918074790269",
                MessagesSquare,
              ],
              [
                "Contact an Agronomist",
                "Get crop-specific guidance from our agri experts",
                "Consult Now",
                "https://wa.me/918074790269?text=I%20need%20crop%20guidance",
                Sprout,
              ],
              [
                "Call Us",
                "+91 8074790269 · Ask for support hours",
                "Call Now",
                "tel:+918074790269",
                Phone,
              ],
              [
                "Email Support",
                "Send a request using the contact form",
                "Contact Form",
                "#support-form",
                Mail,
              ],
            ].map(([title, desc, cta, href, Icon]) => {
              const I = Icon as typeof Phone;
              return (
                <div key={title as string}>
                  <I size={33} />
                  <span>
                    <b>{t(title as string)}</b>
                    <small>{t(desc as string)}</small>
                  </span>
                  <a
                    href={href as string}
                    target={
                      (href as string).startsWith("https")
                        ? "_blank"
                        : undefined
                    }
                    rel="noreferrer"
                  >
                    {t(cta as string)}
                    <ArrowRight size={12} />
                  </a>
                </div>
              );
            })}
          </section>
          <section className="contact-panel" id="support-form">
            <h2>
              <Mail />
              {t("Contact Us")}
            </h2>
            <p>{t("Share your query and our team will get back to you.")}</p>
            {sent ? (
              <div className="form-success" role="status">
                <CheckCircle size={36} />
                <h3>{t("Request sent")}</h3>
                <p>Reference: {sent}</p>
                <button className="button green" onClick={() => setSent("")}>
                  {t("Create Another Request")}
                </button>
              </div>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const data = Object.fromEntries(
                    new FormData(e.currentTarget),
                  );
                  setSending(true);
                  try {
                    const response = await api.post<{ id: string }>(
                      "/contact",
                      data,
                    );
                    setSent(response.data.id);
                  } catch {
                    store.notify(
                      t("Unable to send your request. Please try again or contact support by phone."),
                    );
                  } finally {
                    setSending(false);
                  }
                }}
              >
                <div>
                  <input
                    aria-label={t("Your name")}
                    name="name"
                    required
                    placeholder={t("Your Name *")}
                  />
                  <input
                    aria-label={t("Mobile number")}
                    name="phone"
                    required
                    pattern="[0-9]{10}"
                    title={t("Enter a 10-digit mobile number")}
                    placeholder={t("Mobile Number *")}
                  />
                </div>
                <input
                  aria-label={t("Email address")}
                  name="email"
                  type="email"
                  placeholder={t("Email Address")}
                />
                <select
                  aria-label={t("Query category")}
                  name="category"
                  required
                  defaultValue=""
                >
                  <option value="" disabled>
                    {t("Query Category *")}
                  </option>
                  {[
                    "Order & Payment",
                    "Delivery",
                    "Returns & Refunds",
                    "Crop Advice",
                    "Product Usage",
                    "Other",
                  ].map((c) => (
                    <option key={c} value={c}>
                      {t(c)}
                    </option>
                  ))}
                </select>
                <textarea
                  aria-label={t("Your message")}
                  name="message"
                  required
                  placeholder={t("Your Message *")}
                />
                <button className="button green" disabled={sending}>
                  <Send size={16} />
                  {t("Submit Request")}
                </button>
                <small>
                  <LockKeyhole size={11} /> {t("Your information is saved locally in this frontend preview.")}
                </small>
              </form>
            )}
          </section>
        </div>
        <TrustStrip />
      </main>
      <div className="support-bottom">
        <ResilientImage
          src="/assets/support-bottom.webp"
          alt={t("We’re here to help your farm grow. From choosing the right product to using it effectively.")}
        />
        <a
          className="support-bottom-hotspot"
          href="#support-form"
          aria-label={t("Get Support Now")}
        />
      </div>
    </>
  );
}

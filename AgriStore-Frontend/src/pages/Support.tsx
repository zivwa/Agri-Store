import { ResilientImage } from "../components/ResilientImage";
import { api } from "../commerce/services/api";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Truck,
  RefreshCw,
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
  const [params] = useSearchParams(),
    store = useStore();
  const [topic, setTopic] = useState(params.get("topic") || ""),
    [query, setQuery] = useState(""),
    [language, setLanguage] = useState("English"),
    [sent, setSent] = useState(""),
    [sending, setSending] = useState(false);
  return (
    <>
      <div className="support-hero-wrap">
        <div className="support-hero">
          <ResilientImage src="/assets/support-header.webp" alt="" />
          <div className="support-hero-copy">
            <h1>Help &amp; Support</h1>
            <p>
              Find answers about orders, delivery, returns, and product use.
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
            aria-label="Search help"
            placeholder="Search for help (e.g., track order, return, product usage, payment...)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="button green">
            Search <Search size={16} />
          </button>
        </form>
        <div className="popular-topics">
          <b>Popular:</b>
          {["Track Order", "Product Usage", "Delivery", "Contact Support"].map(
            (t) => (
              <button key={t} onClick={() => setTopic(t)}>
                {t}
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
                <h2>{name}</h2>
                <p>{description}</p>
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
              Close ✕
            </button>
            <h2>{topic}</h2>
            {/Track/.test(topic) ? (
              <Link className="button green" to="/my-orders">
                View and track your orders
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
                      <summary>{q}</summary>
                      <p>{a}</p>
                    </details>
                  ))}
                {query &&
                  !faqs.some(([q, a]) =>
                    (q + " " + a).toLowerCase().includes(query.toLowerCase()),
                  ) && (
                    <p>
                      No matching answer. Try “delivery”, “returns”, “track” or
                      contact our team below.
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
              Multilingual Support
            </h2>
            <p>Get help in your preferred language.</p>
            <div className="language-buttons">
              {["English", "हिंदी"].map((option) => (
                <button
                  className={language === option ? "active" : ""}
                  key={option}
                  type="button"
                  lang={option === "English" ? "en" : "hi"}
                  aria-pressed={language === option}
                  onClick={() => setLanguage(option)}
                >
                  {option}
                  {language === option && <ArrowRight size={14} />}
                </button>
              ))}
            </div>
          </section>
          <section className="faq-category-section">
            <h2>
              <MessagesSquare />
              FAQ Categories{" "}
              <button onClick={() => setTopic("FAQs")}>
                View All FAQs <ArrowRight size={13} />
              </button>
            </h2>
            <div>
              {[
                [ShoppingCart, "Orders & Payments"],
                [Package, "Delivery & Shipping"],
                [RefreshCw, "Returns & Refunds"],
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
                    <b>{title as string}</b>
                  </button>
                );
              })}
            </div>
          </section>
          <section className="help-steps">
            <h2>
              <Sprout />
              Step-by-Step Help Center
            </h2>
            {[
              ["Browse the topic or search your question", Search],
              ["Follow simple, visual step-by-step guides", FileText],
              ["Still need help? Contact our support team", Headphones],
            ].map(([t, Icon], i) => {
              const I = Icon as typeof Search;
              return (
                <div key={i}>
                  <b>{i + 1}</b>
                  <span>{t as string}</span>
                  <I size={35} />
                </div>
              );
            })}
          </section>
          <section className="expert-support">
            <h2>
              <UserRound />
              Get Expert Support
            </h2>
            {[
              [
                "WhatsApp Support",
                "Chat instantly for order, product or general help",
                "Chat Now",
                "https://wa.me/918951841657",
                MessagesSquare,
              ],
              [
                "Contact an Agronomist",
                "Get crop-specific guidance from our agri experts",
                "Consult Now",
                "https://wa.me/918951841657?text=I%20need%20crop%20guidance",
                Sprout,
              ],
              [
                "Call Us",
                "+91 8951841657 · Ask for support hours",
                "Call Now",
                "tel:+918951841657",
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
                    <b>{title as string}</b>
                    <small>{desc as string}</small>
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
                    {cta as string}
                    <ArrowRight size={12} />
                  </a>
                </div>
              );
            })}
          </section>
          <section className="contact-panel" id="support-form">
            <h2>
              <Mail />
              Contact Us
            </h2>
            <p>Share your query and our team will get back to you.</p>
            {sent ? (
              <div className="form-success" role="status">
                <CheckCircle size={36} />
                <h3>Request sent</h3>
                <p>Reference: {sent}</p>
                <button className="button green" onClick={() => setSent("")}>
                  Create Another Request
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
                      "Unable to send your request. Please try again or contact support by phone.",
                    );
                  } finally {
                    setSending(false);
                  }
                }}
              >
                <div>
                  <input
                    aria-label="Your name"
                    name="name"
                    required
                    placeholder="Your Name *"
                  />
                  <input
                    aria-label="Mobile number"
                    name="phone"
                    required
                    pattern="[0-9]{10}"
                    title="Enter a 10-digit mobile number"
                    placeholder="Mobile Number *"
                  />
                </div>
                <input
                  aria-label="Email address"
                  name="email"
                  type="email"
                  placeholder="Email Address"
                />
                <select
                  aria-label="Query category"
                  name="category"
                  required
                  defaultValue=""
                >
                  <option value="" disabled>
                    Query Category *
                  </option>
                  {[
                    "Order & Payment",
                    "Delivery",
                    "Returns & Refunds",
                    "Crop Advice",
                    "Product Usage",
                    "Other",
                  ].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                <textarea
                  aria-label="Your message"
                  name="message"
                  required
                  placeholder="Your Message *"
                />
                <button className="button green" disabled={sending}>
                  <Send size={16} />
                  Submit Request
                </button>
                <small>
                  <LockKeyhole size={11} /> Your information is saved locally in
                  this frontend preview.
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
          alt="We’re here to help your farm grow. From choosing the right product to using it effectively."
        />
        <a
          className="support-bottom-hotspot"
          href="#support-form"
          aria-label="Get Support Now"
        />
      </div>
    </>
  );
}

import { ResilientImage } from "../components/ResilientImage";
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Home,
  Sprout,
  Search,
  Camera,
  CalendarDays,
  BookOpen,
  ChartNoAxesColumn,
  Settings,
  CloudSun,
  Droplet,
  Wind,
  CheckCircle,
  Bell,
  ArrowRight,
  ShoppingCart,
  Headphones,
  Mic,
  PlayCircle,
  Package,
  Layers,
} from "lucide-react";
import { asset, products, stages } from "../data/catalogue";
import { Hero, ProductCard, Heading } from "../components/ui";
import { useStore } from "../context/Store";
import type { FarmProfile } from "../types";
export default function MyFarm() {
  const store = useStore();
  const [profile, setProfile] = useState<FarmProfile>(store.farm),
    [language, setLanguage] = useState("English"),
    [reminders, setReminders] = useState([true, true, true]);
  const crop = store.farm.crop;
  return (
    <div className="farm-shell">
      <aside className="farm-sidebar">
        <h2>
          <Sprout />
          Crop Solutions
          <br />& My Farm
        </h2>
        {[
          [Home, "My Farm (Dashboard)", "/my-farm"],
          [Sprout, "Crop Solutions", "/crop-solutions"],
          [Search, "Symptom Explorer", "/symptoms"],
          [Camera, "Crop Doctor", "/crop-doctor"],
          [CalendarDays, "Crop Calendar", "/crop-calendar"],
          [BookOpen, "Agri Learning", "/learning"],
          [ChartNoAxesColumn, "My Fields & Records", "/records"],
          [Settings, "Settings", "/settings"],
        ].map(([Icon, label, to]) => {
          const I = Icon as typeof Home;
          return (
            <Link
              className={label === "My Farm (Dashboard)" ? "active" : ""}
              key={label as string}
              to={to as string}
            >
              <I size={21} />
              {label as string}
            </Link>
          );
        })}
        <ResilientImage
          className="farm-sidebar-banner"
          src={asset("farm-sidebar")}
          alt="Your personalized farming companion"
        />
      </aside>
      <div className="farm-content">
        <Hero
          image="farm-hero"
          label="My Farm — Personalized Crop Solutions for Higher Yield"
          to="/crop-solutions"
        />
        <main className="farm-dashboard">
          <div className="farm-profile-row">
            <form
              className="farm-profile panel"
              onSubmit={(e) => {
                e.preventDefault();
                store.updateFarm(profile);
              }}
            >
              <h2>
                <Sprout />
                My Farm Profile
              </h2>
              <div>
                <label>
                  Crop
                  <select
                    value={profile.crop}
                    onChange={(e) =>
                      setProfile({ ...profile, crop: e.target.value })
                    }
                  >
                    {[
                      "Rice (Paddy)",
                      "Maize",
                      "Cotton",
                      "Tomato",
                      "Chilli",
                      "Sugarcane",
                    ].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Location
                  <select
                    value={profile.location}
                    onChange={(e) =>
                      setProfile({ ...profile, location: e.target.value })
                    }
                  >
                    {[
                      "Bengaluru, Karnataka",
                      "Mysuru, Karnataka",
                      "Nashik, Maharashtra",
                      "Hyderabad, Telangana",
                    ].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Sowing Date
                  <input
                    type="date"
                    required
                    value={profile.sowingDate}
                    onChange={(e) =>
                      setProfile({ ...profile, sowingDate: e.target.value })
                    }
                  />
                </label>
                <label>
                  Acreage
                  <select
                    value={profile.acreage}
                    onChange={(e) =>
                      setProfile({ ...profile, acreage: e.target.value })
                    }
                  >
                    {[
                      "1 Acre",
                      "2 Acres",
                      "3 Acres",
                      "5 Acres",
                      "10 Acres",
                      "20 Acres",
                    ].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
                <button className="button green">Update Farm</button>
              </div>
            </form>
            <section className="farm-weather panel">
              <h2>
                <Sprout />
                Weather Insights{" "}
                <small>– {store.farm.location.split(",")[0]}</small>
              </h2>
              <div className="farm-weather-body">
                <CloudSun size={64} />
                <div>
                  <strong>24°C</strong>
                  <span>Partly Cloudy</span>
                </div>
                <div className="humidity">
                  <span>
                    <Droplet size={18} />
                    Humidity <b>68%</b>
                  </span>
                  <span>
                    <Wind size={18} />
                    Wind <b>12 km/h</b>
                  </span>
                </div>
                <div className="forecast">
                  {["Today", "Tomorrow", "Fri"].map((t, i) => (
                    <div key={t}>
                      {t}
                      <CloudSun size={32} />
                      <span>{[27, 28, 27][i]}° / 20°</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
          <div className="farm-middle-row">
            <section className="growth-tracker panel">
              <h2>
                <Sprout />
                Crop Growth Tracker – {crop}
              </h2>
              <div className="growth-track">
                {[
                  "Sowing",
                  "Vegetative",
                  "Tillering",
                  "Flowering",
                  "Grain Filling",
                  "Harvest",
                ].map((s, i) => (
                  <div key={s}>
                    <button
                      className={profile.stage === s ? "active" : ""}
                      onClick={() => {
                        const f = { ...profile, stage: s };
                        setProfile(f);
                        store.updateFarm(f);
                      }}
                    >
                      <ResilientImage src={asset("growth-" + i)} alt="" />
                      <b>{s}</b>
                      <small>
                        {profile.stage === s
                          ? "(Current Stage)"
                          : i === 0
                            ? "(Completed)"
                            : i === 2
                              ? "(Next)"
                              : ""}
                      </small>
                    </button>
                    {i < 5 && <ArrowRight size={19} />}
                  </div>
                ))}
              </div>
              <div className="progress-bar">
                <span
                  style={{
                    width:
                      profile.stage === "Harvest"
                        ? "100%"
                        : profile.stage === "Sowing"
                          ? "12%"
                          : profile.stage === "Vegetative"
                            ? "32%"
                            : "60%",
                  }}
                />
              </div>
              <p>
                Crop Progress:{" "}
                {profile.stage === "Harvest"
                  ? "100"
                  : profile.stage === "Sowing"
                    ? "12"
                    : profile.stage === "Vegetative"
                      ? "32"
                      : "60"}
                % &nbsp; | &nbsp; Stage: {profile.stage}{" "}
                <small>(illustrative growth tracking)</small>
              </p>
            </section>
            <section className="crop-calendar panel">
              <h2>
                <CalendarDays />
                Crop Calendar <small>– Upcoming Reminders</small>
              </h2>
              <Link to="/crop-calendar">
                View Full Calendar <ArrowRight size={14} />
              </Link>
              {[
                ["In 2 Days", "Apply recommended nitrogen (Urea)"],
                ["In 7 Days", "Weed management (Herbicide)"],
                ["In 12 Days", "Pest monitoring – Stem borer"],
              ].map(([day, text], i) => (
                <div className="reminder-row" key={day}>
                  <CheckCircle size={14} />
                  <span>
                    <b>{day}</b>
                    <br />
                    {text}
                  </span>
                  <button
                    aria-label={"Toggle reminder: " + text}
                    className={reminders[i] ? "enabled" : ""}
                    onClick={() => {
                      setReminders(reminders.map((v, n) => (n === i ? !v : v)));
                      store.notify(
                        reminders[i]
                          ? "Reminder muted on this device."
                          : "Reminder enabled on this device.",
                      );
                    }}
                  >
                    <Bell size={18} />
                  </button>
                </div>
              ))}
            </section>
            <section className="quick-actions panel">
              <h2>ϟ Quick Actions</h2>
              <div>
                {[
                  [Search, "Find Crop Solutions", "/crop-solutions"],
                  [CalendarDays, "Crop Calendar", "/crop-calendar"],
                  [Camera, "Crop Doctor", "/crop-doctor"],
                  [Package, "Recommended Kits", "/crop-kits"],
                ].map(([Icon, t, to]) => {
                  const I = Icon as typeof Search;
                  return (
                    <Link to={to as string} key={t as string}>
                      <I size={34} />
                      <b>{t as string}</b>
                    </Link>
                  );
                })}
              </div>
            </section>
          </div>
          <div className="farm-tools-row">
            <section className="doctor-widget panel">
              <h2>
                <Sprout />
                Crop Doctor <span className="ai-label">AI</span>
              </h2>
              <p>Identify crop issues from a photo and get expert advice.</p>
              <div>
                <Link to="/crop-doctor" className="upload-tile">
                  <Camera size={30} />
                  <b>Upload Crop Photo</b>
                  <small>(JPG, PNG up to 10 MB)</small>
                  <span className="button green small">Upload Photo</span>
                </Link>
                <ResilientImage
                  src={asset("symptom-leaf-spots")}
                  alt="Leaf spots on a crop"
                />
                <ul>
                  <li>Photo preview & symptom intake</li>
                  <li>Expert review integration ready</li>
                  <li>Product & care recommendations</li>
                </ul>
              </div>
            </section>
            <section className="symptom-widget panel">
              <h2>
                <Sprout />
                Symptom Explorer
              </h2>
              <p>Select the problem you're seeing in your crop.</p>
              <div>
                {[
                  ["leaf-spots", "Leaf Spots"],
                  ["yellowing", "Yellowing"],
                  ["pest", "Pest Attack"],
                  ["stunted", "Stunted Growth"],
                ].map(([img, label]) => (
                  <Link to={"/symptoms?issue=" + label} key={label}>
                    <ResilientImage src={asset("symptom-" + img)} alt="" />
                    {label}
                  </Link>
                ))}
              </div>
              <Link to="/symptoms" className="pill-cta">
                Explore All Symptoms <ArrowRight size={15} />
              </Link>
            </section>
            <section className="farm-kits panel">
              <h2>
                <Package />
                Smart Crop Kits <span>Curated for {crop.split(" ")[0]}</span>
              </h2>
              <p>
                All-in-one, stage-specific kits for better growth and
                protection.
              </p>
              <div>
                <ResilientImage src={asset("feature-kits")} alt="Crop kit" />
                <ul>
                  {[
                    "Stage-based nutrition",
                    "Pest & disease protection",
                    "High yield support",
                    "Expert recommended",
                  ].map((t) => (
                    <li key={t}>
                      <CheckCircle size={13} />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <Link to="/crop-kits" className="button orange small">
                Explore Crop Kits <ArrowRight size={15} />
              </Link>
            </section>
          </div>
          <div className="farm-bottom-row">
            <section className="stage-products panel">
              <Heading to="/shop" label="View All Products">
                Stage-wise Product Recommendations
              </Heading>
              <p>
                Best products for {profile.stage} Stage ({crop})
              </p>
              <div className="product-grid four-cols">
                {[products[1], products[0], products[10], products[4]].map(
                  (p) => (
                    <ProductCard product={p} key={p.id} compact />
                  ),
                )}
              </div>
            </section>
            <section className="learning-widget panel">
              <h2>
                <BookOpen />
                Agri Learning <small>– Grow Your Knowledge</small>
              </h2>
              <p>Short videos, guides & expert tips for your crop.</p>
              <div>
                <Link className="learning-image" to="/learning">
                  <ResilientImage
                    src={asset("learning")}
                    alt="Rice crop management learning video"
                  />
                </Link>
                <ul>
                  {[
                    ["Nutrient Management in Rice", "06:12"],
                    ["Common Pests & Control", "07:48"],
                    ["Water Management Tips", "05:36"],
                    ["Higher Yield Practices", "09:10"],
                  ].map(([t, time]) => (
                    <li key={t}>
                      <Link to={"/learning?lesson=" + encodeURIComponent(t)}>
                        <PlayCircle size={16} />
                        {t}
                        <small>{time}</small>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <Link to="/learning">
                View All Videos & Guides <ArrowRight size={14} />
              </Link>
            </section>
            <section className="language-widget panel">
              <h2>
                <Headphones />
                Speak Your Language
              </h2>
              <div>
                {["English", "ಕನ್ನಡ", "తెలుగు", "हिंदी", "தமிழ்"].map((l) => (
                  <button
                    className={language === l ? "active" : ""}
                    key={l}
                    onClick={() => setLanguage(l)}
                  >
                    {l}
                  </button>
                ))}
              </div>
              <Link className="button green" to="/support?voice=true">
                <Mic size={19} />
                Voice Search
              </Link>
              <p>
                {language === "English"
                  ? "Search products, crops or solutions by voice"
                  : "Voice language preference: " + language}
              </p>
            </section>
          </div>
        </main>
        <div className="feature-plan">
          <b>ⓘ Content & Feature Plan</b>
          <span>
            Backend integration and agronomy validation required before go-live:
          </span>
          <span>✓ Crop Doctor (AI + Expert Review)</span>
          <span>✓ Stage-wise Recommendations</span>
          <span>✓ Crop Calendar (Dynamic)</span>
        </div>
      </div>
    </div>
  );
}

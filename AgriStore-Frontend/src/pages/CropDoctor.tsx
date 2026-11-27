import { ResilientImage } from "../components/ResilientImage";
import { useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import {
  Camera,
  Upload,
  TriangleAlert,
  Sprout,
  CheckCircle,
  CalendarDays,
  Plus,
  Trash2,
  BookOpen,
  PlayCircle,
  Settings,
  UserRound,
  Package,
  ShieldCheck,
} from "lucide-react";
import { asset, products } from "../data/catalogue";
import { Heading, ProductCard } from "../components/ui";
import { useStore } from "../context/Store";
import { readStore, writeStore } from "../services/storage";
import { useLanguage } from "../context/Language";
export function CropDoctor() {
  const { t } = useLanguage();
  const [photo, setPhoto] = useState(""),
    [filename, setFilename] = useState(""),
    [error, setError] = useState(""),
    [sent, setSent] = useState(false);
  useEffect(
    () => () => {
      if (photo) URL.revokeObjectURL(photo);
    },
    [photo],
  );
  function select(file?: File) {
    setError("");
    setSent(false);
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError(t("Choose a JPG, PNG or WebP image."));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError(t("The image must be 10 MB or smaller."));
      return;
    }
    setPhoto(URL.createObjectURL(file));
    setFilename(file.name);
  }
  return (
    <main className="standard-page doctor-page">
      <Heading>
        Crop Doctor <span className="ai-label">AI</span>
      </Heading>
      <p>
        {t("Upload a clear crop photo and describe the problem for an expert review.")}
      </p>
      <div className="doctor-layout">
        <section className="panel">
          <label
            className="large-upload"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              select(e.dataTransfer.files[0]);
            }}
          >
            {photo ? (
              <ResilientImage src={photo} alt={t("Your uploaded crop")} />
            ) : (
              <>
                <Camera size={52} />
                <h2>{t("Upload Crop Photo")}</h2>
                <p>{t("Drag a photo here or choose a file.")}</p>
              </>
            )}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              aria-label={t("Upload crop photo")}
              onChange={(e) => select(e.target.files?.[0])}
            />
            <span className="button green">
              <Upload size={16} />
              {t(photo ? "Choose Another Photo" : "Choose Photo")}
            </span>
            <small>{t("JPG, PNG or WebP · Maximum 10 MB")}</small>
          </label>
          {filename && <p>{filename}</p>}
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
        </section>
        <form
          className="panel doctor-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!photo) {
              setError(t("Upload a crop photo first."));
              return;
            }
            setSent(true);
          }}
        >
          <h2>{t("Tell us about your crop")}</h2>
          <label>
            {t("Crop")}
            <select required>
              <option value="Rice (Paddy)">{t("Rice (Paddy)")}</option>
              <option value="Tomato">{t("Tomato")}</option>
              <option value="Cotton">{t("Cotton")}</option>
              <option value="Chilli">{t("Chilli")}</option>
              <option value="Maize">{t("Maize")}</option>
            </select>
          </label>
          <label>
            {t("Growth Stage")}
            <select>
              <option value="Sowing">{t("Sowing")}</option>
              <option value="Vegetative">{t("Vegetative")}</option>
              <option value="Flowering">{t("Flowering")}</option>
              <option value="Fruiting">{t("Fruiting")}</option>
            </select>
          </label>
          <label>
            {t("Describe the symptoms")}
            <textarea
              required
              placeholder={t("Where are the symptoms? When did they start?")}
            />
          </label>
          <button className="button green">{t("Prepare Expert Review")}</button>
          {sent && (
            <div className="info-notice" role="status">
              <CheckCircle />
              <p>
                {t("Photo and symptoms are ready for review. No diagnosis has been generated or sent. Connect the expert review service to submit this case.")}
              </p>
            </div>
          )}
        </form>
      </div>
      <div className="info-notice">
        <TriangleAlert />
        <p>
          {t("A photo alone cannot confirm a crop problem. Treatment and dosage require an approved product label and qualified agronomist advice.")}
        </p>
      </div>
    </main>
  );
}

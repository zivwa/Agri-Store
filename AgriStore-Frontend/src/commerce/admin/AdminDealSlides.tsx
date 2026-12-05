import { asset } from "../../data/catalogue";
import { resolveMediaUrl } from "../services/api";
import { useState, type FormEvent } from "react";
import { ResilientImage } from "../../components/ResilientImage";
import { Feedback, Pending, useResource } from "../pages/CommercePages";
import { api } from "../services/api";
import { messageFor } from "../services/commerce";
import {
  cropClips,
  featureData,
  dealSlideSources,
  type DealSlide,
  type DealSlides,
} from "../services/dealSlides";
import "./merchandising-admin.css";

export default function AdminDealSlides({ banners = false }: { banners?: boolean }) {
  const endpoint = banners ? "/home-banners" : "/deal-slides";
  const slides = useResource<DealSlides>(endpoint);
  const slots = banners ? featureData : cropClips;

  return (
    <section className="commerce-page admin-page merch-admin">
      <div className="page-heading">
        <div>
          <h1>{banners ? "Homepage Banners" : "Deals of the Day"}</h1>
          <p>{banners ? "Replace the artwork for the four homepage promotion cards." : "Replace the four GIFs in the homepage carousel."}</p>
        </div>
      </div>
      <Pending {...slides} retry={slides.reload} />
      {slides.data && slots.map(([id, title], index) => (
        <SlideEditor
          key={id}
          index={index}
          current={slides.data?.[index + 1]}
          endpoint={endpoint}
          bannerTitle={banners ? title : undefined}
        />
      ))}
    </section>
  );
}

function SlideEditor({ index, current, endpoint, bannerTitle }: {
  index: number;
  current?: DealSlide;
  endpoint: string;
  bannerTitle?: string;
}) {
  const slot = index + 1;
  const [saved, setSaved] = useState(current);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const title = bannerTitle ?? `Slide ${slot}`;
  const preview = bannerTitle
    ? saved ? resolveMediaUrl(saved.imageUrl) : asset("carousel-promo-" + featureData[index][0])
    : dealSlideSources(saved ? { [slot]: saved } : null, index).poster;
  const formats = bannerTitle ? "PNG, JPEG or WebP" : "GIF";
  const extension = bannerTitle ? /\.(png|jpe?g|webp)$/i : /\.gif$/i;

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file || busy) return;
    const form = event.currentTarget;
    setError("");
    setMessage("");
    if (!file.size || file.size > 5 * 1024 * 1024 || !extension.test(file.name)) {
      setError(`Choose a nonempty ${formats} file up to 5 MB.`);
      return;
    }

    setBusy(true);
    try {
      const data = new FormData();
      data.append("file", file);
      const result = await api.post<DealSlide>(`/admin${endpoint}/${slot}`, data);
      setSaved(result.data);
      setFile(null);
      form.reset();
      setMessage(`${title} updated.`);
    } catch (failure) {
      setError(messageFor(failure));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="merch-editor deal-slide-editor" onSubmit={save}>
      <ResilientImage src={preview} alt={`Current ${title} preview`} />
      <div>
        <h2>{title}</h2>
        <label className="merch-upload">
          Replacement {bannerTitle ? "image" : "GIF"}
          <input
            type="file"
            accept={bannerTitle ? ".png,.jpg,.jpeg,.webp" : ".gif,image/gif"}
            disabled={busy}
            onChange={(event) => {
              setFile(event.target.files?.[0] ?? null);
              setError("");
              setMessage("");
            }}
          />
          <small>{formats} up to 5 MB.</small>
        </label>
        <Feedback error={error} message={message} />
        <button className="primary-button" disabled={busy || !file}>
          {busy ? "Uploading…" : `Update ${title}`}
        </button>
      </div>
    </form>
  );
}

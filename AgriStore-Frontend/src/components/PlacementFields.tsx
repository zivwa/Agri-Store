import type { Crop, Pest } from "../commerce/types/catalog";
import {
  cropOptions,
  pestsFor,
  sections,
  typesFor,
  usesCrop,
  type Placement,
} from "../lib/placement";
import { useLanguage } from "../context/Language";

type Props = {
  value: Placement;
  onChange: (placement: Placement) => void;
  crops: Crop[];
  pests: Pest[];
  filter?: boolean;
  fixedSection?: boolean;
};

export function PlacementFields({
  value,
  onChange,
  crops,
  pests,
  filter,
  fixedSection,
}: Props) {
  const { t } = useLanguage();
  const types = typesFor(value.section);
  const filteredPests = pestsFor(value.crop, pests);
  const typeLabel =
    value.section === "organic"
      ? "Organic product type"
      : value.section === "nutrients"
        ? "Nutrient type"
        : "Subcategory";
  return (
    <div className="placement-fields">
      {!fixedSection && (
        <label>
          {t("Section")}
          <select
            value={value.section}
            onChange={(event) =>
              onChange({
                section: event.target.value,
                type: "",
                crop: "",
                pest: "",
              })
            }
          >
            {filter && <option value="">{t("All sections")}</option>}
            {Object.entries(sections).map(([id, { title }]) => (
              <option key={id} value={id}>
                {t(title)}
              </option>
            ))}
          </select>
        </label>
      )}
      {types.length > 0 && (
        <label>
          {t(typeLabel)}
          <select
            required={!filter}
            value={value.type}
            onChange={(event) =>
              onChange({ ...value, type: event.target.value })
            }
          >
            <option value="">
              {t(filter ? "All types" : "Choose a type")}
            </option>
            {types.map((type) => (
              <option key={type.id} value={type.id}>
                {t(type.name)}
              </option>
            ))}
          </select>
        </label>
      )}
      {usesCrop(value.section) && (
        <label>
          {t("Crop")}
          <select
            required={!filter}
            value={value.crop}
            onChange={(event) =>
              onChange({ ...value, crop: event.target.value, pest: "" })
            }
          >
            <option value="">
              {t(filter ? "All crops" : "Choose a crop")}
            </option>
            {cropOptions(crops, value.crop).map((crop) => (
              <option key={crop.id} value={crop.slug}>
                {t(crop.slug === "rice" ? "Paddy / Rice" : crop.name)}
              </option>
            ))}
          </select>
        </label>
      )}
      {value.section === "pest" && (
        <label>
          {t("Pest or disease")}
          <select
            disabled={!value.crop}
            required={!filter}
            value={value.pest}
            onChange={(event) =>
              onChange({ ...value, pest: event.target.value })
            }
          >
            <option value="">
              {!value.crop
                ? t("Choose a crop first")
                : filter
                  ? t("All pests and diseases for this crop")
                  : t("Choose a pest or disease")}
            </option>
            {filteredPests.map((pest) => (
              <option key={pest.id} value={pest.slug}>
                {t(pest.name)}
              </option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
}

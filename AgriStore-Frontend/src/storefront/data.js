export const asset = (name) => `/storefront-assets/${name}.webp`;
export const categories = [
  ["Seeds", "seeds"],
  ["Fertilizers", "fertilizers"],
  ["Pesticides", "pesticides"],
  ["Fungicides", "fungicides"],
  ["Herbicides", "herbicides"],
  ["Crop Nutrition", "crop-nutrition"],
  ["Farm Tools", "farm-tools"],
  ["Irrigation", "irrigation"],
  ["Organic Inputs", "organic-inputs"],
  ["Crop Kits", "crop-kits"],
].map(([name, slug]) => ({ name, slug }));
export const homeCategories = [
  {
    name: "Seeds",
    slug: "seeds",
    image: "/storefront-assets/seeds-category-hd.png",
    navIcon: asset("nav-seeds"),
    to: "/category/seeds",
  },
  {
    name: "Insecticides",
    slug: "insecticides",
    image: "/storefront-assets/insecticides-category-hd.png",
    navIcon: asset("nav-pesticides"),
    to: "/products?collection=Insecticides",
  },
  {
    name: "Fungicides",
    slug: "fungicides",
    image: "/storefront-assets/fungicides-category-hd.png",
    navIcon: asset("nav-fungicides"),
    to: "/category/fungicides",
  },
  {
    name: "Herbicides",
    slug: "herbicides",
    image: "/storefront-assets/herbicides-category-hd.png",
    navIcon: asset("nav-herbicides"),
    to: "/category/herbicides",
  },
  {
    name: "Growth Promoters",
    slug: "growth-promoters",
    image: "/storefront-assets/growth-promoters-category-hd.png",
    navIcon: asset("nav-organic-inputs"),
    to: "/products?collection=Growth%20Promoters",
  },
  {
    name: "Nutrition",
    slug: "nutrition",
    image: "/storefront-assets/nutrition-category-hd.png",
    navIcon: asset("nav-crop-nutrition"),
    to: "/category/crop-nutrition",
  },
  {
    name: "N.P.K",
    slug: "npk",
    image: "/storefront-assets/npk-category-hd.png",
    navIcon: asset("nav-fertilizers"),
    to: "/products?collection=N.P.K",
  },
];
export const brands = [
  ["Bayer", "bayer"],
  ["UPL", "upl"],
  ["Syngenta", "syngenta"],
  ["FMC", "fmc"],
  ["PI Industries", "pi"],
  ["IFFCO", "iffco"],
  ["Coromandel", "coromandel"],
  ["Rallis", "rallis"],
  ["Sumitomo", "sumitomo"],
  ["Tata Rallis", "tata"],
].map(([name, slug]) => ({
  name,
  slug,
  logo: `/storefront-assets/brands/${slug}.${["upl", "pi", "coromandel"].includes(slug) ? "png" : "svg"}`,
}));
export const money = (value) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 2,
}).format(value);

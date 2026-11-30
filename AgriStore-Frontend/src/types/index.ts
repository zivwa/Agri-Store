import type { FarmingInputId } from "../data/farming-inputs";

export interface ProductPack {
  pack: string;
  price: number;
  mrp?: number;
  sample?: boolean;
  stock?: number | null;
}

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  category: string;
  categories?: string[];
  brand: string;
  crop: string[];
  stages?: string[];
  price: number;
  mrp: number;
  pack: string;
  packOptions?: ProductPack[];
  rating: number;
  reviews: number;
  image: string;
  images?: string[];
  badge: string;
  stock: number | null;
  organic?: boolean;
  farmingInput?: FarmingInputId;
  demo?: boolean;
}
export interface CartItem {
  id: string;
  quantity: number;
  pack: string;
  price: number;
}
export interface FarmProfile {
  crop: string;
  location: string;
  sowingDate: string;
  acreage: string;
  stage: string;
}

export type CartItem = {
  productId: string;
  quantity: number;
  name: string;
  unitPricePaise: number;
  lineTotalPaise: number;
  availableStock: number;
  active: boolean;
  imageUrl: string | null;
};
export type Cart = {
  items: CartItem[];
  itemsSubtotalPaise: number;
  currency: string;
};
export type AddressInput = {
  recipientName: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  stateCode: string;
  pincode: string;
  countryCode: "IN";
};
export type Address = AddressInput & { id: string };
export const money = (paise: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(
    paise / 100,
  );

import type { CartItem, Product } from "../types";

export const freeDeliveryThreshold = 1999;
export function addToCart(
  cart: CartItem[],
  product: Product,
  quantity = 1,
  pack = product.pack,
  price = product.price,
): CartItem[] {
  const count = Math.max(1, Math.floor(quantity));
  const existing = cart.find((x) => x.id === product.id && x.pack === pack);
  return existing
    ? cart.map((x) =>
        x === existing
          ? { ...x, quantity: Math.min(x.quantity + count, product.stock) }
          : x,
      )
    : [
        ...cart,
        {
          id: product.id,
          quantity: Math.min(count, product.stock),
          pack,
          price,
        },
      ];
}
export function setCartQuantity(
  cart: CartItem[],
  id: string,
  pack: string,
  quantity: number,
): CartItem[] {
  return cart
    .map((x) =>
      x.id === id && x.pack === pack
        ? { ...x, quantity: Math.max(0, Math.floor(quantity)) }
        : x,
    )
    .filter((x) => x.quantity > 0);
}
export function cartTotals(cart: CartItem[]) {
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const shipping = subtotal >= freeDeliveryThreshold || subtotal === 0 ? 0 : 99;
  return { subtotal, shipping, total: subtotal + shipping };
}

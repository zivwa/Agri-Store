import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Minus,
  Plus,
  Trash2,
  Scale,
  ShieldCheck,
  ShoppingCart,
  CheckCircle,
} from "lucide-react";
import { products, asset, money } from "../data/catalogue";
import { useStore } from "../context/Store";
import { cartTotals } from "../lib/cart";
import { EmptyState, Heading, ProductCard } from "../components/ui";
export function Wishlist() {
  const store = useStore();
  return (
    <main className="standard-page">
      <Heading>My Wishlist</Heading>
      {store.wishlist.length ? (
        <div className="product-grid four-cols">
          {products
            .filter((p) => store.wishlist.includes(p.id))
            .map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
        </div>
      ) : (
        <EmptyState title="Your wishlist is waiting">
          Save your favourite farm products using the heart icon.
        </EmptyState>
      )}
    </main>
  );
}

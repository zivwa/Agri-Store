import { ResilientImage } from "../components/ResilientImage";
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
export function Compare() {
  const store = useStore(),
    navigate = useNavigate();
  const selected = products.filter((p) => store.compare.includes(p.id));
  return (
    <main className="standard-page">
      <Heading>Product Comparison</Heading>
      <p>
        Compare up to 3 products. Composition and crop suitability must be
        checked against official labels.
      </p>
      {selected.length ? (
        <div className="comparison-table-wrap">
          <table className="comparison-table">
            <thead>
              <tr>
                <th>Product details</th>
                {selected.map((p) => (
                  <th key={p.id}>
                    <button
                      className="remove-compare"
                      onClick={() => store.comparison(p.id)}
                    >
                      Remove ✕
                    </button>
                    <Link to={"/product/" + p.id}>
                      <ResilientImage src={asset(p.image)} alt="" />
                      <h3>{p.name}</h3>
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ["Price", (p: any) => money(p.price)],
                ["Brand", (p: any) => p.brand],
                ["Category", (p: any) => p.category],
                ["Pack Size", (p: any) => p.pack],
                ["Crops", (p: any) => p.crop.join(", ")],
                ["Stock", (p: any) => p.stock + " available"],
              ].map(([label, get]) => (
                <tr key={label as string}>
                  <th>{label as string}</th>
                  {selected.map((p) => (
                    <td key={p.id}>{(get as (p: any) => string)(p)}</td>
                  ))}
                </tr>
              ))}
              <tr>
                <th>Shop</th>
                {selected.map((p) => (
                  <td key={p.id}>
                    <button
                      className="button green"
                      onClick={() => store.add(p)}
                    >
                      <ShoppingCart size={16} />
                      Add to Cart
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="Choose products to compare">
          Select the Compare checkbox on shop products. You can add up to three.
        </EmptyState>
      )}
      <button className="button outline" onClick={() => navigate("/shop")}>
        Add Products to Compare
      </button>
    </main>
  );
}

import { useAuth } from "./commerce/auth/AuthContext";
import CommerceLayout from "./commerce/layouts/CommerceLayout";
import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import {
  Routes,
  Route,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useLanguage } from "./context/Language";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import NewStorefrontLayout, { HomePage, CatalogPage, ProductPage, BrandsPage, CropKitPage, PestPage, WishlistPage, CartPage, CropsPage, InfoPage } from "./zip-storefront/App.jsx";
import MyFarm from "./pages/MyFarm";
import Support from "./pages/Support";
import { StorefrontCart } from "./commerce/StorefrontCart";
import { Compare } from "./pages/Compare";
import { CropDoctor } from "./pages/CropDoctor";
import { Symptoms } from "./pages/Symptoms";
import { Calendar } from "./pages/Calendar";
import { Records } from "./pages/Records";
import { Learning } from "./pages/Learning";
import { adminRoutes, customerRoutes } from "./commerce/routes";
import "./commerce/archive.css";

import { SettingsPage } from "./pages/SettingsPage";
import { Information } from "./pages/Information";
import { NotFound } from "./pages/NotFound";
function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const section = hash && document.getElementById(hash.slice(1));
    if (section) {
      section.scrollIntoView();
    } else {
      window.scrollTo({ top: 0 });
    }
  }, [pathname, hash]);
  return null;
}
function StorefrontLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { t } = useLanguage();
  // BrowserRouter indexes entries it creates and starts direct visits at zero.
  const canGoBack = window.history.state?.idx > 0;

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <Header />
      <div id="main-content" tabIndex={-1}>
        {pathname !== "/" && (
          <div className="page-back">
            <button
              type="button"
              onClick={() => {
                if (canGoBack) {
                  navigate(-1);
                } else {
                  navigate("/", { replace: true });
                }
              }}
            >
              <ArrowLeft size={18} aria-hidden="true" />
              {t(canGoBack ? "Back" : "Back to Home")}
            </button>
          </div>
        )}
        <Outlet />
      </div>
      {pathname !== "/my-farm" && <Footer />}
    </>
  );
}

function CommerceAppearance() {
  return (
    <div className="archive-commerce">
      <div className="commerce-app">
        <Outlet />
      </div>
    </div>
  );
}



export default function App() {
  const { user } = useAuth();
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<CommerceAppearance />}>
          {adminRoutes}
          {customerRoutes}
          {user && (
            <Route element={<CommerceLayout />}>
              <Route path="/cart" element={<StorefrontCart />} />
            </Route>
          )}
        </Route>
        <Route element={<NewStorefrontLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<CatalogPage />} />
          <Route path="/products" element={<CatalogPage />} />
          <Route path="/category/:slug" element={<CatalogPage />} />
          <Route path="/offers" element={<CatalogPage />} />
          <Route path="/crop-kits" element={<CatalogPage />} />
          <Route path="/brands" element={<BrandsPage />} />
          <Route path="/crop-kit" element={<CropKitPage />} />
          <Route path="/crops" element={<CropsPage />} />
          <Route path="/crop-solutions" element={<CropKitPage />} />
          <Route path="/pest-control" element={<PestPage />} />
            <Route path="/product/:id" element={<ProductPage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            {!user && <Route path="/cart" element={<CartPage />} />}
          <Route path="/information/:page" element={<InfoPage />} />
        </Route>
        <Route element={<StorefrontLayout />}>
          <Route path="/home-classic" element={<Home variant="classic" />} />
          <Route
            path="/home-companion"
            element={<Home variant="companion" />}
          />
          <Route path="/my-farm" element={<MyFarm />} />
          <Route path="/support" element={<Support />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/crop-doctor" element={<CropDoctor />} />
          <Route path="/symptoms" element={<Symptoms />} />
          <Route path="/crop-calendar" element={<Calendar />} />
          <Route path="/records" element={<Records />} />
          <Route path="/learning" element={<Learning />} />

          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/about" element={<Information />} />
          <Route path="/app" element={<Information />} />
          <Route path="/policies" element={<Information />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}

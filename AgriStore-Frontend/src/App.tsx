import { useAuth } from "./commerce/auth/AuthContext";
import CommerceLayout from "./commerce/layouts/CommerceLayout";
import { useEffect } from "react";
import {
  Routes,
  Route,
  Outlet,
  useLocation,
} from "react-router-dom";
import { useLanguage } from "./context/Language";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import Product from "./pages/Product";
import CropSolutions from "./pages/CropSolutions";
import PestControl from "./pages/PestControl";
import MyFarm from "./pages/MyFarm";
import Support from "./pages/Support";
import { StorefrontCart } from "./commerce/StorefrontCart";
import { Wishlist } from "./pages/Wishlist";
import { Compare } from "./pages/Compare";
import { CropDoctor } from "./pages/CropDoctor";
import { Symptoms } from "./pages/Symptoms";
import { Calendar } from "./pages/Calendar";
import { Records } from "./pages/Records";
import { Learning } from "./pages/Learning";
import { adminRoutes, customerRoutes } from "./commerce/routes";
import "./commerce/archive.css";
import { Brands } from "./pages/Brands";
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
  const { t } = useLanguage();

  return (
    <>
      <a className="skip-link" href="#main-content">
        {t("Skip to content")}
      </a>

      <Header />
      <div id="main-content" tabIndex={-1}>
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
        <Route element={<StorefrontLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/home-classic" element={<Home variant="classic" />} />
          <Route
            path="/home-companion"
            element={<Home variant="companion" />}
          />
          <Route path="/shop" element={<Shop />} />
          <Route path="/offers" element={<Shop offers />} />
          <Route path="/crop-kits" element={<Shop kits />} />
          <Route path="/product/:id" element={<Product />} />
          <Route path="/crop-solutions" element={<CropSolutions />} />
          <Route path="/pest-control" element={<PestControl />} />
          <Route path="/my-farm" element={<MyFarm />} />
          <Route path="/support" element={<Support />} />
          {!user && <Route path="/cart" element={<StorefrontCart />} />}
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/crop-doctor" element={<CropDoctor />} />
          <Route path="/symptoms" element={<Symptoms />} />
          <Route path="/crop-calendar" element={<Calendar />} />
          <Route path="/records" element={<Records />} />
          <Route path="/learning" element={<Learning />} />

          <Route path="/brands" element={<Brands />} />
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

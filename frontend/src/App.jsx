import React, { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { useSelector } from "react-redux";
import { ClipLoader } from "react-spinners";
import PageTitle from "./components/PageTitle";
import SiteLayout from "./components/site/SiteLayout";
import HomePage from "./pages/site/HomePage";
import useGetCurrentUser from "./CustomHooks/getCurrentUser";

// Route-level code splitting: each page is downloaded only when visited.
const AdminLogin = lazy(() => import("./pages/AdminLogin"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const AdminLayout = lazy(() => import("./components/AdminLayout"));
const ProfilePage = lazy(() => import("./pages/admin/ProfilePage"));
const InquiriesPage = lazy(() => import("./pages/admin/InquiriesPage"));
const InquiryDetailPage = lazy(() => import("./pages/admin/InquiryDetailPage"));
const FollowupsPage = lazy(() => import("./pages/admin/FollowupsPage"));
const AboutPage = lazy(() => import("./pages/site/AboutPage"));
const CatalogPage = lazy(() => import("./pages/site/CatalogPage"));
const ContactPage = lazy(() => import("./pages/site/ContactPage"));
const NewsPage = lazy(() => import("./pages/site/NewsPage"));
const StoryDetailPage = lazy(() => import("./pages/site/StoryDetailPage"));
const PrivacyPolicyPage = lazy(() => import("./pages/site/PrivacyPolicyPage"));
const TermsPage = lazy(() => import("./pages/site/TermsPage"));
const StoreLocatorPage = lazy(() => import("./pages/site/StoreLocatorPage"));

// production builds set VITE_SERVER_URL="" so API calls go to the same origin (nginx proxies /api and /uploads)
export const serverUrl = import.meta.env.VITE_SERVER_URL ?? "http://localhost:8000";

function App() {
  useGetCurrentUser();
  const { userData, authChecked } = useSelector((state) => state.user);
  const isAdmin = userData?.role === "admin";

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <ClipLoader size={50} color="#000" />
      </div>
    );
  }

  return (
    <>
      <PageTitle />
      <ToastContainer limit={1} position="top-center" newestOnTop hideProgressBar={false} />
      <Suspense fallback={null}>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/news" element={<NewsPage />} />
          <Route path="/news/:id" element={<StoryDetailPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/stores" element={<StoreLocatorPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms" element={<TermsPage />} />
        </Route>
        <Route
          path="/admin"
          element={isAdmin ? <Navigate to={"/admin/dashboard"} /> : <AdminLogin />}
        />
        <Route
          path="/admin"
          element={isAdmin ? <AdminLayout /> : <Navigate to={"/admin"} />}
        >
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="inquiries" element={<InquiriesPage />} />
          <Route path="inquiries/followups" element={<FollowupsPage />} />
          <Route path="inquiries/:id" element={<InquiryDetailPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
      </Suspense>
    </>
  );
}

export default App;

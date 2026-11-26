import React, { useState } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import MobileStatusBar from './components/MobileStatusBar';
import DesktopNavbar from './components/DesktopNavbar';
import DesktopFooter from './components/DesktopFooter';
import BottomNav from './components/BottomNav';
import FranchiseBottomNav from './components/FranchiseBottomNav';
import BusinessBottomNav from './components/BusinessBottomNav';
import AdminBottomNav from './components/AdminBottomNav';
import SplashScreenOverlay from './components/SplashScreenOverlay';
import ToastContainer from './components/ToastContainer';
import DownloadAppModal from './components/DownloadAppModal';

// Core Pages
import SplashScreen from './pages/SplashScreen';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ProtectedRoute from './components/ProtectedRoute';
import UserDashboardPage from './pages/UserDashboardPage';
import HomePage from './pages/HomePage';
import OffersPage from './pages/OffersPage';
import OfferDetailsPage from './pages/OfferDetailsPage';
import MapPage from './pages/MapPage';
import ProfilePage from './pages/ProfilePage';
import SubscribePage from './pages/SubscribePage';

// Admin Master Command Hub
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminCustomersPage from './pages/AdminCustomersPage';
import AdminMerchantsPage from './pages/AdminMerchantsPage';
import AdminFranchisesPage from './pages/AdminFranchisesPage';
import AdminFinancePage from './pages/AdminFinancePage';
import AdminShopRequestsPage from './pages/AdminShopRequestsPage';
import AdminFranchiseRequestsPage from './pages/AdminFranchiseRequestsPage';
import AdminOfferRequestsPage from './pages/AdminOfferRequestsPage';

// Business Merchant Portal & Sub-Pages
import BusinessPanelPage from './pages/BusinessPanelPage';
import BusinessPostOfferPage from './pages/BusinessPostOfferPage';
import BusinessAnalyticsPage from './pages/BusinessAnalyticsPage';
import BusinessProfilePage from './pages/BusinessProfilePage';

// Franchise Portal & Dedicated Sub-Pages
import FranchisePanelPage from './pages/FranchisePanelPage';
import FranchiseRegisterBusinessPage from './pages/FranchiseRegisterBusinessPage';
import FranchiseManageOffersPage from './pages/FranchiseManageOffersPage';
import EarningsPage from './pages/EarningsPage';
import FranchiseReportsPage from './pages/FranchiseReportsPage';
import FranchiseProfilePage from './pages/FranchiseProfilePage';

// Profile Sub-Pages
import MyOffersPage from './pages/MyOffersPage';
import SavedOffersPage from './pages/SavedOffersPage';
import NotificationsPage from './pages/NotificationsPage';
import ChangeAreaPage from './pages/ChangeAreaPage';
import HelpSupportPage from './pages/HelpSupportPage';
import AboutUsPage from './pages/AboutUsPage';

function AppLayout() {
  const location = useLocation();
  const { deviceFrame } = useApp();

  // Show entry splash screen overlay on first website visit
  const [showEntrySplash, setShowEntrySplash] = useState(() => {
    const hasSeenSplash = sessionStorage.getItem('offers_now_splash_seen');
    return !hasSeenSplash;
  });

  const handleSplashFinish = () => {
    sessionStorage.setItem('offers_now_splash_seen', 'true');
    setShowEntrySplash(false);
  };

  // Bottom Navigation Determination
  const isAdminSection = location.pathname.startsWith('/admin');
  const isFranchiseSection = location.pathname.startsWith('/franchise');
  const isBusinessSection = location.pathname.startsWith('/business');
  const isConsumerSection = ['/home', '/offers', '/map', '/profile'].includes(location.pathname) || location.pathname.startsWith('/offers/');
  
  const isSplashRoute = location.pathname === '/';
  const isAuthRoute = location.pathname.startsWith('/login') || location.pathname.startsWith('/signup') || location.pathname === '/forgot-password';

  return (
    <div className="app-wrapper">
      {/* Luxury Golden Toast Notification Container */}
      <ToastContainer />

      {/* Website "Download Our App" Modal Popup */}
      <DownloadAppModal />

      {/* Desktop Wide Navigation Bar (Shown only on >= 1024px screens) */}
      {!isSplashRoute && !isAuthRoute && <DesktopNavbar />}

      {/* Dynamic Splash Screen on Website Entry */}
      {showEntrySplash && (
        <SplashScreenOverlay onFinished={handleSplashFinish} duration={2600} />
      )}

      {/* Main Viewport Container */}
      <div className={`phone-viewport-container ${deviceFrame ? 'framed-mode' : ''}`}>
        {!isSplashRoute && <MobileStatusBar />}
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative' }}>
          <Routes>
            <Route path="/" element={<SplashScreen />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/login/:roleSlug" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/signup/:roleSlug" element={<SignupPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/home" element={<HomePage />} />
            <Route path="/offers" element={<OffersPage />} />
            <Route path="/offers/:id" element={<OfferDetailsPage />} />
            <Route path="/categories/:slug" element={<OffersPage />} />
            <Route path="/map" element={<MapPage />} />
            <Route path="/subscribe" element={<SubscribePage />} />
            <Route path="/contact" element={<HelpSupportPage />} />

            {/* User Role Dashboard */}
            <Route path="/user/dashboard" element={<ProtectedRoute allowedRoles={['user', 'master_super_admin']}><UserDashboardPage /></ProtectedRoute>} />
            <Route path="/user/orders" element={<ProtectedRoute allowedRoles={['user', 'master_super_admin']}><UserDashboardPage /></ProtectedRoute>} />
            <Route path="/user/profile" element={<ProtectedRoute allowedRoles={['user', 'master_super_admin']}><ProfilePage /></ProtectedRoute>} />
            <Route path="/user/saved-offers" element={<ProtectedRoute allowedRoles={['user', 'master_super_admin']}><SavedOffersPage /></ProtectedRoute>} />
            <Route path="/user/notifications" element={<ProtectedRoute allowedRoles={['user', 'master_super_admin']}><NotificationsPage /></ProtectedRoute>} />

            {/* Admin Command Center */}
            <Route path="/admin" element={<ProtectedRoute allowedRoles={['master_super_admin']}><AdminDashboardPage /></ProtectedRoute>} />
            <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['master_super_admin']}><AdminDashboardPage /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['master_super_admin']}><AdminCustomersPage /></ProtectedRoute>} />
            <Route path="/admin/merchants" element={<ProtectedRoute allowedRoles={['master_super_admin']}><AdminMerchantsPage /></ProtectedRoute>} />
            <Route path="/admin/franchises" element={<ProtectedRoute allowedRoles={['master_super_admin']}><AdminFranchisesPage /></ProtectedRoute>} />
            <Route path="/admin/finance" element={<ProtectedRoute allowedRoles={['master_super_admin']}><AdminFinancePage /></ProtectedRoute>} />
            <Route path="/admin/shop-requests" element={<ProtectedRoute allowedRoles={['master_super_admin']}><AdminShopRequestsPage /></ProtectedRoute>} />
            <Route path="/admin/franchise-requests" element={<ProtectedRoute allowedRoles={['master_super_admin']}><AdminFranchiseRequestsPage /></ProtectedRoute>} />
            <Route path="/admin/offer-requests" element={<ProtectedRoute allowedRoles={['master_super_admin']}><AdminOfferRequestsPage /></ProtectedRoute>} />

            {/* Business Merchant Portal & Sub-Pages */}
            <Route path="/business" element={<ProtectedRoute allowedRoles={['business', 'master_super_admin']}><BusinessPanelPage /></ProtectedRoute>} />
            <Route path="/business/dashboard" element={<ProtectedRoute allowedRoles={['business', 'master_super_admin']}><BusinessPanelPage /></ProtectedRoute>} />
            <Route path="/business/post-offer" element={<ProtectedRoute allowedRoles={['business', 'master_super_admin']}><BusinessPostOfferPage /></ProtectedRoute>} />
            <Route path="/business/analytics" element={<ProtectedRoute allowedRoles={['business', 'master_super_admin']}><BusinessAnalyticsPage /></ProtectedRoute>} />
            <Route path="/business/my-offers" element={<ProtectedRoute allowedRoles={['business', 'master_super_admin']}><OffersPage /></ProtectedRoute>} />
            <Route path="/business/profile" element={<ProtectedRoute allowedRoles={['business', 'master_super_admin']}><BusinessProfilePage /></ProtectedRoute>} />

            {/* Franchise Portal & Dedicated Sub-Pages */}
            <Route path="/franchise" element={<ProtectedRoute allowedRoles={['area_franchise', 'master_super_admin']}><FranchisePanelPage /></ProtectedRoute>} />
            <Route path="/franchise/dashboard" element={<ProtectedRoute allowedRoles={['area_franchise', 'master_super_admin']}><FranchisePanelPage /></ProtectedRoute>} />
            <Route path="/franchise/register-business" element={<ProtectedRoute allowedRoles={['area_franchise', 'master_super_admin']}><FranchiseRegisterBusinessPage /></ProtectedRoute>} />
            <Route path="/franchise/manage-offers" element={<ProtectedRoute allowedRoles={['area_franchise', 'master_super_admin']}><FranchiseManageOffersPage /></ProtectedRoute>} />
            <Route path="/franchise/earnings" element={<ProtectedRoute allowedRoles={['area_franchise', 'master_super_admin']}><EarningsPage /></ProtectedRoute>} />
            <Route path="/franchise/reports" element={<ProtectedRoute allowedRoles={['area_franchise', 'master_super_admin']}><FranchiseReportsPage /></ProtectedRoute>} />
            <Route path="/franchise/profile" element={<ProtectedRoute allowedRoles={['area_franchise', 'master_super_admin']}><FranchiseProfilePage /></ProtectedRoute>} />

            {/* Customer Profile & Sub-Pages */}
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/profile/my-offers" element={<MyOffersPage />} />
            <Route path="/profile/saved-offers" element={<SavedOffersPage />} />
            <Route path="/profile/notifications" element={<NotificationsPage />} />
            <Route path="/profile/change-area" element={<ChangeAreaPage />} />
            <Route path="/profile/help" element={<HelpSupportPage />} />
            <Route path="/profile/about" element={<AboutUsPage />} />

            <Route path="*" element={<Navigate to="/home" replace />} />
          </Routes>
        </main>

        {/* Dedicated Bottom Navigations based on Portal */}
        {isAdminSection && <AdminBottomNav />}
        {isFranchiseSection && <FranchiseBottomNav />}
        {isBusinessSection && <BusinessBottomNav />}
        {isConsumerSection && <BottomNav />}
      </div>

      {/* Desktop Luxury Footer (Shown only on >= 1024px screens) */}
      {!isSplashRoute && !isAuthRoute && <DesktopFooter />}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppLayout />
    </AppProvider>
  );
}

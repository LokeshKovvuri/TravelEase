import { useState } from "react";
import Sidebar, { MobileNavigation } from "./Sidebar";
import TopHeader from "./TopHeader";

function TEALayout({ children }) {
  const [mobileNavigationOpen, setMobileNavigationOpen] = useState(false);
  const openNavigation = () => setMobileNavigationOpen(true);
  return (
    <div className="tea-app-shell">
      <a className="tea-skip-link" href="#tea-main">Skip to content</a>
      <Sidebar mobileOpen={mobileNavigationOpen} onMobileClose={() => setMobileNavigationOpen(false)} />
      <div className="tea-app-main">
        <TopHeader onMenuOpen={openNavigation} />
        <main id="tea-main" className="tea-page-content" tabIndex={-1}>{children}</main>
      </div>
      <MobileNavigation onMore={openNavigation} />
    </div>
  );
}
export default TEALayout;

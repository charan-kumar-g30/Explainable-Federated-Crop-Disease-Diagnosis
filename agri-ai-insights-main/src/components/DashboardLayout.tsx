import { Outlet, useLocation, Link } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Leaf } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";

// Map routes to page titles for document.title
const PAGE_TITLES: Record<string, string> = {
  "/dashboard/prediction": "Crop Doctor | XFedCrop",
  "/prediction": "Crop Doctor | XFedCrop",
  "/dashboard/explainability": "Visual Leaf Map | XFedCrop",
  "/explainability": "Visual Leaf Map | XFedCrop",
  "/dashboard/federated": "Farmer Network | XFedCrop",
  "/federated": "Farmer Network | XFedCrop",
  "/dashboard/info": "Crop Spray Guide | XFedCrop",
  "/info": "Crop Spray Guide | XFedCrop",
  "/dataset": "Crop Spray Guide | XFedCrop",
  "/dashboard/admin": "Farm Records | XFedCrop",
  "/admin": "Farm Records | XFedCrop",
};

export default function DashboardLayout() {
  const location = useLocation();

  useEffect(() => {
    const title = PAGE_TITLES[location.pathname] ?? "Dashboard | XFedCrop";
    document.title = title;
  }, [location.pathname]);

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full max-w-full overflow-x-hidden">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
          {/* Dashboard header */}
          <header className="h-14 flex items-center justify-between glass-nav px-4 sticky top-0 z-40 flex-shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <SidebarTrigger aria-label="Toggle sidebar" />
              {/* Clickable logo */}
              <Link
                to="/"
                className="flex items-center gap-2 hover:opacity-80 transition-opacity group min-w-0"
                aria-label="XFedCrop — Go to home"
              >
                <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
                  <Leaf className="h-4 w-4 text-primary" />
                </div>
                <span className="font-bold text-foreground truncate hidden sm:block">XFedCrop</span>
              </Link>
            </div>
            <ThemeToggle />
          </header>

          {/* Page content */}
          <main className="flex-1 p-4 sm:p-6 overflow-x-hidden overflow-y-auto">
            {/* Visual breadcrumbs with schema microdata */}
            <Breadcrumbs />

            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="max-w-full"
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

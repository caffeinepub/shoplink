import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Heart, Home, Search, Tag, User } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { InternetIdentityProvider } from "./hooks/useInternetIdentity";
import { DealsScreen } from "./screens/DealsScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { ProfileScreen } from "./screens/ProfileScreen";
import { SearchScreen } from "./screens/SearchScreen";
import { WishlistScreen } from "./screens/WishlistScreen";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

type Tab = "home" | "search" | "deals" | "wishlist" | "profile";

const NAV_ITEMS: { id: Tab; label: string; icon: typeof Home }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "search", label: "Search", icon: Search },
  { id: "deals", label: "Deals", icon: Tag },
  { id: "wishlist", label: "Wishlist", icon: Heart },
  { id: "profile", label: "Profile", icon: User },
];

function AppContent() {
  const [activeTab, setActiveTab] = useState<Tab>("home");

  const navigateTo = (tab: Tab) => setActiveTab(tab);

  return (
    <div className="min-h-screen bg-background flex items-start justify-center">
      <div
        className="w-full max-w-md mx-auto relative flex flex-col"
        style={{ minHeight: "100svh" }}
      >
        {/* Screen Content */}
        <main className="flex-1 overflow-hidden pb-16">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {activeTab === "home" && (
                <HomeScreen onSearchFocus={() => navigateTo("search")} />
              )}
              {activeTab === "search" && (
                <SearchScreen onBack={() => navigateTo("home")} />
              )}
              {activeTab === "deals" && <DealsScreen />}
              {activeTab === "wishlist" && <WishlistScreen />}
              {activeTab === "profile" && <ProfileScreen />}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Bottom Navigation */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-card border-t border-border z-50">
          <div className="flex items-center justify-around px-2 py-2">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
              <button
                type="button"
                key={id}
                onClick={() => navigateTo(id)}
                className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors ${
                  activeTab === id
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                data-ocid={`nav.${id}.link`}
              >
                <div className="relative">
                  <Icon
                    size={22}
                    className={activeTab === id ? "fill-primary/10" : ""}
                    strokeWidth={activeTab === id ? 2.5 : 1.8}
                  />
                  {activeTab === id && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-primary"
                    />
                  )}
                </div>
                <span
                  className={`text-xs font-medium ${activeTab === id ? "text-primary" : ""}`}
                >
                  {label}
                </span>
              </button>
            ))}
          </div>
        </nav>

        {/* Footer */}
        <div
          className="text-center text-xs text-muted-foreground pb-1 pt-0"
          style={{ marginBottom: "4.5rem" }}
        >
          © {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-primary"
          >
            caffeine.ai
          </a>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <InternetIdentityProvider>
      <QueryClientProvider client={queryClient}>
        <AppContent />
        <Toaster position="top-center" richColors />
      </QueryClientProvider>
    </InternetIdentityProvider>
  );
}

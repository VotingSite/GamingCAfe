import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Gamepad2, Menu, X, Calendar, Store, Shield } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { User } from "@supabase/supabase-js";

export const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    // Check current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out successfully");
    setMenuOpen(false);
    navigate("/");
  };

  const menuItems = [
    {
      icon: Calendar,
      label: "My Bookings",
      path: "/my-bookings",
      description: "View and manage your bookings",
    },
    {
      icon: Store,
      label: "Café Owner",
      path: "/owner/dashboard",
      description: "Manage your café business",
    },
    {
      icon: Shield,
      label: "Admin Panel",
      path: "/admin-dashboard",
      description: "Platform administration",
    },
  ];

  const handleMenuItemClick = (path: string) => {
    setMenuOpen(false);
    navigate(path);
  };

  return (
    <>
      {/* Sidebar Menu - Premium Gaming Style */}
      <AnimatePresence>
        {menuOpen && (
          <>
            {/* Cinematic Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-md z-40"
              onClick={() => setMenuOpen(false)}
            />

            {/* Sidebar - Ultra Premium Glass */}
            <motion.div
              initial={{ x: 350 }}
              animate={{ x: 0 }}
              exit={{ x: 350 }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed right-0 top-0 bottom-0 w-80 glass-ultra border-l-2 border-neon-cyan/30 shadow-[0_0_80px_rgba(0,255,255,0.2)] z-50 flex flex-col"
            >
              {/* Sidebar Header */}
              <div className="p-6 border-b border-neon-cyan/20">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Gamepad2 className="h-6 w-6 text-neon-cyan" />
                      <div className="absolute inset-0 blur-lg bg-neon-cyan opacity-50" />
                    </div>
                    <span className="font-display text-lg font-bold text-gradient-neon">
                      Menu
                    </span>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setMenuOpen(false)}
                    className="p-2 rounded-lg hover:bg-neon-cyan/10 transition-colors"
                  >
                    <X className="h-5 w-5 text-neon-cyan" />
                  </motion.button>
                </div>
              </div>

              {/* Menu Items */}
              <div className="flex-1 p-4 space-y-2">
                {menuItems.map((item, index) => (
                  <motion.button
                    key={item.path}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ x: 8, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleMenuItemClick(item.path)}
                    className="w-full p-4 rounded-xl glass hover:bg-neon-cyan/10 border border-neon-cyan/20 hover:border-neon-cyan/40 transition-all group"
                  >
                    <div className="flex items-start gap-4">
                      <div className="p-2 rounded-lg bg-neon-cyan/10 group-hover:bg-neon-cyan/20 transition-colors">
                        <item.icon className="h-5 w-5 text-neon-cyan" />
                      </div>
                      <div className="flex-1 text-left">
                        <div className="font-semibold text-foreground group-hover:text-neon-cyan transition-colors">
                          {item.label}
                        </div>
                        <div className="text-sm text-muted-foreground mt-1">
                          {item.description}
                        </div>
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>

              {/* Sidebar Footer */}
              <div className="p-4 border-t border-neon-cyan/20">
                <div className="text-xs text-muted-foreground text-center">
                  GameHub OS © 2025
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Navbar */}
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className={`fixed top-0 left-0 right-0 z-30 transition-all duration-300 ${
          scrolled 
            ? "glass-strong py-4 border-b border-neon-cyan/10" 
            : "glass py-6 border-b border-neon-cyan/5"
        }`}
      >
        <div className="container mx-auto px-4 flex items-center justify-between">
          {/* Left Section: Logo */}
          <motion.div
            onClick={() => navigate("/")}
            className="flex items-center gap-3 cursor-pointer"
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 400 }}
          >
            <div className="relative">
              <Gamepad2 className="h-8 w-8 text-neon-cyan" />
              <div className="absolute inset-0 blur-lg bg-neon-cyan opacity-50" />
            </div>
            <span className="font-display text-2xl font-bold text-gradient-neon">
              GameHub OS
            </span>
          </motion.div>

            {/* Right Side - Enhanced Buttons */}
            <div className="flex items-center gap-4">
              {user ? (
                <Button
                  variant="ghost"
                  onClick={handleSignOut}
                  className="hover:text-neon-cyan hover:bg-neon-cyan/10 transition-all font-semibold"
                >
                  Sign Out
                </Button>
              ) : (
                <>
                  <Button
                    variant="ghost"
                    onClick={() => navigate("/auth")}
                    className="hidden sm:flex hover:text-neon-cyan hover:bg-neon-cyan/10 transition-all font-semibold"
                  >
                    Sign In
                  </Button>
                  <Button
                    variant="rtx-primary"
                    onClick={() => navigate("/auth")}
                    className="hidden sm:flex font-bold"
                  >
                    Get Started
                  </Button>
                </>
              )}
              
              <motion.button
                whileHover={{ scale: 1.15, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setMenuOpen(true)}
                className="p-3 rounded-xl glass-strong border-2 border-neon-cyan/40 hover:border-neon-cyan hover:bg-neon-cyan/10 transition-all shadow-[0_0_20px_rgba(0,255,255,0.2)] hover:shadow-[0_0_30px_rgba(0,255,255,0.4)]"
              >
                <Menu className="h-6 w-6 text-neon-cyan" />
              </motion.button>
            </div>
          </div>
        </motion.nav>
      </>
    );
  };

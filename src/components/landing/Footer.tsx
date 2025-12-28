import { motion } from "framer-motion";
import { Gamepad2, Github, Twitter, Linkedin } from "lucide-react";

export const Footer = () => {
  const links = {
    product: [
      { name: "Features", href: "#features" },
      { name: "Pricing", href: "#pricing" },
      { name: "FAQ", href: "#faq" },
    ],
    company: [
      { name: "About", href: "#about" },
      { name: "Blog", href: "#blog" },
      { name: "Careers", href: "#careers" },
    ],
    legal: [
      { name: "Privacy", href: "#privacy" },
      { name: "Terms", href: "#terms" },
      { name: "Security", href: "#security" },
    ],
  };

  const socials = [
    { icon: Twitter, href: "#", label: "Twitter" },
    { icon: Github, href: "#", label: "GitHub" },
    { icon: Linkedin, href: "#", label: "LinkedIn" },
  ];

  return (
    <footer className="relative border-t-2 border-neon-cyan/20 py-16 overflow-hidden">
      {/* Layered Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background-elevated via-background to-background-elevated" />
      
      {/* Subtle RGB Glow */}
      <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] bg-neon-cyan/5 rounded-full blur-[120px]" />
      <div className="absolute top-0 right-1/4 w-[400px] h-[400px] bg-neon-magenta/5 rounded-full blur-[120px]" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-12 mb-12">
          {/* Brand - Enhanced */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex items-center gap-4 mb-6 group cursor-pointer"
            >
              <div className="relative">
                <div className="absolute -inset-2 bg-gradient-to-r from-neon-cyan to-neon-magenta rounded-xl blur-lg opacity-50 group-hover:opacity-100 transition-opacity" />
                <div className="relative w-12 h-12 rounded-xl glass-strong border border-neon-cyan/50 flex items-center justify-center">
                  <Gamepad2 className="h-6 w-6 text-neon-cyan" />
                </div>
              </div>
              <span className="font-display text-3xl font-black text-gradient-neon tracking-tight">
                GameHub OS
              </span>
            </motion.div>
            <p className="text-muted-foreground mb-8 max-w-sm text-base leading-relaxed">
              Next-generation platform for gaming café management. Built for scale, designed for gamers.
            </p>
            <div className="flex gap-3">
              {socials.map((social, index) => {
                const Icon = social.icon;
                return (
                  <motion.a
                    key={index}
                    href={social.href}
                    aria-label={social.label}
                    whileHover={{ scale: 1.15, y: -4 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-12 h-12 rounded-xl glass-strong flex items-center justify-center border-2 border-border/50 hover:border-neon-cyan hover:bg-neon-cyan/10 transition-all group"
                  >
                    <Icon className="h-5 w-5 text-muted-foreground group-hover:text-neon-cyan transition-colors" />
                  </motion.a>
                );
              })}
            </div>
          </div>

          {/* Links - Enhanced */}
          <div>
            <h4 className="font-display font-bold text-lg mb-5 text-foreground">Product</h4>
            <ul className="space-y-3">
              {links.product.map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href}
                    className="text-muted-foreground hover:text-neon-cyan transition-all font-medium hover:translate-x-1 inline-block"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-lg mb-5 text-foreground">Company</h4>
            <ul className="space-y-3">
              {links.company.map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href}
                    className="text-muted-foreground hover:text-neon-cyan transition-all font-medium hover:translate-x-1 inline-block"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display font-bold text-lg mb-5 text-foreground">Legal</h4>
            <ul className="space-y-3">
              {links.legal.map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href}
                    className="text-muted-foreground hover:text-neon-cyan transition-all font-medium hover:translate-x-1 inline-block"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar - Enhanced */}
        <div className="pt-10 border-t-2 border-border/50">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground font-medium">
              © 2025 GameHub OS. Powering the future of gaming cafés.
            </p>
            <p className="text-xs text-muted-foreground">
              Built with <span className="text-neon-cyan">⚡</span> by gamers, for gamers
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

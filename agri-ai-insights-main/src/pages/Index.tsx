import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/SEO";
import {
  Upload,
  Search,
  BarChart3,
  Shield,
  Lock,
  Brain,
  Zap,
  Leaf,
  ArrowRight,
  Github,
  BookOpen,
  Menu,
  X,
  Mail,
  ChevronDown,
} from "lucide-react";

const trustItems = [
  { icon: Shield, title: "Federated Learning", desc: "Collaborative training across distributed agricultural nodes without sharing raw data." },
  { icon: Lock, title: "Privacy Preservation", desc: "Data never leaves the local device — your farm data stays yours." },
  { icon: Brain, title: "Explainable AI", desc: "Grad-CAM visual explanations highlight exactly what the model sees in each leaf." },
  { icon: Zap, title: "Real-time Diagnosis", desc: "Instant disease detection from a single leaf photo — results in seconds." },
];

const steps = [
  { icon: Upload, title: "Upload Image", desc: "Drag and drop or select a leaf image from your device. Supports PNG, JPG up to 10 MB." },
  { icon: Search, title: "Predict Disease", desc: "Our federated model analyzes the image for disease patterns across 38 plant classes." },
  { icon: BarChart3, title: "View Explanation", desc: "See Grad-CAM heatmaps showing exactly what influenced the model's prediction." },
];

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Diagnose", to: "/prediction" },
  { label: "Explainability", to: "/explainability" },
  { label: "Federated", to: "/federated" },
  { label: "Dataset", to: "/dataset" },
];

export default function Index() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close menu on resize to desktop
  useEffect(() => {
    const handleResize = () => { if (window.innerWidth >= 768) setMobileMenuOpen(false); };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Prevent background scroll when menu is open
  useEffect(() => {
    if (mobileMenuOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileMenuOpen]);

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {/* Dynamic SEO Meta & Schema */}
      <SEO
        title="XFedCrop — Explainable Federated Crop Disease Diagnosis"
        description="Privacy-preserving AI for collaborative crop disease diagnosis using explainable federated deep learning. Upload a leaf image and get instant diagnosis with Grad-CAM visual explanations."
        canonicalPath="/"
      />

      {/* ── Navbar ── */}
      <nav
        className={`glass-nav sticky top-0 z-50 transition-all duration-300 ${
          scrolled ? "shadow-md" : ""
        }`}
        role="navigation"
        aria-label="Main navigation"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Clickable Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 flex-shrink-0 group"
            aria-label="XFedCrop — Home"
          >
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
              <Leaf className="h-5 w-5 text-primary" />
            </div>
            <span className="text-xl font-bold text-foreground">XFedCrop</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            {navLinks.map((link) =>
              link.to ? (
                <Link
                  key={link.label}
                  to={link.to}
                  className="hover:text-foreground transition-colors font-medium"
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  className="hover:text-foreground transition-colors font-medium"
                >
                  {link.label}
                </a>
              )
            )}
            <a
              href="mailto:contact@xfedcrop.ai"
              className="hover:text-foreground transition-colors font-medium flex items-center gap-1"
              aria-label="Email us"
            >
              <Mail className="h-3.5 w-3.5" />
              Contact
            </a>
            <Link to="/dashboard/prediction">
              <Button size="sm" className="gap-1.5 shadow-sm">
                Open Dashboard <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            id="mobile-menu-toggle"
            className="md:hidden flex items-center justify-center w-10 h-10 rounded-lg hover:bg-secondary transition-colors"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMobileMenuOpen((o) => !o)}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5 text-foreground" />
            ) : (
              <Menu className="h-5 w-5 text-foreground" />
            )}
          </button>
        </div>
      </nav>

      {/* ── Mobile Menu ── */}
      {mobileMenuOpen && (
        <>
          {/* Backdrop */}
          <div
            className="mobile-menu-overlay"
            onClick={closeMobileMenu}
            aria-hidden="true"
          />
          {/* Panel */}
          <div
            id="mobile-menu"
            className="mobile-menu-panel animate-slide-in-right"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
          >
            <div className="p-6 flex flex-col gap-1">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <Leaf className="h-5 w-5 text-primary" />
                  <span className="font-bold text-foreground">XFedCrop</span>
                </div>
                <button
                  onClick={closeMobileMenu}
                  className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-secondary transition-colors"
                  aria-label="Close menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {navLinks.map((link) =>
                link.to ? (
                  <Link
                    key={link.label}
                    to={link.to}
                    onClick={closeMobileMenu}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-foreground font-medium hover:bg-secondary transition-colors"
                  >
                    {link.label}
                  </Link>
                ) : (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={closeMobileMenu}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-foreground font-medium hover:bg-secondary transition-colors"
                  >
                    {link.label}
                  </a>
                )
              )}
              <a
                href="mailto:contact@xfedcrop.ai"
                onClick={closeMobileMenu}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-foreground font-medium hover:bg-secondary transition-colors"
              >
                <Mail className="h-4 w-4 text-primary" />
                Contact Us
              </a>

              <div className="mt-4 pt-4 border-t border-border">
                <Link to="/dashboard/prediction" onClick={closeMobileMenu}>
                  <Button className="w-full gap-2">
                    <Upload className="h-4 w-4" />
                    Open Dashboard
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ── Hero ── */}
      <section
        className="relative py-20 sm:py-28 md:py-36 px-4 sm:px-6 overflow-hidden"
        aria-labelledby="hero-heading"
      >
        {/* Decorative gradient orbs */}
        <div
          className="gradient-orb w-96 h-96 bg-primary top-0 -left-24 animate-pulse-slow"
          aria-hidden="true"
        />
        <div
          className="gradient-orb w-80 h-80 bg-accent top-24 right-0 animate-pulse-slow"
          style={{ animationDelay: "1.5s" }}
          aria-hidden="true"
        />

        <div className="relative max-w-4xl mx-auto text-center animate-fade-in-up">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-primary text-sm font-semibold mb-8 shadow-sm">
            <Shield className="h-4 w-4 flex-shrink-0" />
            Privacy-Preserving Agricultural AI
          </div>
          <h1
            id="hero-heading"
            className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-foreground leading-tight mb-6"
          >
            Explainable Federated{" "}
            <span className="text-primary">Crop Disease</span>{" "}
            Diagnosis
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            A collaborative deep learning system that diagnoses crop diseases while keeping your data private.
            Powered by federated learning and explainable AI with visual Grad-CAM heatmaps.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/dashboard/prediction">
              <Button
                id="hero-cta-upload"
                size="lg"
                className="gap-2 text-base px-8 w-full sm:w-auto shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-shadow"
              >
                <Upload className="h-5 w-5" /> Upload Leaf Image
              </Button>
            </Link>
            <a href="#how-it-works">
              <Button
                id="hero-cta-demo"
                size="lg"
                variant="outline"
                className="gap-2 text-base px-8 w-full sm:w-auto glass border-border hover:bg-secondary/50"
              >
                View System Demo <ChevronDown className="h-4 w-4" />
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* ── Trust / Features ── */}
      <section
        id="features"
        className="py-16 sm:py-20 px-4 sm:px-6 bg-secondary/40"
        aria-labelledby="features-heading"
      >
        <div className="max-w-6xl mx-auto">
          <h2
            id="features-heading"
            className="text-2xl sm:text-3xl font-bold text-center mb-4 text-foreground"
          >
            Built for Trust &amp; Transparency
          </h2>
          <p className="text-muted-foreground text-center max-w-xl mx-auto mb-12 text-sm sm:text-base">
            Every component is designed with privacy, accuracy, and scientific rigor in mind.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {trustItems.map((item, i) => (
              <div
                key={item.title}
                className="glass-card p-6 text-center animate-fade-in-up"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div className="mx-auto w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-5 group-hover:bg-primary/20 transition-colors">
                  <item.icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section
        id="how-it-works"
        className="py-16 sm:py-20 px-4 sm:px-6"
        aria-labelledby="how-heading"
      >
        <div className="max-w-4xl mx-auto">
          <h2
            id="how-heading"
            className="text-2xl sm:text-3xl font-bold text-center mb-4 text-foreground"
          >
            How It Works
          </h2>
          <p className="text-muted-foreground text-center max-w-lg mx-auto mb-12 text-sm sm:text-base">
            Three simple steps from image upload to actionable insights.
          </p>
          <div className="grid sm:grid-cols-3 gap-8">
            {steps.map((step, i) => (
              <div
                key={step.title}
                className="relative text-center animate-fade-in glass-card p-6"
                style={{ animationDelay: `${i * 150}ms` }}
              >
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center shadow-md shadow-primary/30">
                  {i + 1}
                </div>
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-5 mt-2">
                  <step.icon className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 bg-primary/5">
        <div className="max-w-3xl mx-auto text-center glass-card p-8 sm:p-12">
          <Leaf className="h-10 w-10 text-primary mx-auto mb-4" />
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-3">
            Ready to Diagnose Your Crops?
          </h2>
          <p className="text-muted-foreground mb-8 text-sm sm:text-base">
            Upload a leaf image and get an AI-powered diagnosis with full explainability in seconds.
          </p>
          <Link to="/dashboard/prediction">
            <Button
              id="cta-start-btn"
              size="lg"
              className="gap-2 shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-shadow"
            >
              <Upload className="h-5 w-5" /> Start Diagnosing
            </Button>
          </Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t py-12 px-4 sm:px-6 glass-nav" role="contentinfo">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Logo and mission */}
            <div className="md:col-span-2 space-y-3">
              <Link
                to="/"
                className="flex items-center gap-2 hover:opacity-80 transition-opacity"
                aria-label="XFedCrop home"
              >
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Leaf className="h-5 w-5 text-primary" />
                </div>
                <span className="font-bold text-lg text-foreground">XFedCrop</span>
              </Link>
              <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
                Empowering farmers and agricultural researchers with privacy-preserving, federated deep learning for instant, explainable plant disease diagnosis.
              </p>
            </div>

            {/* Platform Internal Links */}
            <div>
              <p className="font-semibold text-sm text-foreground mb-3">Platform</p>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link to="/prediction" className="hover:text-foreground transition-colors">
                    Disease Prediction
                  </Link>
                </li>
                <li>
                  <Link to="/explainability" className="hover:text-foreground transition-colors">
                    Grad-CAM Heatmaps
                  </Link>
                </li>
                <li>
                  <Link to="/federated" className="hover:text-foreground transition-colors">
                    Federated Network
                  </Link>
                </li>
                <li>
                  <Link to="/dataset" className="hover:text-foreground transition-colors">
                    Dataset &amp; Model Specs
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="hover:text-foreground transition-colors">
                    Admin Analytics
                  </Link>
                </li>
              </ul>
            </div>

            {/* Resources and Contact */}
            <div>
              <p className="font-semibold text-sm text-foreground mb-3">Resources</p>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <a
                    href="https://github.com/charan-kumar-g30/Explainable-Federated-Crop-Disease-Diagnosis"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-foreground transition-colors flex items-center gap-1.5"
                    aria-label="View on GitHub (opens in new tab)"
                  >
                    <Github className="h-3.5 w-3.5" /> GitHub Repository
                  </a>
                </li>
                <li>
                  <a
                    href="/sitemap.xml"
                    className="hover:text-foreground transition-colors"
                  >
                    Sitemap XML
                  </a>
                </li>
                <li>
                  <a
                    href="/llms.txt"
                    className="hover:text-foreground transition-colors"
                  >
                    LLMs.txt API Docs
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:contact@xfedcrop.ai"
                    className="hover:text-foreground transition-colors flex items-center gap-1.5"
                    aria-label="Email XFedCrop"
                  >
                    <Mail className="h-3.5 w-3.5" /> contact@xfedcrop.ai
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
            <div>© 2026 XFedCrop. Built with Federated Learning · Explainable AI · Privacy Preservation.</div>
            <div className="flex items-center gap-4">
              <Link to="/prediction" className="hover:text-foreground transition-colors">Diagnose</Link>
              <Link to="/explainability" className="hover:text-foreground transition-colors">Explain</Link>
              <Link to="/federated" className="hover:text-foreground transition-colors">Federated</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

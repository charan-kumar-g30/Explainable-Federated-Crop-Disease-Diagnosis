import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Leaf, Home, ArrowLeft, Search, Radio, Database, Eye } from "lucide-react";
import { SEO } from "@/components/SEO";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: Non-existent route accessed:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-background overflow-hidden px-4 py-12">
      {/* Dynamic SEO Meta: noindex for 404 */}
      <SEO
        title="404 — Page Not Found | XFedCrop"
        description="The page you requested could not be found. Explore our federated crop disease diagnosis tools, Grad-CAM explainability heatmaps, or return to the homepage."
        noIndex={true}
      />

      {/* Background orbs */}
      <div className="gradient-orb w-96 h-96 bg-primary top-0 left-0 animate-pulse-slow" aria-hidden="true" />
      <div className="gradient-orb w-80 h-80 bg-accent bottom-0 right-0 animate-pulse-slow" style={{ animationDelay: "1.5s" }} aria-hidden="true" />

      <div className="relative glass-card p-8 sm:p-12 text-center max-w-lg w-full animate-fade-in-up">
        {/* Logo */}
        <Link to="/" className="inline-flex items-center gap-2 mb-6 hover:opacity-80 transition-opacity" aria-label="Go to homepage">
          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
            <Leaf className="h-5 w-5 text-primary" />
          </div>
          <span className="text-lg font-bold text-foreground">XFedCrop</span>
        </Link>

        {/* 404 display */}
        <div className="mb-6">
          <div className="text-7xl sm:text-8xl font-extrabold text-primary/20 leading-none select-none mb-1">
            404
          </div>
          <div className="w-16 h-1 bg-primary rounded-full mx-auto mb-5" />
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-3">Page Not Found</h1>
          <p className="text-muted-foreground text-sm leading-relaxed mb-2">
            The page at{" "}
            <code className="px-2 py-0.5 rounded bg-secondary text-foreground text-xs font-mono break-all">
              {location.pathname}
            </code>{" "}
            doesn't exist or has moved to a cleaner URL.
          </p>
        </div>

        {/* Primary Actions */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center mb-6">
          <Link to="/">
            <Button id="not-found-home-btn" className="gap-2 w-full sm:w-auto shadow-md shadow-primary/20">
              <Home className="h-4 w-4" />
              Return Home
            </Button>
          </Link>
          <Link to="/prediction">
            <Button
              id="not-found-dashboard-btn"
              variant="outline"
              className="gap-2 w-full sm:w-auto glass border-border"
            >
              <Search className="h-4 w-4" />
              Diagnose Disease
            </Button>
          </Link>
        </div>

        {/* Suggested Helpful Internal Links */}
        <div className="pt-6 border-t border-border text-left">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 text-center sm:text-left">
            Popular destinations
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <Link
              to="/prediction"
              className="flex items-center gap-2 p-2 rounded-lg hover:bg-secondary/60 transition-colors text-foreground font-medium"
            >
              <Search className="h-3.5 w-3.5 text-primary flex-shrink-0" />
              <span>Disease Prediction</span>
            </Link>
            <Link
              to="/explainability"
              className="flex items-center gap-2 p-2 rounded-lg hover:bg-secondary/60 transition-colors text-foreground font-medium"
            >
              <Eye className="h-3.5 w-3.5 text-primary flex-shrink-0" />
              <span>Grad-CAM Explainability</span>
            </Link>
            <Link
              to="/federated"
              className="flex items-center gap-2 p-2 rounded-lg hover:bg-secondary/60 transition-colors text-foreground font-medium"
            >
              <Radio className="h-3.5 w-3.5 text-primary flex-shrink-0" />
              <span>Federated Insights</span>
            </Link>
            <Link
              to="/dataset"
              className="flex items-center gap-2 p-2 rounded-lg hover:bg-secondary/60 transition-colors text-foreground font-medium"
            >
              <Database className="h-3.5 w-3.5 text-primary flex-shrink-0" />
              <span>Dataset &amp; Model Specs</span>
            </Link>
          </div>
        </div>

        {/* Back button */}
        <div className="mt-6 text-center">
          <button
            onClick={() => window.history.back()}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Go back to previous page
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;

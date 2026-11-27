import { Link, useLocation } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  customItems?: BreadcrumbItem[];
}

const ROUTE_LABELS: Record<string, string> = {
  "/": "Home",
  "/dashboard": "Dashboard",
  "/dashboard/prediction": "Crop Doctor",
  "/prediction": "Crop Doctor",
  "/dashboard/explainability": "Visual Leaf Map",
  "/explainability": "Visual Leaf Map",
  "/dashboard/federated": "Farmer Network",
  "/federated": "Farmer Network",
  "/dashboard/info": "Crop Spray Guide",
  "/info": "Crop Spray Guide",
  "/dataset": "Crop Spray Guide",
  "/dashboard/admin": "Farm Records",
  "/admin": "Farm Records",
};

export function Breadcrumbs({ customItems }: BreadcrumbsProps) {
  const location = useLocation();

  let items: BreadcrumbItem[] = [];

  if (customItems) {
    items = customItems;
  } else {
    // Generate from pathname
    const path = location.pathname;
    items.push({ label: "Home", href: "/" });

    if (path.startsWith("/dashboard")) {
      items.push({ label: "Dashboard", href: "/dashboard/prediction" });
      const currentTitle = ROUTE_LABELS[path] || "Overview";
      items.push({ label: currentTitle });
    } else if (path !== "/") {
      const currentTitle = ROUTE_LABELS[path] || "Page";
      items.push({ label: currentTitle });
    }
  }

  // If only Home on the homepage, don't show standalone redundant trail
  if (items.length <= 1) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex items-center text-xs sm:text-sm text-muted-foreground mb-4"
    >
      <ol
        className="flex items-center flex-wrap gap-1.5"
        itemScope
        itemType="https://schema.org/BreadcrumbList"
      >
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li
              key={idx}
              className="flex items-center gap-1.5"
              itemProp="itemListElement"
              itemScope
              itemType="https://schema.org/ListItem"
            >
              {idx === 0 ? (
                <Link
                  to={item.href || "/"}
                  className="flex items-center gap-1 hover:text-foreground transition-colors font-medium"
                  itemProp="item"
                >
                  <Home className="h-3.5 w-3.5" />
                  <span itemProp="name" className="sr-only sm:not-sr-only">
                    {item.label}
                  </span>
                </Link>
              ) : isLast ? (
                <span
                  className="text-foreground font-semibold truncate max-w-[200px] sm:max-w-none"
                  aria-current="page"
                  itemProp="name"
                >
                  {item.label}
                </span>
              ) : item.href ? (
                <Link
                  to={item.href}
                  className="hover:text-foreground transition-colors font-medium truncate max-w-[150px] sm:max-w-none"
                  itemProp="item"
                >
                  <span itemProp="name">{item.label}</span>
                </Link>
              ) : (
                <span itemProp="name" className="truncate">
                  {item.label}
                </span>
              )}

              <meta itemProp="position" content={String(idx + 1)} />

              {!isLast && (
                <ChevronRight
                  className="h-3.5 w-3.5 text-muted-foreground/60 flex-shrink-0"
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

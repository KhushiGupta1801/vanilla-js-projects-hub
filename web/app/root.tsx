import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  isRouteErrorResponse,
} from "react-router";
import type { Route } from "./+types/root";
import { SiteLayout } from "./components/SiteLayout";
import { withBase } from "./lib/base";
import { THEME_COLORS, THEME_INIT_SCRIPT } from "./lib/theme";
import geistFontUrl from "./fonts/Geist-Variable.woff2?url";
import "./styles/tailwind.css";
import "./styles/style.css";

export const links: Route.LinksFunction = () => [
  {
    rel: "icon",
    type: "image/png",
    href: withBase("assets/icons/logo.png"),
  },
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <meta name="theme-color" content={THEME_COLORS.light} />
        <link
          rel="preload"
          href={geistFontUrl}
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <SiteLayout>
      <Outlet />
    </SiteLayout>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  return (
    <SiteLayout>
      <main id="main" className="container section">
        <h1>{notFound ? "Page not found" : "Something went wrong"}</h1>
        <p>
          {notFound
            ? "The page you were looking for does not exist."
            : "An unexpected error occurred. Please try again."}
        </p>
      </main>
    </SiteLayout>
  );
}

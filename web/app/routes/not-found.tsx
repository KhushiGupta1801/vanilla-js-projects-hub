import { Link, type MetaDescriptor } from "react-router";

export function meta(): MetaDescriptor[] {
  return [
    { title: "Page Not Found — Vanilla JS Projects Hub" },
    {
      name: "description",
      content:
        "The page you were looking for does not exist on the Vanilla JS Projects Hub.",
    },
  ];
}

export default function NotFoundRoute() {
  return (
    <main id="main" className="container section">
      <h1>Page not found</h1>
      <p>
        The page you were looking for does not exist or may have moved. Browse
        the projects or head back to the home page.
      </p>
      <p>
        <Link className="btn btn-primary" to="/">
          Back to home
        </Link>
      </p>
    </main>
  );
}

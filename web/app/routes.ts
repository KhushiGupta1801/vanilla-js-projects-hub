import { index, route, type RouteConfig } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("leaderboard", "routes/leaderboard.tsx"),
  route("how-it-works", "routes/how-it-works.tsx"),
  route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;

import type { Config } from "@react-router/dev/config";

export default {
  ssr: false,
  basename: "/vanilla-js-projects-hub/",
  prerender: ["/", "/leaderboard", "/how-it-works"],
} satisfies Config;

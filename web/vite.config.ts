import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  base: "/vanilla-js-projects-hub/",
  plugins: [tailwindcss(), reactRouter()],
});

import type { MetaDescriptor } from "react-router";
import { NotFoundScreen } from "../components/StateScreens";
import { buildNotFoundMeta } from "../lib/seo";

export function meta(): MetaDescriptor[] {
  return buildNotFoundMeta();
}

export default function NotFoundRoute() {
  return <NotFoundScreen />;
}

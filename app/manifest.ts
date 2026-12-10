import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CAST — Managed Virtual Assistants",
    short_name: "CAST",
    description:
      "Managed virtual assistants based in the Philippines, for leaders in the US and Canada.",
    start_url: "/",
    display: "standalone",
    background_color: "#fbfbfb",
    theme_color: "#01c38e",
    icons: [],
  };
}

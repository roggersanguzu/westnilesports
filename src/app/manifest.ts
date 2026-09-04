import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "West Nile Sports",
    short_name: "WNS",
    description:
      "Independent sports reporting for West Nile, Uganda and the world",
    start_url: "/",
    display: "standalone",
    background_color: "#fbfaf6",
    theme_color: "#0b573a",
    icons: [{ src: "/favicon.ico", sizes: "any", type: "image/x-icon" }],
  };
}

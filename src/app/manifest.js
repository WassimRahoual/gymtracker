export default function manifest() {
  return {
    name: "GymTracker — Suivi de musculation",
    short_name: "GymTracker",
    start_url: "/",
    display: "standalone",
    background_color: "#111827",
    theme_color: "#f97316",
    icons: [
      { src: "/icons/icon-192.svg", sizes: "192x192", type: "image/svg+xml" },
      { src: "/icons/icon-512.svg", sizes: "512x512", type: "image/svg+xml" },
    ],
  };
}

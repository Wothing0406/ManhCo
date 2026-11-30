/**
 * Playwright E2E Specification Skeleton (authored per playwright-best-practices skill).
 * Run with Playwright installed when Chromium runtime is available.
 */
export const E2E_FLOW_CHECKLIST = [
  {
    id: "E2E-01",
    route: "/",
    description:
      "React 3D Storyboard renders WebGL R3F palm blind, switches chapters with Motion, displays 3 preset sizes + Coi Nghệ Danh.",
  },
  {
    id: "E2E-02",
    route: "/studio",
    description:
      "Zero-AI Studio renders procedural texture over /images/palm-blind-material.jpg, toggles WebGL 3D & Live Cam modal, saves design -> adds to /cart.",
  },
  {
    id: "E2E-03",
    route: "/cart",
    description:
      "Displays guest cart items, interactive OpenStreetMap Leaflet pin picker, 3-level VN address, creates order & navigates to /track.",
  },
  {
    id: "E2E-04",
    route: "/admin",
    description:
      "Admin signs in, creates real Đồng Thịnh workshop on /admin/workshops, assigns order & generates 1080x1920 PNG + Magic Link + QR Passport.",
  },
];

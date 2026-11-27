import Medusa from "@medusajs/js-sdk"

// Admin pages call our admin API through this client. The dashboard is served
// by the backend itself, so "/" works locally and in production.
export const sdk = new Medusa({
  baseUrl: import.meta.env.VITE_BACKEND_URL || "/",
  debug: import.meta.env.DEV,
  auth: {
    type: "session",
  },
})

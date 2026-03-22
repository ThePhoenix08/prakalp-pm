export const corsPolicy = {
  origin: ["http://localhost:5173"],
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
  exposedHeaders: ["Authorization"], // 🔥 CRITICAL (your case)
  credentials: true, // only needed if using cookies
}
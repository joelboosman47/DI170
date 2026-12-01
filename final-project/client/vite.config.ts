import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [react()],
	server: {
		proxy: {
			// In development, the browser talks to Vite (:5173).
			// Vite forwards /api and /health calls to Express (:3000).
			"/api": "http://localhost:3000",
			"/health": "http://localhost:3000",
		},
	},
});

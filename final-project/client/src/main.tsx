import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { CssBaseline, ThemeProvider } from "@mui/material";
import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";
import App from "./App.tsx";
import theme from "./theme.ts";
import { AuthProvider } from "./context/AuthContext.tsx";

// App entry: apply the theme, keep login state available everywhere, then render App.
createRoot(document.getElementById("root")!).render(
	<StrictMode>
		<InitColorSchemeScript defaultMode="system" />
		<ThemeProvider theme={theme} defaultMode="system" noSsr>
			<CssBaseline />
			<AuthProvider>
				<App />
			</AuthProvider>
		</ThemeProvider>
	</StrictMode>,
);

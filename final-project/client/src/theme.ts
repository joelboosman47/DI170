import { createTheme } from "@mui/material/styles";

// Shared look-and-feel for the whole client (colors, fonts, component defaults).
const theme = createTheme({
	palette: {
		primary: {
			main: "#0f766e", // teal — used for you / X
			light: "#14b8a6",
			dark: "#115e59",
		},
		secondary: {
			main: "#c2410c", // warm orange — used for opponent / O accents
			light: "#ea580c",
			dark: "#9a3412",
		},
		background: {
			default: "#f8faf9",
			paper: "#ffffff",
		},
	},
	typography: {
		fontFamily: '"Segoe UI", Roboto, Helvetica, Arial, sans-serif',
		h4: { fontWeight: 700 },
		h6: { fontWeight: 700 },
		button: { textTransform: "none", fontWeight: 600 },
	},
	shape: {
		borderRadius: 10,
	},
	components: {
		MuiButton: {
			styleOverrides: {
				root: {
					borderRadius: 8,
				},
			},
		},
		MuiPaper: {
			defaultProps: {
				elevation: 0,
			},
			styleOverrides: {
				root: {
					border: "1px solid",
					borderColor: "rgba(15, 118, 110, 0.12)",
				},
			},
		},
		MuiAppBar: {
			styleOverrides: {
				root: {
					backgroundImage: "none",
				},
			},
		},
	},
});

export default theme;

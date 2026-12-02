import { createTheme } from "@mui/material/styles";

const brand = {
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
};

// cssVariables + colorSchemes lets ThemeProvider switch light/dark
// (and remember the choice) without rebuilding the theme by hand.
const theme = createTheme({
	// "data-mui-color-scheme" lets the nav toggle switch modes.
	// The default "media" selector only follows the OS setting.
	cssVariables: {
		colorSchemeSelector: "data-mui-color-scheme",
	},
	colorSchemes: {
		light: {
			palette: {
				...brand,
				background: {
					default: "#f8faf9",
					paper: "#ffffff",
				},
			},
		},
		dark: {
			palette: {
				...brand,
				background: {
					default: "#0c1416",
					paper: "#152022",
				},
			},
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
					borderColor:
						"rgba(var(--mui-palette-primary-mainChannel) / 0.18)",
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

import {
	AppBar,
	Toolbar,
	Typography,
	Button,
	Box,
	Link,
} from "@mui/material";
import { useAuth } from "../context/AuthContext";
import {
	Link as RouterLink,
	useNavigate,
	useLocation,
} from "react-router-dom";

// Top bar: brand link + login/register, or game link + username + logout.
export default function NavBar() {
	const { user, logout } = useAuth();
	const navigate = useNavigate();
	const location = useLocation();

	async function handleLogout() {
		await logout();
		navigate("/login", { replace: true });
	}

	// Underline the nav button for the page you are on.
	function navButtonSx(path: string) {
		const active = location.pathname === path;
		return {
			fontWeight: active ? 700 : 500,
			borderBottom: active ? "2px solid" : "2px solid transparent",
			borderRadius: 0,
			px: 1.5,
		};
	}

	return (
		<AppBar position="static" color="primary">
			<Toolbar>
				<Link
					component={RouterLink}
					to={user ? "/game" : "/login"}
					underline="none"
					color="inherit"
					sx={{ mr: 1.5 }}
				>
					<Typography variant="h6" component="span" sx={{ fontWeight: 700 }}>
						Tic-Tac-Toe
					</Typography>
				</Link>
				{/* Small accent dot next to the brand */}
				<Box
					sx={{
						width: 10,
						height: 10,
						borderRadius: "50%",
						bgcolor: "secondary.main",
						mr: 1,
						flexShrink: 0,
					}}
					aria-hidden
				/>
				<Box sx={{ flexGrow: 1 }} />
				{user ? (
					<>
						<Button
							color="inherit"
							component={RouterLink}
							to="/game"
							sx={navButtonSx("/game")}
						>
							Game
						</Button>
						<Typography
							sx={{ mx: 1.5, opacity: 0.9 }}
							variant="body2"
						>
							{user.username}
						</Typography>
						<Button
							variant="outlined"
							color="inherit"
							onClick={handleLogout}
							sx={{
								borderColor: "rgba(255,255,255,0.5)",
								"&:hover": {
									borderColor: "secondary.light",
									bgcolor: "rgba(194, 65, 12, 0.2)",
								},
							}}
						>
							Logout
						</Button>
					</>
				) : (
					<>
						<Button
							color="inherit"
							component={RouterLink}
							to="/login"
							sx={navButtonSx("/login")}
						>
							Login
						</Button>
						<Button
							variant="contained"
							color="secondary"
							component={RouterLink}
							to="/register"
							sx={{ ml: 1 }}
						>
							Register
						</Button>
					</>
				)}
			</Toolbar>
		</AppBar>
	);
}

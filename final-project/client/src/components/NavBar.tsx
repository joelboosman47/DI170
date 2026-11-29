import { AppBar, Toolbar, Typography, Button, Box } from "@mui/material";
import { useAuth } from "../context/AuthContext";
import { Link as RouterLink, useNavigate } from "react-router-dom";

export default function NavBar() {
	const { user, logout } = useAuth();
	const navigate = useNavigate();

	async function handleLogout() {
		await logout();
		navigate("/login", { replace: true });
	}

	return (
		<AppBar position="static">
			<Toolbar>
				<Typography sx={{ mr: 2 }} variant="h6" component="div">
					Tic-Tac-Toe
				</Typography>
				<Box sx={{ flexGrow: 1 }} />
				{user ? (
					<>
						<Button color="inherit" component={RouterLink} to="/game">
							Game
						</Button>
						<Typography sx={{ mr: 1, opacity: 0.9 }} variant="body1">
							{user.username}
						</Typography>
						<Button color="inherit" onClick={handleLogout}>
							Logout
						</Button>
					</>
				) : (
					<>
						<Button color="inherit" component={RouterLink} to="/login">
							Login
						</Button>
						<Button color="inherit" component={RouterLink} to="/register">
							Register
						</Button>
					</>
				)}
			</Toolbar>
		</AppBar>
	);
}

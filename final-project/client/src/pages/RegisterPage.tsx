import { useState, type SubmitEvent } from "react";
import { Link as RouterLink, Navigate, useNavigate } from "react-router-dom";
import {
	Alert,
	Box,
	Button,
	CircularProgress,
	IconButton,
	InputAdornment,
	Link,
	Paper,
	Stack,
	TextField,
	Typography,
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
	const { user, loading, register } = useAuth();
	const navigate = useNavigate();

	const [username, setUsername] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [submitting, setSubmitting] = useState(false);

	// Already logged in → go straight to the game.
	if (!loading && user) {
		return <Navigate to="/game" replace />;
	}

	async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		setError(null);

		// Basic client-side checks before calling the API.
		if (!username.trim() || !email.trim() || !password) {
			setError("All fields are required");
			return;
		}
		if (password.length < 8) {
			setError("Password must be at least 8 characters");
			return;
		}

		setSubmitting(true);
		try {
			await register(username.trim(), email.trim(), password);
			navigate("/game");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Registration failed");
		} finally {
			setSubmitting(false);
		}
	}

	if (loading) {
		return (
			<Box sx={{ display: "flex", justifyContent: "center", p: 6 }}>
				<CircularProgress color="secondary" />
			</Box>
		);
	}

	return (
		<Box
			sx={{
				minHeight: "70vh",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				px: 2,
			}}
		>
			<Paper
				sx={{
					p: 4,
					width: "100%",
					maxWidth: 420,
					borderTop: "4px solid",
					borderTopColor: "secondary.main",
				}}
			>
				<Typography variant="h4" gutterBottom color="secondary.dark">
					Register
				</Typography>
				<Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
					Create an account and climb the leaderboard.
				</Typography>

				<Stack component="form" spacing={2} onSubmit={handleSubmit}>
					{error && <Alert severity="error">{error}</Alert>}

					<TextField
						label="Username"
						value={username}
						onChange={(e) => setUsername(e.target.value)}
						autoComplete="username"
						fullWidth
						required
					/>

					<TextField
						label="Email"
						type="email"
						value={email}
						onChange={(e) => setEmail(e.target.value)}
						autoComplete="email"
						fullWidth
						required
					/>

					{/* Password field with show/hide toggle */}
					<TextField
						label="Password"
						type={showPassword ? "text" : "password"}
						value={password}
						onChange={(e) => setPassword(e.target.value)}
						autoComplete="new-password"
						fullWidth
						required
						helperText="At least 8 characters"
						slotProps={{
							input: {
								endAdornment: (
									<InputAdornment position="end">
										<IconButton
											aria-label={
												showPassword
													? "Hide password"
													: "Show password"
											}
											onClick={() =>
												setShowPassword((prev) => !prev)
											}
											onMouseDown={(e) => e.preventDefault()}
											edge="end"
										>
											{showPassword ? (
												<VisibilityOff />
											) : (
												<Visibility />
											)}
										</IconButton>
									</InputAdornment>
								),
							},
						}}
					/>

					<Button
						type="submit"
						variant="contained"
						color="secondary"
						disabled={submitting}
						fullWidth
						startIcon={
							submitting ? (
								<CircularProgress size={16} color="inherit" />
							) : undefined
						}
					>
						{submitting ? "Registering..." : "Register"}
					</Button>

					<Typography variant="body2">
						Already have an account?{" "}
						<Link
							component={RouterLink}
							to="/login"
							color="primary"
							underline="hover"
							sx={{ fontWeight: 600 }}
						>
							Login
						</Link>
					</Typography>
				</Stack>
			</Paper>
		</Box>
	);
}

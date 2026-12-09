import { useEffect, useState } from "react";
import {
	Alert,
	Box,
	CircularProgress,
	Paper,
	Stack,
	Typography,
	Button,
	Chip,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TableRow,
} from "@mui/material";
import { apiFetch } from "../api/client";
import { useAuth } from "../context/AuthContext";

// Shape of GET /api/admin/stats
type AdminStats = {
	totalUsers: number;
	totalGames: number;
	wins: number;
	losses: number;
	draws: number;
};

// Shape of each row from GET /api/admin/users (no password hash — server strips that)
type AdminUser = {
	id: number;
	username: string;
	email: string;
	role: "user" | "admin";
	createdAt: string;
	gameCount: number;
};

// Admin-only dashboard: site-wide stats + promote/demote users.
export default function AdminPage() {
	const [stats, setStats] = useState<AdminStats | null>(null);
	const [users, setUsers] = useState<AdminUser[]>([]);
	const [loading, setLoading] = useState(true);
	const [usersLoading, setUsersLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [usersError, setUsersError] = useState<string | null>(null);
	const [actionError, setActionError] = useState<string | null>(null);
	// Which row's Promote/Demote request is in flight (disables that button)
	const [busyId, setBusyId] = useState<number | null>(null);

	const { user } = useAuth();

	// Global stats cards at the top
	useEffect(() => {
		let cancelled = false;

		apiFetch<AdminStats>("/api/admin/stats")
			.then((data) => {
				if (!cancelled) {
					setStats(data);
					setError(null);
				}
			})
			.catch((err: unknown) => {
				if (!cancelled) {
					setError(err instanceof Error ? err.message : "Failed to load stats");
				}
			})
			.finally(() => {
				if (!cancelled) setLoading(false);
			});

		return () => {
			cancelled = true;
		};
	}, []);

	// Full user list for the table below
	useEffect(() => {
		let cancelled = false;

		apiFetch<AdminUser[]>("/api/admin/users")
			.then((data) => {
				if (!cancelled) {
					setUsers(data);
					setUsersError(null);
				}
			})
			.catch((err: unknown) => {
				if (!cancelled) {
					setUsersError(
						err instanceof Error ? err.message : "Failed to load users",
					);
				}
			})
			.finally(() => {
				if (!cancelled) setUsersLoading(false);
			});

		return () => {
			cancelled = true;
		};
	}, []);

	// Flip admin <-> user. Server also blocks changing your own role.
	async function handleRoleChange(row: AdminUser) {
		const nextRole = row.role === "admin" ? "user" : "admin";
		const ok = window.confirm(
			nextRole === "admin"
				? `Promote ${row.username} to admin?`
				: `Demote ${row.username} to user?`,
		);
		if (!ok) return;

		setBusyId(row.id);
		setActionError(null);
		try {
			const updated = await apiFetch<
				Pick<AdminUser, "id" | "username" | "email" | "role">
			>(`/api/admin/users/${row.id}/role`, {
				method: "PATCH",
				body: JSON.stringify({ role: nextRole }),
			});
			// Keep gameCount etc. from the existing row; only role changes
			setUsers((prev) =>
				prev.map((u) =>
					u.id === updated.id ? { ...u, role: updated.role } : u,
				),
			);
		} catch (err: unknown) {
			setActionError(
				err instanceof Error ? err.message : "Could not update role",
			);
		} finally {
			setBusyId(null);
		}
	}

	return (
		<Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 960, mx: "auto" }}>
			<Typography variant="h4" color="primary.dark" gutterBottom>
				Admin
			</Typography>

			{loading && (
				<Stack sx={{ alignItems: "center", py: 4 }}>
					<CircularProgress />
				</Stack>
			)}

			{error && <Alert severity="error">{error}</Alert>}

			{!loading && !error && stats && (
				<Stack direction="row" spacing={2} useFlexGap sx={{ flexWrap: "wrap" }}>
					<Paper sx={{ p: 2, minWidth: 120 }}>
						<Typography variant="caption" color="text.secondary">
							Users
						</Typography>
						<Typography variant="h5">{stats.totalUsers}</Typography>
					</Paper>
					<Paper sx={{ p: 2, minWidth: 120 }}>
						<Typography variant="caption" color="text.secondary">
							Games
						</Typography>
						<Typography variant="h5">{stats.totalGames}</Typography>
					</Paper>
					<Paper sx={{ p: 2, minWidth: 120 }}>
						<Typography variant="caption" color="text.secondary">
							Wins
						</Typography>
						<Typography variant="h5">{stats.wins}</Typography>
					</Paper>
					<Paper sx={{ p: 2, minWidth: 120 }}>
						<Typography variant="caption" color="text.secondary">
							Losses
						</Typography>
						<Typography variant="h5">{stats.losses}</Typography>
					</Paper>
					<Paper sx={{ p: 2, minWidth: 120 }}>
						<Typography variant="caption" color="text.secondary">
							Draws
						</Typography>
						<Typography variant="h5">{stats.draws}</Typography>
					</Paper>
				</Stack>
			)}

			{/* --- user management --- */}
			<Typography variant="h6" sx={{ mt: 4, mb: 1 }}>
				Users
			</Typography>

			{usersLoading && (
				<Stack sx={{ alignItems: "center", py: 2 }}>
					<CircularProgress size={24} />
				</Stack>
			)}

			{usersError && <Alert severity="error">{usersError}</Alert>}
			{actionError && <Alert severity="error">{actionError}</Alert>}

			{!usersLoading && !usersError && (
				<TableContainer component={Paper}>
					<Table size="small">
						<TableHead>
							<TableRow>
								<TableCell>Username</TableCell>
								<TableCell>Email</TableCell>
								<TableCell>Role</TableCell>
								<TableCell align="right">Games</TableCell>
								<TableCell align="right">Actions</TableCell>
							</TableRow>
						</TableHead>
						<TableBody>
							{users.map((row) => {
								const isYou = row.id === user?.id;
								return (
									<TableRow key={row.id}>
										<TableCell>
											{row.username}
											{isYou ? " (you)" : ""}
										</TableCell>
										<TableCell>{row.email}</TableCell>
										<TableCell>
											<Chip
												size="small"
												label={row.role}
												color={
													row.role === "admin" ? "secondary" : "default"
												}
											/>
										</TableCell>
										<TableCell align="right">
											{Number(row.gameCount)}
										</TableCell>
										<TableCell align="right">
											{/* Can't change your own role (API rejects it too) */}
											{isYou ? (
												"—"
											) : (
												<Button
													size="small"
													variant="outlined"
													color={
														row.role === "admin" ? "warning" : "primary"
													}
													disabled={busyId === row.id}
													onClick={() => handleRoleChange(row)}
												>
													{row.role === "admin" ? "Demote" : "Promote"}
												</Button>
											)}
										</TableCell>
									</TableRow>
								);
							})}
						</TableBody>
					</Table>
				</TableContainer>
			)}
		</Box>
	);
}

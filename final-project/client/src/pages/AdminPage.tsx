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
	TextField,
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
	isActive: boolean;
	createdAt: string;
	gameCount: number;
};

// Admin-only dashboard: site-wide stats + search / promote / deactivate users.
export default function AdminPage() {
	const [stats, setStats] = useState<AdminStats | null>(null);
	const [users, setUsers] = useState<AdminUser[]>([]);
	const [loading, setLoading] = useState(true);
	const [usersLoading, setUsersLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [usersError, setUsersError] = useState<string | null>(null);
	const [actionError, setActionError] = useState<string | null>(null);
	// Which row's action request is in flight (disables that row's buttons)
	const [busyId, setBusyId] = useState<number | null>(null);
	// What the admin is typing; we debounce before hitting the API
	const [searchInput, setSearchInput] = useState("");
	const [searchQuery, setSearchQuery] = useState("");

	const { user } = useAuth();

	// Wait ~300ms after typing stops so we don't fetch on every keystroke
	useEffect(() => {
		const timer = setTimeout(() => {
			setSearchQuery(searchInput.trim());
		}, 300);
		return () => clearTimeout(timer);
	}, [searchInput]);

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

	// User list — reloads when the (debounced) search term changes.
	// Don't setUsersLoading(true) here (sync setState in an effect warns);
	// keep showing the previous rows until the new response arrives.
	useEffect(() => {
		let cancelled = false;

		const params = new URLSearchParams();
		if (searchQuery) params.set("search", searchQuery);
		const qs = params.toString();
		const path = qs ? `/api/admin/users?${qs}` : "/api/admin/users";

		apiFetch<AdminUser[]>(path)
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
	}, [searchQuery]);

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
				Pick<AdminUser, "id" | "username" | "email" | "role" | "isActive">
			>(`/api/admin/users/${row.id}/role`, {
				method: "PATCH",
				body: JSON.stringify({ role: nextRole }),
			});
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

	// Soft-disable / re-enable an account (they stay in the DB either way)
	async function handleActiveChange(row: AdminUser) {
		const nextActive = !row.isActive;
		const ok = window.confirm(
			nextActive
				? `Reactivate ${row.username}?`
				: `Deactivate ${row.username}? They won't be able to log in.`,
		);
		if (!ok) return;

		setBusyId(row.id);
		setActionError(null);
		try {
			const updated = await apiFetch<
				Pick<AdminUser, "id" | "username" | "email" | "role" | "isActive">
			>(`/api/admin/users/${row.id}/active`, {
				method: "PATCH",
				body: JSON.stringify({ isActive: nextActive }),
			});
			setUsers((prev) =>
				prev.map((u) =>
					u.id === updated.id ? { ...u, isActive: updated.isActive } : u,
				),
			);
		} catch (err: unknown) {
			setActionError(
				err instanceof Error ? err.message : "Could not update account",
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

			<TextField
				size="small"
				label="Search username or email"
				value={searchInput}
				onChange={(e) => setSearchInput(e.target.value)}
				sx={{ mb: 2, maxWidth: 360, width: "100%" }}
			/>

			{usersLoading && (
				<Stack sx={{ alignItems: "center", py: 2 }}>
					<CircularProgress size={24} />
				</Stack>
			)}

			{usersError && <Alert severity="error">{usersError}</Alert>}
			{actionError && <Alert severity="error">{actionError}</Alert>}

			{!usersLoading && !usersError && users.length === 0 && (
				<Typography variant="body2" color="text.secondary">
					No users match that search
				</Typography>
			)}

			{!usersLoading && !usersError && users.length > 0 && (
				<TableContainer component={Paper}>
					<Table size="small">
						<TableHead>
							<TableRow>
								<TableCell>Username</TableCell>
								<TableCell>Email</TableCell>
								<TableCell>Role</TableCell>
								<TableCell>Status</TableCell>
								<TableCell align="right">Games</TableCell>
								<TableCell align="right">Actions</TableCell>
							</TableRow>
						</TableHead>
						<TableBody>
							{users.map((row) => {
								const isYou = row.id === user?.id;
								const rowBusy = busyId === row.id;
								return (
									<TableRow
										key={row.id}
										sx={
											!row.isActive
												? { opacity: 0.65 }
												: undefined
										}
									>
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
										<TableCell>
											<Chip
												size="small"
												label={row.isActive ? "active" : "deactivated"}
												color={row.isActive ? "success" : "default"}
												variant={row.isActive ? "filled" : "outlined"}
											/>
										</TableCell>
										<TableCell align="right">
											{Number(row.gameCount)}
										</TableCell>
										<TableCell align="right">
											{/* Own row: no role/active changes (API rejects those too) */}
											{isYou ? (
												"—"
											) : (
												<Stack
													direction="row"
													spacing={1}
													useFlexGap
													sx={{
														flexWrap: "wrap",
														justifyContent: "flex-end",
													}}
												>
													<Button
														size="small"
														variant="outlined"
														color={
															row.role === "admin" ? "warning" : "primary"
														}
														disabled={rowBusy}
														onClick={() => handleRoleChange(row)}
													>
														{row.role === "admin" ? "Demote" : "Promote"}
													</Button>
													<Button
														size="small"
														variant="outlined"
														color={row.isActive ? "error" : "success"}
														disabled={rowBusy}
														onClick={() => handleActiveChange(row)}
													>
														{row.isActive ? "Deactivate" : "Activate"}
													</Button>
												</Stack>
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

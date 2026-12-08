import { useEffect, useState } from "react";
import {
	Alert,
	Box,
	CircularProgress,
	Paper,
	Stack,
	Typography,
} from "@mui/material";
import { apiFetch } from "../api/client";

type AdminStats = {
	totalUsers: number;
	totalGames: number;
	wins: number;
	losses: number;
	draws: number;
};

export default function AdminPage() {
	const [stats, setStats] = useState<AdminStats | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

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
	}, []); // load once when the page mounts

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
		</Box>
	);
}

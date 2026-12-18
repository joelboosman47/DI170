import { useCallback, useState } from "react";
import { Box, Stack, Typography } from "@mui/material";
import Board from "../components/Board";
import LeaderboardPanel from "../components/LeaderboardPanel";

// Main play screen: board on the left/top, leaderboard on the right/bottom.
export default function GamePage() {
	const [leaderboardKey, setLeaderboardKey] = useState(0);

	// After a game is saved, bump this key so the leaderboard refetches.
	const handleGameSaved = useCallback(() => {
		setLeaderboardKey((key) => key + 1);
	}, []);

	return (
		<Box
			sx={{
				p: { xs: 2, md: 3 },
				display: "flex",
				flexDirection: { xs: "column", md: "row" },
				gap: 3,
				alignItems: { xs: "stretch", md: "flex-start" },
				justifyContent: "center",
				maxWidth: 960,
				mx: "auto",
			}}
		>
			<Stack
				spacing={2}
				sx={{
					flex: "1 1 320px",
					alignItems: { xs: "center", md: "flex-start" },
				}}
			>
				<Typography variant="h4" color="primary.dark">
					Game
				</Typography>
				<Typography variant="body2" color="text.secondary">
					You are{" "}
					<Box component="span" sx={{ color: "primary.main", fontWeight: 700 }}>
						X
					</Box>
					{" · "}
					Pick Friend, Random, or Smart for{" "}
					<Box
						component="span"
						sx={{ color: "secondary.main", fontWeight: 700 }}
					>
						O
					</Box>
				</Typography>
				<Board onGameSaved={handleGameSaved} />
			</Stack>

			<Box
				sx={{
					flex: "0 1 340px",
					width: "100%",
					maxWidth: { xs: "100%", md: 340 },
					alignSelf: { xs: "center", md: "flex-start" },
				}}
			>
				<LeaderboardPanel refreshKey={leaderboardKey} />
			</Box>
		</Box>
	);
}

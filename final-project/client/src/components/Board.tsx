import { useEffect, useRef, useState } from "react";
import { Alert, Box, Button, Chip, Stack, Typography } from "@mui/material";
import Square from "./Square";
import { apiFetch } from "../api/client";
import { getGameStatus, type Cell } from "../utils/gameLogic";

// Map board outcome to what the API expects for the logged-in player (always X).
function toApiResult(
	winner: "X" | "O" | null,
	isDraw: boolean,
): "win" | "loss" | "draw" {
	if (isDraw) return "draw";
	if (winner === "X") return "win";
	return "loss"; // O won
}

type BoardProps = {
	onGameSaved?: () => void;
};

export default function Board({ onGameSaved }: BoardProps) {
	const [squares, setSquares] = useState<Cell[]>(Array(9).fill(null));
	const [xIsNext, setXIsNext] = useState(true);
	const [saveError, setSaveError] = useState<string | null>(null);

	const startedAtRef = useRef<number | null>(null);
	const savedRef = useRef(false); // prevent saving the same finished game twice

	const { winner, isDraw } = getGameStatus(squares);
	const gameOver = winner !== null || isDraw;

	// Start the game timer once when the board mounts.
	useEffect(() => {
		if (startedAtRef.current === null) {
			startedAtRef.current = Date.now();
		}
	}, []);

	function handleClick(index: number) {
		if (gameOver || squares[index]) return;

		const next = squares.slice();
		next[index] = xIsNext ? "X" : "O";
		setSquares(next);
		setXIsNext(!xIsNext);
	}

	// When the game ends, save result + move count + duration to the server.
	useEffect(() => {
		if (!gameOver || savedRef.current) return;
		savedRef.current = true;

		const movesCount = squares.filter((cell) => cell !== null).length;
		const result = toApiResult(winner, isDraw);
		const startedAt = startedAtRef.current ?? Date.now();
		const durationSeconds = Math.max(
			1,
			Math.round((Date.now() - startedAt) / 1000),
		);

		apiFetch("/api/games", {
			method: "POST",
			body: JSON.stringify({ result, movesCount, durationSeconds }),
		})
			.then(() => {
				onGameSaved?.();
			})
			.catch((err: unknown) => {
				setSaveError(
					err instanceof Error ? err.message : "Could not save game",
				);
			});
	}, [gameOver, squares, winner, isDraw, onGameSaved]);

	function resetGame() {
		setSquares(Array(9).fill(null));
		setXIsNext(true);
		savedRef.current = false;
		startedAtRef.current = Date.now();
		setSaveError(null);
	}

	// Friendly end-of-game message for the logged-in player.
	let resultMessage: string | null = null;
	let resultColor: "success" | "error" | "warning" = "warning";
	if (isDraw) {
		resultMessage = "Draw";
		resultColor = "warning";
	} else if (winner === "X") {
		resultMessage = "You won!";
		resultColor = "success";
	} else if (winner === "O") {
		resultMessage = "You lost";
		resultColor = "error";
	}

	return (
		<Stack spacing={2} sx={{ alignItems: "center" }}>
			{!gameOver && (
				<Chip
					label={`Next: ${xIsNext ? "X" : "O"}`}
					color={xIsNext ? "primary" : "secondary"}
					variant="outlined"
					sx={{ fontWeight: 700 }}
				/>
			)}

			{/* 3x3 grid of squares */}
			<Box
				sx={{
					display: "grid",
					gridTemplateColumns: "repeat(3, 84px)",
					gap: 1.25,
					p: 1.5,
					borderRadius: 2,
					bgcolor:
						"rgba(var(--mui-palette-primary-mainChannel) / 0.06)",
					border: "1px solid",
					borderColor:
						"rgba(var(--mui-palette-secondary-mainChannel) / 0.28)",
				}}
			>
				{squares.map((value, index) => (
					<Square
						key={index}
						value={value}
						onClick={() => handleClick(index)}
						disabled={gameOver}
					/>
				))}
			</Box>

			{gameOver && resultMessage && (
				<Stack spacing={1.5} sx={{ alignItems: "center", mt: 0.5 }}>
					<Typography
						variant="h6"
						color={`${resultColor}.main`}
						sx={{ fontWeight: 800 }}
					>
						{resultMessage}
					</Typography>
					{saveError && (
						<Alert severity="error" sx={{ py: 0 }}>
							{saveError}
						</Alert>
					)}
					<Button
						onClick={resetGame}
						variant="contained"
						color="secondary"
					>
						Play another game?
					</Button>
				</Stack>
			)}
		</Stack>
	);
}

import { useEffect, useRef, useState } from "react";
import {
	Alert,
	Box,
	Button,
	Chip,
	Stack,
	ToggleButton,
	ToggleButtonGroup,
	Typography,
} from "@mui/material";
import Square from "./Square";
import { apiFetch } from "../api/client";
import { getGameStatus, type Cell } from "../utils/gameLogic";

// Friend = two humans; Random/Smart = computer as O via /api/ai/move.
type OpponentMode = "friend" | "random" | "smart";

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
	const [opponentMode, setOpponentMode] = useState<OpponentMode>("friend");
	const [aiThinking, setAiThinking] = useState(false);
	const [aiError, setAiError] = useState<string | null>(null);
	const [aiSourceNote, setAiSourceNote] = useState<string | null>(null);
	const [saveError, setSaveError] = useState<string | null>(null);

	const startedAtRef = useRef<number | null>(null);
	const savedRef = useRef(false); // prevent saving the same finished game twice

	const { winner, isDraw } = getGameStatus(squares);
	const gameOver = winner !== null || isDraw;
	const gameStarted = squares.some((cell) => cell !== null);
	const vsComputer = opponentMode !== "friend";

	// Start the game timer once when the board mounts.
	useEffect(() => {
		if (startedAtRef.current === null) {
			startedAtRef.current = Date.now();
		}
	}, []);

	async function handleClick(index: number) {
		if (gameOver || squares[index] || aiThinking) return;
		// Vs computer, the human only plays X.
		if (vsComputer && !xIsNext) return;

		const playingAsX = xIsNext;
		const next = squares.slice();
		next[index] = playingAsX ? "X" : "O";
		setSquares(next);
		setXIsNext(!playingAsX);

		// Friend mode (or O just moved) — nothing more to do.
		if (!vsComputer || !playingAsX) return;

		// Human just placed X; if the game isn't over, ask the server for O.
		const afterHuman = getGameStatus(next);
		if (afterHuman.winner || afterHuman.isDraw) return;

		setAiThinking(true);
		setAiError(null);
		setAiSourceNote(null);
		try {
			const { index: aiIndex, source } = await apiFetch<{
				index: number;
				source?: "groq" | "random";
			}>("/api/ai/move", {
				method: "POST",
				body: JSON.stringify({
					board: next,
					mode: opponentMode, // "random" | "smart"
				}),
			});

			// Smart mode should come from Groq; random source means silent fallback.
			if (opponentMode === "smart" && source === "random") {
				setAiSourceNote(
					"Smart fell back to a random move (Groq error, missing key, or rate limit).",
				);
			} else if (opponentMode === "smart" && source === "groq") {
				setAiSourceNote(null);
			}

			setSquares((prev) => {
				const status = getGameStatus(prev);
				if (status.winner || status.isDraw || prev[aiIndex] !== null) {
					return prev;
				}
				const withAi = prev.slice();
				withAi[aiIndex] = "O";
				return withAi;
			});
			setXIsNext(true);
		} catch (err: unknown) {
			setAiError(
				err instanceof Error ? err.message : "Computer move failed",
			);
		} finally {
			setAiThinking(false);
		}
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
		const opponentType = vsComputer ? "ai" : "human";

		apiFetch("/api/games", {
			method: "POST",
			body: JSON.stringify({
				result,
				opponentType,
				movesCount,
				durationSeconds,
			}),
		})
			.then(() => {
				onGameSaved?.();
			})
			.catch((err: unknown) => {
				setSaveError(
					err instanceof Error ? err.message : "Could not save game",
				);
			});
	}, [gameOver, squares, winner, isDraw, vsComputer, onGameSaved]);

	function resetGame() {
		setSquares(Array(9).fill(null));
		setXIsNext(true);
		savedRef.current = false;
		startedAtRef.current = Date.now();
		setSaveError(null);
		setAiError(null);
		setAiSourceNote(null);
		setAiThinking(false);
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

	let turnLabel = `Next: ${xIsNext ? "X" : "O"}`;
	if (aiThinking) turnLabel = "Computer thinking…";

	return (
		<Stack spacing={2} sx={{ alignItems: "center" }}>
			<ToggleButtonGroup
				exclusive
				size="small"
				value={opponentMode}
				disabled={gameStarted || aiThinking}
				onChange={(_event, value: OpponentMode | null) => {
					if (value != null) setOpponentMode(value);
				}}
				aria-label="Opponent"
			>
				<ToggleButton value="friend">Friend</ToggleButton>
				<ToggleButton value="random">Random</ToggleButton>
				<ToggleButton value="smart">Smart</ToggleButton>
			</ToggleButtonGroup>

			{!gameOver && (
				<Chip
					label={turnLabel}
					color={aiThinking ? "secondary" : xIsNext ? "primary" : "secondary"}
					variant="outlined"
					sx={{ fontWeight: 700 }}
				/>
			)}

			{aiError && (
				<Alert severity="warning" sx={{ py: 0 }}>
					{aiError}
				</Alert>
			)}

			{aiSourceNote && (
				<Alert severity="info" sx={{ py: 0 }}>
					{aiSourceNote}
				</Alert>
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
						disabled={gameOver || aiThinking || (vsComputer && !xIsNext)}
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

import type { Request, Response } from "express";
import { z } from "zod";

const cellSchema = z.enum(["X", "O"]).nullable();
const moveBody = z.object({
	board: z.array(cellSchema).length(9),
	mode: z.enum(["random", "smart"]).default("smart"),
});

function emptyIndexes(board: (string | null)[]): number[] {
	return board.map((cell, i) => (cell === null ? i : -1)).filter((i) => i >= 0);
}

function randomEmpty(board: (string | null)[]): number {
	const empties = emptyIndexes(board);
	return empties[Math.floor(Math.random() * empties.length)]!;
}

function boardAsText(board: (string | null)[]): string {
	// e.g. "0:X 1:_ 2:_ ..." — helps the model see empty cells
	return board.map((cell, i) => `${i}:${cell ?? "_"}`).join(" ");
}

export async function getAiMove(req: Request, res: Response) {
	const parsed = moveBody.safeParse(req.body);
	if (!parsed.success) {
		return res.status(400).json({ error: "Invalid input" });
	}
	const { board, mode } = parsed.data;
	const empties = emptyIndexes(board);
	if (empties.length === 0) {
		return res.status(400).json({ error: "No empty cells" });
	}

	// Player chose Random — skip Groq
	if (mode === "random") {
		return res.status(200).json({ index: randomEmpty(board), source: "random" });
	}

	// mode === "smart" → Groq (with random fallback so the game stays playable)
	const apiKey = process.env.GROQ_API_KEY;
	const model = process.env.GROQ_MODEL ?? "openai/gpt-oss-20b";

	if (!apiKey) {
		console.warn("[ai] GROQ_API_KEY missing — falling back to random");
		return res.status(200).json({ index: randomEmpty(board), source: "random" });
	}

	try {
		const response = await fetch(
			"https://api.groq.com/openai/v1/chat/completions",
			{
				method: "POST",
				headers: {
					Authorization: `Bearer ${apiKey}`,
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					model,
					temperature: 0,
					messages: [
						{
							role: "system",
							content: [
								"You are an expert tic-tac-toe engine playing as O.",
								"Choose the strongest empty cell using this priority:",
								"1) Win now if you can get three O in a row.",
								"2) Otherwise block X if X is about to get three in a row.",
								"3) Otherwise take center (4) if empty.",
								"4) Otherwise take a corner (0,2,6,8).",
								"5) Otherwise any empty edge.",
								"Reply with ONLY one integer 0-8. No words.",
							].join(" "),
						},
						{
							role: "user",
							content: `Board (index:mark, _ = empty): ${boardAsText(board)}. Empty indexes: ${empties.join(", ")}. Your move as O:`,
						},
					],
				}),
			},
		);

		if (!response.ok) {
			const errText = await response.text().catch(() => "");
			console.warn(
				`[ai] Groq HTTP ${response.status} — falling back to random`,
				errText.slice(0, 200),
			);
			return res.status(200).json({ index: randomEmpty(board), source: "random" });
		}

		const data = (await response.json()) as {
			choices?: {
				message?: { content?: string | null; reasoning?: string | null };
			}[];
		};
		const message = data.choices?.[0]?.message;
		// gpt-oss models put the short answer in content; reasoning is extra.
		const text = `${message?.content ?? ""}\n${message?.reasoning ?? ""}`;
		const match = text.match(/\b([0-8])\b/);
		const index = match ? Number(match[1]) : NaN;

		if (!empties.includes(index)) {
			console.warn(
				`[ai] Bad Groq move ${JSON.stringify(message?.content)} — falling back to random`,
			);
			return res.status(200).json({ index: randomEmpty(board), source: "random" });
		}

		return res.status(200).json({ index, source: "groq" });
	} catch (err) {
		console.warn("[ai] Groq request failed — falling back to random", err);
		return res.status(200).json({ index: randomEmpty(board), source: "random" });
	}
}

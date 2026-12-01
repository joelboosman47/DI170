import type { NextFunction, Request, Response } from "express";

// Standard "this path does not exist" JSON response.
export function notFound(_req: Request, res: Response) {
	res.status(404).json({ error: "Not found" });
}

// Last-stop error handler: log the problem and send a safe JSON error to the client.
export function errorHandler(
	err: unknown,
	_req: Request,
	res: Response,
	_next: NextFunction,
) {
	console.error(err);

	const status =
		typeof err === "object" &&
		err !== null &&
		"status" in err &&
		typeof err.status === "number"
			? err.status
			: 500;

	const message =
		err instanceof Error && err.message
			? err.message
			: "Internal server error";

	// In production, hide detailed 500 messages from users.
	const safeMessage =
		status >= 500 && process.env.NODE_ENV === "production"
			? "Internal server error"
			: message;

	res.status(status).json({ error: safeMessage });
}

// In production the API is on the same site, so no base URL is needed.
// In some setups you can override with VITE_API_BASE.
const API_BASE = import.meta.env.VITE_API_BASE ?? "";

type ApiErrorBody = {
	error?: string;
};

// Shared helper for calling the backend.
// Always sends cookies so the server knows who is logged in.
export async function apiFetch<T>(
	path: string,
	options: RequestInit = {},
): Promise<T> {
	const response = await fetch(`${API_BASE}${path}`, {
		...options,
		credentials: "include",
		headers: {
			"Content-Type": "application/json",
			...(options.headers ?? {}),
		},
	});

	// Turn failed responses into Errors the UI can show.
	if (!response.ok) {
		let message = "Request failed";
		try {
			const body = (await response.json()) as ApiErrorBody;
			if (body.error) message = body.error;
		} catch {
			// Response body was not JSON — keep the generic message.
		}
		throw new Error(message);
	}

	if (response.status === 204) {
		return undefined as T;
	}

	return (await response.json()) as T;
}

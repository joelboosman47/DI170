import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const IDLE_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes
const CHECK_INTERVAL_MS = 10_000; // how often we check for idle time

// User actions that count as "still here".
const ACTIVITY_EVENTS = [
	"mousedown",
	"mousemove",
	"keydown",
	"scroll",
	"touchstart",
] as const;

// While logged in, log out and go to /login after 5 minutes with no activity.
export default function IdleLogout() {
	const { user, logout } = useAuth();
	const navigate = useNavigate();

	useEffect(() => {
		if (!user) return;

		let lastActivity = Date.now();
		let loggingOut = false;

		const markActivity = () => {
			lastActivity = Date.now();
		};

		const forceLogout = async () => {
			if (loggingOut) return;
			loggingOut = true;
			try {
				await logout();
			} finally {
				navigate("/login", { replace: true });
			}
		};

		const checkIdle = () => {
			if (Date.now() - lastActivity >= IDLE_TIMEOUT_MS) {
				void forceLogout();
			}
		};

		for (const event of ACTIVITY_EVENTS) {
			window.addEventListener(event, markActivity, { passive: true });
		}
		// Also check when the user comes back to the tab.
		document.addEventListener("visibilitychange", checkIdle);

		const intervalId = window.setInterval(checkIdle, CHECK_INTERVAL_MS);

		return () => {
			for (const event of ACTIVITY_EVENTS) {
				window.removeEventListener(event, markActivity);
			}
			document.removeEventListener("visibilitychange", checkIdle);
			window.clearInterval(intervalId);
		};
	}, [user, logout, navigate]);

	// Invisible helper component — no UI of its own.
	return null;
}

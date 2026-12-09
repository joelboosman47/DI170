import { Navigate } from "react-router-dom";
import { CircularProgress, Box } from "@mui/material";
import { useAuth } from "../context/AuthContext";

// Like ProtectedRoute, but also requires role === "admin".
// Real security still lives on the server (/api/admin/*).
export default function AdminRoute({
	children,
}: {
	children: React.ReactNode;
}) {
	const { user, loading } = useAuth();

	if (loading) {
		return (
			<Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
				<CircularProgress />
			</Box>
		);
	}

	if (!user) {
		return <Navigate to="/login" replace />;
	}

	// Logged in but not an admin → send them back to the game
	if (user.role !== "admin") {
		return <Navigate to="/game" replace />;
	}
	return children;
}

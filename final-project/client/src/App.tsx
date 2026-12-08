import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import GamePage from "./pages/GamePage";
import ProtectedRoute from "./components/ProtectedRoute";
import IdleLogout from "./components/IdleLogout";
import NavBar from "./components/NavBar";
import AdminRoute from "./components/AdminRoute";
import AdminPage from "./pages/AdminPage";

// Top-level page routes and shared chrome (nav + idle logout).
function App() {
	return (
		<BrowserRouter>
			{/* Logs the user out after 5 minutes of no activity */}
			<IdleLogout />
			<NavBar />
			<Routes>
				{/* Default: send visitors to login */}
				<Route path="/" element={<Navigate to="/login" replace />} />
				<Route path="/login" element={<LoginPage />} />
				<Route path="/register" element={<RegisterPage />} />
				{/* Game is only available when logged in */}
				<Route
					path="/game"
					element={
						<ProtectedRoute>
							<GamePage />
						</ProtectedRoute>
					}
				/>
				<Route
					path="/admin"
					element={
						<AdminRoute>
							<AdminPage />
						</AdminRoute>
					}
				/>
				{/* Leaderboard lives on the game page; old URL redirects there */}
				<Route path="/leaderboard" element={<Navigate to="/game" replace />} />
			</Routes>
		</BrowserRouter>
	);
}

export default App;

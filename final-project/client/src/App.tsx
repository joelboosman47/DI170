import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import GamePage from "./pages/GamePage";
import ProtectedRoute from "./components/ProtectedRoute";
import IdleLogout from "./components/IdleLogout";
import NavBar from "./components/NavBar";

function App() {
	return (
		<BrowserRouter>
			<IdleLogout />
			<NavBar />
			<Routes>
				<Route path="/" element={<Navigate to="/login" replace />} />
				<Route path="/login" element={<LoginPage />} />
				<Route path="/register" element={<RegisterPage />} />
				<Route
					path="/game"
					element={
						<ProtectedRoute>
							<GamePage />
						</ProtectedRoute>
					}
				/>
				<Route path="/leaderboard" element={<Navigate to="/game" replace />} />
			</Routes>
		</BrowserRouter>
	);
}

export default App;

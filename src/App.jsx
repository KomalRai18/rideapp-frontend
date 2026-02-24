import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import CreateRide from "./pages/CreateRide";
import RideDetail from "./pages/RideDetail";
import DriverEarnings from "./pages/DriverEarnings";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/dashboard"
          element={<PrivateRoute><Dashboard /></PrivateRoute>}
        />
        <Route
          path="/rides/create"
          element={<PrivateRoute><CreateRide /></PrivateRoute>}
        />
        <Route
          path="/rides/:id"
          element={<PrivateRoute><RideDetail /></PrivateRoute>}
        />
        <Route
          path="/earnings"
          element={<PrivateRoute><DriverEarnings /></PrivateRoute>}
        />
        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  );
}

// Simple PrivateRoute component to ensure fresh token check on every navigation
const PrivateRoute = ({ children }) => {
  const isAuthenticated = !!localStorage.getItem("token");
  return isAuthenticated ? children : <Navigate to="/login" />;
};

export default App;
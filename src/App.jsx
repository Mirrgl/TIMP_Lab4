import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./components/Toast/Toast";
import Home from "./pages/Home/Home";
import Detail from "./pages/Detail/Detail";
import Form from "./pages/Form/Form";
import ProtectedRoute from "./utilities/protectedRoutes";
import Login from "./pages/Login/Login";
import Register from "./pages/Register/Register";
import WrongPage from "./pages/WrongPage/WrongPage";

const App = () => {
  return (
    <AuthProvider>
      <ToastProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/" element={<Home />} />
              <Route path="/incidents/:id" element={<Detail />} />
              <Route path="/incidents/new" element={<Form />} />
            </Route>

            <Route path="*" element={<WrongPage />} />
          </Routes>
        </Router>
      </ToastProvider>
    </AuthProvider>
  );
};

export default App;

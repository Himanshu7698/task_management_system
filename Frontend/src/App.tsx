import { BrowserRouter, Route, Routes } from "react-router-dom"
import Registration from "./pages/Registration"
import Login from "./pages/Login"
import NotFound from "./pages/NotFound"
import Task from "./pages/Dashboard/Task"
import UserLogged from "./middleware/UserLogged"
import UserProtectedRoute from "./middleware/UserProtectedRoute"

function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route element={<UserLogged />}>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Registration />} />
          </Route>
          <Route element={<UserProtectedRoute />}>
            <Route path="/" element={<Task />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App

import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import HomeRedirect from './routes/HomeRedirect.jsx'
import ProtectedRoute from './routes/ProtectedRoute.jsx'
import PublicOnlyRoute from './routes/PublicOnlyRoute.jsx'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>
        <Route element={<ProtectedRoute roles={['CONTRIBUTOR']} />}>
          <Route path="/contributor" element={<h1>Contributor</h1>} />
        </Route>
        <Route element={<ProtectedRoute roles={['REVIEWER']} />}>
          <Route path="/reviewer" element={<h1>Reviewer</h1>} />
        </Route>
        <Route path="/unauthorized" element={<h1>Unauthorized</h1>} />
        <Route path="*" element={<h1>Page not found</h1>} />
      </Routes>
    </BrowserRouter>
  )
}

export default App

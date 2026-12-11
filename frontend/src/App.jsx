import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AppToaster from './components/AppToaster.jsx'
import Layout from './components/Layout.jsx'
import ContributorDashboard from './pages/ContributorDashboard.jsx'
import Login from './pages/Login.jsx'
import NotFound from './pages/NotFound.jsx'
import Register from './pages/Register.jsx'
import ReviewerDashboard from './pages/ReviewerDashboard.jsx'
import Unauthorized from './pages/Unauthorized.jsx'
import HomeRedirect from './routes/HomeRedirect.jsx'
import ProtectedRoute from './routes/ProtectedRoute.jsx'
import PublicOnlyRoute from './routes/PublicOnlyRoute.jsx'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomeRedirect />} />
          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>
          <Route element={<ProtectedRoute roles={['CONTRIBUTOR']} />}>
            <Route path="/contributor" element={<ContributorDashboard />} />
          </Route>
          <Route element={<ProtectedRoute roles={['REVIEWER']} />}>
            <Route path="/reviewer" element={<ReviewerDashboard />} />
          </Route>
          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      <AppToaster />
    </BrowserRouter>
  )
}

export default App

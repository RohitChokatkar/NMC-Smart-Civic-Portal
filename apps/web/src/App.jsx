import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import AppShell from './components/AppShell'

// Pages
import Login from './pages/Login'
import Register from './pages/Register'
import Styleguide from './pages/Styleguide'
import Home from './pages/Home'
import Requests from './pages/Requests'
import RequestDetail from './pages/RequestDetail'
import Report from './pages/Report'
import Profile from './pages/Profile'

// Staff & Field Worker
import StaffDashboard from './pages/StaffDashboard'
import StaffQueue from './pages/StaffQueue'
import WorkAssignments from './pages/WorkAssignments'

// Admin
import AdminDashboard from './pages/AdminDashboard'
import AdminUsers from './pages/AdminUsers'
import AdminDepartments from './pages/AdminDepartments'
import AdminCategories from './pages/AdminCategories'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1 },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/styleguide" element={<Styleguide />} />

            {/* Authenticated routes inside AppShell */}
            <Route
              element={
                <ProtectedRoute>
                  <AppShell />
                </ProtectedRoute>
              }
            >
              {/* Citizen */}
              <Route path="/" element={<Home />} />
              <Route path="/requests" element={<Requests />} />
              <Route path="/requests/:id" element={<RequestDetail />} />
              <Route path="/report" element={<Report />} />
              <Route path="/profile" element={<Profile />} />

              {/* Staff routes */}
              <Route path="/staff" element={<StaffDashboard />} />
              <Route path="/staff/queue" element={<StaffQueue />} />

              {/* Field worker routes */}
              <Route path="/work" element={<WorkAssignments />} />

              {/* Admin routes */}
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/admin/departments" element={<AdminDepartments />} />
              <Route path="/admin/categories" element={<AdminCategories />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  )
}

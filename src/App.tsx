import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/authContext'
import RutaProtegida from './components/rutaProtegida'
import DashboardLayout from './components/dashboardLayout'
import Login from './pages/login'
import Inicio from './pages/inicio'
import Productos from './pages/productos'
import Proximamente from './pages/proximamente'
import Catalogo from './pages/catalogo'
import { MENU_ADMIN, MENU_EMPLEADO } from './lib/menus'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />

          {/* Dashboard del administrador */}
          <Route
            path="/admin"
            element={
              <RutaProtegida rol="admin">
                <DashboardLayout items={MENU_ADMIN} />
              </RutaProtegida>
            }
          >
            <Route index element={<Inicio />} />
            <Route path="inventario" element={<Productos />} />
            <Route path="reportes" element={<Proximamente nombre="Reportes" />} />
            <Route path="usuarios" element={<Proximamente nombre="Usuarios" />} />
          </Route>

          {/* Dashboard del vendedor / empleado */}
          <Route
            path="/empleado"
            element={
              <RutaProtegida rol="empleado">
                <DashboardLayout items={MENU_EMPLEADO} />
              </RutaProtegida>
            }
          >
            <Route index element={<Inicio />} />
            <Route path="catalogo" element={<Catalogo soloMiSucursal />} />
            <Route path="inventario" element={<Productos soloMiSucursal />} />
            <Route path="atencion" element={<Proximamente nombre="Panel de Atención" />} />
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
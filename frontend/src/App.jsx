import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CatalogPage from './pages/CatalogPage';
import ProductDetailPage from './pages/ProductDetailPage';
import AdminPage from './pages/AdminPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
    return (
        <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route
                path="/"
                element={
                    <ProtectedRoute>
                        <Layout>
                            <CatalogPage />
                        </Layout>
                    </ProtectedRoute>
                }
            />

            <Route
                path="/producto/:id"
                element={
                    <ProtectedRoute>
                        <Layout>
                            <ProductDetailPage />
                        </Layout>
                    </ProtectedRoute>
                }
            />

            <Route
                path="/admin"
                element={
                    <AdminRoute>
                        <Layout>
                            <AdminPage />
                        </Layout>
                    </AdminRoute>
                }
            />

            <Route path="*" element={<NotFoundPage />} />
        </Routes>
    );
}

import { useEffect, useState } from 'react';
import Site from './site/Site.jsx';
import AdminApp from './admin/AdminApp.jsx';

const isAdminPath = () => window.location.pathname === '/admin' || window.location.pathname.startsWith('/admin/');

export default function App() {
  const [admin, setAdmin] = useState(isAdminPath);

  useEffect(() => {
    const onPop = () => setAdmin(isAdminPath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    document.title = admin
      ? "Espace de gestion — RHEMA GROUP'"
      : "RHEMA GROUP' — Nettoyage, assainissement, espaces verts & personnel au Congo";
  }, [admin]);

  return admin ? <AdminApp /> : <Site />;
}

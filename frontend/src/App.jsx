import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Login from './pages/Login';

const Navbar = ({ user, onLogout }) => {
  
  return (
    <nav className="bg-gradient-to-r from-blue-700 to-indigo-800 shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        
        <div className="text-white font-extrabold text-xl tracking-tight flex items-center gap-2">
          <span className="bg-white text-blue-700 p-1 rounded-md">🏫</span> HostelHub
        </div>
        
        <div className="flex items-center gap-4">
          {user ? (
            <>
              <span className="text-blue-100 font-semibold px-2 hidden sm:block">
                {user.role === 'admin' ? 'Admin Portal' : 'Student Portal'}
              </span>
              <button onClick={onLogout} className="bg-red-500 hover:bg-red-600 text-white text-sm font-bold px-4 py-2 rounded-lg transition-all ml-2 shadow-sm">
                Logout ({user.name})
              </button>
            </>
          ) : (
            <span className="text-blue-100 font-semibold px-2">
              Welcome to HostelHub
            </span>
          )}
        </div>

      </div>
    </nav>
  );
};

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-400 py-6 text-center text-sm mt-auto">
      <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-4">
        <p>© {new Date().getFullYear()} HostelHub Management System. All rights reserved.</p>
        <div className="flex gap-6">
          <a href="#" className="hover:text-white transition-colors">Support</a>
          <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
        </div>
      </div>
    </footer>
  );
};

function App() {
  const [authUser, setAuthUser] = useState(null);

  useEffect(() => {
    const storedUser = sessionStorage.getItem('user'); 
    if (storedUser) {
      setAuthUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem('user'); 
    setAuthUser(null);
  };

  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-gray-50 font-sans">
        
        <Navbar user={authUser} onLogout={handleLogout} />
        
        <main className="flex-grow">
          <Routes>
            <Route path="/login" element={!authUser ? <Login setAuthUser={setAuthUser} /> : <Navigate to="/" />} />

            <Route path="/" element={
              authUser ? (authUser.role === 'admin' ? <Navigate to="/admin" /> : <StudentDashboard user={authUser} />) : <Navigate to="/login" />
            } />

            <Route path="/admin" element={
              authUser && authUser.role === 'admin' ? <AdminDashboard /> : <Navigate to="/" />
            } />
          </Routes>
        </main>

        <Footer />

      </div>
    </Router>
  );
}

export default App;
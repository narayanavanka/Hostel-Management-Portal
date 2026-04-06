import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser, registerUser } from '../services/api';

const Login = ({ setAuthUser }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', studentId: '', password: '', role: 'student' });
  const [error, setError] = useState('');
  const navigate = useNavigate();
  

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      if (isRegister) {
        // --- REGISTRATION FLOW ---
        await registerUser(formData);
        
        // Show success message
        alert('Registration successful! Please log in with your new credentials.');
        
        setIsRegister(false);
        
        setFormData({ ...formData, password: '' });
        
      } else {
        const response = await loginUser({ email: formData.email, password: formData.password });
        const userData = response.data;
        
        sessionStorage.setItem('user', JSON.stringify(userData)); 
        setAuthUser(userData);

        if (userData.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/');
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 w-full max-w-md my-8">
        <div className="text-center mb-8">
          <div className="inline-block bg-blue-100 text-blue-700 p-3 rounded-xl mb-4 text-3xl">🏫</div>
          <h1 className="text-2xl font-bold text-gray-800">{isRegister ? 'Create an Account' : 'Welcome to HostelHub'}</h1>
          <p className="text-gray-500 text-sm mt-2">{isRegister ? 'Register to manage your stay' : 'Please sign in to continue'}</p>
        </div>

        {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4 border border-red-200">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700">Full Name</label>
                <input type="text" required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Student ID / Roll No.</label>
                <input type="text" required placeholder="e.g. CS2023001" className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  value={formData.studentId} onChange={(e) => setFormData({ ...formData, studentId: e.target.value })} />
              </div>
            </>
          )}
          
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Email Address</label>
            <input type="email" required className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
              value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Password</label>
            <input type="password" required className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
              value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
          </div>

          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-all shadow-md">
            {isRegister ? 'Register' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          {isRegister ? 'Already have an account? ' : "Don't have an account? "}
          <span className="text-blue-600 font-bold cursor-pointer hover:underline" onClick={() => {setIsRegister(!isRegister); setError('');}}>
            {isRegister ? 'Log in here' : 'Register here'}
          </span>
        </p>
      </div>
    </div>
  );
};

export default Login;
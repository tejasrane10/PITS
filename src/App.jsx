import { useState } from 'react'
import './App.css'
import Login from './User/Login'
import NewUser from './SignUp/NewUser'
import UserDashboard from './dashboard/UserDashboard'
import Chatbot from './chatbot/Chatbot'
import AdminDashboard from './dashboard/Admin/AdminDashboard'
import { loginCustomer } from './services/api'

function App() {
  const [currentPage, setCurrentPage] = useState('login')
  const [registeredUser, setRegisteredUser] = useState(() => {
    try {
      const raw = localStorage.getItem('registeredUser');
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  })
  const [showSuccess, setShowSuccess] = useState(false)
  const [loginError, setLoginError] = useState(null)
  const [userRole, setUserRole] = useState(() => {
    try {
      const raw = localStorage.getItem('userRole');
      return raw ? JSON.parse(raw) : 'customer';
    } catch (e) {
      return 'customer';
    }
  })

  const handleSignUpClick = () => {
    setCurrentPage('signup')
    setLoginError(null)
  }

  const handleRegistrationComplete = (userData) => {
    console.log('Registered User:', userData)
    setRegisteredUser(userData)
    try { localStorage.setItem('registeredUser', JSON.stringify(userData)); } catch (e) { }
    setShowSuccess(true)
    setCurrentPage('login')
    // Hide success message after 5 seconds
    setTimeout(() => setShowSuccess(false), 5000)
  }

  const handleBackToLogin = () => {
    setCurrentPage('login')
    setShowSuccess(false)
  }

  // Admin credentials for testing
  const ADMIN_CREDENTIALS = {
    name: "Admin",
    phone: "9999999999",
    password: "admin123"
  };

  // User credentials for testing
  const USER_CREDENTIALS = {
    name: "John Doe",
    phone: "8888888888",
    password: "user123",
    email: "john@example.com",
    address: "123 Main Street"
  };



  const handleLogin = async (loginData) => {
    setLoginError(null);

    // Handle Google Sign-In
    if (loginData.google) {
      const userToStore = {
        name: loginData.name,
        email: loginData.email,
        phone: loginData.phone || '',
        password: '',
        isAdmin: loginData.isAdmin,
        google: true
      };

      const role = loginData.isAdmin ? 'admin' : 'customer';
      const page = loginData.isAdmin ? 'admin' : 'dashboard';

      try {
        localStorage.setItem('registeredUser', JSON.stringify(userToStore));
        localStorage.setItem('userRole', JSON.stringify(role));
      } catch (e) { }

      setRegisteredUser(userToStore);
      setUserRole(role);
      setShowSuccess(true);
      setCurrentPage(page);
      setTimeout(() => setShowSuccess(false), 3500);
      return;
    }

    // Check if admin mode is selected
    if (loginData.isAdmin) {
      // Validate against hardcoded admin credentials (name is case-insensitive)
      if (loginData.name.toLowerCase() !== ADMIN_CREDENTIALS.name.toLowerCase() ||
        loginData.phone !== ADMIN_CREDENTIALS.phone ||
        loginData.password !== ADMIN_CREDENTIALS.password) {
        setLoginError('Invalid admin credentials. Please check your details.');
        return;
      }

      // Admin login successful
      const userToStore = { ...ADMIN_CREDENTIALS, isAdmin: true };
      try {
        localStorage.setItem('registeredUser', JSON.stringify(userToStore));
        localStorage.setItem('userRole', JSON.stringify('admin'));
      } catch (e) { }
      setRegisteredUser(userToStore);
      setUserRole('admin');
      setShowSuccess(true);
      setCurrentPage('admin');
      setTimeout(() => setShowSuccess(false), 3500);
    } else {
      // Try backend login first
      try {
        const customer = await loginCustomer(loginData.phone, loginData.password);
        const userToStore = { ...customer, isAdmin: false };
        try {
          localStorage.setItem('registeredUser', JSON.stringify(userToStore));
          localStorage.setItem('userRole', JSON.stringify('customer'));
        } catch (e) { }
        setRegisteredUser(userToStore);
        setUserRole('customer');
        setShowSuccess(true);
        setCurrentPage('dashboard');
        setTimeout(() => setShowSuccess(false), 3500);
        return;
      } catch (err) {
        // Fallback to hardcoded user for demo
        if (loginData.phone === USER_CREDENTIALS.phone && loginData.password === USER_CREDENTIALS.password) {
          const userToStore = { ...USER_CREDENTIALS, isAdmin: false };
          try {
            localStorage.setItem('registeredUser', JSON.stringify(userToStore));
            localStorage.setItem('userRole', JSON.stringify('customer'));
          } catch (e) { }
          setRegisteredUser(userToStore);
          setUserRole('customer');
          setShowSuccess(true);
          setCurrentPage('dashboard');
          setTimeout(() => setShowSuccess(false), 3500);
          return;
        }
        setLoginError(err.message || 'Login failed. Please try again.');
      }
    }
  };

  return (
    <>
      {showSuccess && (
        <div className="fixed top-4 right-4 z-50">
          <div className="bg-green-600 text-white px-4 py-2 rounded-lg shadow">Login successful</div>
        </div>
      )}

      {loginError && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black opacity-40" onClick={() => setLoginError(null)} />
          <div className="relative bg-white rounded-xl shadow-lg p-8 w-11/12 max-w-sm transform transition-transform duration-300 text-center">
            <div className="w-16 h-16 rounded-full bg-red-100 text-red-700 flex items-center justify-center text-4xl mx-auto mb-4">✕</div>
            <h3 className="text-xl font-semibold mb-2 text-red-700">Login Failed</h3>
            <p className="text-gray-600 mb-6">{loginError}</p>
            <button onClick={() => setLoginError(null)} className="w-full bg-red-600 text-white py-2 rounded-lg hover:bg-red-700">
              Try Again
            </button>
          </div>
        </div>
      )}

      {currentPage === 'login' ? (
        <Login
          onSignUpClick={handleSignUpClick}
          successMessage={showSuccess}
          registeredUser={registeredUser}
          onDismissSuccess={() => setShowSuccess(false)}
          onLogin={handleLogin}
        />
      ) : currentPage === 'signup' ? (
        <NewUser onRegistrationComplete={handleRegistrationComplete} onBackClick={handleBackToLogin} />
      ) : currentPage === 'admin' ? (
        <AdminDashboard
          user={registeredUser}
          onSwitchRole={() => {
            setUserRole('customer');
            localStorage.setItem('userRole', JSON.stringify('customer'));
            setCurrentPage('dashboard');
          }}
          onLogout={() => {
            setRegisteredUser(null);
            setUserRole('customer');
            localStorage.removeItem('registeredUser');
            localStorage.removeItem('userRole');
            setCurrentPage("login");
          }}
        />
      ) : (
        <UserDashboard
          user={registeredUser}
          onLogout={() => {
            setRegisteredUser(null);
            setUserRole('customer');
            localStorage.removeItem('registeredUser');
            localStorage.removeItem('userRole');
            setCurrentPage("login");
          }}
        />
      )}
    </>
  )
}

export default App

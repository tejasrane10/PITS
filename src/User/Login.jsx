import { useState, useEffect } from "react";
import { Shield, Smartphone, Lock, User as UserIcon, Eye, EyeOff } from "lucide-react";

/**
 * Login Component
 * Handles user authentication for both Customers and Admins.
 * 
 * Features:
 * - Responsive split-screen or centered card layout
 * - Admin mode toggle
 * - Form validation
 * - Dynamic feedback (success/error messages)
 */
export default function Login({ onSignUpClick, successMessage, registeredUser, onDismissSuccess, onLogin }) {
  console.log("signup click", onSignUpClick);
  // State for form data
  const [form, setForm] = useState({
    name: "",
    phone: "",
    password: "",
  });

  // State for Admin mode toggle
  const [adminMode, setAdminMode] = useState(false);

  // State for password visibility
  const [showPassword, setShowPassword] = useState(false);

  // States for validation feedback
  const [phoneError, setPhoneError] = useState("");
  const [submitError, setSubmitError] = useState("");

  /**
   * Toggles between User and Admin login modes.
   * Auto-fills 'Admin' name for convenience when switching.
   */
  const handleAdminModeToggle = () => {
    const newAdminMode = !adminMode;
    setAdminMode(newAdminMode);
    if (newAdminMode) {
      setForm(prev => ({ ...prev, name: "Admin" }));
    } else {
      setForm(prev => ({ ...prev, name: "" }));
    }
  };

  /**
   * Handles input changes and real-time validation.
   */
  const handleChange = (e) => {
    const { name, value } = e.target;

    // Real-time phone validation (digits only)
    if (name === "phone") {
      if (value && !/^\d*$/.test(value)) {
        setPhoneError("Phone number must contain only digits");
      } else {
        setPhoneError("");
      }
    }

    setForm({ ...form, [name]: value });
  };

  /**
   * Validates form and triggers login callback.
   */
  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitError("");

    // --- Validation Logic ---

    // 1. Name Validation
    if (!form.name.trim()) {
      setSubmitError("Full name is required");
      return;
    }

    // 2. Phone Validation
    if (!form.phone.trim()) {
      setSubmitError("Phone number is required");
      return;
    }
    const phoneDigits = form.phone.replace(/\D/g, "");
    if (phoneDigits.length !== 10) {
      setSubmitError("Phone number must be 10 digits");
      return;
    }

    // 3. Password Validation
    if (!form.password.trim()) {
      setSubmitError("Password is required");
      return;
    }

    // --- Submit ---
    if (onLogin) {
      onLogin({ ...form, isAdmin: adminMode });
    }
  };

  // --- Google Sign-in ---
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  const decodeJwt = (token) => {
    try {
      const payload = token.split(".")[1];
      const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split("")
          .map(function (c) {
            return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
          })
          .join("")
      );
      return JSON.parse(jsonPayload);
    } catch (err) {
      return null;
    }
  };

  const handleGoogleCredentialResponse = (response) => {
    const data = decodeJwt(response.credential);
    if (!data) return;
    const userFromGoogle = {
      name: data.name || "",
      phone: "",
      password: "",
      email: data.email,
      isAdmin: adminMode,
      google: true,
    };
    if (onLogin) onLogin(userFromGoogle);
  };

  useEffect(() => {
    if (!googleClientId) return;

    const initializeGoogleSignIn = () => {
      if (window.google?.accounts?.id) {
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: handleGoogleCredentialResponse,
        });

        // Render the Google Sign-In button
        const btnDiv = document.getElementById("googleSignInDiv");
        if (btnDiv) {
          window.google.accounts.id.renderButton(btnDiv, {
            theme: "outline",
            size: "large",
            width: "100%",
          });
        }
      }
    };

    if (!document.getElementById("google-identity-script")) {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.id = "google-identity-script";
      script.async = true;
      script.defer = true;
      script.onload = initializeGoogleSignIn;
      document.head.appendChild(script);
    } else {
      initializeGoogleSignIn();
    }
  }, [googleClientId, adminMode]);

  return (
    <div className={`min-h-screen flex items-center justify-center bg-slate-100 px-4 py-12 relative transition-colors duration-500 overflow-hidden ${adminMode ? 'bg-slate-100' : 'bg-slate-50'}`}>

      {/* --- Background Decorations --- */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-[20%] -right-[10%] w-[50%] h-[50%] rounded-full bg-indigo-500/5 blur-3xl rounded-full"></div>
        <div className="absolute top-[40%] -left-[10%] w-[40%] h-[40%] rounded-full bg-blue-500/5 blur-3xl rounded-full"></div>
      </div>

      {/* --- Admin Mode Banner (Top Fixed) --- */}
      {adminMode && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-slate-900 shadow-lg border-b border-indigo-500/30">
          <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-center gap-2 text-indigo-400">
            <Shield size={18} className="animate-pulse" />
            <span className="text-sm font-semibold tracking-wide uppercase">Admin Access Protocol Enabled</span>
          </div>
        </div>
      )}

      {/* --- Admin Toggle Button (Absolute Top-Right) --- */}
      <div className={`fixed z-50 transition-all duration-800 ${adminMode ? 'top-16 right-6' : 'top-6 right-6'}`}>
        <button
          type="button"
          onClick={handleAdminModeToggle}
          className={`
            flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all shadow-lg border
            ${adminMode
              ? "bg-indigo-600 text-white border-indigo-500 hover:bg-indigo-700 hover:shadow-indigo-500/50"
              : "bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50"}
          `}
        >
          <Shield size={16} />
          {adminMode ? "Admin Mode" : "User Mode"}
        </button>
      </div>

      {/* --- Main Login Card --- */}
      <div className="relative z-10 w-full max-w-[450px]">
        {/* Card Container */}
        <div className="bg-white/90 backdrop-blur-xl border border-white/40 rounded-3xl shadow-2xl p-8 md:p-10 transform transition-all hover:scale-[1.005]">

          {/* Header Section */}
          <div className="text-center mb-10">
            <div className="w-20 h-20 bg-gradient-to-tr from-indigo-600 to-violet-500 rounded-2xl mx-auto flex items-center justify-center shadow-lg shadow-indigo-500/30 mb-6 transform rotate-3 hover:rotate-6 transition-transform">
              <span className="text-3xl font-bold text-white tracking-tighter">P</span>
            </div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">
              {adminMode ? "Admin Portal" : "Welcome Back"}
            </h1>
            <p className="text-slate-500 text-sm font-medium">
              {adminMode ? "Secure Access for Officials" : "Sign in to access civic services"}
            </p>
          </div>

          {/* Form Section */}
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Name Input */}
            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                <UserIcon size={20} />
              </div>
              <input
                name="name"
                type="text"
                placeholder="Full Name"
                value={form.name}
                onChange={handleChange}
                className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-slate-400"
                required
              />
            </div>

            {/* Phone Input */}
            <div className="space-y-1.5">
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                  <Smartphone size={20} />
                </div>
                <input
                  name="phone"
                  type="tel"
                  placeholder="Phone Number"
                  value={form.phone}
                  onChange={handleChange}
                  className={`w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-slate-400 ${phoneError ? 'border-red-300 focus:border-red-500 focus:ring-red-200' : ''}`}
                  required
                />
              </div>
              {phoneError && <p className="text-red-500 text-xs pl-1 font-medium">{phoneError}</p>}
            </div>

            {/* Password Input */}
            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                <Lock size={20} />
              </div>
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={form.password}
                onChange={handleChange}
                className="w-full pl-11 pr-12 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-slate-400"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors focus:outline-none"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {/* Error Message */}
            {submitError && (
              <div className="p-3 bg-red-50 border border-red-100 rounded-lg flex items-start gap-3">
                <Shield size={16} className="text-red-500 mt-0.5" />
                <p className="text-red-600 text-xs font-medium leading-relaxed">{submitError}</p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className="mb-auto w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3.5 rounded-xl shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/40 transform hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
            >
              {adminMode ? "Access Secure Dashboard" : "Sign In"}
            </button>

            {/* Google Sign-in */}
            {googleClientId && (
              <div className="">
                <div className="relative my-2 h-px bg-slate-100" />
                <div id="googleSignInDiv" className="flex justify-center min-h-[44px]"></div>
              </div>
            )}
          </form>

          {/* Footer / Sign Up Link */}
          <div className="mt-8 text-center">
            <p className="text-slate-500 text-sm">
              New here?{" "}
              <button
                onClick={onSignUpClick}
                className="text-indigo-600 font-semibold hover:text-indigo-700 px-1 py-0.5 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-colors"
              >
                Create an account
              </button>
            </p>
          </div>
        </div>

        {/* Footer info */}
        <p className="text-center text-slate-400 text-xs mt-6">
          © {new Date().getFullYear()} PITS Civic Platform. Secure & Encrypted.
        </p>
      </div>

      {/* --- Success Modal Component --- */}
      {successMessage && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" onClick={onDismissSuccess} />
          <div className="relative bg-white rounded-2xl shadow-2xl p-8 w-full max-w-sm text-center transform scale-100 animate-in fade-in zoom-in duration-200">
            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-[bounce_1s_ease-out_1]">
              <Shield size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">Welcome!</h3>
            <p className="text-slate-600 text-sm mb-6">
              {registeredUser?.name ? `Signed in as ${registeredUser.name}` : "Login successful."}
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={onDismissSuccess} className="bg-indigo-600 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition">
                Continue
              </button>
              <button onClick={onDismissSuccess} className="border border-slate-200 text-slate-600 py-2.5 rounded-lg text-sm font-medium hover:bg-slate-50 transition">
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useState, useEffect } from "react";
import { User, Smartphone, Lock, MapPin, Globe, CheckCircle } from "lucide-react";
import { registerCustomer } from "../services/api";

/**
 * Register (NewUser) Component
 * Handles new user registration with location capture and Google Sign-in integration.
 * 
 * Features:
 * - Multi-step-like form with clear grouping
 * - Geolocation and reverse geocoding
 * - Google Identity Services integration
 * - Real-time password matching validation
 * - Responsive 2-column grid layout for desktop
 */
export default function Register({ onRegistrationComplete, onBackClick }) {
  // State for form data
  const [form, setForm] = useState({
    name: "",
    phone: "",
    password: "",
    Repassword: "",
    city: "",
    state: "",
    country: "",
    email: "",
    location: null,
    notifications: true,
    address: "",
  });

  // State for UI toggles and validation
  const [showPassword, setShowPassword] = useState(false);
  const [showRePassword, setShowRePassword] = useState(false);
  const [passwordMatch, setPasswordMatch] = useState(false);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Google OAuth Client ID (replace with actual ID in production)
  const GOOGLE_CLIENT_ID = "YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com";

  /**
   * Decodes JWT token from Google Identity Services.
   */
  const decodeJwt = (token) => {
    try {
      const base64Url = token.split(".")[1];
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join("")
      );
      return JSON.parse(jsonPayload);
    } catch (e) {
      return null;
    }
  };

  /**
   * Initializes Google Identity Services script and renders the Sign-In button.
   */
  useEffect(() => {
    if (typeof window === "undefined") return;

    const initializeGoogleInfo = () => {
      if (window.google?.accounts?.id) {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: (response) => {
            const decoded = decodeJwt(response.credential);
            if (decoded) {
              setForm((prev) => ({
                ...prev,
                name: decoded.name || prev.name,
                email: decoded.email || prev.email,
              }));
            }
          },
        });

        // Render button if element exists
        const btnDiv = document.getElementById("googleSignInDiv");
        if (btnDiv) {
           window.google.accounts.id.renderButton(btnDiv, { theme: "outline", size: "large", width: "100%" });
        }
      }
    };

    if (!document.getElementById("google-identity-script")) {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.id = "google-identity-script";
      script.async = true;
      script.defer = true;
      script.onload = initializeGoogleInfo;
      document.body.appendChild(script);
    } else {
      initializeGoogleInfo();
    }
  }, []);

  /**
   * Handles input changes and checks password matching.
   */
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    // Handle checkbox vs text input
    const newValue = type === "checkbox" ? checked : value;
    
    const updatedForm = { ...form, [name]: newValue };

    // Check password match
    if (name === "password" || name === "Repassword") {
      const p1 = name === "password" ? newValue : form.password;
      const p2 = name === "Repassword" ? newValue : form.Repassword;
      setPasswordMatch(p1 !== "" && p2 !== "" && p1 === p2);
    }

    setForm(updatedForm);
  };

  /**
   * Captures user location and fetches address via OpenStreetMap.
   */
  const getLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation not supported");
      return;
    }

    setLoadingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;

        fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`)
          .then((response) => response.json())
          .then((data) => {
            setForm((prevForm) => ({
              ...prevForm,
              location: { lat: latitude, lng: longitude },
              address: data.address?.road || data.address?.county || data.display_name || "Address found",
              city: data.address?.city || data.address?.town || data.address?.village || "",
              state: data.address?.state || "",
              country: data.address?.country || ""
            }));
            setLoadingLocation(false);
          })
          .catch(() => {
            setForm((prevForm) => ({
               ...prevForm,
               location: { lat: latitude, lng: longitude },
               address: "Location captured (Address lookup failed)"
            }));
            setLoadingLocation(false);
          });
      },
      () => {
        alert("Location permission denied");
        setLoadingLocation(false);
      }
    );
  };

  /**
   * Validates form and submits registration data.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");

    if (!form.name || !form.phone || !form.password) {
      alert("Please fill all required fields");
      return;
    }

    if (!passwordMatch) {
      alert("Passwords do not match");
      return;
    }

    try {
      const customer = await registerCustomer(form);
      if (onRegistrationComplete) {
        onRegistrationComplete({ ...form, id: customer.id });
      }
    } catch (error) {
      setSubmitError(error.message || "Registration failed. Please try again.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-8 relative overflow-hidden">
      
       {/* Background Elements */}
       <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
         <div className="absolute top-[10%] left-[10%] w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl"></div>
         <div className="absolute bottom-[10%] right-[10%] w-96 h-96 bg-blue-500/5 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 w-full max-w-2xl">
        <div className="bg-white/90 backdrop-blur-xl border border-white/40 rounded-2xl shadow-2xl overflow-hidden">
          
          {/* Header */}
          <div className="bg-slate-50 border-b border-slate-100 px-8 py-5 flex justify-between items-center">
             <div>
                <h2 className="text-2xl font-bold text-slate-800">Create Account</h2>
                <p className="text-slate-500 text-sm">Join the Civic Issue Reporting Platform</p>
             </div>
             <button
              onClick={onBackClick}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-200 text-slate-500 hover:bg-slate-300 hover:text-slate-700 transition"
              title="Close"
             >
               ✕
             </button>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            
            {/* Personal Info Section */}
            <div>
               <h3 className="text-sm font-semibold text-indigo-600 tracking-wider uppercase mb-4 flex items-center gap-2">
                 <User size={16} /> Personal Information
               </h3>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1">
                     <label className="text-xs font-medium text-slate-500 ml-1">Full Name *</label>
                     <input
                       name="name"
                       placeholder="Full Name"
                       value={form.name}
                       onChange={handleChange}
                       className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                       required
                     />
                  </div>
                  <div className="space-y-1">
                     <label className="text-xs font-medium text-slate-500 ml-1">Phone Number *</label>
                     <div className="relative">
                        <Smartphone size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          name="phone"
                          type="tel"
                          placeholder="Phone Number"
                          value={form.phone}
                          onChange={handleChange}
                          className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                          required
                        />
                     </div>
                  </div>
               </div>
            </div>

            {/* Security Section */}
            <div>
               <h3 className="text-sm font-semibold text-indigo-600 tracking-wider uppercase mb-4 flex items-center gap-2 border-t border-slate-100 pt-4">
                 <Lock size={16} /> Security
               </h3>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1 relative">
                     <label className="text-xs font-medium text-slate-500 ml-1">Password *</label>
                     <input
                       name="password"
                       type={showPassword ? "text" : "password"}
                       placeholder="Create Password"
                       value={form.password}
                       onChange={handleChange}
                       className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                       required
                     />
                  </div>
                  <div className="space-y-1 relative">
                     <label className="text-xs font-medium text-slate-500 ml-1">Confirm Password *</label>
                     <div className="relative">
                       <input
                         name="Repassword"
                         type={showRePassword ? "text" : "password"}
                         placeholder="Re-enter Password"
                         value={form.Repassword}
                         onChange={handleChange}
                         className={`w-full px-4 py-2.5 bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 transition-all ${passwordMatch ? 'border-green-300 focus:border-green-500 focus:ring-green-100' : 'border-slate-200 focus:ring-indigo-500/20 focus:border-indigo-500'}`}
                         required
                       />
                       {passwordMatch && (
                         <div className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500">
                           <CheckCircle size={18} />
                         </div>
                       )}
                     </div>
                  </div>
               </div>
            </div>

            {/* Location Section */}
            <div>
               <h3 className="text-sm font-semibold text-indigo-600 tracking-wider uppercase mb-4 flex items-center gap-2 border-t border-slate-100 pt-4">
                 <MapPin size={16} /> Location Details
               </h3>
               
               <div className="space-y-4">
                 <div className="flex gap-3">
                   <button
                     type="button"
                     onClick={getLocation}
                     disabled={loadingLocation}
                     className="flex-1 bg-indigo-50 text-indigo-700 py-3 rounded-xl border border-indigo-100 hover:bg-indigo-100 transition flex items-center justify-center gap-2 font-medium"
                   >
                     {loadingLocation ? (
                       <span className="animate-pulse">Locating...</span>
                     ) : (
                       <>
                         <MapPin size={18} /> Use Current Location
                       </>
                     )}
                   </button>
                 </div>

                 {form.location && (
                    <div className="bg-green-50 border border-green-100 rounded-lg p-3 flex items-start gap-3">
                       <CheckCircle size={18} className="text-green-600 mt-0.5 shrink-0" />
                       <div>
                          <p className="text-xs font-bold text-green-700">Location Captured</p>
                          <p className="text-xs text-green-600 mt-1 line-clamp-2">{form.address}</p>
                       </div>
                    </div>
                 )}

                 <div className="grid grid-cols-2 gap-4">
                    <div className="relative">
                       <Globe size={16} className="absolute left-3 top-3 text-slate-400" />
                       <input 
                         name="state" 
                         placeholder="State" 
                         value={form.state} 
                         onChange={handleChange} 
                         className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500" 
                         required 
                       />
                    </div>
                    <div className="relative">
                       <Globe size={16} className="absolute left-3 top-3 text-slate-400" />
                       <input 
                         name="country" 
                         placeholder="Country" 
                         value={form.country} 
                         onChange={handleChange} 
                         className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500" 
                         required 
                       />
                    </div>
                 </div>
               </div>
            </div>

            {/* Terms and Submit */}
            <div className="pt-4 border-t border-slate-100">
               <div className="flex items-center gap-3 mb-6">
                 <input type="checkbox" id="terms" required className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
                 <label htmlFor="terms" className="text-sm text-slate-600">
                   I agree to the <span className="text-indigo-600 font-medium cursor-pointer">Terms of Service</span> & Privacy Policy
                 </label>
               </div>

               {submitError && (
                 <p className="text-red-500 text-sm text-center mb-3">{submitError}</p>
               )}
               <button 
                 type="submit" 
                 className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-indigo-500/30 transition-all transform active:scale-[0.99]"
               >
                 Create Account
               </button>

               <div className="mt-6">
                 <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                       <div className="w-full border-t border-slate-200"></div>
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                       <span className="bg-white px-2 text-slate-400">Or continue with</span>
                    </div>
                 </div>
                 <div id="googleSignInDiv" className="mt-4 flex justify-center min-h-[40px]"></div>
               </div>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
}
"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { X, ArrowLeft, MessageSquare, Mail, Smartphone, UserCircle } from "lucide-react";
import { toast } from "react-toastify";

export default function AuthModal({ onClose }) {
  const [method, setMethod] = useState(null);
  const [step, setStep] = useState(1);
  const [value, setValue] = useState("");
  const [otp, setOtp] = useState("");
  const [timer, setTimer] = useState(0);
  const [loading, setLoading] = useState(false);

  const [profile, setProfile] = useState({
    firstName: "",
    lastName: "",
    city: "",
    pincode: "",
  });

  /* ⏱ OTP TIMER */
  useEffect(() => {
    if (timer > 0) {
      const t = setTimeout(() => setTimer(t => t - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [timer]);

  /* 📤 SEND OTP */
  const sendOtp = async () => {
    if (!value || !method) return toast.error("Enter valid details");
    setLoading(true);
    try {
      await axios.post("/api/auth/send", { method, value });
      toast.success("OTP sent successfully");
      setStep(2);
      setTimer(60);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  /* ✅ VERIFY OTP */
  const verifyOtp = async () => {
    if (otp.length !== 6) return toast.error("Enter 6 digit OTP");
    setLoading(true);
    try {
      const res = await axios.post("/api/auth/verify", {
        method,
        value,
        otp,
        deviceId: getDeviceId(),
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      res.data.isNewUser ? setStep(3) : finishLogin();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  /* 👤 SAVE PROFILE */
  const saveProfile = async () => {
    if (!profile.firstName || !profile.pincode)
      return toast.error("Name & Pincode required");

    setLoading(true);
    try {
      const res = await axios.post("/api/profile/update", profile, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      localStorage.setItem("user", JSON.stringify(res.data.user));
      finishLogin();
    } catch {
      toast.error("Profile save failed");
    } finally {
      setLoading(false);
    }
  };

  /* 👻 GUEST LOGIN */
  const guestLogin = async () => {
    setLoading(true);
    try {
      const res = await axios.post("/api/auth/guest", {
        deviceId: getDeviceId(),
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      finishLogin();
    } catch {
      toast.error("Guest login failed");
    } finally {
      setLoading(false);
    }
  };

  const finishLogin = () => {
    onClose();
    const redirect = localStorage.getItem("redirectAfterLogin");
    window.location.href = redirect || "/customer-dashboard/shop";
    localStorage.removeItem("redirectAfterLogin");
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-4">
      <div className="bg-white rounded-3xl w-full max-w-md relative">
        <div className="h-2 bg-gradient-to-r from-green-400 to-emerald-600" />

        <div className="p-8">
          <button onClick={onClose} className="absolute right-6 top-6">
            <X />
          </button>

          {step === 2 && (
            <button onClick={() => setStep(1)} className="absolute left-6 top-6">
              <ArrowLeft />
            </button>
          )}

          <h2 className="text-2xl font-black text-center mb-2">
            {step === 3 ? "Welcome!" : "Login"}
          </h2>

          {/* STEP 1 */}
          {!method && step === 1 && (
            <div className="space-y-3">
              {[
                { m: "sms", label: "SMS", icon: <Smartphone /> },
                { m: "email", label: "Email", icon: <Mail /> },
              ].map(i => (
                <button
                  key={i.m}
                  onClick={() => setMethod(i.m)}
                  className="w-full border p-4 rounded-xl flex gap-3 font-bold"
                >
                  {i.icon} {i.label}
                </button>
              ))}

              {/* 👻 Guest */}
              <button
                onClick={guestLogin}
                className="w-full border-2 border-dashed p-4 rounded-xl flex gap-3 font-bold text-gray-600"
              >
                <UserCircle /> Continue as Guest
              </button>
            </div>
          )}

          {/* STEP 1 INPUT */}
          {method && step === 1 && (
            <>
              <input
                autoFocus
                className="w-full border rounded-xl px-4 py-3 mt-4"
                placeholder={method === "email" ? "Email" : "Mobile Number"}
                value={value}
                onChange={e => setValue(e.target.value)}
              />
              <button
                onClick={sendOtp}
                disabled={loading}
                className="w-full bg-green-600 text-white py-3 rounded-xl mt-4"
              >
                GET OTP
              </button>
            </>
          )}

          {/* STEP 2 OTP */}
          {step === 2 && (
            <>
              <input
                autoFocus
                maxLength={6}
                className="w-full text-center text-2xl border rounded-xl px-4 py-3 mt-4"
                value={otp}
                onChange={e => setOtp(e.target.value)}
              />
              <button
                onClick={verifyOtp}
                disabled={loading}
                className="w-full bg-black text-white py-3 rounded-xl mt-4"
              >
                VERIFY
              </button>

              {timer > 0 ? (
                <p className="text-center mt-3 text-sm">{timer}s</p>
              ) : (
                <button onClick={sendOtp} className="underline text-center mt-3 w-full">
                  Resend OTP
                </button>
              )}
            </>
          )}

          {/* STEP 3 PROFILE */}
          {step === 3 && (
            <>
              <input placeholder="First Name" className="input" onChange={e => setProfile(p => ({ ...p, firstName: e.target.value }))} />
              <input placeholder="Last Name" className="input" onChange={e => setProfile(p => ({ ...p, lastName: e.target.value }))} />
              <input placeholder="City" className="input" onChange={e => setProfile(p => ({ ...p, city: e.target.value }))} />
              <input placeholder="Pincode" className="input" onChange={e => setProfile(p => ({ ...p, pincode: e.target.value }))} />

              <button onClick={saveProfile} className="w-full bg-green-600 text-white py-3 rounded-xl mt-4">
                COMPLETE PROFILE
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* 📱 DEVICE ID */
function getDeviceId() {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem("deviceId");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("deviceId", id);
  }
  return id;
}



// "use client";
// import { useState, useEffect } from "react";
// import axios from "axios";
// import { X, ArrowLeft, MessageSquare, Mail, Smartphone, UserCircle } from "lucide-react";
// import { toast } from "react-toastify";

// export default function AuthModal({ onClose }) {
//   const [method, setMethod] = useState(null);
//   const [step, setStep] = useState(1); 
//   const [value, setValue] = useState("");
//   const [otp, setOtp] = useState("");
//   const [timer, setTimer] = useState(0);
//   const [loading, setLoading] = useState(false);

//   const [profile, setProfile] = useState({
//     firstName: "",
//     lastName: "",
//     city: "",
//     pincode: "",
//   });

//   useEffect(() => {
//     if (timer > 0) {
//       const t = setTimeout(() => setTimer(timer - 1), 1000);
//       return () => clearTimeout(t);
//     }
//   }, [timer]);

//   const sendOtp = async () => {
//     if (!value) return toast.error("Please enter your details");
//     setLoading(true);
//     try {
//       await axios.post("/api/auth/send", { method, value });
//       toast.success("OTP sent successfully! 🚀");
//       setStep(2);
//       setTimer(60);
//     } catch {
//       toast.error("Failed to send OTP");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const verifyOtp = async () => {
//     if (otp.length < 4) return toast.error("Enter a valid OTP");
//     setLoading(true);
//     try {
//       const res = await axios.post("/api/auth/verify", {
//         method,
//         value,
//         otp,
//         deviceId: getDeviceId(),
//       });

//       localStorage.setItem("token", res.data.token);
//       if (res.data.user) localStorage.setItem("user", JSON.stringify(res.data.user));

//       if (res.data.isNewUser) {
//         setStep(3);
//       } else {
//         finishLogin();
//       }
//     } catch (err) {
//       toast.error("Invalid OTP. Try again!");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const saveProfile = async () => {
//     if (!profile.firstName || !profile.pincode) return toast.error("Name & Pincode required");
//     setLoading(true);
//     try {
//       const res = await axios.post("/api/profile/update", profile, {
//         headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
//       });
//       localStorage.setItem("user", JSON.stringify(res.data.user));
//       finishLogin();
//     } catch {
//       toast.error("Failed to save profile");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const finishLogin = () => {
//     onClose();
//     const redirect = localStorage.getItem("redirectAfterLogin");
//     if (redirect) {
//       localStorage.removeItem("redirectAfterLogin");
//       window.location.href = redirect;
//     } else {
//       window.location.href = "/customer-dashboard/shop";
//     }
//   };

//   return (
//     <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
//       <div className="bg-white rounded-[2rem] w-full max-w-md overflow-hidden shadow-2xl relative">
        
//         {/* Header Decor */}
//         <div className="h-2 bg-gradient-to-r from-green-400 to-emerald-600 w-full" />

//         <div className="p-8">
//           <button onClick={onClose} className="absolute right-6 top-6 text-gray-400 hover:text-black transition">
//             <X size={24} />
//           </button>

//           {step === 2 && (
//             <button onClick={() => setStep(1)} className="absolute left-6 top-6 text-gray-400 hover:text-green-600 transition">
//               <ArrowLeft size={24} />
//             </button>
//           )}

//           <div className="text-center mb-8">
//             <h2 className="text-3xl font-black text-gray-800 tracking-tighter uppercase">
//               {step === 3 ? "Welcome!" : "Login"}
//             </h2>
//             <p className="text-gray-500 text-sm">
//               {step === 1 ? "Pick a way to verify yourself" : step === 2 ? `Enter OTP sent to ${value}` : "Just a few more details to start"}
//             </p>
//           </div>

//           {/* STEP 1: METHOD SELECTION */}
//           {!method && step === 1 && (
//             <div className="space-y-3">
//               {[
//                 { m: "whatsapp", label: "WhatsApp", icon: <MessageSquare className="text-green-500" />, color: "hover:border-green-500" },
//                 { m: "sms", label: "SMS", icon: <Smartphone className="text-blue-500" />, color: "hover:border-blue-500" },
//                 { m: "email", label: "Email", icon: <Mail className="text-red-500" />, color: "hover:border-red-500" },
//               ].map((item) => (
//                 <button
//                   key={item.m}
//                   onClick={() => setMethod(item.m)}
//                   className={`w-full flex items-center gap-4 border-2 border-gray-100 p-4 rounded-2xl transition-all font-bold ${item.color} hover:bg-gray-50`}
//                 >
//                   {item.icon} {item.label}
//                 </button>
//               ))}
//             </div>
//           )}

//           {/* STEP 2: INPUT VALUE */}
//           {method && step === 1 && (
//             <div className="animate-in fade-in slide-in-from-right-4">
//               <div className="relative">
//                  <input
//                   autoFocus
//                   className="w-full border-2 border-gray-100 rounded-2xl px-5 py-4 outline-none focus:border-green-500 transition text-lg font-bold"
//                   placeholder={method === "email" ? "Enter your Email" : "Enter Mobile Number"}
//                   value={value}
//                   onChange={e => setValue(e.target.value)}
//                 />
//               </div>
//               <button
//                 disabled={loading}
//                 onClick={sendOtp}
//                 className="mt-6 w-full bg-green-600 text-white py-4 rounded-2xl font-black shadow-lg shadow-green-100 hover:bg-green-700 transition"
//               >
//                 {loading ? "SENDING..." : "GET OTP"}
//               </button>
//             </div>
//           )}

//           {/* STEP 3: OTP VERIFY */}
//           {step === 2 && (
//             <div className="animate-in fade-in slide-in-from-right-4 text-center">
//               <input
//                 autoFocus
//                 className="w-full border-2 border-gray-100 rounded-2xl px-5 py-4 text-center text-2xl font-black tracking-widest outline-none focus:border-green-500"
//                 placeholder="0000"
//                 maxLength={6}
//                 value={otp}
//                 onChange={e => setOtp(e.target.value)}
//               />
//               <button
//                 disabled={loading}
//                 onClick={verifyOtp}
//                 className="mt-6 w-full bg-black text-white py-4 rounded-2xl font-black shadow-xl hover:bg-green-700 transition"
//               >
//                 {loading ? "VERIFYING..." : "VERIFY & CONTINUE"}
//               </button>
              
//               <div className="mt-6 text-sm">
//                 {timer > 0 ? (
//                   <p className="text-gray-400">Resend OTP in <span className="text-green-600 font-bold">{timer}s</span></p>
//                 ) : (
//                   <button onClick={sendOtp} className="text-green-600 font-bold underline">Resend OTP</button>
//                 )}
//               </div>
//             </div>
//           )}

//           {/* STEP 4: PROFILE SETUP */}
//           {step === 3 && (
//             <div className="animate-in zoom-in duration-300 space-y-3">
//               <div className="flex gap-2">
//                 <input className="flex-1 border-2 border-gray-100 rounded-xl px-4 py-3 outline-none focus:border-green-500" placeholder="First Name" value={profile.firstName} onChange={e => setProfile({...profile, firstName: e.target.value})} />
//                 <input className="flex-1 border-2 border-gray-100 rounded-xl px-4 py-3 outline-none focus:border-green-500" placeholder="Last Name" value={profile.lastName} onChange={e => setProfile({...profile, lastName: e.target.value})} />
//               </div>
//               <input className="w-full border-2 border-gray-100 rounded-xl px-4 py-3 outline-none focus:border-green-500" placeholder="City" value={profile.city} onChange={e => setProfile({...profile, city: e.target.value})} />
//               <input className="w-full border-2 border-gray-100 rounded-xl px-4 py-3 outline-none focus:border-green-500" placeholder="Pincode" value={profile.pincode} onChange={e => setProfile({...profile, pincode: e.target.value})} />
              
//               <button
//                 disabled={loading}
//                 onClick={saveProfile}
//                 className="mt-4 w-full bg-green-600 text-white py-4 rounded-2xl font-black shadow-lg"
//               >
//                 {loading ? "SAVING..." : "COMPLETE PROFILE"}
//               </button>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

// function getDeviceId() {
//   if (typeof window === "undefined") return "";
//   let id = localStorage.getItem("deviceId");
//   if (!id) {
//     id = Math.random().toString(36).substring(2, 15);
//     localStorage.setItem("deviceId", id);
//   }
//   return id;
// }



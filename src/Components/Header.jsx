import { useState, useEffect, useRef } from "react";
import { Bell, PhoneCall, Menu,Clock , User, Settings, LogOut } from "lucide-react";

import { Link, useNavigate } from "react-router-dom";



const Header = ({ toggleSidebar, open }) => {
	const [showNotifications, setShowNotifications] = useState(false);
	const [showProfile, setShowProfile] = useState(false);

	   const [token, setToken] = useState(null);
  const [authReady, setAuthReady] = useState(false);
const notificationRef = useRef(null);
  const authHeaders = () => ({
  "Content-Type": "application/json",
  "X-API-KEY": "nb@210209",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

  useEffect(() => {
    const t = localStorage.getItem("token");
    if (t) {
      setToken(t);
      setAuthReady(true);
    }
  }, []);
  const [user, setUser] = useState(null);

  const navigate = useNavigate();

  const [time, setTime] = useState(new Date());
   
   useEffect(() => {
  const interval = setInterval(() => {
    setTime(new Date());
  }, 1000);

  return () => clearInterval(interval);
}, []);


const formatTime = (date) => {
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
};


 const [permissions, setPermissions] = useState({});

   useEffect(() => {
  const role = localStorage.getItem("role");
 

  const fetchPermissions = async () => {
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/get-user-permissions.php`,
        {
          headers: {
            "Content-Type": "application/json",
            "X-API-KEY": "nb@210209",
            "X-ROLE": role,
          },
        }
      );

      console.log("API Response Object:", res);

      const data = await res.json();

      // 🔥 FULL API DATA
      console.log("Permissions API Data:", data);

if (data.status === 1 && Array.isArray(data.permissionlist)) {
  const map = {};

  data.permissionlist.forEach((p) => {
    if (!p.menu_name) return;

    // 🔥 Split comma separated permissions
    const permissionArray = p.menu_name.split(",");

    permissionArray.forEach((perm) => {
      const key = perm.trim().toLowerCase();
      map[key] = p.status == 1 || p.status === true;
    });
  });

  console.log("FINAL PERMISSIONS MAP:", map);
  setPermissions(map);
}
 else {
        console.warn("Invalid permission response format");
      }
    } catch (e) {
      console.error("Permission error:", e);
    }
  };

  fetchPermissions();
}, []);




	
	
	const profileRef = useRef(null);
	
	
	const role = localStorage.getItem("role");


  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
  const fetchNotifications = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/get-notifications.php`,
        {
          headers: {
            "Content-Type": "application/json",
            "X-API-KEY": "nb@210209",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();

      if (data.status === 1) {
        setNotifications(data.data || []); // ✅ use data.data
      }
    } catch (error) {
      console.error("Notification API error", error);
    } finally {
      setLoading(false);
    }
  };

  fetchNotifications();
}, []);


	 const [liveCalls, setLiveCalls] = useState([]);
    const [activeCount, setActiveCount] = useState(0);
    const [loading, setLoading] = useState(false);
useEffect(() => {
  if (!authReady) return;

  if (!token) {
    navigate("/login");
    return;
  }

  const fetchUser = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/getUser.php`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await res.json();

      if (data.status) {
        setUser(data.user);
      } else {
        localStorage.clear();
        navigate("/login");
      }
    } catch (err) {
      console.error("Fetch User Error:", err);
    }
  };

  fetchUser();
  const interval = setInterval(fetchUser, 5000); // auto-refresh balance

  return () => clearInterval(interval);
}, [authReady, token, navigate]);



// 3️⃣ Fetch live calls using API
const fetchLiveCalls = async () => {
  try {
    setLoading(true);

    const res = await fetch(
      `https://console.telesyncpro.com:3000/api/live-calls?pass=nb@210209`
    );
    const data = await res.json();

    console.log("LIVE CALLS API:", data);

    if (data.calls) setLiveCalls(data.calls);
    if (data.count !== undefined) setActiveCount(data.count);
  } catch (err) {
    console.error("Live Calls API Error:", err);
  } finally {
    setLoading(false);
  }
};

// 4️⃣ Auto-refresh live calls every 2s
useEffect(() => {
  fetchLiveCalls(); // first load
  const interval = setInterval(fetchLiveCalls, 2000);
  return () => clearInterval(interval);
}, []);

	// Close dropdown when clicking outside
	useEffect(() => {
		const handleClickOutside = (event) => {
			if (notificationRef.current && !notificationRef.current.contains(event.target)) {
				setShowNotifications(false);
			}
			if (profileRef.current && !profileRef.current.contains(event.target)) {
				setShowProfile(false);
			}
		};
		document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, []);

	
const backToAdmin = () => {
  const adminToken = localStorage.getItem("admin_token");
  const adminRole = localStorage.getItem("admin_role");
  const adminTenantId = localStorage.getItem("admin_tenantid");

  // Verify we have admin data to return to
  if (!adminToken) {
    console.error("No admin session found to return to.");
    return;
  }

  // 1. Restore Admin credentials to the active keys
  localStorage.setItem("token", adminToken);
  localStorage.setItem("role", adminRole);
  localStorage.setItem("tenantid", adminTenantId);

  // 2. Clean up ALL impersonation-related keys
  localStorage.removeItem("admin_token");
  localStorage.removeItem("admin_role");
  localStorage.removeItem("admin_tenantid");
  localStorage.removeItem("user_token");
  localStorage.removeItem("impersonated");
  localStorage.setItem("active_token", "admin");

  // 3. Redirect to refresh the dashboard with Admin data
  window.location.replace("/");
};


	return (
	<header className="flex items-center justify-between bg-white shadow px-3 sm:px-6 py-3 sticky top-0 z-30">
  {/* LEFT */}
  <div className="flex items-center gap-3">
    <button
      onClick={toggleSidebar}
      className="text-gray-700 hover:text-sky-600 transition"
    >
      <Menu className={`w-6 h-6 transition-transform ${open ? "rotate-90" : ""}`} />
    </button>
  </div>

  {/* RIGHT */}
  <div className="flex items-center gap-3 sm:gap-5">
    {/* Live Calls */}

    {/* Clock */}

{localStorage.getItem("impersonated") === "true" && (
  <div className="fixed left-1/2 -translate-x-1/2 z-[9999] w-full max-w-xl px-4 animate-in fade-in zoom-in duration-300">
    <div className="bg-white/90 backdrop-blur-md border border-red-200 shadow-2xl rounded-2xl p-1.5 flex items-center justify-between gap-4 ring-4 ring-red-500/10">
      
      {/* Warning Label */}
      <div className="flex items-center gap-3 pl-3">
        <div className="relative">
          <div className="absolute inset-0 bg-red-400 rounded-full animate-ping opacity-25"></div>
          <div className="relative bg-red-500 text-white p-1.5 rounded-full">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m0 0v2m0-2h2m-2 0H10m12-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
        <div>
          <p className="text-xs font-bold text-red-600 uppercase tracking-wider leading-none">Impersonation Mode</p>
          <p className="text-[11px] text-gray-500 font-medium italic">Viewing as: {localStorage.getItem("role")}</p>
        </div>
      </div>

      {/* Action Button */}
      <button 
        onClick={backToAdmin}
        className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl transition-all active:scale-95 shadow-lg shadow-red-200 group"
      >
        <span className="text-sm font-semibold">Exit Session</span>
        <svg 
          xmlns="http://www.w3.org/2000/svg" 
          className="h-4 w-4 group-hover:-translate-x-1 transition-transform" 
          fill="none" 
          viewBox="0 0 24 24" 
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
        </svg>
      </button>

    </div>
  </div>
)}





<div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-md bg-blue-50">
  <span className="text-xl leading-none">⏰</span>
  <span className="text-base font-semibold text-blue-700">
    {formatTime(time)}
  </span>
</div>






    {permissions && permissions["headlive"] === true && (
    <div className="flex items-center gap-2 px-2 sm:px-3 py-1.5 rounded-md bg-green-50 border border-green-200">

      <div className="flex items-center justify-center w-6 h-6 rounded-md bg-green-100">
        <PhoneCall className="w-4 h-4 text-green-600" />
      </div>

      {/* TEXT HIDDEN ON MOBILE */}
      <span className="hidden sm:block text-sm font-medium text-green-700">
        Live: <span className="font-semibold">{activeCount}</span>
      </span>
    </div>
    )}

    {/* Balance */}
    {permissions && permissions["headamount"] === true && (
    <div className="flex items-center gap-2 px-2 sm:px-3 py-1.5 rounded-md bg-orange-50 border border-orange-200">
      <div className="flex items-center justify-center w-6 h-6 rounded-md bg-orange-100 text-orange-600 font-semibold text-sm">
        $
      </div>

      {/* TEXT HIDDEN ON MOBILE */}
     <span className="hidden sm:block text-sm font-medium text-orange-700">
  {user ? Number(user.initial_balance).toFixed(2) : "0.00"}


</span>

    </div>
    )}


    {/* Notifications */}

    {permissions && permissions["headnotification"] === true && (
    <div className="relative" ref={notificationRef}>
      <button
        onClick={() => {
          setShowNotifications(!showNotifications);
          setShowProfile(false);
        }}
        className="relative"
      >
        <Bell className="w-5 h-5 text-gray-600" />
        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full">
          {notifications.length}
        </span>
      </button>

      {showNotifications && (
        <div className="absolute right-0 mt-3 w-72 sm:w-80 bg-white shadow-lg rounded-xl border border-gray-100 z-40">
          <div className="p-3 border-b font-medium text-gray-700">
            Notifications
          </div>

          <ul className="max-h-64 overflow-y-auto">
            {notifications.map((n, i) => (
              <li
                key={i}
                className="flex items-start gap-3 px-4 py-3 hover:bg-gray-50"
              >
                <span className={`w-2.5 h-2.5 mt-2 rounded-full ${n.color}`} />
                <div className="flex-1 text-sm">
                  <p className="font-medium text-gray-800">{n.title}</p>
                  <p className="text-xs text-gray-500">{n.desc}</p>
                </div>
                <span className="text-xs text-gray-400">{n.time}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
    )}

    {/* Profile */}
    <div className="relative" ref={profileRef}>
      <button
        onClick={() => {
          setShowProfile(!showProfile);
          setShowNotifications(false);
        }}
        className="flex items-center gap-2"
      >
        <img
          src="https://plus.unsplash.com/premium_photo-1664474619075-644dd191935f"
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border"
        />
        <span className="hidden sm:block text-sm font-medium text-gray-700">
          {user ? user.contactname : "Loading"}
        </span>
      </button>

      {showProfile && (
        <div className="absolute right-0 mt-3 w-52 bg-white shadow-lg rounded-xl border z-40">
          <div className="p-3 border-b text-sm font-semibold">
            My Account
          </div>

          <ul className="text-sm">
              {permissions && permissions["view user profile"] === true && (
            <li
                onClick={() => navigate("user/profile")}
                className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50 cursor-pointer"
              >
                <Settings className="w-4 h-4" /> User Profile
              </li>
     ) }

                {permissions && permissions["setting"] === true && (
           
              <li
                onClick={() => navigate("/settings")}
                className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50 cursor-pointer"
              >
                <Settings className="w-4 h-4" /> Settings
              </li>
              )}
       

            <li
              onClick={() => {
                localStorage.clear();
                navigate("/login");
              }}
              className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50 text-red-500 border-t cursor-pointer"
            >
              <LogOut className="w-4 h-4" /> Logout
            </li>
          </ul>
        </div>
      )}
    </div>
  </div>
</header>

	);
};

export default Header;

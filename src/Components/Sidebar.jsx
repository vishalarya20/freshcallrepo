import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  PhoneCall,
  BarChart3,
  Building2,
  Users,
  Layers,
  Hash,
  Ban,
  Bell,
  Wallet,
  Activity,
  Percent,
  Database,
  User,
  Shield,
  Server,
} from "lucide-react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";


const Sidebar = ({ open }) => {
  const [active, setActive] = useState("Dashboard");

  // 🔥 GLOBAL LOGO STATE
  const [logo, setLogo] = useState(localStorage.getItem("company_logo"));
  const [companyInfo, setCompanyInfo] = useState({});
  const [token, setToken] = useState(null);
  

useEffect(() => {
  const t = localStorage.getItem("token");
  setToken(t);
}, []);

  /* -------------------------
      Fetch Settings (Logo + Company)
  ------------------------- */
  useEffect(() => {
    if (!token) return;
    const fetchSettings = async () => {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_URL}/get-settings.php`,
          {
            headers: {
              "X-API-KEY": "nb@210209",
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const data = await res.json();
        if (data.status === true) {
         
         
          if (data.company) {
            setCompanyInfo(data.company);
          }
        }
      } catch (err) {
        console.error("Settings load failed:", err);
      }
    };
    fetchSettings();
  }, [token]);




  useEffect(() => {
  const t = localStorage.getItem("token");
  setToken(t);
}, []);

  /* -------------------------
      Fetch Settings (Logo + Company)
  ------------------------- */
  useEffect(() => {
    if (!token) return;
    const fetchLogo = async () => {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_URL}/get-logo.php`,
          {
            headers: {
              "X-API-KEY": "nb@210209",
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const data = await res.json();
        if (data.status === true) {
         
          if (data.settings?.logo) {
            localStorage.setItem("company_logo", data.settings.logo);
            setLogo(data.settings.logo);
          }
         
        }
      } catch (err) {
        console.error("Settings load failed:", err);
      }
    };
    fetchLogo();
  }, [token]);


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




  /* -------------------------
      Listen for live updates
  ------------------------- */
  useEffect(() => {
    const handler = (e) => {
      if (e.detail?.logo) {
        setLogo(e.detail.logo);
      }
    };
    window.addEventListener("company-settings-updated", handler);
    return () => window.removeEventListener("company-settings-updated", handler);
  }, []);



/* -------------------------
    Core menu
------------------------- */
const coreMenus = [
  permissions?.["dashboard all"] && {
    name: "Dashboard",
    icon: LayoutDashboard,
    url: "/",
  },

  permissions?.["live calls all"] && {
    name: "Live Calls",
    icon: PhoneCall,
    url: "/calls/live",
  },

  permissions?.["report all"] && {
    name: "Call Reports",
    icon: BarChart3,
    url: "/reports",
  },

  permissions?.["user management all"] && {
    name: "User Management",
    icon: Building2,
    url: "/manage/tenant",
  },

  permissions?.["extensions all"] && {
    name: "Extensions",
    icon: Users,
    url: "/extensions",
  },

  permissions?.["ring groups all"] && {
    name: "Ring Groups",
    icon: Layers,
    url: "/groups/ring",
  },

  permissions?.["number calls all"] && {
    name: "Numbers",
    icon: Hash,
    url: "/numbers",
  },

  permissions?.["billing all"] && {
    name: "Billing",
    icon: Hash,
    url: "/billing",
  },

  permissions?.["block number all"] && {
    name: "Block Number",
    icon: Ban,
    url: "/numbers/block",
  },

  permissions?.["notifications all"] && {
    name: "Notification",
    icon: Bell,
    url: "/notifications",
  },

  permissions?.["topup all"] && {
    name: "Top-up & History",
    icon: Wallet,
    url: "/topup",
  },

  permissions?.["activity all"] && {
    name: "Activity Logs",
    icon: Activity,
    url: "/logs/activity",
  },

  permissions?.["roles all"] && {
    name: "Roles & Permission",
    icon: Activity,
    url: "/rolespermission",
  },

  permissions?.["rates all"] && {
    name: "Call Rate",
    icon: Percent,
    url: "/callrate",
  },

  permissions?.["all trunk"] && {
    name: "Trunk Management",
    icon: Database,
    url: "/manage/trunk",
  },

  permissions?.["all ipwhitelist"] && {
    name: "IP Whitelist/Blacklist",
    icon: Shield,
    url: "/ipblackwhitelist",
  },

  permissions?.["all infrastructur emonitoring"] && {
    name: "Infrastructure",
    icon: Server,
    url: "/infrastructure",
  },

  permissions?.["all ipwhitelist"] && {
    name: "IP Whitelist/Blacklist",
    icon: Shield,
    url: "/ipblackwhitelist",
  },
].filter(Boolean);


  const visibleCoreMenus = coreMenus;

  /* -------------------------
      Render menu
  ------------------------- */
  const renderSection = (title, items) => (
    <div className="mb-8">
      {open && (
        <h3 className="text-[10px] font-bold text-blue-100 uppercase mb-3 px-4 tracking-wider opacity-70">
          {title}
        </h3>
      )}

      <div className="space-y-1 px-2">
        {items.map((item) => (
          <Link
            key={item.name}
            to={item.url}
            onClick={() => setActive(item.name)}
            className={`flex items-center ${
              open ? "px-4" : "justify-center"
            } py-2.5 rounded-lg text-sm transition-all duration-200 ${
              active === item.name
                ? "bg-white/20 text-white shadow-sm"
                : "text-blue-50 hover:bg-white/10"
            }`}
          >
            <item.icon className={`w-5 h-5 ${open ? "mr-3" : ""}`} />
            {open && <span className="whitespace-nowrap">{item.name}</span>}
          </Link>
        ))}
      </div>
    </div>
  );

  return (
    <aside
      className={`fixed top-0 left-0 h-[128vh] overflow-y-auto bg-gradient-to-b from-sky-500 to-blue-700 text-white transition-all duration-300 z-50 shadow-xl
        ${open ? "w-64" : "w-20"} 
        ${/* Mobile classes */ "max-sm:-translate-x-full sm:translate-x-0"} 
        ${open && "max-sm:translate-x-0 max-sm:w-64"}
      `}
    >
      {/* Logo Section - Perfectly Centered */}
      <div className="flex flex-col items-center justify-center w-full border-b border-white/10 mb-4 px-4">
        <div className={`flex items-center justify-center ${open ? "w-full" : "w-12"} h-16`}>
          <img
            src={logo ? `${import.meta.env.VITE_API_URL}/${logo}` : "/default-logo.png"}
            alt="Company Logo"
            className="max-w-full max-h-full object-contain"
          />
        </div>
        {open && companyInfo.company_name && (
          <span className="text-[10px] font-bold uppercase mt-1 opacity-80 tracking-widest truncate max-w-full">
            {companyInfo.company_name}
          </span>
        )}
      </div>

      {/* Menu */}
      <nav className="pb-10 custom-scrollbar">
        {renderSection("Core Functions", visibleCoreMenus)}
      </nav>

      {/* Scrollbar Style */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 3px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 10px; }
      `}</style>
    </aside>
  );
};

export default Sidebar;
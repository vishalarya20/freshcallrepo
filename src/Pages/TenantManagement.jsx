import { useState, useEffect } from "react";
import {
  Search,
  Plus,
  DollarSign,
  LogIn,
  Edit,
  Trash2,
  Building2,
  ShieldCheck, 
  ShieldAlert,
  Shield,
  Copy,
   LayoutDashboard,
  PhoneCall,
  BarChart3,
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
  Server,
} from "lucide-react";

import Swal from "sweetalert2";
import toast, { Toaster } from "react-hot-toast";
import Modal from "../Components/Modal";
import Input from "../Components/Input";
import Select from "../Components/Select";

const TenantManagement = () => {

  const authHeaders = {
  "Content-Type": "application/json",
  "X-API-KEY": "nb@210209",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
};


  const [search, setSearch] = useState("");
  const [activeRole, setActiveRole] = useState("Admin"); // Add this line
  const [modal, setModal] = useState(null); // 'create' | 'edit' | 'topup'
  const [selectedTenant, setSelectedTenant] = useState(null);
  const [tenant, setTenants] = useState([]);

const [showResellerModal, setShowResellerModal] = useState(false);
const [showUserModal, setShowUserModal] = useState(false);

// user role (Admin / Reseller / User)
const [userRole, setUserRole] = useState("");

const [currentPage, setCurrentPage] = useState(1);
const [recordsPerPage, setRecordsPerPage] = useState(10);
const [totalRecords, setTotalRecords] = useState(0);



const handleRoleClick = (role) => {
  setActiveRole(role.id);

  // reset first
  setShowResellerModal(false);
  setShowUserModal(false);

  if (role.id === "Reseller") {
    setShowResellerModal(true);
  } else if (role.id === "User") {
    setShowUserModal(true);
  }
};


useEffect(() => {
  const role = localStorage.getItem("role") || "";
  setUserRole(role);
}, []);



  const openModal = (type, tenantData = null) => {
    setSelectedTenant(tenantData);
    setModal(type);
  };

  const fetchTenents = async (query = "") => {
  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/getalltenant.php`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-KEY": "nb@210209",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          search: query,
          page: currentPage,
          limit: recordsPerPage
        })
      }
    );

    const data = await res.json();

    if (data.status === 1) {
      setTenants(data.tenants || []);
      setTotalRecords(data.total || 0);
    }
  } catch (error) {
    console.error("Fetch Error:", error);
  }
};


  useEffect(() => {
    fetchTenents();
  }, []);

 // --- Copy Details Logic ---
const handleCopy = (t) => {
  const panelUrl = `${window.location.origin}/login`;

  const password = t.plain_passwrd || t.temp_password || "Not set";

  const textToCopy = `
Panel URL: ${panelUrl}
Email: ${t.email}
Password: ${password}
`.trim();

  navigator.clipboard.writeText(textToCopy)
    .then(() => toast.success("Credentials copied!"))
    .catch(() => toast.error("Copy failed"));
};

const handleDelete = async (tenantId) => {
  if (!window.confirm("Are you sure you want to delete this tenant?")) {
    return;
  }

  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/deletetenant.php`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-KEY": "nb@210209",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ tenant_id: tenantId }),
      }
    );

    const text = await res.text();
    console.log("RAW RESPONSE:", text);

    const result = JSON.parse(text);

    if (result.status === 1) {
      fetchTenents();
      toast.success(result.message);
    } else {
      toast.error(result.message || "Delete failed");
    }

  } catch (err) {
    console.error("DELETE ERROR:", err);
    toast.error("Server error");
  }
};
 

useEffect(() => {
  const delay = setTimeout(() => {
    setCurrentPage(1);
    fetchTenents(search);
  }, 400);

  return () => clearTimeout(delay);
}, [search, recordsPerPage]);


useEffect(() => {
  fetchTenents(search);
}, [currentPage, recordsPerPage]);


const roles = [
    { id: "Admin", label: "Admin Permissions", icon: ShieldCheck },
    { id: "Reseller", label: "Reseller Permissions", icon: ShieldAlert },
    { id: "User", label: "User Permissions", icon: Shield },
  ];

  const coreMenus = [
  { name: "Dashboard", icon: LayoutDashboard, url: "/" },

  { name: "Live Calls", icon: PhoneCall, url: "/calls/live" },

  { name: "Call Reports", icon: BarChart3, url: "/reports" },

  { name: "User Management", icon: Building2, url: "/manage/tenant" },

  { name: "Extensions", icon: Users, url: "/extensions" },

  { name: "Ring Groups", icon: Layers, url: "/groups/ring" },

  { name: "Numbers", icon: Hash, url: "/numbers" },

  { name: "Block Number", icon: Ban, url: "/numbers/block" },

  { name: "Notification", icon: Bell, url: "/notifications" },

  { name: "Topup", icon: Wallet, url: "/topup" },

  { name: "Activity Logs", icon: Activity, url: "/logs/activity" },

  { name: "Call Rate", icon: Percent, url: "/callrate" },

  { name: "Trunk Management", icon: Database, url: "/manage/trunk" },

  { name: "User Profile", icon: User, url: "/user/profile" },

  { name: "IP Whitelist/Blacklist", icon: Shield, url: "/ipblackwhitelist" },

  { name: "Infrastructure", icon: Server, url: "/infrastructure" },
];

  const [resellerPermissions, setResellerPermissions] = useState(() =>
  coreMenus.reduce((acc, menu) => {
    acc[menu.name] = true; // default ON
    return acc;
  }, {})
);


const toggleResellerPermission = (menuName) => {
  setResellerPermissions((prev) => ({
    ...prev,
    [menuName]: !prev[menuName],
  }));
};

const handleResellerSubmit = async (e) => {
  e.preventDefault(); // 🔥 form reload stop

  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/saveResellerPermissions.php`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-KEY": "nb@210209",
        },
        body: JSON.stringify({
          role: "Reseller",
          permissions: resellerPermissions,
        }),
      }
    );

    const data = await res.json();

    if (data.status === 1 || data.status === true) {
     toast.success(data.message);
      setShowResellerModal(false);
    } else {
       toast.success(data.message || "Failed to save permissions");
    }
  } catch (err) {
    console.error("Save error:", err);
     toast.error("Server error");
   
  }
};



// USER PERMISSIONS STATE
const [userPermissions, setUserPermissions] = useState(() => {
  const perms = {};
  coreMenus.forEach(m => (perms[m.name] = false));
  return perms;
});


const toggleUserPermission = (menuName) => {
  setUserPermissions(prev => ({
    ...prev,
    [menuName]: !prev[menuName]
  }));
};


const saveUserPermissions = async () => {
  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/saveRolePermissions.php`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-KEY": "nb@210209",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          role: "User",
          permissions: userPermissions,
        }),
      }
    );

    const data = await res.json();

    if (data.status) {
      toast.success("User permissions saved");
      setShowUserModal(false);
    } else {
      toast.error(data.message || "Save failed");
    }
  } catch (err) {
    console.error(err);
    toast.error("Server error");
  }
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


const handleImpersonate = async (user) => {
  try {
    const adminToken = localStorage.getItem("token");
    
    // 1. Save Admin session for "Back to Admin" feature
    if (!localStorage.getItem("admin_token")) {
      localStorage.setItem("admin_token", adminToken);
      localStorage.setItem("admin_role", localStorage.getItem("role"));
      localStorage.setItem("admin_tenantid", localStorage.getItem("tenantid"));
    }

    const res = await fetch(`${import.meta.env.VITE_API_URL}/impersonate.php`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ tenantsid: user.tenantsid }),
    });

    const data = await res.json();

    if (data.status) {
      // 2. OVERWRITE active session with User details
      localStorage.setItem("token", data.token);      // New user token
      localStorage.setItem("role", data.role);        // New user role (e.g., 'User')
      localStorage.setItem("tenantid", data.tenantsid); // New user ID
      localStorage.setItem("impersonated", "true");

      // 3. Redirect to clear old state and fetch fresh data
      window.location.replace("/"); 
    }
  } catch (err) {
    console.error(err);
  }
};

  return (

    <div className="p-2 bg-gray-50 min-h-screen">
      <Toaster position="top-right" />
      
     

      
      {showResellerModal && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
    <form
      onSubmit={handleResellerSubmit}
      className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-xl"
    >
      <h3 className="text-lg font-bold text-slate-800 mb-1">
        Reseller Permissions
      </h3>

      <p className="text-sm text-slate-500 mb-4">
        Enable or disable page access for Reseller accounts.
      </p>

      {/* PERMISSIONS LIST */}
      <div className="space-y-3 max-h-[420px] overflow-y-auto pr-2">
        {coreMenus.map((menu) => (
          <div
            key={menu.name}
            className="flex items-center justify-between p-3 rounded-xl border border-slate-200"
          >
            <div className="flex items-center gap-3">
              <menu.icon className="w-5 h-5 text-[#00a3e0]" />
              <span className="text-sm font-medium text-slate-700">
                {menu.name}
              </span>
            </div>

            {/* SWITCH */}
            <button
              type="button"
              onClick={() => toggleResellerPermission(menu.name)}
              className={`w-12 h-6 rounded-full flex items-center px-1 transition ${
                resellerPermissions[menu.name]
                  ? "bg-[#00a3e0]"
                  : "bg-slate-300"
              }`}
            >
              <span
                className={`w-4 h-4 bg-white rounded-full shadow transform transition ${
                  resellerPermissions[menu.name]
                    ? "translate-x-6"
                    : "translate-x-0"
                }`}
              />
            </button>
          </div>
        ))}
      </div>

      {/* ACTIONS */}
      <div className="flex justify-end gap-2 mt-6">
        <button
          type="button"
          onClick={() => setShowResellerModal(false)}
          className="px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-sm"
        >
          Cancel
        </button>

        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-[#00a3e0] text-white text-sm hover:bg-[#008fc2]"
        >
          Save
        </button>
      </div>
    </form>
  </div>
)}


      


{showUserModal && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
    <form
      onSubmit={(e) => {
        e.preventDefault();
        saveUserPermissions();
      }}
      className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-xl"
    >
      <h3 className="text-lg font-bold text-slate-800 mb-1">
        User Permissions
      </h3>

      <p className="text-sm text-slate-500 mb-4">
        Enable or disable page access for User accounts.
      </p>

      {/* PERMISSIONS LIST */}
      <div className="space-y-3 max-h-[420px] overflow-y-auto pr-2">
        {coreMenus.map((menu) => (
          <div
            key={menu.name}
            className="flex items-center justify-between p-3 rounded-xl border border-slate-200"
          >
            <div className="flex items-center gap-3">
              <menu.icon className="w-5 h-5 text-[#00a3e0]" />
              <span className="text-sm font-medium text-slate-700">
                {menu.name}
              </span>
            </div>

            {/* SWITCH */}
            <button
              type="button"
              onClick={() => toggleUserPermission(menu.name)}
              className={`w-12 h-6 rounded-full flex items-center px-1 transition ${
                userPermissions[menu.name]
                  ? "bg-[#00a3e0]"
                  : "bg-slate-300"
              }`}
            >
              <span
                className={`w-4 h-4 bg-white rounded-full shadow transform transition ${
                  userPermissions[menu.name]
                    ? "translate-x-6"
                    : "translate-x-0"
                }`}
              />
            </button>
          </div>
        ))}
      </div>

      {/* ACTIONS */}
      <div className="flex justify-end gap-2 mt-6">
        <button
          type="button"
          onClick={() => setShowUserModal(false)}
          className="px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-sm"
        >
          Cancel
        </button>

        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-[#00a3e0] text-white text-sm hover:bg-[#008fc2]"
        >
          Save
        </button>
      </div>
    </form>
  </div>
)}

 <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
  
  {/* Left Section: Title & Subtitle */}
  <div className="flex-shrink-0">
    <h2 className="text-2xl font-bold text-gray-800 tracking-tight">Tenant Management</h2>
    <p className="text-xs text-gray-500">Create and manage tenant accounts</p>
  </div>

  {/* Middle & Right Section Grouping */}
  <div className="flex flex-1 items-center justify-end gap-4 w-full md:w-auto">
    
    {/* Search Bar - Grows to fill available space but has a max width */}
    <div className="relative w-full max-w-md">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
      <input
        type="text"
        placeholder="Search tenants..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full bg-white border border-gray-200 rounded-lg py-2 pl-10 pr-3 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition-all"
      />
    </div>

    {/* Create Button - Only shows if permission exists */}
    {permissions && permissions["create user"] === true && (
      <button
        onClick={() => openModal("create")}
        className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-5 py-2.5 rounded-lg shadow-sm transition-all active:scale-95 whitespace-nowrap"
      >
        <Plus className="w-4 h-4" />
        Create Tenant
      </button>
    )}
  </div>
</div>

      <div className="overflow-x-auto bg-white shadow-sm rounded-xl">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-100 text-gray-600 font-medium">
            <tr>
              <th className="px-4 py-3">Company</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Account Type</th>
              <th className="px-4 py-3">Balance</th>
              <th className="px-4 py-3">Expiry Date</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {tenant.map((t, i) => (

             
                <tr key={i} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3 flex items-center gap-2 font-medium">
                    <Building2 className="w-4 h-4 text-indigo-500" />
                    {t.companyname}
                  </td>
                  <td className="px-4 py-3">{t.contactname}</td>
                  <td className="px-4 py-3">{t.email}</td>
                  <td className="px-4 py-3">
                    <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-xs">{t.accounttype}</span>
                  </td>
                 <td className="px-4 py-3 font-semibold text-gray-900">
  {Number(t.initial_balance).toFixed(2)}
</td>

                  <td className="px-4 py-3 text-gray-500">{t.expiry_datetime}</td>
                  <td className="px-4 py-3 flex gap-2">
                   {permissions && permissions["topup user"] === true &&
  t.accounttype !== "Admin" && (
                    <button onClick={() => openModal("topup", t)} className="bg-emerald-100 text-emerald-600 p-2 rounded hover:bg-emerald-200" title="Topup"><DollarSign className="w-4 h-4"/></button>

                    )}
                    

                    {permissions?.["login user"] === true && (
  <button
    onClick={() => handleImpersonate(t)}
    className="bg-indigo-100 text-indigo-600 p-2 rounded hover:bg-indigo-200"
    title="Login as User"
  >
    <LogIn className="w-4 h-4" />
  </button>
)}

                  {permissions && permissions["copy user"] === true && (
                    <button
  onClick={() => handleCopy(t)}
  className="bg-blue-100 text-blue-600 p-2 rounded hover:bg-blue-200"
  title="Copy Info"
>
  <Copy className="w-4 h-4" />
</button>
)}

{permissions &&
  permissions["edit user"] === true &&
  t.accounttype !== "Admin" && (
    <button
      onClick={() => openModal("edit", t)}
      className="bg-gray-100 text-gray-600 p-2 rounded hover:bg-gray-200"
      title="Edit"
    >
      <Edit className="w-4 h-4" />
    </button>
)}

{permissions &&
  permissions["delete user"] === true &&
  t.accounttype !== "Admin" && (
    <button
      onClick={() => handleDelete(t.tenantsid)}
      className="bg-red-100 text-red-600 p-2 rounded hover:bg-red-200"
      title="Delete"
    >
      <Trash2 className="w-4 h-4" />
    </button>
)}

  {t.accounttype != "Admin"  && (
    <button
      onClick={() => openModal("renew", t)}
      className="bg-yellow-100 text-yellow-700 p-2 rounded hover:bg-yellow-200"
      title="Renew Account"
    >
      <Activity className="w-4 h-4" />
    </button>
)}



                  </td>
                </tr>
              ))}
          </tbody>
        </table>
{/* Pagination Bar - Full Width Container */}
<div className="mt-6 px-4 py-4 flex flex-wrap items-center justify-between gap-4 bg-white rounded-lg">

  {/* Left Side: Showing entries info */}
  <div className="text-sm text-gray-700">
    Showing{" "}
    <span className="font-semibold text-gray-900">
      {totalRecords === 0 ? 0 : (currentPage - 1) * recordsPerPage + 1}
    </span>{" "}
    to{" "}
    <span className="font-semibold text-gray-900">
      {Math.min(currentPage * recordsPerPage, totalRecords)}
    </span>{" "}
    of{" "}
    <span className="font-semibold text-gray-900">
      {totalRecords.toLocaleString()}
    </span>{" "}
    entries
  </div>

  {/* Right Side Controls */}
  <div className="flex items-center gap-6">

    {/* Show entries dropdown */}
    <div className="flex items-center gap-2 text-sm text-gray-700">
      <span>Show</span>

      <div className="relative">
        <select
          value={recordsPerPage}
          onChange={(e) => {
            setRecordsPerPage(Number(e.target.value));
            setCurrentPage(1);
          }}
          className="appearance-none bg-white border border-gray-300 rounded-md
                     pl-3 pr-8 py-2 text-sm
                     focus:ring-2 focus:ring-blue-500 focus:outline-none cursor-pointer"
        >
          <option value={10}>10</option>
          <option value={50}>50</option>
          <option value={100}>100</option>
        </select>

        {/* Custom Arrow */}
        <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none text-gray-400">
          <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20">
            <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
          </svg>
        </div>
      </div>

      <span>entries</span>
    </div>

    {/* Navigation Buttons */}
    <div className="flex items-center border border-gray-300 rounded-md overflow-hidden bg-white mt-1">

      <button
        disabled={currentPage === 1}
        onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
        className="px-4 py-2 text-sm font-medium text-gray-700
                   hover:bg-gray-100 border-r border-gray-300
                   disabled:bg-gray-50 disabled:text-gray-400 transition"
      >
        Prev
      </button>

      <div className="px-4 py-2 text-sm font-semibold bg-blue-50 text-blue-700">
        {currentPage}
      </div>

      <button
        disabled={currentPage * recordsPerPage >= totalRecords}
        onClick={() => setCurrentPage(p => p + 1)}
        className="px-4 py-2 text-sm font-medium text-gray-700
                   hover:bg-gray-100 border-l border-gray-300
                   disabled:bg-gray-50 disabled:text-gray-400 transition"
      >
        Next
      </button>

    </div>

  </div>
</div>


      </div>

      {/* Modals Conditional Rendering */}
      {modal === "create" && <CreateTenantModal onClose={() => setModal(null)} refresh={fetchTenents} />}
      {modal === "topup" && <TopupModal tenant={selectedTenant} onClose={() => setModal(null)} refresh={fetchTenents} />}
      {modal === "edit" && <EditTenantModal tenant={selectedTenant} onClose={() => setModal(null)} refresh={fetchTenents} />}
      {modal === "renew" && (
  <RenewTenantModal
    tenant={selectedTenant}
    onClose={() => setModal(null)}
    refresh={fetchTenents}
  />
)}

    </div>
  );
};

const CreateTenantModal = ({ onClose, refresh }) => {
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [company, setCompany] = useState("");
  const [accountType, setAccountType] = useState("Admin");
  const [maxExtensions, setMaxExtensions] = useState("");
  const [balance, setBalance] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCreateTenant = async (e) => {
    e.preventDefault();
    setLoading(true);

     const token = localStorage.getItem("token");

    const authHeaders = {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
      "X-API-KEY": "nb@210209"
    };

    const formData = {
      contact_name: contactName,
      email,
      password,
      company_name: company,
      account_type: accountType,
      max_extensions: Number(maxExtensions),
      initial_balance: Number(balance),
    };

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/addnewtenant.php`,
        {
          method: "POST",
         headers: authHeaders,
          body: JSON.stringify(formData),
        }
      );

      const data = await res.json();

      if (data.status === 1) {
        toast.success(data.message);
        refresh && refresh();
        onClose();

        setContactName("");
        setEmail("");
        setPassword("");
        setCompany("");
        setAccountType("Admin");
        setMaxExtensions("");
        setBalance("");
      } else if (data.status === 2) {
        toast.error("Email already exists!");
      } else {
        toast.error(data.message || "Something went wrong!");
      }
    } catch (err) {
      console.error(err);
      toast.error("Server error!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title="Create New Tenant" onClose={onClose}>
      <form className="space-y-4" onSubmit={handleCreateTenant}>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm font-medium">Contact Name *</label>
            <input
  className="w-full border rounded-lg p-2 text-sm"
  placeholder="John Doe"
  required
  value={contactName}
  onChange={(e) => setContactName(e.target.value)}
/>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">Company Name *</label>
           <input
  className="w-full border rounded-lg p-2 text-sm"
  placeholder="Company Ltd"
  required
  value={company}
  onChange={(e) => setCompany(e.target.value)}
/>
          </div>
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Email Address *</label>
         <input
  type="email"
  className="w-full border rounded-lg p-2 text-sm"
  placeholder="email@example.com"
  required
  value={email}
  onChange={(e) => setEmail(e.target.value)}
/>
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Password *</label>
          <input
  type="password"
  className="w-full border rounded-lg p-2 text-sm"
  placeholder="••••••••"
  required
  value={password}
  onChange={(e) => setPassword(e.target.value)}
/>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm font-medium">Account Type</label>
           <select
  className="w-full border rounded-lg p-2 text-sm"
  value={accountType}
  onChange={(e) => setAccountType(e.target.value)}
>
  <option value="Admin">Admin</option>
  <option value="User">User</option>
  <option value="Reseller">Reseller</option>
</select>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">Max Extensions</label>
            <input
  type="number"
  className="w-full border rounded-lg p-2 text-sm"
  value={maxExtensions}
  onChange={(e) => setMaxExtensions(e.target.value)}
/>
          </div>
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Initial Balance ($)</label>
         <input
  type="number"
  className="w-full border rounded-lg p-2 text-sm"
  value={balance}
  onChange={(e) => setBalance(e.target.value)}
/>
        </div>
       <button
  type="submit"
  disabled={loading}
  className="w-full bg-indigo-600 text-white py-2 rounded-lg font-medium hover:bg-indigo-700 transition disabled:opacity-60"
>
  {loading ? "Creating..." : "Create Tenant"}
</button>

      </form>
    </Modal>
  );
};

/* ---------------- TOPUP MODAL ---------------- */
const TopupModal = ({ tenant, onClose, refresh }) => {
  const [type, setType] = useState("add");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const handleTopup = async (e) => {
    e.preventDefault();

    if (!amount || amount <= 0) {
      toast.error("Enter valid amount");
      return;
    }

    if (!description.trim()) {
      toast.error("Description required");
      return;
    }

    setLoading(true);

    const payload = {
      tenant_id: tenant?.tenantsid,
      type, // add | deduct
      amount,
      description,
    };

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/addamountinaccount.php`,
        {
          method: "POST",
           headers: {
          "Content-Type": "application/json",
          "X-API-KEY": "nb@210209",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
          body: JSON.stringify(payload),
        }
      );

      const result = await res.json();

      if (result.status === 1) {
        toast.success(result.message);
        refresh && refresh();
        onClose();
      } else {
        toast.error(result.message || "Transaction failed");
      }
    } catch (err) {
      console.error(err);
      toast.error("Server error");
    } finally {
      setLoading(false);
    }
  };

  return (


    <Modal title={`Topup Balance - ${tenant?.companyname}`} onClose={onClose}>
      <form className="space-y-4" onSubmit={handleTopup}>
        <p className="text-xs text-gray-500">
          Add or deduct balance from tenant account
        </p>

        {/* Type */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Transaction Type
          </label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                checked={type === "add"}
                onChange={() => setType("add")}
              />
              Add Money
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                checked={type === "deduct"}
                onChange={() => setType("deduct")}
              />
              Deduct Money
            </label>
          </div>
        </div>

        {/* Amount */}
        <input
          type="number"
          className="w-full border rounded-lg p-2 text-sm"
          placeholder="100.00"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

        {/* Description */}
        <textarea
          className="w-full border rounded-lg p-2 text-sm h-20"
          placeholder="Reason for transaction..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <p className="text-sm font-medium">
          Current Balance:{" "}
          <span className="text-indigo-600">
            ${tenant?.initial_balance}
          </span>
        </p>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border rounded-lg text-sm"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className={`px-4 py-2 text-white rounded-lg text-sm ${
              type === "add" ? "bg-green-600" : "bg-red-600"
            } disabled:opacity-60`}
          >
            {loading
              ? "Processing..."
              : type === "add"
              ? "Add Money"
              : "Deduct Money"}
          </button>
        </div>
      </form>
    </Modal>
  );
};


/* ---------------- EDIT MODAL ---------------- */
const EditTenantModal = ({ tenant, onClose, refresh }) => {
  const [data, setData] = useState({
    tenantsid: tenant?.tenantsid || "",
    contact_name: tenant?.contactname || "",
    company_name: tenant?.companyname || "",
    plain_passwrd: tenant?.plain_passwrd || "",

    
    email: tenant?.email || "",
   
    account_type: tenant?.accounttype || "Admin",
    max_extensions: tenant?.max_extention || "50",
    initial_balance: tenant?.initial_balance || "",
    expiry_date: tenant?.expiry_datetime?.split(" ")[0] || ""
  });


   const authHeaders = () => ({
  "Content-Type": "application/json",
  "X-API-KEY": "nb@210209",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

  const [loading, setLoading] = useState(false);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);

    // ✅ payload
   const payload = {
  tenant_id: data.tenantsid,
  contact_name: data.contact_name,
  company_name: data.company_name,
  email: data.email,

  plain_passwrd: data.plain_passwrd, // ✅ THIS IS IMPORTANT

  account_type: data.account_type,
  max_extensions: data.max_extensions,
  initial_balance: data.initial_balance,
  expiry_date: data.expiry_date,
};


    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/updatenewtenant.php`,
        {
          method: "POST",
          headers: authHeaders(),
          body: JSON.stringify(payload),
        }
      );

      const result = await res.json();

      if (result.status === 1) {
        toast.success(result.message);
        refresh && refresh();
        onClose();
      } else {
        toast.error(result.message || "Update failed!");
      }
    } catch (err) {
      console.error(err);
      toast.error("Server error!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title="Edit Tenant" onClose={onClose}>
      <form className="space-y-4" onSubmit={handleUpdate}>
  {/* Contact & Company */}
  <div className="grid grid-cols-2 gap-4">
    <div className="space-y-1">
      <label className="text-sm font-medium">Contact Name *</label>
      <input
        className="w-full border rounded-lg p-2 text-sm"
        placeholder="John Doe"
        required
        value={data.contact_name}
        onChange={(e) =>
          setData({ ...data, contact_name: e.target.value })
        }
      />
    </div>

    <div className="space-y-1">
      <label className="text-sm font-medium">Company Name *</label>
      <input
        className="w-full border rounded-lg p-2 text-sm"
        placeholder="Company Ltd"
        required
        value={data.company_name}
        onChange={(e) =>
          setData({ ...data, company_name: e.target.value })
        }
      />
    </div>
  </div>

  {/* Email */}
  <div className="space-y-1">
    <label className="text-sm font-medium">Email Address *</label>
    <input
      type="email"
      className="w-full border rounded-lg p-2 text-sm"
      placeholder="email@example.com"
      required
      value={data.email}
      onChange={(e) =>
        setData({ ...data, email: e.target.value })
      }
    />
  </div>

  {/* Password */}
  <div className="space-y-1">
    <label className="text-sm font-medium">Password *</label>
    <input
      type="text"
      className="w-full border rounded-lg p-2 text-sm"
      placeholder="••••••••"
      value={data.plain_passwrd}
      onChange={(e) =>
        setData({ ...data, plain_passwrd: e.target.value })
      }
    />
  </div>

  {/* Account Type & Max Extensions */}
  <div className="grid grid-cols-2 gap-4">
    <div className="space-y-1">
      <label className="text-sm font-medium">Account Type</label>
      <select
        className="w-full border rounded-lg p-2 text-sm"
        value={data.account_type}
        onChange={(e) =>
          setData({ ...data, account_type: e.target.value })
        }
      >
        <option value="Admin">Admin</option>
        <option value="User">User</option>
        <option value="Reseller">Reseller</option>
      </select>
    </div>

    <div className="space-y-1">
      <label className="text-sm font-medium">Max Extensions</label>
      <input
        type="number"
        className="w-full border rounded-lg p-2 text-sm"
        value={data.max_extensions}
        onChange={(e) =>
          setData({ ...data, max_extensions: e.target.value })
        }
      />
    </div>
  </div>

  {/* Balance */}
  <div className="space-y-1">
    <label className="text-sm font-medium">Initial Balance ($)</label>
    <input
      type="number"
      className="w-full border rounded-lg p-2 text-sm"
      value={data.initial_balance}
      onChange={(e) =>
        setData({ ...data, initial_balance: e.target.value })
      }
    />
  </div>

  {/* Submit Button */}
  <button
    type="submit"
    disabled={loading}
    className="w-full bg-indigo-600 text-white py-2 rounded-lg font-medium hover:bg-indigo-700 transition disabled:opacity-60"
  >
    {loading ? "Updating..." : "Save Changes"}
  </button>
</form>

    </Modal>
  );
};



const RenewTenantModal = ({ tenant, onClose, refresh }) => {
  const [expiryDate, setExpiryDate] = useState("");
  const [loading, setLoading] = useState(false);

  const authHeaders = () => ({
    "Content-Type": "application/json",
    "X-API-KEY": "nb@210209",
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  });

  const handleRenew = async (e) => {
    e.preventDefault();

    if (!expiryDate) {
      toast.error("Please select expiry date");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/renewTenant.php`,
        {
          method: "POST",
          headers: authHeaders(),
          body: JSON.stringify({
            tenant_id: tenant.tenantsid,
            expiry_date: expiryDate,
          }),
        }
      );

      const data = await res.json();

      if (data.status === 1) {
        toast.success(data.message || "Account renewed");
        refresh && refresh();
        onClose();
      } else {
        toast.error(data.message || "Renew failed");
      }
    } catch (err) {
      console.error(err);
      toast.error("Server error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title={`Renew Account - ${tenant.companyname}`} onClose={onClose}>
     <p className="text-sm text-gray-500">
         Current Expiry Date : {tenant.expiry_datetime}
        </p>
      <form className="space-y-4" onSubmit={handleRenew}>
        <p className="text-sm text-gray-500">
          Select new expiry date for this user account
        </p>

        <div>
          <label className="text-sm font-medium block mb-1">
            New Expiry Date
          </label>
          <input
            type="date"
            className="w-full border rounded-lg p-2 text-sm"
            value={expiryDate}
            onChange={(e) => setExpiryDate(e.target.value)}
            required
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border rounded-lg text-sm"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-yellow-600 text-white rounded-lg text-sm hover:bg-yellow-700 disabled:opacity-60"
          >
            {loading ? "Renewing..." : "Renew"}
          </button>
        </div>
      </form>
    </Modal>
  );
};


export default TenantManagement;
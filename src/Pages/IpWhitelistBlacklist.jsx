import { useEffect, useState } from "react";
import { Plus, Trash2, Search, ShieldCheck } from "lucide-react";
import Modal from "../Components/Modal";
import Input from "../Components/Input";
import Select from "../Components/Select";
import toast, { Toaster } from "react-hot-toast";

function IpWhitelistBlacklist() {
  const [ipRules, setIpRules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("Blacklist"); // Matches screenshot tabs
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    ipAddress: "",
    listType: "Blacklist (Block)",
    description: "",
    expiresAt: "",
  });

  // --- API Functions ---

  const loadIpRules = async () => {
    setLoading(true);
    try {
      // Note: Update endpoint as per your backend
      const res = await fetch(`${import.meta.env.VITE_API_URL}/getiprules.php`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-KEY": "nb@210209",
        },
      });
      const data = await res.json();
      if (data.status === "success") {
        setIpRules(data.rules || []);
      }
    } catch (error) {
      console.error("Load Error:", error);
      // toast.error("Failed to load IP rules"); 
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadIpRules();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleAddIpRule = async (e) => {
    e.preventDefault();
    if (!form.ipAddress || !form.listType) {
      toast.error("IP Address and List Type are required");
      return;
    }

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/addiprule.php`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-KEY": "nb@210209",
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (data.status === true || data.status === "success") {
        toast.success("IP rule added successfully");
        setShowModal(false);
        setForm({ ipAddress: "", listType: "Blacklist (Block)", description: "", expiresAt: "" });
        loadIpRules();
      } else {
        toast.error(data.message || "Failed to add rule");
      }
    } catch (err) {
      toast.error("Server Error");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to remove this IP rule?")) return;
    try {
      // Example delete logic
      toast.success("IP Rule removed");
      loadIpRules();
    } catch (err) {
      toast.error("Failed to delete");
    }
  };

  // --- Filtered Data ---
  const filteredData = ipRules.filter(item => 
    item.type === activeTab && 
    (item.ip.includes(searchTerm) || item.description?.toLowerCase().includes(searchTerm.toLowerCase()))
  );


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



  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <Toaster position="top-right" />

      {/* Header */}
      {/* HEADER + SEARCH + BUTTON (ONE LINE) */}
<div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">

    {/* LEFT: Title */}
    <div>
      <h2 className="text-xl font-semibold text-gray-800">
        IP Whitelist / Blacklist
      </h2>
      <p className="text-sm text-gray-500">
        Manage IP-based access control for your PBX system
      </p>
    </div>

    {/* RIGHT: Search + Button */}
    <div className="flex flex-wrap items-center justify-end gap-3 w-full lg:w-auto">

      {/* Search */}
      <div className="flex items-center gap-2 border rounded-lg px-3 py-2 bg-gray-50 w-full sm:w-72">
        <Search className="text-gray-400 w-4 h-4" />
        <input
          type="text"
          placeholder="Search by IP address or description..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="bg-transparent outline-none text-sm w-full"
        />
      </div>

      {/* Add Button */}
      {permissions && permissions["ipblackwhitelist create"] === true && (
      <button
        onClick={() => setShowModal(true)}
        className="flex items-center gap-2 bg-[#00a3e0] hover:bg-[#008dbd]
                   text-white text-sm font-medium px-4 py-2 rounded-lg shadow"
      >
        <Plus className="w-4 h-4" />
        Add IP Rule
      </button>
      )}

    </div>
  </div>
</div>


      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-gray-100 p-1 w-fit rounded-lg">
        {["Whitelist", "Blacklist"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-8 py-2 rounded-md text-sm font-medium transition ${
              activeTab === tab ? "bg-white text-gray-800 shadow-sm" : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab} ({ipRules.filter(i => i.type === tab).length})
          </button>
        ))}
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-50 flex items-center gap-2 font-semibold text-gray-700">
          <ShieldCheck className="w-5 h-5 text-gray-400" />
          {activeTab}ed IPs ({filteredData.length})
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-100">
              <tr>
                <th className="py-4 px-6">IP Address</th>
                <th className="py-4 px-6">Description</th>
                <th className="py-4 px-6">Added By</th>
                <th className="py-4 px-6">Added At</th>
                <th className="py-4 px-6">Expires At</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredData.length > 0 ? (
                filteredData.map((item, idx) => (
                  <tr key={idx} className="hover:bg-gray-50 transition">
                    <td className="py-4 px-6 font-medium text-gray-900">{item.ip}</td>
                    <td className="py-4 px-6 text-gray-500">{item.description || "-"}</td>
                    <td className="py-4 px-6 text-gray-600">{item.addedBy}</td>
                    <td className="py-4 px-6 text-gray-500">{item.addedAt}</td>
                    <td className="py-4 px-6 text-gray-500">{item.expiresAt || "Never"}</td>
                    <td className="py-4 px-6">
                      <span className="px-2 py-1 rounded-full text-[10px] font-bold uppercase bg-green-100 text-green-700">
                        Active
                      </span>
                    </td>
                    <td className="py-4 px-6 text-center">
                    {permissions && permissions["ipblackwhitelist delete"] === true && (
                      <button onClick={() => handleDelete(item.id)} className="text-gray-400 hover:text-red-500 transition">
                        <Trash2 className="w-5 h-5" />
                      </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center py-12 text-gray-400 italic">
                    No IP rules found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add IP Rule Modal */}
      {showModal && (
        <Modal title="Add IP Rule" onClose={() => setShowModal(false)}>
          <p className="text-xs text-gray-500 mb-6">Add an IP address to the {activeTab.toLowerCase()}</p>
          
          <form onSubmit={handleAddIpRule} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">IP Address / CIDR</label>
              <Input
                name="ipAddress"
                value={form.ipAddress}
                onChange={handleChange}
                placeholder="192.168.1.1 or 192.168.1.0/24"
              />
              <span className="text-[11px] text-gray-400 mt-1 block">Enter a single IP address or CIDR notation for IP range</span>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">List Type</label>
              <Select
                name="listType"
                value={form.listType}
                onChange={handleChange}
                options={["Blacklist (Block)", "Whitelist (Allow)"]}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
              <textarea
                name="description"
                rows={3}
                value={form.description}
                onChange={handleChange}
                placeholder="Office network, VPN server, etc."
                className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none transition text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Expires At (Optional)</label>
              <input
                type="datetime-local"
                name="expiresAt"
                value={form.expiresAt}
                onChange={handleChange}
                className="w-full p-2 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-sky-400"
              />
              <span className="text-[11px] text-gray-400 mt-1 block">Leave empty for permanent rule</span>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 text-sm font-medium text-white bg-[#7dd3f7] hover:bg-[#6bc2e6] rounded-lg shadow-sm transition"
              >
                Add Rule
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

export default IpWhitelistBlacklist;
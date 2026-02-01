import { useEffect, useState } from "react";
import { 
  Plus, Edit3, Trash2, X, Search, Phone, 
  List, Clock, TrendingUp, Globe 
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import Swal from "sweetalert2";

const CallRate = () => {
  const [rates, setRates] = useState([]);
  const [stats, setStats] = useState({ total: 0, active: 0, minutes: 0, avg: 0 });
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
   
    const authHeaders = () => ({
  "Content-Type": "application/json",
  "X-API-KEY": "nb@210209",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

  // Modal States
 const [isAddModalOpen, setIsAddModalOpen] = useState(false);
const [isEditModalOpen, setIsEditModalOpen] = useState(false);
const [editingItem, setEditingItem] = useState(null);

  const [trunkss, setTrunks] = useState([]);
const [form, setForm] = useState({
  name: "",
  country: "",
  trunk: "",        // provider_id
  rate: "",
  pulse: "12/12 Billing",
  currency: "USD",
  status: "Active",
});


  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/getcallrates.php`, {
        headers: { "X-API-KEY": "nb@210209" },
      });
      const data = await res.json();
      if (data.status == true) {
        setRates(data.callrate_response || []);
       
      }
    } catch (e) {
      toast.error("Failed to load rates");
    } finally {
      setLoading(false);
    }
  };



  useEffect(() => { loadData(); }, []);



  const loadTrunk = async () => {
  setLoading(true);
  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/getTrunk.php`,
      {
        headers: {
          "X-API-KEY": "nb@210209",
        },
      }
    );

    const data = await res.json();

    if (data.status === 1) {
      setTrunks(data.trunkdata || []);
      
     
    }
  } catch (e) {
    toast.error("Failed to load notices");
  }
  setLoading(false);
};

useEffect(() => {
  loadTrunk();
}, []);



  const addCallRate = async (e) => {
  e.preventDefault();

  if (!form.name || !form.country || !form.rate || !form.pulse) {
    toast.error("Please fill all required fields");
    return;
  }

  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/addcallrate.php`,
      {
        method: "POST",
       headers: authHeaders(),
        body: JSON.stringify({
          call_rate_name: form.name,
          country: form.country,
          trunk_name: form.trunk,
          inbound_rate: form.rate,
          pulse: form.pulse,
          currency: form.currency,
          status: form.status,
        }),
      }
    );

    const data = await res.json();

    if (data.status) {
        loadData();
      toast.success(data.message || "Call rate added successfully");
    

      setForm({
        name: "",
        country: "",
        trunk: "",
        rate: "",
        pulse: "",
        currency: "USD",
        status: "Active",
      });

      setIsAddModalOpen(false);
    } else {
      toast.error(data.message || "Failed to add call rate");
    }
  } catch (error) {
    console.error(error);
    toast.error("Server Error");
  }
};


 const openAddModal = () => {
  setForm({
    name: "",
    country: "",
    trunk: "Telnyx Backup",
    rate: "",
    pulse: "12/12 Billing",
    currency: "USD",
    status: "Active",
  });
  setIsAddModalOpen(true);
};

const openEditModal = (item) => {
  setEditingItem(item);
  setForm({
    callrateid: item.callrateid,
    name: item.rate_name,
    country: item.country,
    trunk: item.trunkname,
    rate: item.inbound_rate,
    pulse: item.inbound_pulse,
    currency: item.currency,
    status: item.callrate_status,
  });
  setIsEditModalOpen(true);
};

const updateCallRate = async (e) => {
  e.preventDefault();

  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/updatecallrate.php`,
      {
        method: "POST",
       headers: authHeaders(),
        body: JSON.stringify({
          callrateid: editingItem.callrateid,
          call_rate_name: form.name,
          country: form.country,
          trunk_name: form.trunk,
          inbound_rate: form.rate,
          pulse: form.pulse,
          currency: form.currency,
          status: form.status,
        }),
      }
    );

    const data = await res.json();

    if (data.status) {
        loadData();
      toast.success(data.message);
    
      setIsEditModalOpen(false);
    } else {
      toast.error(data.message);
    }
  } catch {
    toast.error("Server Error");
  }
};


const handleDeleteCallRate = (rate) => {
  Swal.fire({
    title: "Are you sure?",
    text: `Delete call rate "${rate.rate_name}"?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#ef4444",
    cancelButtonColor: "#94a3b8",
    confirmButtonText: "Yes, Delete",
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_URL}/deletecallrate.php`,
          {
            method: "POST",
            headers: authHeaders(),
            body: JSON.stringify({
              callrateid: rate.callrateid, // 👈 backend id
            }),
          }
        );

        const data = await res.json();

        if (data.status) {
            loadData();
          toast.success(data.message);
         
        } else {
          toast.error(data.message || "Failed to delete call rate");
        }
      } catch (error) {
        console.error(error);
        toast.error("Server Error");
      }
    }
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




  return (
    <div className="min-h-screen bg-[#f8fafc] p-4 md:p-8 font-sans text-slate-700">
      <Toaster position="top-right" />
      
      {/* HEADER SECTION */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Calls Rate Management</h1>
          <p className="text-slate-500 text-sm">Manage inbound and outbound call rates</p>
        </div>
        {permissions && permissions["create calls rate"] === true && (
       <button
  onClick={openAddModal}
  className="flex items-center gap-2 px-5 py-2.5 bg-[#00aeef] text-white rounded-lg font-bold"
>
  <Plus size={18} /> Create Call Rate
</button>
)}

      </div>

      {/* STATS CARDS */}
     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">

  {permissions && permissions["total calls rate"] === true && (
    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center">
      <div>
        <p className="text-xs font-semibold text-slate-400 mb-1">
          Total Rates
        </p>
        <h2 className="text-xl font-black text-slate-800">
          {stats.total}
        </h2>
      </div>
      <div className="p-3 rounded-xl bg-sky-50">
        <List className="text-sky-500" />
      </div>
    </div>
  )}

  {permissions && permissions["active calls rate"] === true && (
    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center">
      <div>
        <p className="text-xs font-semibold text-slate-400 mb-1">
          Active Rates
        </p>
        <h2 className="text-xl font-black text-slate-800">
          {stats.active}
        </h2>
      </div>
      <div className="p-3 rounded-xl bg-green-50">
        <Phone className="text-green-500" />
      </div>
    </div>
  )}

  {permissions && permissions["total inbound minutes"] === true && (
    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center">
      <div>
        <p className="text-xs font-semibold text-slate-400 mb-1">
          Total Inbound Minutes
        </p>
        <h2 className="text-xl font-black text-slate-800">
          {stats.minutes}
        </h2>
      </div>
      <div className="p-3 rounded-xl bg-blue-50">
        <Clock className="text-blue-500" />
      </div>
    </div>
  )}

  {permissions && permissions["average inbound rate"] === true && (
    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center">
      <div>
        <p className="text-xs font-semibold text-slate-400 mb-1">
          Avg Inbound Rate
        </p>
        <h2 className="text-xl font-black text-slate-800">
          ${stats.avg}
        </h2>
      </div>
      <div className="p-3 rounded-xl bg-purple-50">
        <TrendingUp className="text-purple-500" />
      </div>
    </div>
  )}

</div>


      {/* CALL RATES LIST CARD */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-6">
          <h3 className="font-bold text-slate-800 mb-6">Call Rates List</h3>
          
          {/* SEARCH BAR */}
          <div className="relative mb-6 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by name or country..."
              className="w-full bg-slate-50 border-none pl-12 pr-4 py-3 rounded-xl focus:ring-2 focus:ring-sky-100 outline-none text-sm"
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-slate-400 text-[11px] uppercase font-bold border-b">
                  <th className="px-4 py-4">Name</th>
                  <th className="px-4 py-4">Country</th>
                  <th className="px-4 py-4">Trunk Name</th>
                  <th className="px-4 py-4">Inbound Rate</th>
                  <th className="px-4 py-4">Inbound Pulse</th>
                  <th className="px-4 py-4">Currency</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-4 py-4">Created Date</th>
                  <th className="px-4 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {rates.map((rate, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-5 font-bold text-slate-800 text-sm">{rate.rate_name}</td>
                    <td className="px-4 py-5 text-sm text-slate-600">{rate.country}</td>
                    <td className="px-4 py-5 text-sm text-slate-600">{rate.trunkname}</td>
                    <td className="px-4 py-5 text-sm font-bold text-slate-700">${rate.inbound_rate}</td>
                    <td className="px-4 py-5"><span className="text-sky-600 font-bold bg-sky-50 px-2 py-1 rounded text-xs">{rate.inbound_pulse}</span></td>
                    <td className="px-4 py-5 text-sm text-slate-500">{rate.currency}</td>
                   <td className="px-4 py-5">
  <span
    className={`px-3 py-1 rounded-full text-[10px] font-black uppercase
      ${
        rate.callrate_status === "Active"
          ? "bg-green-100 text-green-600"
          : "bg-red-100 text-red-600"
      }
    `}
  >
    {rate.callrate_status}
  </span>
</td>

                    <td className="px-4 py-5 text-sm text-slate-500">{rate.added_date}</td>
                    <td className="px-4 py-5">
                      <div className="flex justify-center gap-2">
                       {permissions && permissions["edit calls rate"] === true && (
                        <button
  onClick={() => openEditModal(rate)}
  className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-sky-500 hover:text-white"
>
  <Edit3 size={16} />
</button>
)}
 {permissions && permissions["delete calls rate"] === true && (

                       <button
  onClick={() => handleDeleteCallRate(rate)}
  className="p-2 bg-slate-100 text-red-400 rounded-lg hover:bg-red-500 hover:text-white transition-all"
  title="Delete"
>
  <Trash2 size={16} />
</button>
)}

                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* DUAL MODAL (CREATE & UPDATE) */}
      {isAddModalOpen  && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm px-4">
    <form onSubmit={addCallRate} className="flex flex-col">

    {/* Modal Wrapper */}
    <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl 
                    max-h-[90vh] flex flex-col animate-in zoom-in duration-200">
   

      {/* Header */}
      <div className="px-8 py-6 border-b flex justify-between items-center shrink-0">
        <div>
          <h3 className="text-xl font-bold text-slate-800">
            Create New Call Rate
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Set up a new call rate with inbound minutes and pricing details
          </p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(false)}
          className="text-slate-400 hover:text-slate-600"
        >
          <X />
        </button>
      </div>

      {/* BODY (Scrollable Area) */}
      <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6 overflow-y-auto flex-1">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700">Rate Name *</label>
          <input
            className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-sky-200"
            placeholder="e.g., USA Standard"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700">Country *</label>
          <input
            className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-sky-200"
            placeholder="e.g., United States"
            value={form.country}
            onChange={(e) => setForm({ ...form, country: e.target.value })}
          />
        </div>

       <div className="space-y-1.5">
  <label className="text-xs font-bold text-slate-700">
    Trunk Name
  </label>

  <select
    className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-sky-200"
    value={form.trunk}
    onChange={(e) => setForm({ ...form, trunk: e.target.value })}
  >
    <option value="">Select Trunk</option>

    {trunkss.map((trunk) => (
      <option
        key={trunk.name}
        value={trunk.name}
      >
        {trunk.name}
      </option>
    ))}
  </select>
</div>


        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700">
            Inbound Rate (per minute) *
          </label>
          <input
            type="number"
            className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl outline-none"
            placeholder="0.0100"
            value={form.rate}
            onChange={(e) => setForm({ ...form, rate: e.target.value })}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700">
            Inbound Pulse *
          </label>
          <select
            className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl outline-none"
            value={form.pulse}
            onChange={(e) => setForm({ ...form, pulse: e.target.value })}
          > <option value="6/6 Billing">6/6 Billing</option>
            <option value="12/12 Billing">12/12 Billing</option>
            <option value="60/60 Billing">60/60 Billing</option>
           
           
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700">Currency</label>
          <select
            className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl outline-none"
            value={form.currency}
            onChange={(e) => setForm({ ...form, currency: e.target.value })}
          >
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
            <option value="CAD">CAD</option>
            <option value="AUD">AUD</option>
            <option value="INR">INR</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700">Status</label>
          <select
            className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl outline-none"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Footer */}
      <div className="px-8 py-6 bg-slate-50 flex justify-end gap-3 border-t shrink-0 rounded-b-3xl">
        <button
          onClick={() => setIsAddModalOpen(false)}
          className="px-6 py-2.5 font-bold text-slate-500 hover:bg-slate-200 rounded-xl transition"
        >
          Cancel
        </button>
        <button type="submit" className="px-8 py-2.5 bg-[#00aeef] text-white font-bold rounded-xl shadow-lg shadow-sky-100 hover:bg-[#0092c8] transition">
         Create Call Rate
        </button>
      </div>

    </div>
    </form>
  </div>
)}


{isEditModalOpen && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm px-4">
    <form
      onSubmit={updateCallRate}
      className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl max-h-[90vh] flex flex-col animate-in zoom-in duration-200"
    >
      {/* Header */}
      <div className="px-8 py-6 border-b flex justify-between items-center shrink-0">
        <div>
          <h3 className="text-xl font-bold text-slate-800">
            Edit Call Rate
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Update call rate pricing and configuration
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsEditModalOpen(false)}
          className="text-slate-400 hover:text-slate-600"
        >
          <X />
        </button>
      </div>

      {/* Body */}
      <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6 overflow-y-auto flex-1">

        {/* Rate Name */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700">Rate Name *</label>
          <input
            className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-sky-200"
            placeholder="e.g., USA Standard"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>

        {/* Country */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700">Country *</label>
          <input
            className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-sky-200"
            placeholder="e.g., United States"
            value={form.country}
            onChange={(e) => setForm({ ...form, country: e.target.value })}
          />
        </div>

        {/* Trunk */}
        <div className="space-y-1.5">
  <label className="text-xs font-bold text-slate-700">
    Trunk Name
  </label>

  <select
    className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-sky-200"
    value={form.trunk}
    onChange={(e) => setForm({ ...form, trunk: e.target.value })}
  >
    <option value="">Select Trunk</option>

    {trunkss.map((trunk) => (
      <option
        key={trunk.name}
        value={trunk.name}
      >
        {trunk.name}
      </option>
    ))}
  </select>
</div>

        {/* Inbound Rate */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700">
            Inbound Rate (per minute) *
          </label>
          <input
            type="number"
            step="0.0001"
            className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl outline-none"
            placeholder="0.0100"
            value={form.rate}
            onChange={(e) => setForm({ ...form, rate: e.target.value })}
          />
        </div>

        {/* Pulse */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700">
            Inbound Pulse *
          </label>
          <select
            className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl outline-none"
            value={form.pulse}
            onChange={(e) => setForm({ ...form, pulse: e.target.value })}
          >
            <option value="6/6 Billing">6/6 Billing</option>
            <option value="12/12 Billing">12/12 Billing</option>
            <option value="60/60 Billing">60/60 Billing</option>
           
          </select>
        </div>

        {/* Currency */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700">Currency</label>
          <select
            className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl outline-none"
            value={form.currency}
            onChange={(e) => setForm({ ...form, currency: e.target.value })}
          >
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
            <option value="CAD">CAD</option>
            <option value="AUD">AUD</option>
             <option value="INR">INR</option>
          </select>
        </div>

        {/* Status */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700">Status</label>
          <select
            className="w-full bg-slate-50 border border-slate-200 px-4 py-3 rounded-xl outline-none"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

      </div>

      {/* Footer */}
      <div className="px-8 py-6 bg-slate-50 flex justify-end gap-3 border-t shrink-0 rounded-b-3xl">
        <button
          type="button"
          onClick={() => setIsEditModalOpen(false)}
          className="px-6 py-2.5 font-bold text-slate-500 hover:bg-slate-200 rounded-xl transition"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-8 py-2.5 bg-green-600 text-white font-bold rounded-xl shadow-lg hover:bg-green-700 transition"
        >
          Update Call Rate
        </button>
      </div>
    </form>
  </div>
)}


    </div>
  );
};

export default CallRate;
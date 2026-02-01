import React, { useEffect, useState } from "react";

import {
	Edit3,
	Trash2,
	Plus,
	Search,
	Server,
	Globe,
	Activity,
	Clock,
} from "lucide-react";

import Swal from "sweetalert2";
import toast, { Toaster } from "react-hot-toast";

function TrunkManagement() {
	// Modal States
	const [isProviderModalOpen, setIsProviderModalOpen] = useState(false);
	const [isTrunkModalOpen, setIsTrunkModalOpen] = useState(false);
	const [loading, setLoading] = useState(false);

	const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
const [selectedProviderId, setSelectedProviderId] = useState(null);


 const authHeaders = () => ({
  "Content-Type": "application/json",
  "X-API-KEY": "nb@210209",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});


	const [isEditTrunkModalOpen, setIsEditTrunkModalOpen] = useState(false);
const [editTrunkId, setEditTrunkId] = useState(null);

	const [providers, setProviders] = useState([]);
const [selectedproviders, setProvidersseected] = useState([]);

    const [trunk, settrunk] = useState([]);
	

const initialAddProviderForm = {
  name: "",
  type: "DID",
  country: "",
  status: "Active",
  billing_type: "Prepaid",
  currency: "USD",
  max_calls: "",
  start_date: "",
};

const [addProviderForm, setAddProviderForm] = useState(initialAddProviderForm);



const [editTrunkForm, setEditTrunkForm] = useState({
  trunk_id: "",
  name: "",
  provider_id: "",
  trunk_type: "SIP",
  trunk_direction: "Inbound",
  status: "Yes",
  sip_server: "",
  sip_port: "5060",
  authentication: "Yes",
  username: "",
  password: "",
  allowed_code: "G.711,G.729",
  max_concurrent_calls: "",
});





const initialTrunkForm = {
  name: "",
  provider_id: "",
  trunk_type: "SIP",
  direction: "Inbound",
  status: "Active",
  sip_server: "",
  sip_port: 5060,
  auth_required: "Yes",
  username: "",
  password: "",
  codecs: "G.711,G.729",
  max_calls: "",
};

const [trunkForm, setTrunkForm] = useState(initialTrunkForm);



const handleTrunkChange = (e) => {
  const { name, value } = e.target;

  setTrunkForm((prev) => ({
    ...prev,
    [name]: value, // ✅ ALWAYS value
  }));
};


const handleCreateTrunk = async (e) => {
  e.preventDefault();
  setLoading(true);

  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/create-trunk.php`,
      {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(trunkForm),
      }
    );

    const data = await res.json();

    if (data.status) {
      toast.success(data.message || "Trunk created successfully");

      setIsTrunkModalOpen(false);        // ✅ close modal
      setTrunkForm(initialTrunkForm);   // ✅ reset form
     loadTrunk();
    } else {
      toast.error(data.message || "Failed to create trunk");
    }
  } catch (err) {
    console.error(err);
    toast.error("Server error");
  } finally {
    setLoading(false);
  }
};

const handleEditTrunkChange = (e) => {
  const { name, value } = e.target;
  setEditTrunkForm((prev) => ({ ...prev, [name]: value }));
};

const handleEditTrunk = (row) => {
  setEditTrunkForm({
    trunk_id: row.trunkid,
    name: row.name,
    provider_id: row.provider_id,   // 🔥 ID hi rahe
    trunk_type: row.trunk_type,
    trunk_direction: row.trunk_direction,
    status: row.status,
    sip_server: row.sip_server,
    sip_port: row.sip_port,
    authentication: row.authentication,
    username: row.username,
    password: row.password, // security reason se empty
    allowed_code: row.allowed_code,
    max_concurrent_calls: row.max_concurrent_calls,
  });

  setIsEditTrunkModalOpen(true);
};


const handleUpdateTrunk = async (e) => {
  e.preventDefault();

   const token = localStorage.getItem("token");

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
    "X-API-KEY": "nb@210209",
  };

  try {
    const response = await fetch(
      `${import.meta.env.VITE_API_URL}/update-trunk.php`,
      {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(editTrunkForm),
      }
    );

    const result = await response.json();

    if (result.status == true) {
      toast.success(result.message);

      setIsEditTrunkModalOpen(false);

      // 🔄 refresh trunk list
      loadTrunk();
    } else {
      toast.error(result.message || "Failed to update trunk");
    }
  } catch (error) {
    console.error(error);
    toast.error("Server error while updating trunk");
  }
};




const handleEdit = (p) => {
  setSelectedProviderId(p.providerid);
    

  setEditProviderForm({
    id: p.providerid,
    name: p.name,
    type: p.type,
    country: p.country,
    provider_status: p.provider_status === "Active" ? "Active" : "Inactive",
    billing_type: p.billing_type,
    currency: p.currency,
    max_calls: p.max_calls,
    start_date: p.start_date,
  });

  setIsUpdateModalOpen(true);
};





const handleAddChange = (e) => {
  const { name, value } = e.target;
  setAddProviderForm((prev) => ({ ...prev, [name]: value }));
};

const handleEditChange = (e) => {
  const { name, value } = e.target;
  setEditProviderForm((prev) => ({ ...prev, [name]: value }));
};



const handleCreateProvider = async (e) => {
  e.preventDefault();
  setLoading(true);

  const token = localStorage.getItem("token");

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
    "X-API-KEY": "nb@210209",
  };

  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/create-provider.php`,
      {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(addProviderForm),
      }
    );

    const data = await res.json();
    console.log("API RESPONSE:", data); // 🔍 debug

    if (data.status === true || data.status === 1) {
    	loadProviders();
      toast.success(data.message || "Provider created successfully");

      // 🔥 CLOSE MODAL FIRST
      setIsProviderModalOpen(false);

      // 🔥 RESET FORM
      addProviderForm({
        name: "",
        type: "DID",
        country: "",
        status: "Active",
        billing_type: "Prepaid",
        currency: "USD",
        max_calls: "",
        start_date: "",
      });

    } else {
      toast.error(data.message || "Something went wrong");
    }
  } catch (err) {
    console.error(err);
    toast.error("Server error!");
  } finally {
    setLoading(false);
  }
};

const loadProviders = async () => {
  setLoading(true);
  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/getProvider.php`,
      {
        headers: {
          "X-API-KEY": "nb@210209",
        },
      }
    );

    const data = await res.json();

    if (data.status === 1) {
      setProviders(data.data || []);
      setProvidersseected(data.data || []);
     
    }
  } catch (e) {
    toast.error("Failed to load notices");
  }
  setLoading(false);
};

useEffect(() => {
  loadProviders();
}, []);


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

    if (data.status == 1) {
      settrunk(data.trunkdata || []);
     
    }
  } catch (e) {
    toast.error("Failed to load notices");
  }
  setLoading(false);
};

useEffect(() => {
  loadTrunk();
}, []);


const handleUpdateProvider = async (e, providerId) => {
  e.preventDefault();
  setLoading(true);

  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/update-provider.php`,
      {
        method: "POST",
       headers: authHeaders(),
        body: JSON.stringify({
          id: providerId,      // 🔑 IMPORTANT
          ...editProviderForm      // 🔥 form values
        }),
      }
    );

    const data = await res.json();

    if (data.status === true) {
    	loadProviders();
      toast.success(data.message || "Provider updated successfully");
      setIsUpdateModalOpen(false);   // ✅ CLOSE MODAL
               // 🔄 refresh table
    } else {
      toast.error(data.message || "Update failed");
    }
  } catch (error) {
    console.error(error);
    toast.error("Server error");
  } finally {
    setLoading(false);
  }
};



const handleDeleteProvider = async (providerId, providerName) => {
  if (!providerId) return;

  const confirmDelete = window.confirm(
    `Are you sure you want to delete provider "${providerName}"?`
  );

  if (!confirmDelete) return;

  try {
    setLoading(true);

    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/delete-provider.php`,
      {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          providerId: providerId, // 👈 IMPORTANT
        }),
      }
    );




    const data = await res.json();

    if (data.status==true) {
      toast.success(data.message || "Provider deleted successfully");
      loadProviders();
    } else {
      toast.error(data.message || "Failed to delete provider");
    }
  } catch (error) {
    console.error(error);
    toast.error("Server error while deleting provider");
  } finally {
    setLoading(false);
  }
};




const handleDeleteTrunk = async (trunkid,trunkname) => {
  if (!trunkid) return;

  const confirmDelete = window.confirm(
    `Are you sure you want to delete trunk "${trunkname}"?`
  );

  if (!confirmDelete) return;

  try {
    setLoading(true);

    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/delete-trunk.php`,
      {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          trunkid: trunkid, // 👈 IMPORTANT
        }),
      }
    );




    const data = await res.json();

    if (data.status==true) {
      toast.success(data.message || "Provider deleted successfully");
      loadTrunk();
    } else {
      toast.error(data.message || "Failed to delete provider");
    }
  } catch (error) {
    console.error(error);
    toast.error("Server error while deleting provider");
  } finally {
    setLoading(false);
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




const [statsData, setStatsData] = useState({});

useEffect(() => {
  const token = localStorage.getItem("token") || "";
  const role  = localStorage.getItem("role")  || "";

  if (!token) return;

  fetch(`${import.meta.env.VITE_API_URL}/trankStats.php`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": "nb@210209",
      "X-ROLE": role,
      Authorization: `Bearer ${token}`,
    },
  })
    .then(res => res.json())
    .then(json => {
      if (json.status === 1) setStatsData(json.stats);
      else setStatsData({});
    })
    .catch(err => {
      console.error("Stats fetch error:", err);
      setStatsData({});
    });
}, []);
	

	const stats = [
  ...(permissions?.["total providers"] !== false ? [{
    title: "Total Providers",
    value: statsData?.total_providers ?? 0,
    icon: <Globe className="text-blue-500" />,
    bg: "bg-blue-50"
  }] : []),

  ...(permissions?.["active trunks"] !== false ? [{
    title: "Active Trunks",
    value: statsData?.active_trunks ?? 0,
    icon: <Server className="text-green-500" />,
    bg: "bg-green-50"
  }] : []),

  ...(permissions?.["max concurrent calls"] !== false ? [{
    title: "Max Concurrent Calls",
    value: statsData?.max_concurrent_calls ?? 0,
    icon: <Activity className="text-purple-500" />,
    bg: "bg-purple-50"
  }] : []),

  ...(permissions?.["avg setup time"] !== false ? [{
    title: "Avg Setup Time",
    value: statsData?.avg_setup_time ?? "0s",
    icon: <Clock className="text-orange-500" />,
    bg: "bg-orange-50"
  }] : []),
];


	return (
		<div className="p-8 bg-[#F8FAFC] min-h-screen font-sans">
		  <Toaster position="top-right" reverseOrder={false} />
			{/* Header */}
			<div className="mb-8">
				<h2 className="text-2xl font-bold text-slate-800">Trunk Management</h2>
				<p className="text-slate-500 text-sm">Manage SIP trunks and providers</p>
			</div>

			{/* Stats Grid */}
			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
				{stats.map((stat, idx) => (
					<div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex justify-between items-center">
						<div>
							<p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{stat.title}</p>
							<h3 className="text-2xl font-bold text-slate-800 mt-1">{stat.value}</h3>
						</div>
						<div className={`p-3 rounded-xl ${stat.bg}`}>
							{React.cloneElement(stat.icon, { size: 24 })}
						</div>
					</div>
				))}
			</div>

			{/* Provider Management Section */}
			<div className="bg-white rounded-3xl shadow-sm border border-slate-100 mb-8 overflow-hidden">
				<div className="p-6 flex justify-between items-center border-b border-slate-50">
					<h3 className="font-bold text-slate-800">Provider Management</h3>
          {permissions && permissions["create provider"] === true && (
					<button
  onClick={() => {
    setAddProviderForm(initialAddProviderForm);
    setIsProviderModalOpen(true);
  }}
  className="flex items-center gap-2 bg-[#00AEEF] hover:bg-[#0092c8] text-white px-4 py-2 rounded-xl text-sm font-bold"
>
  <Plus size={18} /> Add Provider
</button>
)}

				</div>
				<div className="p-6">
					<div className="relative mb-6 max-w-xs">
						<Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
						<input type="text" placeholder="Search providers..." className="w-full pl-10 pr-4 py-2 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-100 outline-none" />
					</div>
					<div className="overflow-x-auto">
						<table className="w-full text-left">
							<thead>
								<tr className="text-slate-400 text-[11px] uppercase font-bold border-b border-slate-50">
									<th className="px-4 py-4">Provider Name</th>
									<th className="px-4 py-4">Type</th>
									<th className="px-4 py-4">Country</th>
									<th className="px-4 py-4">Billing Type</th>
									<th className="px-4 py-4">Max Calls</th>
									<th className="px-4 py-4">Currency</th>
									<th className="px-4 py-4">Status</th>
									<th className="px-4 py-4 text-right">Actions</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-slate-50">
								{providers.map((p, i) => (
									<tr key={i} className="hover:bg-slate-50/50 transition-colors">
										<td className="px-4 py-4 font-bold text-slate-700 text-sm">{p.name}</td>
										<td className="px-4 py-4"><span className="text-blue-500 bg-blue-50 px-2 py-0.5 rounded text-[10px] font-bold">{p.type}</span></td>
										<td className="px-4 py-4 text-sm text-slate-600">{p.country}</td>
										<td className="px-4 py-4"><span className="text-orange-600 bg-orange-50 px-2 py-0.5 rounded text-[10px] font-bold">{p.billing_type}</span></td>
										<td className="px-4 py-4 text-sm text-slate-600 font-medium">{p.max_calls}</td>
										<td className="px-4 py-4 text-sm text-slate-500 font-bold">{p.currency}</td>
										<td className="px-4 py-4"><span className="bg-green-100 text-green-600 px-3 py-1 rounded-full text-[10px] font-black uppercase">Active</span></td>
										<td className="px-4 py-4 text-right">
											<div className="flex justify-end gap-2">
                      {permissions && permissions["edit provider"] === true && (
												<button
  onClick={() => handleEdit(p)}
  className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-all"
>
  <Edit3 size={16} />
</button>
)}

                      {permissions && permissions["delete provider"] === true && (

												<button
  onClick={() => handleDeleteProvider(p.providerid, p.name)}
  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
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

			{/* SIP Trunks Section */}
			<div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
				<div className="p-6 flex justify-between items-center border-b border-slate-50">
					<div className="flex items-center gap-2">
						<Server size={20} className="text-slate-400" />
						<h3 className="font-bold text-slate-800">
  SIP Trunks ({trunk.length})
</h3>

					</div>
            {permissions && permissions["create trunk"] === true && (
					<button 
						onClick={() => setIsTrunkModalOpen(true)}
						className="flex items-center gap-2 bg-[#00AEEF] hover:bg-[#0092c8] text-white px-4 py-2 rounded-xl text-sm font-bold transition shadow-lg shadow-blue-100"
					>
						<Plus size={18} /> Add Trunk
					</button>
          )}
				</div>

				<div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Provider</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Direction</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">SIP Server/IP</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Port</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Max Calls</th>
                  
                  
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {trunk.map((t) => (
                  <tr key={t.trunkid}>
                    <td className="px-6 py-4 whitespace-nowrap">{t.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{t.provider_id}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{t.trunk_type}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{t.trunk_direction}</td>

                    <td className="px-6 py-4 whitespace-nowrap">{t.sip_server}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{t.sip_port}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{t.max_concurrent_calls}</td>

                    <td className="px-6 py-4 whitespace-nowrap">{t.trunk_status}</td>
                    <td className="px-6 py-4 whitespace-nowrap flex gap-2">
                      {permissions && permissions["edit trunk"] === true && (
                     <button
  onClick={() => handleEditTrunk(t)}
  className="text-blue-500 hover:text-blue-700"
>
  <Edit3 size={18} />
</button>
)}
  {permissions && permissions["delete trunk"] === true && (

                      <button
                        onClick={() => handleDeleteTrunk(t.trunkid,t.name)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 size={18} />
                      </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
				<div className="p-12 text-center">
					<p className="text-slate-400 text-sm italic">No trunks found</p>
				</div>
			</div>

			{/* Modal: Create New Provider */}
			{isProviderModalOpen && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
    <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl animate-in zoom-in duration-200 overflow-hidden">
      <form onSubmit={handleCreateProvider}>
        
        {/* 1. Header Section */}
        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center">
          <div>
            <h3 className="text-xl font-bold text-slate-800">
              Create New Provider
            </h3>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              Add a new provider with all required details
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsProviderModalOpen(false)}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-full transition"
          >
            <Plus className="rotate-45 w-6 h-6" />
          </button>
        </div>

        {/* 2. Body Section - Grid Layout */}
        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
          
          {/* Provider Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-bold text-slate-700 ml-1">Provider Name *</label>
            <input
              name="name"
              value={addProviderForm.name}
              onChange={handleAddChange}
              placeholder="e.g. Verizon Communications"
              className="w-full bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-[#00AEEF]/20 focus:border-[#00AEEF] transition text-sm"
              required
            />
          </div>

          {/* Provider Type */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-bold text-slate-700 ml-1">Provider Type *</label>
            <select 
              name="type" 
              value={addProviderForm.type} 
              onChange={handleAddChange} 
              className="w-full bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-[#00AEEF]/20 transition text-sm appearance-none cursor-pointer"
            >
              <option value="DID">DID</option>
              <option value="TFN">TFN</option>
              <option value="SIP">SIP</option>
            </select>
          </div>

          {/* Country */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-bold text-slate-700 ml-1">Country *</label>
            <input
              name="country"
              value={addProviderForm.country}
              onChange={handleAddChange}
              placeholder="e.g. United States"
              className="w-full bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-[#00AEEF]/20 transition text-sm"
              required
            />
          </div>

          {/* Status */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-bold text-slate-700 ml-1">Status *</label>
            <select 
              name="status" 
              value={addProviderForm.status} 
              onChange={handleAddChange} 
              className="w-full bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-[#00AEEF]/20 transition text-sm appearance-none cursor-pointer"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {/* Billing Type */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-bold text-slate-700 ml-1">Billing Type *</label>
            <select
              name="billing_type"
              value={addProviderForm.billing_type}
              onChange={handleAddChange}
              className="w-full bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-[#00AEEF]/20 transition text-sm appearance-none cursor-pointer"
            >
              <option value="Prepaid">Prepaid</option>
              <option value="Postpaid">Postpaid</option>
            </select>
          </div>

          {/* Currency */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-bold text-slate-700 ml-1">Currency *</label>
            <select
              name="currency"
              value={addProviderForm.currency}
              onChange={handleAddChange}
              className="w-full bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-[#00AEEF]/20 transition text-sm appearance-none cursor-pointer"
            >
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
              <option value="CAD">CAD</option>
              <option value="AUD">AUD</option>
              <option value="INR">INR</option>
            </select>
          </div>

          {/* Max Concurrent Calls */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-bold text-slate-700 ml-1">Max Concurrent Calls *</label>
            <input
              name="max_calls"
              type="number"
              value={addProviderForm.max_calls}
              onChange={handleAddChange}
              placeholder="e.g. 500"
              className="w-full bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-[#00AEEF]/20 transition text-sm"
              required
            />
          </div>

          {/* Provider Start Date */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-bold text-slate-700 ml-1">Provider Start Date *</label>
            <input
              type="date"
              name="start_date"
              value={addProviderForm.start_date}
              onChange={handleAddChange}
              className="w-full bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-[#00AEEF]/20 transition text-sm cursor-pointer"
              required
            />
          </div>
        </div>

        {/* 3. Footer Section */}
        <div className="px-8 py-6 bg-slate-50/50 border-t border-slate-100 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setIsProviderModalOpen(false)}
            className="px-6 py-2.5 font-bold text-slate-500 hover:bg-slate-200 rounded-xl transition text-sm"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="px-8 py-2.5 bg-[#00AEEF] hover:bg-[#0092c8] text-white font-bold rounded-xl shadow-lg shadow-sky-100 transition disabled:opacity-70 disabled:cursor-not-allowed text-sm"
          >
            {loading ? "Processing..." : "Create Provider"}
          </button>
        </div>
      </form>
    </div>
  </div>
)}


{isUpdateModalOpen && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
    <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl animate-in zoom-in duration-200 overflow-hidden">
      <form onSubmit={(e) => handleUpdateProvider(e, selectedProviderId)}>
        
        {/* Header Section */}
        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-white">
          <div>
            <h3 className="text-xl font-bold text-slate-800 uppercase tracking-tight">
              Update Provider
            </h3>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              Modify the existing provider details and save changes
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsUpdateModalOpen(false)}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-full transition"
          >
            <Plus className="rotate-45 w-6 h-6" />
          </button>
        </div>

        {/* Body Section (Fields automatic filled by providerForm) */}
        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-bold text-slate-700 ml-1">Provider Name *</label>
            <input
              name="name"
              value={editProviderForm.name}
              onChange={handleEditChange}
              className="w-full bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-[#00AEEF]/20 focus:border-[#00AEEF] transition text-sm font-semibold"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-bold text-slate-700 ml-1">Provider Type *</label>
            <select name="type" value={editProviderForm.type} onChange={handleEditChange} className="w-full bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl outline-none text-sm appearance-none cursor-pointer">
              <option value="DID">DID</option>
              <option value="TFN">TFN</option>
              <option value="SIP">SIP</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-bold text-slate-700 ml-1">Country *</label>
            <input name="country" value={editProviderForm.country} onChange={handleEditChange} className="w-full bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl outline-none text-sm" required />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-bold text-slate-700 ml-1">Status *</label>
            <select name="status" value={editProviderForm.provider_status} onChange={handleEditChange} className="w-full bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl outline-none text-sm">
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-bold text-slate-700 ml-1">Billing Type *</label>
            <select name="billing_type" value={editProviderForm.billing_type} onChange={handleEditChange} className="w-full bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl outline-none text-sm">
              <option value="Prepaid">Prepaid</option>
              <option value="Postpaid">Postpaid</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-bold text-slate-700 ml-1">Currency *</label>
            <select name="currency" value={editProviderForm.currency} onChange={handleEditChange} className="w-full bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl outline-none text-sm">
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
              <option value="CAD">CAD</option>
              <option value="AUD">AUD</option>
              <option value="INR">INR</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-bold text-slate-700 ml-1">Max Concurrent Calls *</label>
            <input name="max_calls" type="number" value={editProviderForm.max_calls} onChange={handleEditChange} className="w-full bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl outline-none text-sm" required />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] font-bold text-slate-700 ml-1">Provider Start Date *</label>
            <input type="date" name="start_date" value={editProviderForm.start_date} onChange={handleEditChange} className="w-full bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl outline-none text-sm" required />
          </div>
        </div>

        {/* Footer Section */}
        <div className="px-8 py-6 bg-slate-50/50 border-t border-slate-100 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setIsUpdateModalOpen(false)}
            className="px-6 py-2.5 font-bold text-slate-500 hover:bg-slate-200 rounded-xl transition text-sm"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="px-8 py-2.5 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-xl shadow-lg shadow-sky-100 transition disabled:opacity-70 text-sm"
          >
            {loading ? "Updating..." : "Update Provider"}
          </button>
        </div>
      </form>
    </div>
  </div>
)}

			{/* Modal: Create New Trunk */}
			{isTrunkModalOpen && (
				<div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
				<form onSubmit={handleCreateTrunk} className="flex flex-col h-full">
					<div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl animate-in zoom-in duration-200 overflow-hidden max-h-[90vh] flex flex-col">
						<div className="px-8 py-6 border-b flex justify-between items-center shrink-0">
							<div>
								<h3 className="text-xl font-bold text-slate-800">Create New Trunk</h3>
								<p className="text-xs text-slate-500 mt-1">Add a new SIP trunk with all required details</p>
							</div>
							<button onClick={() => setIsTrunkModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition"><Plus className="rotate-45" /></button>
						</div>


						<div className="p-8 grid grid-cols-2 gap-6 overflow-y-auto">
							<div className="flex flex-col gap-1.5">
								<label className="text-xs font-bold text-slate-700">Trunk Name *</label>
								<input type="text"
  name="name"
  value={trunkForm.name}
  onChange={handleTrunkChange}
  placeholder="e.g., Primary SIP Trunk"
  className="bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl text-sm"
  required
/>

							</div>
							<div className="flex flex-col gap-1.5">
								<label className="text-xs font-bold text-slate-700">Provider *</label>
								<select
  name="provider_id"
  value={trunkForm.provider_id}
  onChange={handleTrunkChange}
  className="bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl text-sm w-full"
>
  <option value="">Select Provider</option>

  {selectedproviders.map((provider) => (
    <option key={provider.providerid} value={provider.providerid}>
      {provider.name}
    </option>
  ))}
</select>



							</div>
							<div className="flex flex-col gap-1.5">
								<label className="text-xs font-bold text-slate-700">Trunk Type *</label>
									<select
  name="trunk_type"
  value={trunkForm.trunk_type}
  onChange={handleTrunkChange}
  className="bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl text-sm"
>
  <option value="SIP">SIP</option>
  <option value="IP TO IP">IP TO IP</option>
</select>
							</div>
							<div className="flex flex-col gap-1.5">
								<label className="text-xs font-bold text-slate-700">Trunk Direction *</label>
								

								<select name="trunk_direction" value={trunkForm.trunk_direction} onChange={handleTrunkChange}
  className="bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl text-sm">
 <option value="Inbound">Inbound</option>
 <option value="Outbound">Outbound</option>
 <option value="Both">Both</option>
</select>
							</div>
							<div className="flex flex-col gap-1.5">
								<label className="text-xs font-bold text-slate-700">Status *</label>
									<select
  name="status"
  value={trunkForm.status}
  onChange={handleTrunkChange}
  className="bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl text-sm"
>
  <option value="Yes">Yes</option>
  <option value="No">No</option>
</select>
							</div>
							<div className="flex flex-col gap-1.5">
								<label className="text-xs font-bold text-slate-700">SIP Server / IP Address *</label>
								
								<input type="text"
  name="sip_server"
  value={trunkForm.sip_server}
  onChange={handleTrunkChange}
  placeholder="e.g., sip.provider.com"
  className="bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl text-sm"
  required
/>
							</div>
							<div className="flex flex-col gap-1.5">
								<label className="text-xs font-bold text-slate-700">SIP Port *</label>
								
								<input type="number"
  name="sip_port" defaultValue="5060"
  value={trunkForm.sip_port}
  onChange={handleTrunkChange}

  className="bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl text-sm"
  required
/>
							</div>
							<div className="flex flex-col gap-1.5">
								<label className="text-xs font-bold text-slate-700">Authentication Required *</label>
								

								<select
  name="authentication"
  value={trunkForm.authentication}
  onChange={handleTrunkChange}
  className="bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl text-sm"
>
  <option value="Yes">Yes</option>
  <option value="No">No</option>
</select>
							</div>
							<div className="flex flex-col gap-1.5">
								<label className="text-xs font-bold text-slate-700">Username *</label>
								
									<input type="text"
  name="username" 
  value={trunkForm.username}
  onChange={handleTrunkChange}
placeholder="Enter username"
  className="bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl text-sm"/>
							</div>
							<div className="flex flex-col gap-1.5">
								<label className="text-xs font-bold text-slate-700">Password *</label>
								
									<input
  name="password" type="password" defaultValue="5060"
  value={trunkForm.password}
  onChange={handleTrunkChange}
placeholder="Enter password"
  className="bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl text-sm"
/>
							</div>
							<div className="flex flex-col gap-1.5">
								<label className="text-xs font-bold text-slate-700">Allowed Codecs *</label>

									<input
  name="allowed_code"  type="text"
  value={trunkForm.allowed_code}
  onChange={handleTrunkChange}
defaultValue="G.711,G.729"
  className="bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl text-sm"/>
							</div>
							<div className="flex flex-col gap-1.5">
								<label className="text-xs font-bold text-slate-700">Max Concurrent Calls *</label>
								
								<input
  name="max_concurrent_calls" type="number" 
  value={trunkForm.max_concurrent_calls}
  onChange={handleTrunkChange}
placeholder="e.g., 100"
  className="bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl text-sm"/>
							</div>
						</div>
						<div className="px-8 py-6 bg-slate-50 flex justify-end gap-3 shrink-0">
							<button onClick={() => setIsTrunkModalOpen(false)} className="px-6 py-2.5 font-bold text-slate-500 hover:bg-slate-200 rounded-xl transition text-sm">Cancel</button>
							<button className="px-8 py-2.5 bg-[#00AEEF] text-white font-bold rounded-xl shadow-lg shadow-blue-100 hover:bg-[#0092c8] transition text-sm">Create Trunk</button>
						</div>
					</div>
					</form>
				</div>
			)}


{isEditTrunkModalOpen && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
    <form onSubmit={handleUpdateTrunk} className="flex flex-col h-full">
      <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl animate-in zoom-in duration-200 overflow-hidden max-h-[90vh] flex flex-col">

        {/* HEADER */}
        <div className="px-8 py-6 border-b flex justify-between items-center shrink-0">
          <div>
            <h3 className="text-xl font-bold text-slate-800">Edit Trunk</h3>
            <p className="text-xs text-slate-500 mt-1">
              Update SIP trunk details
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsEditTrunkModalOpen(false)}
            className="text-slate-400 hover:text-slate-600 transition"
          >
            ✕
          </button>
        </div>

        {/* BODY */}
        <div className="p-8 grid grid-cols-2 gap-6 overflow-y-auto">

          {/* Trunk Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700">Trunk Name *</label>
            <input
              type="text"
              name="name"
              value={editTrunkForm.name}
              onChange={handleEditTrunkChange}
              className="bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl text-sm"
              required
            />
          </div>

          {/* Provider */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700">Provider *</label>
            <select
              name="provider_id"
              value={editTrunkForm.provider_id}
              onChange={handleEditTrunkChange}
              className="bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl text-sm w-full"
            >
              <option value="">Select Provider</option>
              {selectedproviders.map((provider) => (
                <option key={provider.providerid} value={provider.providerid}>
                  {provider.name}
                </option>
              ))}
            </select>
          </div>

          {/* Trunk Type */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700">Trunk Type *</label>
            <select
              name="trunk_type"
              value={editTrunkForm.trunk_type}
              onChange={handleEditTrunkChange}
              className="bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl text-sm"
            >
              <option value="SIP">SIP</option>
              <option value="IP TO IP">IP TO IP</option>
            </select>
          </div>

          {/* Trunk Direction */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700">Trunk Direction *</label>
            <select
              name="trunk_direction"
              value={editTrunkForm.trunk_direction}
              onChange={handleEditTrunkChange}
              className="bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl text-sm"
            >
              <option value="Inbound">Inbound</option>
              <option value="Outbound">Outbound</option>
              <option value="Both">Both</option>
            </select>
          </div>

          {/* Status */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700">Status *</label>
            <select
              name="status"
              value={editTrunkForm.status}
              onChange={handleEditTrunkChange}
              className="bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl text-sm"
            >
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </div>

          

          {/* SIP Server */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700">SIP Server *</label>
            <input
              type="text"
              name="sip_server"
              value={editTrunkForm.sip_server}
              onChange={handleEditTrunkChange}
              className="bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl text-sm"
              required
            />
          </div>

          {/* SIP Port */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700">SIP Port *</label>
            <input
              type="number"
              name="sip_port"
              value={editTrunkForm.sip_port}
              onChange={handleEditTrunkChange}
              className="bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl text-sm"
            />
          </div>

          {/* Authentication */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700">Authentication *</label>
            <select
              name="authentication"
              value={editTrunkForm.authentication}
              onChange={handleEditTrunkChange}
              className="bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl text-sm"
            >
              <option value="Yes">Yes</option>
              <option value="No">No</option>
            </select>
          </div>

          {/* Username */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700">Username</label>
            <input
              type="text"
              name="username"
              value={editTrunkForm.username}
              onChange={handleEditTrunkChange}
              className="bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl text-sm"
            />
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700">Password</label>
            <input
              type="text"
              name="password"
              value={editTrunkForm.password}
              onChange={handleEditTrunkChange}
              placeholder="Leave blank to keep unchanged"
              className="bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl text-sm"
            />
          </div>

          {/* Allowed Codecs */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700">Allowed Codecs</label>
            <input
              type="text"
              name="allowed_code"
              value={editTrunkForm.allowed_code}
              onChange={handleEditTrunkChange}
              className="bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl text-sm"
            />
          </div>

          {/* Max Concurrent Calls */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700">Max Concurrent Calls</label>
            <input
              type="number"
              name="max_concurrent_calls"
              value={editTrunkForm.max_concurrent_calls}
              onChange={handleEditTrunkChange}
              className="bg-slate-50 border border-slate-100 px-4 py-3 rounded-xl text-sm"
            />
          </div>

        </div>

        {/* FOOTER */}
        <div className="px-8 py-6 bg-slate-50 flex justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setIsEditTrunkModalOpen(false)}
            className="px-6 py-2.5 font-bold text-slate-500 hover:bg-slate-200 rounded-xl transition text-sm"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-8 py-2.5 bg-[#00AEEF] text-white font-bold rounded-xl shadow-lg shadow-blue-100 hover:bg-[#0092c8] transition text-sm"
          >
            Update Trunk
          </button>
        </div>

      </div>
    </form>
  </div>
)}



		</div>
	);
}

export default TrunkManagement;
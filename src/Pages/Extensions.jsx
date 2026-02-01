import { useEffect, useState } from "react";
import {
  User,
  Plus,
  Upload,
  Download,
  Edit,
  Copy,
  Trash2,
  RefreshCcw,
  Eye,
  EyeOff,
} from "lucide-react";
import Swal from "sweetalert2";
import toast, { Toaster } from "react-hot-toast";
import Modal from "../Components/Modal";
import Input from "../Components/Input";
import Select from "../Components/Select";

function Extensions() {

const [generatedExtensions, setGeneratedExtensions] = useState([]);
const [extensionsText, setExtensionsText] = useState("");
const [currentPage, setCurrentPage] = useState(1);
const [recordsPerPage, setRecordsPerPage] = useState(10);


const [selectedbulkExtensions, setSelectedbulkExtensions] = useState([]);
const [bulkAction, setBulkAction] = useState("");

const handleSelectOne = (id) => {
  setSelectedbulkExtensions((prev) =>
    prev.includes(id)
      ? prev.filter((x) => x !== id)
      : [...prev, id]
  );
};


const handleSelectAll = (e) => {
  if (e.target.checked) {
    setSelectedbulkExtensions(filteredExtensions.map((e) => e.extention_id));
  } else {
    setSelectedbulkExtensions([]);
  }
};



  const [extensions, setExtensions] = useState([]);
  const [visiblePasswords, setVisiblePasswords] = useState({});
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("single");
const [password, setPassword] = useState("");
const [callForwarding, setCallForwarding] = useState(false);
const [forwardExtension, setForwardExtension] = useState("");
const [ringGroup, setRingGroup] = useState("");
const [passwordType, setPasswordType] = useState("random");
const [fixedPassword, setFixedPassword] = useState("");
 const [allusers, setUser] = useState([]);
 const [selectedUser, setSelectedUser] = useState(null);
const [openUserDropdown, setOpenUserDropdown] = useState(false);
const [allGroupRings, setGroupRings] = useState([]);
const [allformextention, setExtentionForm] = useState([]);
const [search, setSearch] = useState("");

const [selectedExtensions, setSelectedExtensions] = useState([]);



 const authHeaders = () => ({
  "Content-Type": "application/json",
  "X-API-KEY": "nb@210209",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});



const token = localStorage.getItem("token");

const handleCopyCredentials = (ext) => {

  const loginUrl = `${window.location.origin}/login`;

  const textToCopy = `
Website: ${loginUrl}
Username: ${ext.username}
Password: ${ext.sip_password}
  `.trim();

  navigator.clipboard
    .writeText(textToCopy)
    .then(() => {
      toast.success("Login details copied!");
    })
    .catch(() => {
      toast.error("Copy failed");
    });
};


const loadExtensions = async () => {
  setLoading(true);

  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/getallextentionapi.php`,
      {
        method: "POST",
        headers: authHeaders(),
      }
    );

    const data = await res.json();
    console.log("API Response:", data);

    if (data.users && Array.isArray(data.users)) {
     const formatted = data.users.map((u) => ({
  extention_id: u.extention_id,
  user_id: u.user_id,

  extension_no: u.extension_no,
  username: u.username,
  sip_password: u.sip_password,

  created_at: u.created_at,
  updated_at: u.updated_at,

  sip_profile: u.sip_profile,
  registered: u.registered,
  extention_status: u.extention_status,

  call_forwarding: u.call_forwarding,                // ✅ ADD
  forwarding_extention_id: u.forwarding_extension_id, // ✅ ADD
  forwarding_group_rings: u.forwarding_group_rings,   // ✅ ADD
}));


      setExtensions(formatted);
    } else {
      console.warn("No extension data found");
      setExtensions([]);
    }
  } catch (err) {
    console.error(err);
    toast.error("Failed to load extensions");
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  loadExtensions();
}, []);




   const fetchUser = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(`${import.meta.env.VITE_API_URL}/getalluser.php`, {
        method: "POST",
        headers: authHeaders(),
      });

      const data = await res.json();
      console.log("USER DATA:", data);

      if (data.status) {
        setUser(data.user); // user stored
      } else {
        console.log("Error:", data.message);

        
      }
    } catch (error) {
      console.error("Fetch User Error:", error);
    }
  };
  
useEffect(() => {
  fetchUser();
}, []);



 const fetchGrouprings = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(`${import.meta.env.VITE_API_URL}/allringgrouplist.php`, {
        method: "POST",
       headers: authHeaders(),
      });

      const data = await res.json();
      console.log("GROUP RINGS DATA:", data);

      if (data.status) {
        setGroupRings(data.allgrouprings); // user stored
      } else {
        console.log("Error:", data.message);

        
      }
    } catch (error) {
      console.error("Fetch User Error:", error);
    }
  };
  
useEffect(() => {
  fetchGrouprings();
}, []);


const fetchExtention = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(`${import.meta.env.VITE_API_URL}/getallextentionapi.php`, 
      {
        method: "POST",
       headers: authHeaders(),
      });

      const data = await res.json();
      console.log("EXTENTION DATA:", users);

      if (data.status) {
        setExtentionForm(data.users); // user stored
      } else {
        console.log("Error:", data.message);

        
      }
    } catch (error) {
      console.error("Fetch User Error:", error);
    }
  };
  
useEffect(() => {
  fetchExtention();
}, []);

const [newExtension, setNewExtension] = useState({
  user_id: "",
  number: "",
  name: "",
  password: "",
  sip_profile: "Internal",
  status: "1",
});






  const handleNewChange = (e) => {
    setNewExtension({ ...newExtension, [e.target.name]: e.target.value });
  };

 const handleaddsingleextention = async (e) => {
  e.preventDefault();
  setLoading(true);

  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/addsinglenewextention.php`,
      {
        method: "POST",
       headers: authHeaders(),
        body: JSON.stringify({
          extension: newExtension.number,
          password: newExtension.password,
          name: newExtension.name,
          user_id: newExtension.user_id,
          sip_profile: newExtension.sip_profile,
          status: newExtension.status,
          call_forwarding: callForwarding ? 1 : 0,
          forward_extension: callForwarding ? forwardExtension : 0,
          ring_group: callForwarding ? ringGroup : 0,
        }),
      }
    );

    // 🔥 IMPORTANT
    const text = await res.text();
    const data = JSON.parse(text);

    if (data.status === 1) {
      toast.success(data.message);
      setShowAddModal(false);
      loadExtensions();
    }
    else  if (data.status == 2) {
      toast.error(data.message);
      setShowAddModal(false);
      loadExtensions();
    }
    else if (data.status === 3) {
      toast.error(data.message);
      setShowAddModal(false);
      loadExtensions();
    } 
    
    else {
      toast.error(data.message || "Something went wrong");
    }

  } catch (err) {
    console.error("API ERROR:", err);
    toast.error("Server error, please try again");
  }

  setLoading(false);
};

const [formData, setFormData] = useState({
  user_id: "",
  start_extension: "",
  total_extensions: "",
  sip_profile: "Internal",
  status: "1",
});

const handleChange = (e) => {
  setFormData({
    ...formData,
    [e.target.name]: e.target.value,
  });
};


const handleBulkExtension = async (e) => {
  e.preventDefault();

  // 1️⃣ Basic validation
  if (!formData.user_id) {
    Swal.fire("Warning", "Please select user", "warning");
    return;
  }

  if (!formData.total_extensions) {
    Swal.fire("Warning", "Enter valid number of extensions", "warning");
    return;
  }

  if (passwordType === "fixed" && !fixedPassword) {
    Swal.fire("Warning", "Please enter fixed password", "warning");
    return;
  }

  // 2️⃣ Convert comma-separated string to array
  const extensionsArray = extensionsText
    .split(",")                  // split by comma
    .map((ext) => ext.trim())    // remove spaces
    .filter((ext) => ext !== ""); // remove empty values

  if (extensionsArray.length === 0) {
    Swal.fire("Warning", "No extensions found", "warning");
    return;
  }

  // 3️⃣ Prepare payload
  const payload = {
    user_id: formData.user_id,
    total_extensions: formData.total_extensions,
    password_type: passwordType,                // random | fixed
    fixed_password: passwordType === "fixed" ? fixedPassword : null,
    sip_profile: formData.sip_profile,
    status: formData.status,
    extensions: extensionsArray,               // ✅ now always an array
  };

  console.log("FINAL PAYLOAD =>", payload);

  try {
    setLoading(true);

    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/bulkextention.php`,
      {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(payload),
      }
    );

    const data = await res.json();

    if (data.status === true) {
      toast.success(data.message);
      setShowAddModal(false);

      // reset after success
      setGeneratedExtensions([]);
      setSelectedExtensions([]);
      setExtensionsText("");
      setFormData((prev) => ({
        ...prev,
        total_extensions: "",
      }));
    } else {
      Swal.fire("Error", data.message || "Something went wrong", "error");
    }
  } catch (err) {
    console.error("Bulk Extension Error:", err);
    Swal.fire("Error", "Server error", "error");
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




  // 🚀 DELETE EXTENSION — SweetAlert Confirm + Toast
const handleDelete = async (extension) => {
  const result = await Swal.fire({
    title: "Are you sure?",
    text: `Delete Extension ${extension}?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, Delete!",
    cancelButtonText: "Cancel",
  });

  if (!result.isConfirmed) return;

  setLoading(true);

  try {
    const res = await fetch(`${import.meta.env.VITE_API_URL}/deleteextention.php`, {
      method: "POST",
       headers: {
          "Content-Type": "application/json",
          "X-API-KEY": "nb@210209",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      body: JSON.stringify({ extension }), // 🔥 sending JSON body
    });

    const data = await res.json();

    if (data.status == 1) {
      toast.success(data.message);
      loadExtensions();
    }

    else if (data.status === 0) {
      toast.error(data.message);
     
    }

     else {
      Swal.fire("Error", data.message || "Something went wrong!", "error");
    }
  } catch (error) {
    console.error(error);
    Swal.fire("Failed!", "Delete failed!", "error");
  }

  setLoading(false);
};

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);

  const [editExtension, setEditExtension] = useState({
    number: "",
    name: "",
    email: "",
    device: "Softphone",
    status: "Offline",
    voicemail: true,
  });

  const [bulkForm, setBulkForm] = useState({
    count: 10,
    starting: 1000,
    tenant: "",
  });

 

 const togglePassword = (id) => {
  setVisiblePasswords((prev) => ({
    ...prev,
    [id]: !prev[id], // toggle current state
  }));
};


  const handleBulkChange = (e) =>
    setBulkForm({ ...bulkForm, [e.target.name]: e.target.value });

  const handleBulkCreate = (e) => {
    e.preventDefault();
    const { count, starting, tenant } = bulkForm;
    const created = Array.from({ length: Number(count) }, (_, i) => ({
      number: `${Number(starting) + i}`,
      name: `Extension ${Number(starting) + i}`,
      email: "-",
      tenant: tenant || "Alpha",
      device: "Softphone",
      password: Math.random().toString(36).slice(-10),
      status: "Offline",
      voicemail: true,
    }));

    setExtensions([...extensions, ...created]);
    setShowBulkModal(false);
  };

  

  const handleUpdateExtension = async (e) => {
  e.preventDefault();

  const payload = {
    extention_id: editExtension.extention_id,
    user_id: editExtension.user_id,
    extension: editExtension.number,
    name: editExtension.name,
    password: editExtension.password,
    sip_profile: editExtension.sip_profile,
    status: editExtension.status,
    call_forwarding: editCallForwarding ? 1 : 0,
    forward_extension: editCallForwarding ? editForwardExtension : null,
    ring_group: editCallForwarding ? editRingGroup : null,
  };

  const res = await fetch(
    `${import.meta.env.VITE_API_URL}/updateextension.php`,
    {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify(payload),
    }
  );

  const data = await res.json();

  if (data.success || data.status === 1) {
    toast.success(data.message);
    setShowEditModal(false);
    loadExtensions();
  } else {
    toast.error(data.message);
  }
};


 const generatePassword = () => {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
  let pass = "";
  for (let i = 0; i < 12; i++) {
    pass += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  setNewExtension({ ...newExtension, password: pass });
};




const [editCallForwarding, setEditCallForwarding] = useState(false);
const [editForwardExtension, setEditForwardExtension] = useState("");
const [editRingGroup, setEditRingGroup] = useState("");

const handleEditClick = (ext) => {
  console.log("EDIT EXT DATA:", ext); // 🧪 debug

  setEditExtension({
    extention_id: ext.extention_id,
    user_id: ext.user_id,
    number: ext.extension_no,
    name: ext.username,
    password: ext.sip_password,       // ✅ FIX
    sip_profile: ext.sip_profile,
    status: String(ext.extention_status),
  });

  const cfEnabled = String(ext.call_forwarding) === "1";

  setEditCallForwarding(cfEnabled);

  setEditForwardExtension(
    cfEnabled && ext.forwarding_extention_id
      ? String(ext.forwarding_extention_id)
      : ""
  );

  setEditRingGroup(
    cfEnabled && ext.forwarding_group_rings
      ? String(ext.forwarding_group_rings)
      : ""
  );

  setShowEditModal(true);
};




const handleEditChange = (e) => {
  setEditExtension({
    ...editExtension,
    [e.target.name]: e.target.value,
  });
};

const filteredExtensions = extensions.filter((ext) => {
  const q = search.toLowerCase();

  return (
    ext.extension_no?.toLowerCase().includes(q) ||
    ext.username?.toLowerCase().includes(q) ||
    ext.sip_profile?.toLowerCase().includes(q)
  );
});



const handleGenerate = () => {
  const total = parseInt(formData.total_extensions || 0);
  if (!total || total <= 0) return;

  // Generate `total` random 6-digit numbers
  const exts = Array.from({ length: total }, () =>
    Math.floor(100000 + Math.random() * 900000) // 6-digit number
  );

  setGeneratedExtensions(exts);

  // 🔥 comma separated string
  setExtensionsText(exts.join(","));
};


const handleBulkSubmit = async () => {
  if (!bulkAction) return;

  const result = await Swal.fire({
    title: "Are you sure?",
    text: `Do you want to ${bulkAction} selected extensions?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes",
    cancelButtonText: "No",
  });

  if (!result.isConfirmed) return;

  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/bulk-extension-action.php`,
      {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          action: bulkAction,              // delete | active | inactive
          extensions: selectedbulkExtensions, // IDs array
        }),
      }
    );

    const data = await res.json();

    if (data.status === 1) {
      toast.success(data.message);
      setSelectedExtensions([]);
      setBulkAction("");
      loadExtensions();
    } else {
      toast.error(data.message || "Action failed");
    }
  } catch (err) {
    console.error(err);
    toast.error("Server error");
  }
};



const totalRecords = filteredExtensions.length;
const totalPages = Math.ceil(totalRecords / recordsPerPage);

const indexOfLast = currentPage * recordsPerPage;
const indexOfFirst = indexOfLast - recordsPerPage;

const currentExtensions = filteredExtensions.slice(
  indexOfFirst,
  indexOfLast
);







	return (
		<div className="p-2 bg-gray-50 min-h-screen">
		 <Toaster position="top-right" reverseOrder={false} />
			{/* Header */}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
  {/* Total */}
  {permissions && permissions["total extentions"] === true && (
  <div className="bg-white rounded-xl border p-4 flex justify-between items-center">
    <div>
      <p className="text-sm text-gray-500">Total Extensions</p>
      <p className="text-2xl font-semibold text-gray-800">
        {extensions.length}
      </p>
    </div>
    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
  </div>
  )}

  {/* Online */}
  {permissions && permissions["online extentions"] === true && (
  <div className="bg-white rounded-xl border p-4 flex justify-between items-center">
    <div>
      <p className="text-sm text-gray-500">Online</p>
      <p className="text-2xl font-semibold text-green-600">
        {extensions.filter(e => e.registered == true).length}
      </p>
    </div>
    <div className="w-3 h-3 rounded-full bg-green-500"></div>
  </div>
  )}

  {/* Offline */}
   {permissions && permissions["ofline extentions"] === true && (
  <div className="bg-white rounded-xl border p-4 flex justify-between items-center">
    <div>
      <p className="text-sm text-gray-500">Offline</p>
      <p className="text-2xl font-semibold text-red-500">
        {extensions.filter(e => e.registered ==false ).length}
      </p>
    </div>
    <div className="w-3 h-3 rounded-full bg-red-500"></div>
  </div>
  )}

  {/* Inactive */}
  {permissions && permissions["inactive extentions"] === true && (
  <div className="bg-white rounded-xl border p-4 flex justify-between items-center">
    <div>
      <p className="text-sm text-gray-500">Inactive</p>
      <p className="text-2xl font-semibold text-gray-600">
        {extensions.filter(e => e.extention_status == 0).length}
      </p>
    </div>
    <div className="w-3 h-3 rounded-full bg-gray-400"></div>
  </div>
  )}
</div>
<div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">

  {/* LEFT: Title */}
  <div>
    <h2 className="text-2xl font-semibold text-gray-800">
      Extension Management
    </h2>
    <p className="text-sm text-gray-600">
      Manage internal extensions and user settings
    </p>
  </div>

  

		{/* RIGHT: Actions */}
<div className="flex flex-wrap items-center justify-end gap-3 w-full lg:w-auto">

  {/* Bulk Action */}
  {selectedbulkExtensions.length > 0 && (
    <div className="flex items-center gap-2">
      <select
        value={bulkAction}
        onChange={(e) => setBulkAction(e.target.value)}
        className="border border-gray-300 rounded-lg px-3 py-2 text-sm
                   focus:ring-2 focus:ring-indigo-500"
      >
        <option value="">Select Action</option>
        <option value="delete">Delete</option>
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
      </select>

      <button
        onClick={handleBulkSubmit}
        disabled={!bulkAction}
        className="bg-indigo-600 hover:bg-indigo-700 text-white
                   px-4 py-2 rounded-lg text-sm disabled:opacity-50"
      >
        Submit
      </button>
    </div>
  )}

  {/* Search */}
  <input
    type="text"
    placeholder="Search extension / username / SIP..."
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    className="w-full sm:w-56 border border-gray-300 rounded-lg px-4 py-2 text-sm
               focus:ring-2 focus:ring-indigo-500 outline-none"
  />

  {/* SHOW 10 / 50 / 100 */}


  {/* Create Button */}
  {permissions && permissions["create extentions"] === true && (
    <button
      onClick={() => setShowAddModal(true)}
      className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700
                 text-white text-sm font-medium px-4 py-2 rounded-lg shadow"
    >
      <Plus className="w-4 h-4" />
      Create Extension
    </button>
  )}
</div>

</div>


			

			{/* Table */}
			<div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-x-auto">
			<div className="bg-white rounded-xl border overflow-hidden">
  <table className="w-full text-sm text-gray-700">
    <thead className="bg-gray-50">
      <tr className="text-left">
      <th className="py-3 px-4">
      {permissions && permissions["checkbox extentions"] === true && (
  <input
    type="checkbox"
    checked={
      selectedbulkExtensions.length > 0 &&
      selectedbulkExtensions.length === filteredExtensions.length
    }
    onChange={handleSelectAll}
  />
  )}
</th>

        <th className="py-3 px-4">Status</th>
        <th className="py-3 px-4">Extension</th>
        <th className="py-3 px-4">Username</th>
        <th className="py-3 px-4">Password</th>
        <th className="py-3 px-4">SIP Profile</th>
        <th className="py-3 px-4">Active</th>
        <th className="py-3 px-4">Created</th>
        <th className="py-3 px-4">Modified</th>
        <th className="py-3 px-4 text-center">Actions</th>
      </tr>
    </thead>

    <tbody>
      {currentExtensions.map((ext) => (

        <tr
          key={ext.extention_id}
          className="border-t hover:bg-gray-50 transition"
        >

        <td className="py-3 px-4">
        {permissions && permissions["checkbox extentions"] === true && (
  <input
    type="checkbox"
    checked={selectedbulkExtensions.includes(ext.extention_id)}
    onChange={() => handleSelectOne(ext.extention_id)}
  />
  )}
</td>

          {/* Status */}
          <td className="py-3 px-4">
            <span className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  ext.registered == true
                    ? "bg-green-500"
                    : "bg-red-500"
                }`}
              />


              <span className="text-sm">
                {ext.registered == true ? "Online" : "Offline"}
              </span>
            </span>
          </td>

          {/* Extension */}
          <td className="py-3 px-4 font-medium">
            {ext.extension_no}
          </td>

          {/* Username */}
          <td className="py-3 px-4">
            {ext.username}
          </td>

          {/* Password */}
          <td className="py-3 px-4 relative font-mono">
            {visiblePasswords[ext.extention_id]
              ? ext.sip_password
              : "••••••••"}

            <button
              onClick={() => togglePassword(ext.extention_id)}
              className="absolute  text-gray-400 hover:text-gray-600"
            >
              {visiblePasswords[ext.extention_id] ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </td>

          {/* SIP Profile */}
          <td className="py-3 px-4">
            <span className="px-3 py-1 text-xs rounded-full bg-gray-100">
              {ext.sip_profile}
            </span>
          </td>

          {/* Active */}
          <td className="py-3 px-4">
            <span
              className={`px-3 py-1 rounded-full text-xs font-medium ${
                ext.extention_status == "1"
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
             <span className="text-sm">
                {ext.extention_status == "1" ? "Active" : "Inactive"}
              </span>
            </span>
          </td>



          {/* Created */}
          <td className="py-3 px-4 text-gray-500">
            {ext.created_at}
          </td>

          {/* Modified */}
          <td className="py-3 px-4 text-gray-500">
            {ext.updated_at}
          </td>
  
          {/* Actions */}
          <td className="py-3 px-4">
            <div className="flex justify-center gap-2">
              {/* Copy */}
               {permissions && permissions["copy extentions"] === true && (
             <button
  type="button"
  onClick={() => handleCopyCredentials(ext)}
  className="p-2 bg-gray-100 hover:bg-gray-200 rounded-md"
  title="Copy Login Details"
>
  <Copy className="w-4 h-4 text-gray-600" />
</button>
)}


              {/* Edit */}
              {permissions && permissions["edit extentions"] === true && (
              <button
                onClick={() => handleEditClick(ext)}
                className="p-2 bg-blue-100 hover:bg-blue-200 rounded-md"
                title="Edit"
              >
                <Edit className="w-4 h-4 text-blue-600" />
              </button>
              )}

              {/* Delete */}
              {permissions && permissions["delete extentions"] === true && (
              <button
                onClick={() => handleDelete(ext.extension_no)}
                className="p-2 bg-red-100 hover:bg-red-200 rounded-md"
                title="Delete"
              >
                <Trash2 className="w-4 h-4 text-red-600" />
              </button>
              )}
            </div>
          </td>
        </tr>
      ))}
    </tbody>
  </table>

  {/* TABLE FOOTER */}
<div className="mt-4 px-4 py-4 flex flex-wrap items-center justify-between gap-4 bg-white rounded-lg">

  {/* LEFT: Showing info */}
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
      {totalRecords}
    </span>{" "}
    entries
  </div>

  {/* RIGHT: Show entries + Pagination (SAME LINE) */}
  <div className="flex items-center gap-6">

    {/* Show entries */}
    <div className="flex items-center gap-2 text-sm text-gray-700">
      <span>Show</span>

      <select
        value={recordsPerPage}
        onChange={(e) => {
          setRecordsPerPage(Number(e.target.value));
          setCurrentPage(1);
        }}
        className="border border-gray-300 rounded-md px-3 py-2 text-sm
                   focus:ring-2 focus:ring-indigo-500"
      >
        <option value={10}>10</option>
        <option value={50}>50</option>
        <option value={100}>100</option>
      </select>

      <span>entries</span>
    </div>

    {/* Pagination */}
    {totalPages > 1 && (
      <div className="flex items-center border border-gray-300 rounded-md overflow-hidden bg-white">

        <button
          onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
          disabled={currentPage === 1}
          className="px-4 py-2 text-sm font-medium text-gray-700
                     hover:bg-gray-100 border-r border-gray-300
                     disabled:bg-gray-50 disabled:text-gray-400"
        >
          Prev
        </button>

        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
          <button
            key={page}
            onClick={() => setCurrentPage(page)}
            className={`px-4 py-2 text-sm font-medium border-r border-gray-300
              ${
                currentPage === page
                  ? "bg-indigo-600 text-white"
                  : "bg-white text-gray-700 hover:bg-gray-100"
              }`}
          >
            {page}
          </button>
        ))}

        <button
          onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
          disabled={currentPage === totalPages}
          className="px-4 py-2 text-sm font-medium text-gray-700
                     hover:bg-gray-100 disabled:bg-gray-50 disabled:text-gray-400"
        >
          Next
        </button>

      </div>
    )}

  </div>
</div>



</div>


			</div>

			{/* === ADD EXTENSION MODAL === */}
			{showAddModal && (
				<Modal
					title="Create New Extension"
					onClose={() => setShowAddModal(false)}
				>

        {/* ===== Tabs ===== */}
<div className="flex gap-2 px-6 mb-4">
  <button
    type="button"
    onClick={() => setActiveTab("single")}
    className={`px-4 py-1.5 rounded-full text-sm ${
      activeTab === "single"
        ? "bg-indigo-600 text-white"
        : "bg-gray-100 text-gray-700"
    }`}
  >
    Single Extension
  </button>

  <button
    type="button"
    onClick={() => setActiveTab("bulk")}
    className={`px-4 py-1.5 rounded-full text-sm ${
      activeTab === "bulk"
        ? "bg-indigo-600 text-white"
        : "bg-gray-100 text-gray-700"
    }`}
  >
    Bulk Create
  </button>
</div>

					<p className="text-sm text-gray-500 mb-4">
						Add a new extension for voice communication
					</p>
          {activeTab === "single" && (
					<form className="flex flex-col h-[60vh]" onSubmit={handleaddsingleextention}>
  {/* ===== Scrollable Body ===== */}
  <div className="flex-1 overflow-y-auto px-6">

    {/* User */}
  <div className="mb-4">
  <label className="text-sm font-medium">User</label>

  <select
  name="user_id"
  value={newExtension.user_id}
  onChange={handleNewChange}
  className="w-full border rounded-lg p-2 text-sm"
>
  <option value="">Select user</option>
  {allusers.map((user) => (
    <option key={user.tenantsid} value={user.tenantsid}>
      {user.contactname}
    </option>
  ))}
</select>

</div>


    {/* Extension Number */}
    <div className="mb-4">
      <label className="text-sm font-medium">Extension Number</label>
     <input
  name="number"
  value={newExtension.number}
  onChange={handleNewChange}
  placeholder="e.g. 101"
  className="w-full border rounded-lg p-2 text-sm"
/>

    </div>

    {/* Username */}
    <div className="mb-4">
      <label className="text-sm font-medium">Username</label>
     <input
  name="name"
  value={newExtension.name}
  onChange={handleNewChange}
  placeholder="e.g. john.smith"
  className="w-full border rounded-lg p-2 text-sm"
/>

    </div>

    {/* Password */}
 <div className="mb-4">
  <label className="text-sm font-medium">Password</label>

  <div className="flex gap-2">
    <input
  type="text"
  name="password"
  placeholder="Enter password"
  value={newExtension.password}
  onChange={handleNewChange}
  className="flex-1 border rounded-lg p-2 text-sm"
/>


    <button
      type="button"
      onClick={generatePassword}
      className="px-4 border rounded-lg text-sm bg-gray-100 hover:bg-gray-200"
    >
      Generate
    </button>
  </div>
</div>



    {/* SIP Profile + Status */}
    <div className="grid grid-cols-2 gap-4 mb-4">
      <div>
        <label className="text-sm font-medium">SIP Profile</label>
       <select
  name="sip_profile"
  value={newExtension.sip_profile}
  onChange={handleNewChange}
  className="w-full border rounded-lg p-2 text-sm"
>
  <option value="Internal">Internal</option>
  <option value="External">External</option>
</select>

      </div>

      <div>
        <label className="text-sm font-medium">Status</label>
        <select
  name="status"
  value={newExtension.status}
  onChange={handleNewChange}
  className="w-full border rounded-lg p-2 text-sm"
>
  <option value="1">Active</option>
  <option value="0">Inactive</option>
</select>

      </div>
    </div>

  {/*
<div className="border rounded-lg p-3 space-y-3">
  <div className="flex items-center justify-between">
    <div className="flex items-center gap-2">
      📞 <span className="text-sm font-medium">Call Forwarding</span>
    </div>

    <input
      type="checkbox"
      className="toggle"
      checked={callForwarding}
      onChange={(e) => setCallForwarding(e.target.checked)}
    />
  </div>

  {callForwarding && (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      <select
        value={forwardExtension}
        onChange={(e) => setForwardExtension(e.target.value)}
        className="border rounded-lg p-2 text-sm"
      >
        <option value="">Select Extension</option>
        {allformextention.map((allextention) => (
          <option
            key={allextention.extention_id}
            value={allextention.extention_id}
          >
            {allextention.extension_no}
          </option>
        ))}
      </select>

      <select
        value={ringGroup}
        onChange={(e) => setRingGroup(e.target.value)}
        className="border rounded-lg p-2 text-sm"
      >
        <option value="">Select Ring Group</option>
        {allGroupRings.map((allrings) => (
          <option
            key={allrings.ringgroupid}
            value={allrings.ringgroupid}
          >
            {allrings.ring_group_name}
          </option>
        ))}
      </select>
    </div>
  )}
</div>
*/}

</div>


  {/* ===== Footer ===== */}
  <div className="border-t px-6 py-4 sticky bottom-0 bg-white">
    <button className="w-full bg-sky-500 hover:bg-sky-600 text-white py-2 rounded-lg">
      Create Extension
    </button>
  </div>
</form>
)}

 {activeTab === "bulk" && (         
<form onSubmit={handleBulkExtension} className="flex flex-col h-[60vh]">
  {/* Scroll Body */}
  <div className="flex-1 overflow-y-auto px-6">

    {/* User */}
    <div className="mb-4">
      <label className="text-sm font-medium">User</label>
      <select
        name="user_id"
        value={formData.user_id}
        onChange={handleChange}
        className="w-full border rounded-lg p-2 text-sm"
      >
        <option value="">Select user</option>
        {allusers.map((user) => (
          <option key={user.tenantsid} value={user.tenantsid}>
            {user.contactname}
          </option>
        ))}
      </select>
    </div>

    {/* Extension Range */}
  

  <div className="border rounded-lg p-4 mb-4">
  <h4 className="text-sm font-semibold mb-3">
    Extension Generation
  </h4>

  <input
    type="number"
    min="1"
    name="total_extensions"
    value={formData.total_extensions}
    onChange={handleChange}
    placeholder="How many extensions? (e.g. 5)"
    className="border rounded-lg p-2 text-sm w-full mb-3"
  />

  <button
    type="button"
    onClick={handleGenerate}
    className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700"
  >
    Generate Extensions
  </button>
</div>


{generatedExtensions.length > 0 && (
  <div className="border rounded-lg p-4 bg-gray-50">
    <label className="text-sm font-semibold mb-2 block">
      Extensions (comma separated)
    </label>

    <textarea
      rows={3}
      value={extensionsText}
      onChange={(e) => setExtensionsText(e.target.value)}
      placeholder="101,102,103"
      className="w-full border rounded-lg p-2 text-sm"
    />

    <p className="text-xs text-gray-500 mt-1">
      You can edit extensions manually if needed
    </p>
  </div>
)}




    {/* Password */}
    <div className="border rounded-lg p-4 mb-4">
      <h4 className="text-sm font-semibold mb-3">Password Configuration</h4>

      <label className="flex gap-2 text-sm mb-2">
        <input
          type="radio"
          checked={passwordType === "random"}
          onChange={() => setPasswordType("random")}
        />
        Random Password
      </label>

      <label className="flex gap-2 text-sm">
        <input
          type="radio"
          checked={passwordType === "fixed"}
          onChange={() => setPasswordType("fixed")}
        />
        Fixed Password
      </label>

      {passwordType === "fixed" && (
        <input
          type="password"
          value={fixedPassword}
          onChange={(e) => setFixedPassword(e.target.value)}
          placeholder="Enter fixed password"
          className="w-full border rounded-lg p-2 text-sm mt-3"
        />
      )}
    </div>

    {/* SIP + Status */}
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className="text-sm font-medium">SIP Profile</label>
        <select
          name="sip_profile"
          value={formData.sip_profile}
          onChange={handleChange}
          className="w-full border rounded-lg p-2 text-sm"
        >
          <option value="Internal">Internal</option>
        </select>
      </div>

      <div>
        <label className="text-sm font-medium">Status</label>
        <select
          name="status"
          value={formData.status}
          onChange={handleChange}
          className="w-full border rounded-lg p-2 text-sm"
        >
          <option value="1">Active</option>
          <option value="0">Inactive</option>
        </select>
      </div>
    </div>
  </div>

  {/* Footer */}
  <div className="border-t px-6 py-4 bg-white">
    <button
      type="submit"
      disabled={loading}
      className="w-full bg-sky-500 hover:bg-sky-600 text-white py-2 rounded-lg"
    >
      {loading ? "Generating..." : "Generate Extensions"}
    </button>
  </div>
</form>

)}


				</Modal>
			)}

			{/* === EDIT EXTENSION MODAL === */}
			{showEditModal && (
				<Modal title={`Edit Extension ${editExtension.number}`} onClose={() => setShowEditModal(false)}>
					<p className="text-sm text-gray-500 mb-4">
						Update extension settings and configuration
					</p>
					<form className="flex flex-col h-[60vh]" onSubmit={handleUpdateExtension}>
  <div className="flex-1 overflow-y-auto px-6">

    {/* User */}
    <div className="mb-4">
      <label className="text-sm font-medium">User</label>
      <select
        name="user_id"
        value={editExtension.user_id}
        onChange={handleEditChange}
        className="w-full border rounded-lg p-2 text-sm"
      >
        <option value="">Select user</option>
        {allusers.map((user) => (
          <option key={user.tenantsid} value={user.tenantsid}>
            {user.contactname}
          </option>
        ))}
      </select>
    </div>

    {/* Extension Number (LOCKED) */}
    <div className="mb-4">
      <label className="text-sm font-medium">Extension Number</label>
      <input
        value={editExtension.number}
        disabled
        className="w-full border rounded-lg p-2 text-sm bg-gray-100"
      />
    </div>

    {/* Username */}
    <div className="mb-4">
      <label className="text-sm font-medium">Username</label>
      <input
        name="name"
        value={editExtension.name}
        onChange={handleEditChange}
        className="w-full border rounded-lg p-2 text-sm"
      />
    </div>

    {/* Password */}
    <div className="mb-4">
      <label className="text-sm font-medium">Password</label>
      <input
        name="password"
        value={editExtension.password}
        onChange={handleEditChange}
        className="w-full border rounded-lg p-2 text-sm"
      />
    </div>

    {/* SIP + Status */}
    <div className="grid grid-cols-2 gap-4 mb-4">
      <div>
        <label className="text-sm font-medium">SIP Profile</label>
        <select
          name="sip_profile"
          value={editExtension.sip_profile}
          onChange={handleEditChange}
          className="w-full border rounded-lg p-2 text-sm"
        >
          <option value="Internal">Internal</option>
          <option value="External">External</option>
        </select>
      </div>

      <div>
        <label className="text-sm font-medium">Status</label>
        <select
          name="status"
          value={editExtension.status}
          onChange={handleEditChange}
          className="w-full border rounded-lg p-2 text-sm"
        >
          <option value="1">Active</option>
          <option value="0">Inactive</option>
        </select>
      </div>
    </div>

    {/*
<div className="border rounded-lg p-4 space-y-4 bg-gray-50">
  <div className="flex items-center justify-between">
    <span className="text-sm font-semibold flex items-center gap-2">
      📞 Call Forwarding
    </span>
    <input
      type="checkbox"
      checked={editCallForwarding}
      onChange={(e) => setEditCallForwarding(e.target.checked)}
      className="w-4 h-4 accent-indigo-600"
    />
  </div>

  {editCallForwarding && (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label className="text-sm mb-1 block">Forward to Extension</label>
        <select
          value={editForwardExtension}
          onChange={(e) => setEditForwardExtension(e.target.value)}
          className="w-full border rounded-lg px-3 py-2 text-sm"
        >
          <option value="">Select Extension</option>
          {allformextention.map((ex) => (
            <option key={ex.extention_id} value={ex.extention_id}>
              {ex.extension_no}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-sm mb-1 block">Ring Group</label>
        <select
          value={editRingGroup}
          onChange={(e) => setEditRingGroup(e.target.value)}
          className="w-full border rounded-lg px-3 py-2 text-sm"
        >
          <option value="">Select Ring Group</option>
          {allGroupRings.map((rg) => (
            <option key={rg.ringgroupid} value={rg.ringgroupid}>
              {rg.ring_group_name}
            </option>
          ))}
        </select>
      </div>
    </div>
  )}
</div>
*/}


  </div>

  {/* Footer */}
  <div className="border-t px-6 py-4 bg-white">
    <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg">
      Update Extension
    </button>
  </div>
</form>

				</Modal>
			)}

			{/* === BULK CREATE MODAL === */}
			{showBulkModal && (
				<Modal title="Bulk Create Extensions" onClose={() => setShowBulkModal(false)}>
					<p className="text-sm text-gray-500 mb-4">
						Create multiple extensions for a tenant at once
					</p>
					<form onSubmit={handleBulkCreate} className="space-y-4">
						<Input label="Number of Extensions" name="count"  value={bulkForm.count} onChange={handleBulkChange} />
						<Input label="Starting Number" name="starting" value={bulkForm.starting} onChange={handleBulkChange} />
						<Select label="Assign to Tenant" name="tenant" value={bulkForm.tenant} onChange={handleBulkChange} options={["Alpha", "Beta", "Gamma"]} />
						<div className="bg-blue-50 text-blue-700 text-sm p-3 rounded-md border border-blue-200">
							This will create {bulkForm.count} extensions starting from {bulkForm.starting}.
						</div>
						<button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg font-medium transition">
							Create {bulkForm.count} Extensions
						</button>
					</form>
				</Modal>
			)}
		</div>
	);
}

export default Extensions;

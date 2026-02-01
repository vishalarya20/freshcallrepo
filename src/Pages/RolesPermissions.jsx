import { useEffect, useState } from "react";
import { Plus, Trash2, Search, Shield, Users, Edit, UserCheck, X } from "lucide-react";
import Modal from "../Components/Modal";
import Input from "../Components/Input";
import Select from "../Components/Select";
import toast, { Toaster } from "react-hot-toast";

function RolesPermissions() {
  const [roles, setRoles] = useState([]);

  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [isEdit, setIsEdit] = useState(false);
 



  const [form, setForm] = useState({
    id: "",
    roleType: "Admin",
   
  });

  // Permission Groups Data Structure
  const permissionGroups = [
    { label: "Dashboard", perms: ["Dashboard All","Total Calls", "Unique Calls", "Received Calls", "Missed Calls", "Total Duration", "Weekly Call Analytics", "Calls by Destination", "Logged-in Extensions", "Active Calls", "Recent Call Detail Records", "Call Hangup Reason Details"] },
    { label: "Live Calls", perms: ["Live Calls All","View Live Calls", "Hangon to Calls"] },
    { label: "Calls Reports", perms: ["Report All","Report View All", "Report Recording","Report Export All", "Report Filter"] },
    { label: "User Management", perms: ["User Management All","View User", "Create User", "Edit User", "Delete User","Topup User","Copy User","Login User"] },
    { label: "Extensions", perms: ["Extensions All","View Extentions", "Create Extentions", "Edit Extentions", "Delete Extentions", "Total Extentions", "Online Extentions", "Ofline Extentions", "Inactive Extentions", "Copy Extentions","Checkbox Extentions"] },
    { label: "Ring Groups", perms: ["Ring Groups All","View Ring Groups", "Create Ring Groups", "Edit-Ring-Groups", "Delete-Ring-Groups","Checkbox Ring Groups"] },
    { label: "Number Calls", perms: ["Number Calls All","View Number Calls", "Create Number Calls", "Edit Number Calls", "Delete Number Calls","Import Number","Assign Number","Checkbox Number"] },
    { label: "Billing", perms: ["Billing All"] },
    { label: "Block Number", perms: ["Block Number All","View Block Number", "Create Block Number", "Edit Block Number", "Delete Block Number"] },
    { label: "Notifications", perms: ["Notifications All","View Notifications", "Create Notifications", "Mark all Notifications", "Delete Notifications", "Total Notifications", "Unread Notifications", "Critical Notifications", "High Priority Notifications"] },
    { label: "Finance & Logs", perms: ["Topup All","View Topup", "View Add Topup", "View Deduct Topup"] },
     { label: "Role & Permissions", perms: ["Roles All"] },
     { label: "IP Whiteblack List", perms: ["ALL IPWhitelist","ipblackwhitelist Create","ipblackwhitelist Edit","ipblackwhitelist Delete"] },

     { label: "Activity Log", perms: ["Activity All","View Activity", "Filter Activity", "Total Activity", "Today Activity","Activity Unique User","Activity Action Type","Activity CSV","Activity EXCEL"] },
    { label: "Rates,Providers & Trunk", perms: ["Rates All","View Calls Rate", "Create Calls Rate", "Edit Calls Rate", "Delete Calls Rate", "Total Calls Rate", "Active Calls Rate","Total Inbound Minutes","Average Inbound Rate","All Provider","Total Provider","Active Provider","Create Provider", "Edit Provider", "Delete Provider", "All Trunk", "Create Trunk", "Edit Trunk", "Delete Trunk"] },
    { label: "Header,Settings & Security", perms: ["View User Profile", "Profile Information", "Change password", "All Infrastructur eMonitoring" ,"Setting","Headlive","Headamount","HeadNotification"] }
  ];


 
const handleAddRole = () => {
  setIsEdit(false); // ensure it’s not in edit mode
  setForm({ id: "", roleType: "Admin" }); // reset form
  setSelectedPermissions([]); // clear permissions
  setShowModal(true); // open modal
};


const handleEditRole = async (role) => {
  setIsEdit(true);
  setForm({ id: role.id, roleType: role.role });
  setSelectedPermissions([]); // clear permissions first
  await loadRolePermissions(role.id); // load checked permissions
  setShowModal(true); // open modal after data loaded
};

  const toggleCategory = (permsArray) => {
    const allSelected = permsArray.every(p => selectedPermissions.includes(p));
    if (allSelected) {
      setSelectedPermissions(prev => prev.filter(p => !permsArray.includes(p)));
    } else {
      setSelectedPermissions(prev => [...new Set([...prev, ...permsArray])]);
    }
  };


  const loadRoles = async () => {
  setLoading(true);
  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/getroleslist.php`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-KEY": "nb@210209",
        },
      }
    );

    const data = await res.json();

    if (data.status === "success") {
      setRoles(data.roles || []);
    }
  } catch (err) {
    console.error(err);
    setRoles([]);
  } finally {
    setLoading(false);
  }
};

const normalize = (str) =>
  str
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

const loadRolePermissions = async (roleId) => {
  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/getroleslistindividual.php`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-KEY": "nb@210209",
        },
        body: JSON.stringify({ roleId }),
      }
    );

    const data = await res.json();

    if (data.status === "success" && data.roles?.length) {
      const role = data.roles[0];

      // 🔥 VERY IMPORTANT: space wala key handle karo
      const menuString =
        role["menu_name "] || role.menu_name || "";

      if (!menuString) {
        setSelectedPermissions([]);
        return;
      }

      const backendPerms = menuString
        .split(",")
        .map(p => p.toLowerCase().replace(/\s+/g, " ").trim());

      const matched = [];

      permissionGroups.forEach(group => {
        group.perms.forEach(p => {
          const normalized = p.toLowerCase().replace(/\s+/g, " ").trim();
          if (backendPerms.includes(normalized)) {
            matched.push(p); // frontend exact label
          }
        });
      });

      setSelectedPermissions(matched); // ✅ CHECKBOX AUTO CHECK
    }
  } catch (err) {
    console.error(err);
  }
};





useEffect(() => {
  loadRoles();
}, []);



const handlePermissionChange = (permLabel) => {
  setSelectedPermissions((prev) =>
    prev.includes(permLabel)
      ? prev.filter((item) => item !== permLabel)
      : [...prev, permLabel]
  );
};

const handleSubmit = async (e) => {
  e.preventDefault();

  if (!selectedPermissions.length) {
    toast.error("Please select at least one permission");
    return;
  }

  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/save_role_permissions.php`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-KEY": "nb@210209",
        },
        body: JSON.stringify({
         
          role_type: form.roleType,
          permissions: selectedPermissions, // 🔥 main part
        }),
      }
    );

    const data = await res.json();

  if (data.status === true) {
  toast.success(isEdit ? "Role updated successfully" : "Role created successfully");
  setShowModal(false);
  loadRoles();
} else {
  toast.error(data.message || "Update failed");
}

  } catch (error) {
    toast.error("Server error");
  }
};


const handleDeleteRole = async (roleId) => {
  if (!window.confirm("Are you sure you want to delete this role?")) return;

  try {
    const res = await fetch(`${import.meta.env.VITE_API_URL}/delete_role.php`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-KEY": "nb@210209",
      },
      body: JSON.stringify({ roleId }),
    });

    const data = await res.json();

    if (data.status == true) {
      toast.success(data.message);
      loadRoles(); // reload the roles table
    } else {
      toast.error(data.message || "Failed to delete role");
    }
  } catch (err) {
    console.error(err);
    toast.error("Server error while deleting role");
  }
};





  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // 🔍 Filter roles
const filteredRoles = roles.filter(role =>
  role.role.toLowerCase().includes(searchTerm.toLowerCase())
);
const [currentPage, setCurrentPage] = useState(1);
const [recordsPerPage, setRecordsPerPage] = useState(10);

// 📄 Pagination
const totalRecords = filteredRoles.length;
const totalPages = Math.ceil(totalRecords / recordsPerPage);

const indexOfFirstRecord = (currentPage - 1) * recordsPerPage;
const indexOfLastRecord = currentPage * recordsPerPage;

const paginatedRoles = filteredRoles.slice(
  indexOfFirstRecord,
  indexOfLastRecord
);

// 🔢 Only 5 page numbers
const getPaginationPages = () => {
  const pages = [];
  const maxVisible = 5;

  let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
  let end = start + maxVisible - 1;

  if (end > totalPages) {
    end = totalPages;
    start = Math.max(1, end - maxVisible + 1);
  }

  for (let i = start; i <= end; i++) pages.push(i);
  return pages;
};

const [rolesData, setRolesData] = useState({});

useEffect(() => {
  const token = localStorage.getItem("token") || "";
  const role  = localStorage.getItem("role")  || "";

  if (!token) return;

  fetch(`${import.meta.env.VITE_API_URL}/rolesSummary.php`, {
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
      if (json.status === 1) setRolesData(json.roles);
      else setRolesData({});
    })
    .catch(err => {
      console.error("Roles fetch error:", err);
      setRolesData({});
    });
}, []);


const rolesCards = [
  {
    title: "Total Roles",
    value: rolesData?.total_roles ?? 0,
    icon: <Shield className="text-blue-500" />,
  },
  {
    title: "Admin Roles",
    value: rolesData?.admin_roles ?? 0,
    icon: <Shield className="text-purple-500" />,
  },
  {
    title: "Reseller Roles",
    value: rolesData?.reseller_roles ?? 0,
    icon: <Users className="text-green-500" />,
  },
  {
    title: "User Roles",
    value: rolesData?.user_roles ?? 0,
    icon: <UserCheck className="text-orange-500" />,
  },
];




  return (
    <div className="p-6 bg-[#F8F9FA] min-h-screen font-sans">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Roles & Permissions Management</h2>
          <p className="text-sm text-gray-500">Create and manage roles with granular permissions.</p>
        </div>
       <button onClick={handleAddRole} className="flex items-center gap-2 bg-black hover:bg-gray-800 text-white text-sm font-medium px-4 py-2 rounded-lg shadow-md transition">
  <Plus className="w-4 h-4" /> Add Role
</button>

      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
  {rolesCards.map((card, idx) => (
    <SummaryCard
      key={idx}
      title={card.title}
      value={card.value}
      icon={card.icon}
    />
  ))}
</div>


      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 flex justify-between items-center">
  <div className="flex items-center gap-2 text-xs text-gray-500">
    Show
    <select
      value={recordsPerPage}
      onChange={(e) => {
        setRecordsPerPage(Number(e.target.value));
        setCurrentPage(1);
      }}
      className="border rounded-md px-2 py-1 text-xs"
    >
      <option value={10}>10</option>
      <option value={25}>25</option>
      <option value={50}>50</option>
    </select>
    entries
  </div>

  <div className="relative w-52">
    <Search className="absolute left-2 top-2.5 w-4 h-4 text-gray-400" />
    <input
      type="text"
      placeholder="Search role"
      value={searchTerm}
      onChange={(e) => {
        setSearchTerm(e.target.value);
        setCurrentPage(1);
      }}
      className="w-full pl-8 pr-3 py-1.5 text-xs border rounded-lg outline-none focus:ring-1 focus:ring-black"
    />
  </div>
</div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-600 font-medium border-b border-gray-200">
                <th className="py-4 px-6">Role Type</th>
                
                <th className="py-4 px-6 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {paginatedRoles.map((role) => (

                <tr key={role.id} className="hover:bg-gray-50 transition-colors">
                  <td className="py-4 px-6 font-medium text-gray-800">{role.role}</td>
                 
                  <td className="py-4 px-6 text-center">
                    <div className="flex justify-center gap-3">
          <button
  className="text-gray-600 hover:text-blue-600"
  onClick={() => handleEditRole(role)}
>
  <Edit className="w-4 h-4" />
</button>





                      {!role.system && (
  <button
    className="text-gray-400 hover:text-red-600"
    onClick={() => handleDeleteRole(role.id)}
  >
    <Trash2 className="w-4 h-4" />
  </button>
)}

                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex flex-col sm:flex-row justify-between items-center
                px-6 py-4 text-xs text-gray-600 border-t gap-3">

  {/* Showing text */}
  <div>
    {totalRecords === 0 ? (
      <>Showing 0 to 0 of 0 entries</>
    ) : (
      <>
        Showing {indexOfFirstRecord + 1} to{" "}
        {Math.min(indexOfLastRecord, totalRecords)} of{" "}
        {totalRecords} entries
      </>
    )}
  </div>

  {/* Pagination */}
  {totalPages > 1 && (
    <div className="flex items-center gap-1">
      <button
        disabled={currentPage === 1}
        onClick={() => setCurrentPage(p => p - 1)}
        className="px-2.5 py-1 border rounded disabled:opacity-40"
      >
        Prev
      </button>

      {getPaginationPages().map(page => (
        <button
          key={page}
          onClick={() => setCurrentPage(page)}
          className={`px-2.5 py-1 border rounded ${
            currentPage === page
              ? "bg-black text-white"
              : "hover:bg-gray-100"
          }`}
        >
          {page}
        </button>
      ))}

      <button
        disabled={currentPage === totalPages}
        onClick={() => setCurrentPage(p => p + 1)}
        className="px-2.5 py-1 border rounded disabled:opacity-40"
      >
        Next
      </button>
    </div>
  )}
</div>

        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <Modal onClose={() => setShowModal(false)}>

         <form
  onSubmit={handleSubmit}
  className="flex flex-col h-[80vh]"
>


       <div className="p-6 border-b border-gray-100 shrink-0">
  <h2 className="text-xl font-bold text-gray-800">
    {isEdit ? "Edit Role Permissions" : "Add New Role"}
  </h2>
  <p className="text-sm text-gray-500 mt-1">
    Define role details and assign permissions.
  </p>
</div>
<div className="flex-1 overflow-y-auto px-6 py-4 custom-scrollbar">


            <div className="grid grid-cols-2 gap-4">
              
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Role Type <span className="text-red-500">*</span></label>
               <select
  name="roleType"
  value={form.roleType}
  onChange={handleChange}
  className="w-full bg-[#F3F4F6] border-none rounded-lg p-2.5 text-sm outline-none"
>

                  <option value="Admin">Admin</option>
                  <option value="Reseller">Reseller</option>
                  <option value="User">User</option>
                </select>
              </div>
            </div>

           
           

            <div className="pt-2">
              <div className="flex justify-between items-center mb-4">
                <label className="text-sm font-bold text-gray-700">Permissions <span className="text-red-500">*</span></label>
                <span className="text-xs text-gray-400 font-medium">{selectedPermissions.length} selected</span>
              </div>

              <div className="space-y-5">
                {permissionGroups.map((group) => {
                  const selectedCount = group.perms.filter(p => selectedPermissions.includes(p)).length;
                  const isChecked = selectedCount === group.perms.length;
                  return (
                    <div key={group.label} className="border border-gray-100 rounded-xl overflow-hidden shadow-sm">
                      <CategoryHeader label={group.label} count={`${selectedCount}/${group.perms.length}`} isChecked={isChecked} onToggle={() => toggleCategory(group.perms)} />
                      <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 bg-white">
                        {group.perms.map(p => (
                          <PermissionItem key={p} label={p} isChecked={selectedPermissions.includes(p)} onToggle={() => handlePermissionChange(p)} />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
         
   </div>
         <div className="p-6 border-t border-gray-100 flex justify-end gap-3 bg-white shrink-0">
  <button
    type="button"
    onClick={() => setShowModal(false)}
    className="px-6 py-2 text-sm font-bold text-gray-600 hover:bg-gray-50 rounded-lg"
  >
    Cancel
  </button>

  <button
    type="submit"
    className="bg-black text-white px-6 py-2 rounded-lg font-bold"
  >
    {isEdit ? "Update Role" : "Add Role"}
  </button>
</div>

           </form>
        </Modal>
      )}
    </div>
  );
}

function SummaryCard({ title, value, icon }) {
  return (
    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex justify-between items-center">
      <div><p className="text-sm text-gray-500 font-medium">{title}</p><h3 className="text-2xl font-bold text-gray-800">{value}</h3></div>
      <div className="p-3 bg-gray-50 rounded-lg">{icon}</div>
    </div>
  );
}

function CategoryHeader({ label, count, isChecked, onToggle }) {
  return (
    <div className="flex items-center gap-2 bg-[#F9FAF9] px-4 py-3 border-b border-gray-100">
      <input type="checkbox" checked={isChecked} onChange={onToggle} className="w-4 h-4 accent-black rounded cursor-pointer" />
      <span className="text-sm font-bold text-gray-800">{label}</span>
      <span className="text-xs text-gray-400 font-normal">({count})</span>
    </div>
  );
}

function PermissionItem({ label, isChecked, onToggle }) {
  return (
    <div className="flex items-start gap-2">
      <input type="checkbox" checked={isChecked} onChange={onToggle} className="mt-1 w-4 h-4 accent-black rounded cursor-pointer" />
      <div>
        <p className="text-xs font-bold text-gray-800 leading-none">{label}</p>
        <p className="text-[10px] text-gray-400 mt-1">View or manage {label.toLowerCase()}</p>
      </div>
    </div>
  );
}

export default RolesPermissions;
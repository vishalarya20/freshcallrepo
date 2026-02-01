import { useEffect, useState } from "react";
import { Users, Plus, Edit2, Trash2 } from "lucide-react";
import Swal from "sweetalert2";
import toast, { Toaster } from "react-hot-toast";
import Modal from "../Components/Modal";
import Input from "../Components/Input";
import Select from "../Components/Select";
import MultiSelectCheckbox from "../Components/MultiSelectCheckbox";

function RingGroups() {
    const [extensions, setExtensions] = useState([]);
    const [groups, setGroups] = useState([]);
 const [allusers, setUser] = useState([]);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
const [currentPage, setCurrentPage] = useState(1);
const [recordsPerPage, setRecordsPerPage] = useState(10);


    const [form, setForm] = useState({
  name: "",
  user_id: "",
  strategy: "ringall",
  delay: 0,
  timeout: 30,
  recording: 1,
});

   
 const authHeaders = () => ({
  "Content-Type": "application/json",
  "X-API-KEY": "nb@210209",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

const [userExtensions, setUserExtensions] = useState([]);
const [selectedExtensions, setSelectedExtensions] = useState([]);
const [editUserExtensions, setEditUserExtensions] = useState([]);
const [editSelectedExtensions, setEditSelectedExtensions] = useState([]);


  const [editForm, setEditForm] = useState({
  ringgroupid: "",
  ring_group: "",
  user_id: "",
  strategy: "ringall",
  delay: 0,
  timeout: 30,
  recording: 1,
  members: [],
});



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


const handleChange = (e) => {
  const { name, value } = e.target;

  // allow only: a-z A-Z 0-9 _ -
  if (!/^[a-zA-Z0-9_-]*$/.test(value)) return;

  setForm((prev) => ({
    ...prev,
    [name]: value,
  }));
};



const [search, setSearch] = useState("");   // ✅ REQUIRED
    // Load Ring Groups
    const loadRingGroups = async () => {
        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/allringgrouplist.php`, {
                method: "POST",
                headers: authHeaders(),
                body: JSON.stringify({})
            });

            const data = await res.json();

            if ((data.success || data.status ==1) && data.allgrouprings) {
                setGroups(data.allgrouprings);
            }
        } catch (err) {
            console.error("Failed loading groups:", err);
        }
    };



const filteredGroups = groups.filter((group) =>
  `${group.group_name} ${group.strategy} ${group.extension} ${group.contactname}`
    .toLowerCase()
    .includes(search.toLowerCase())
);


const loadExtensionsByUser = async (user_id, selected = []) => {
  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/getextensionsbyuser.php`,
      {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ user_id }),
      }
    );

    const data = await res.json();

    if (data.status == 1 && Array.isArray(data.allextention)) {
      setEditUserExtensions(data.allextention);
      setEditSelectedExtensions(selected);
    } else {
      setEditUserExtensions([]);
    }
  } catch (err) {
    console.error(err);
    toast.error("Failed to load extensions");
  }
};

    // Load Extensions
    const loadExtensions = async () => {
        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/getallextentionapi.php`, {
                method: "POST",
                 headers: authHeaders(),
            });

            const data = await res.json();

            if (data.success && data.users) {
                const formatted = data.users.map(u => ({ extension: u.userid }));
                setExtensions(formatted);
            }
        } catch (err) {
            console.error("Extension Error:", err);
        }
    };

    useEffect(() => {
        loadExtensions();
        loadRingGroups();
    }, []);

    // ADD NEW GROUP
    const handleAddGroup = async (e) => {
  e.preventDefault();

  // ✅ VALIDATION
  if (!form.name.trim()) {
    toast.error("Group name is required");
    return;
  }

  if (!form.user_id) {
    toast.error("Please select a user");
    return;
  }

  if (selectedExtensions.length === 0) {
    toast.error("Please select at least one extension");
    return;
  }

  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/ringgroupccreate.php`,
      {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          ring_group: form.name,
          user_id: form.user_id,
          members: selectedExtensions,
          strategy: form.strategy,
          delay: Number(form.delay),
          timeout: Number(form.timeout),
          recording: form.recording,
        }),
      }
    );

    const data = await res.json();

    if (data.success==true) {
      toast.success(data.message);

      // ✅ CLOSE MODAL
      setShowAddModal(false);

      // ✅ REFRESH LIST
      loadRingGroups();

      // ✅ RESET FORM
      setForm({
        name: "",
        user_id: "",
        strategy: "ringall",
        delay: 0,
        timeout: 30,
        recording: 1,
      });

      setSelectedExtensions([]);
      setUserExtensions([]);
    } else {
      toast.error(data.message || "Failed to create ring group");
    }
  } catch (err) {
    console.error("Create Ring Group Error:", err);
    toast.error("Server error");
  }
};

 const handleUserChange = async (e) => {
  const user_id = e.target.value;

  setForm((prev) => ({ ...prev, user_id: user_id }));
  setSelectedExtensions([]);
  setUserExtensions([]);

  if (!user_id) return;

  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/getextensionsbyuser.php`,
      {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ user_id: user_id }),
      }
    );

    const data = await res.json();

    if (data.status == 1 && Array.isArray(data.allextention)) {
      setUserExtensions(data.allextention);
    } else {
      setUserExtensions([]);
    }
  } catch (err) {
    console.error(err);
    toast.error("Failed to load extensions");
  }
};



    // DELETE GROUP
    const handleDelete = async (ringGroupName,groupid) => {
        const result = await Swal.fire({
            title: "Are you sure?",
            text: `Delete Ring Group: ${ringGroupName}?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, Delete!",
            cancelButtonText: "Cancel"
        });

        if (!result.isConfirmed) return;

        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/ringgroup_delete.php`, {
                method: "POST",
                 headers: authHeaders(),
                body: JSON.stringify({ groupid: groupid })
            });

            const data = await res.json();

            if (data.status==true) {
                toast.success(data.message);
                loadRingGroups();
            } else {
                toast.error(data.message);
            }

        } catch (err) {
            console.error(err);
            toast.error("Server Error");
        }
    };

const handleEditClick = async (groupid) => {
  const group = groups.find(
    (g) => g.id === groupid
  );
  if (!group) return;

  const memberArray =
    typeof group.extension === "string"
      ? group.extension.split(",").map((m) => m.trim())
      : [];

  setEditForm({
    ringgroupid: group.id, // ✅ ID SET
    ring_group: group.group_name,
    user_id: group.user_id,
    strategy: group.strategy,
    delay: Number(group.delay),
    timeout: Number(group.timeout),
    recording: Number(group.recording),
    members: memberArray,
  });

  setEditSelectedExtensions(memberArray);

  await loadExtensionsByUser(group.user_id, memberArray);

  setShowEditModal(true);
};







const handleEditChange = (e) => {
    setEditForm({
        ...editForm,
        [e.target.name]: e.target.value
    });
};



    // UPDATE
  const handleUpdateGroup = async (e) => {
  e.preventDefault();

  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/updategroupring.php`,
      {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          ringgroupid: editForm.ringgroupid, // ✅ PASS ID
          ring_group: editForm.ring_group,
          user_id: editForm.user_id,
          members: editSelectedExtensions,
          strategy: editForm.strategy,
          delay: editForm.delay,
          timeout: editForm.timeout,
          recording: editForm.recording,
        }),
      }
    );

    const data = await res.json();

    if (data.status==true) {
      toast.success(data.message);
      setShowEditModal(false);
      loadRingGroups();
    } else {
      toast.error(data.message);
    }
  } catch (err) {
    toast.error("Server Error");
  }
};

const [selectedbulkGroupRings, setSelectedbulkGroupRings] = useState([]);
const [bulkAction, setBulkAction] = useState("");

const handleSelectOne = (id) => {
  setSelectedbulkGroupRings((prev) =>
    prev.includes(id)
      ? prev.filter((x) => x !== id)
      : [...prev, id]
  );
};


const handleSelectAll = (e) => {
  if (e.target.checked) {
    setSelectedbulkGroupRings(filteredGroups.map((e) => e.id));
  } else {
    setSelectedbulkGroupRings([]);
  }
};


const handleBulkSubmit = async () => {
  if (!bulkAction) return;

  const result = await Swal.fire({
    title: "Are you sure?",
    text: `Do you want to ${bulkAction} selected Group Rings?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes",
    cancelButtonText: "No",
  });

  if (!result.isConfirmed) return;

  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/bulk-grouprings-action.php`,
      {
        method: "POST",
        headers: {
          ...authHeaders(),
          "Content-Type": "application/json", // ✅ IMPORTANT
        },
        body: JSON.stringify({
          action: bulkAction,                // ✅ THIS WAS MISSING
          groupids: selectedbulkGroupRings,
        }),
      }
    );

    const data = await res.json();

    if (data.status === true) {
      toast.success(data.message);
      setSelectedbulkGroupRings([]);
      setBulkAction("");
      loadRingGroups();
    } else {
      toast.error(data.message || "Action failed");
    }
  } catch (err) {
    console.error(err);
    toast.error("Server error");
  }
};


const totalRecords = filteredGroups.length;
const totalPages = Math.ceil(totalRecords / recordsPerPage);

const indexOfLast = currentPage * recordsPerPage;
const indexOfFirst = indexOfLast - recordsPerPage;

const currentGroups = filteredGroups.slice(
  indexOfFirst,
  indexOfLast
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
        <div className="p-2 bg-gray-50 min-h-screen">
            <Toaster position="top-right" />
{/* HEADER */}
<div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-6">

  {/* LEFT TITLE */}
  <h2 className="text-2xl font-semibold">Ring Groups</h2>

  {/* RIGHT ACTIONS */}
  <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">

    {/* Bulk Action */}
    {selectedbulkGroupRings.length > 0 && (
      <div className="flex items-center gap-2">
        <select
          value={bulkAction}
          onChange={(e) => setBulkAction(e.target.value)}
          className="border rounded-lg px-3 py-2 text-sm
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
      placeholder="Search ring group / extension / user..."
      value={search}
      onChange={(e) => {
        setSearch(e.target.value);
        setCurrentPage(1);
      }}
      className="w-full sm:w-64 border border-gray-300 rounded-lg
                 px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
    />

   

    {/* Create Button */}
    {permissions && permissions["create ring groups"] == true && (
    <button
      onClick={() => setShowAddModal(true)}
      className="bg-indigo-600 hover:bg-indigo-700 text-white
                 px-4 py-2 rounded-lg flex items-center gap-2"
    >
      <Plus className="w-4 h-4" />
      Create Ring Group
    </button>
    )}

  </div>
</div>


            {/* TABLE */}
            <div className="bg-white rounded-xl shadow border overflow-x-auto">
  <table className="w-full text-sm">
    <thead>
      <tr className="border-b text-gray-600">
       <th className="py-3 px-4">
       {permissions && permissions["checkbox ring groups"] == true && (
  <input
    type="checkbox"
    checked={
      selectedbulkGroupRings.length > 0 &&
      selectedbulkGroupRings.length === filteredGroups.length
    }
    onChange={handleSelectAll}
  />
  )}
</th>
        <th className="py-3 px-4 text-left">Name</th>
        <th className="py-3 px-4">Strategy</th>
        <th className="py-3 px-4">Delay (s)</th>
        <th className="py-3 px-4">Timeout (s)</th>
        <th className="py-3 px-4">Extensions</th>
        <th className="py-3 px-4">Assigned User</th>
        <th className="py-3 px-4">Recording</th>
        <th className="py-3 px-4">Created</th>
        <th className="py-3 px-4 text-center">Actions</th>
      </tr>
    </thead>

    <tbody>
 {currentGroups.map((group, idx) => {

    const members =
      typeof group.extension === "string"
        ? group.extension.split(",")
        : [];

    return (
      <tr key={idx} className="border-b hover:bg-gray-50 transition">
        <td className="py-3 px-4">
        {permissions && permissions["checkbox ring groups"] == true && (
  <input
    type="checkbox"
    checked={selectedbulkGroupRings.includes(group.id)}
    onChange={() => handleSelectOne(group.id)}
  />
  )}
</td>

        {/* NAME */}
        <td className="py-3 px-4 font-medium text-gray-800">
          {group.group_name}
        </td>

        {/* STRATEGY */}
        <td className="py-3 px-4">
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold text-white ${
              group.strategy === "ringall"
                ? "bg-blue-500"
                : group.strategy === "roundrobin"
                ? "bg-green-500"
                : "bg-indigo-500"
            }`}
          >
            {group.strategy}
          </span>
        </td>

        {/* DELAY */}
        <td className="py-3 px-4 text-center">
          {group.delay}s
        </td>

        {/* TIMEOUT */}
        <td className="py-3 px-4 text-center">
          {group.timeout}s
        </td>

        {/* EXTENSIONS */}
        <td className="py-3 px-4">
          <div className="flex flex-wrap gap-1">
            {members.map((m, i) => (
              <span
                key={i}
                className="px-2 py-1 border rounded text-xs bg-gray-50"
              >
                {m.trim()}
              </span>
            ))}
          </div>
        </td>

         <td className="py-3 px-4 text-center">
          {group.contactname}
        </td>

        {/* RECORDING */}
       

        <td className="py-3 px-4">
  {group.recording == 1 ? (
    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
      Enabled
    </span>
  ) : (
    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
      No
    </span>
  )}
</td>


        {/* CREATED */}
        <td className="py-3 px-4 text-gray-500 text-sm">
          {group.created_at}
        </td>

        {/* ACTIONS */}
        <td className="py-3 px-4">
          <div className="flex justify-center gap-2">
           {permissions && permissions["edit-ring-groups"] == true && (
            <button
              onClick={() => handleEditClick(group.id)}
              className="p-2 bg-gray-100 hover:bg-gray-200 rounded"
            >
              <Edit2 className="w-4 h-4 text-gray-700" />
            </button>
             )}

            {permissions && permissions["delete-ring-groups"] == true && (

            <button
              onClick={() => handleDelete(group.group_name,group.id)}
              className="p-2 bg-red-100 hover:bg-red-200 rounded"
            >
              <Trash2 className="w-4 h-4 text-red-600" />
            </button>
            )}
          </div>
        </td>

      </tr>
    );
  })}
</tbody>

  </table>

{/* STANDARD TABLE FOOTER */}
<div className="mt-4 px-4 py-4 flex flex-wrap items-center justify-between gap-4 bg-white rounded-lg">

  {/* LEFT: Showing info */}
  <div className="text-sm text-gray-700 whitespace-nowrap">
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

  {/* RIGHT: Show entries + Pagination */}
  <div className="flex items-center gap-6">

    {/* Show entries */}
    <div className="flex items-center gap-2 text-sm text-gray-700 whitespace-nowrap">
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

        {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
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


            {/* ADD MODAL */}
            {showAddModal && (
  <Modal title="Create Ring Group" onClose={() => setShowAddModal(false)}>

    <div className="relative max-h-[80vh] overflow-y-auto pr-1">

      

      <form onSubmit={handleAddGroup} className="space-y-5 mt-4">

        {/* Group Name */}
      <Input
  label="Group Name"
  name="name"
  placeholder="e.g. SalesTeam"
  value={form.name}
  onKeyDown={(e) => {
    if (e.key === " ") e.preventDefault();
  }}
  onChange={handleChange}
/>



        {/* User */}
        <div>
          <label className="text-sm font-medium">User</label>
          <select
            name="user_id"
            value={form.user_id}
            onChange={handleUserChange}
            className="w-full border rounded-lg p-2 text-sm"
          >
            <option value="">Select user</option>
            {allusers.map((u) => (
              <option key={u.tenantsid} value={u.tenantsid}>
                {u.contactname}
              </option>
            ))}
          </select>
        </div>

        {/* Ring Strategy */}
        <Select
          label="Ring Strategy"
          name="strategy"
          value={form.strategy}
          onChange={handleChange}
          options={["ringall", "roundrobin"]}
        />

        {/* Delay + Timeout */}
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Delay (seconds)"
            name="delay"
            type="number"
            value={form.delay}
            onChange={handleChange}
          />
          <Input
            label="Timeout (seconds)"
            name="timeout"
            type="number"
            value={form.timeout}
            onChange={handleChange}
          />
        </div>

        {/* Call Recording */}
        <div className="flex items-center justify-between border rounded-lg p-3">
          <span className="text-sm font-medium">🎙 Call Recording</span>
          <input
            type="checkbox"
            checked={form.recording === 1}
            onChange={(e) =>
              setForm({ ...form, recording: e.target.checked ? 1 : 0 })
            }
          />
        </div>

        {/* Extensions */}
        <div className="border rounded-lg p-4">
          <p className="text-sm font-medium mb-2">Select Extensions</p>

          {!form.user_id && (
            <div className="text-gray-400 text-sm text-center py-6">
              Please select a user first
            </div>
          )}

          {form.user_id && userExtensions.length === 0 && (
            <div className="text-gray-400 text-sm text-center py-6">
              No extensions found
            </div>
          )}

         {form.user_id && userExtensions.length > 0 && (
  <div className="grid grid-cols-2 gap-2">
    {userExtensions.map((ext) => (
      <label
        key={`${ext.extension_no}-${form.user_id}`}
        className="flex items-center gap-2 border rounded p-2 cursor-pointer"
      >
        <input
          type="checkbox"
          checked={selectedExtensions.includes(ext.extension_no)}
          onChange={(e) => {
            const id = ext.extension_no;

            setSelectedExtensions((prev) =>
              e.target.checked
                ? [...prev, id]
                : prev.filter((x) => x !== id)
            );
          }}
        />
        {ext.extension_no}
      </label>
    ))}
  </div>
)}

        </div>

        {/* ACTION BUTTONS */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => setShowAddModal(false)}
            className="w-1/2 border border-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-100"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="w-1/2 bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg"
          >
            Create Ring Group
          </button>
        </div>

      </form>
    </div>

  </Modal>
)}


{showEditModal && (
  <Modal
    title="Update Ring Group"
    onClose={() => setShowEditModal(false)}
  ><div className="relative max-h-[80vh] overflow-y-auto pr-1">
    <form onSubmit={handleUpdateGroup} className="space-y-5 mt-4">

      {/* Group Name */}
      <Input
        label="Group Name"
        value={editForm.ring_group}
         onKeyDown={(e) => {
    if (e.key === " ") e.preventDefault();
  }}
      />

      {/* User */}
      <div>
        <label className="text-sm font-medium">User</label>
        <select
          value={editForm.user_id}
          onChange={async (e) => {
            const uid = e.target.value;

            setEditForm({ ...editForm, user_id: uid });
            setEditSelectedExtensions([]);

            await loadExtensionsByUser(uid, []);
          }}
          className="w-full border rounded-lg p-2 text-sm"
        >
          <option value="">Select user</option>
          {allusers.map((u) => (
            <option key={u.tenantsid} value={u.tenantsid}>
              {u.contactname}
            </option>
          ))}
        </select>
      </div>

      {/* Strategy */}
      <Select
        label="Ring Strategy"
        name="strategy"
        value={editForm.strategy}
        onChange={(e) =>
          setEditForm({ ...editForm, strategy: e.target.value })
        }
        options={["ringall", "roundrobin"]}
      />

      {/* Delay + Timeout */}
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Delay (seconds)"
          type="number"
          value={editForm.delay}
          onChange={(e) =>
            setEditForm({ ...editForm, delay: e.target.value })
          }
        />
        <Input
          label="Timeout (seconds)"
          type="number"
          value={editForm.timeout}
          onChange={(e) =>
            setEditForm({ ...editForm, timeout: e.target.value })
          }
        />
      </div>

        {/* Call Recording */}
        <div className="flex items-center justify-between border rounded-lg p-3">
          <span className="text-sm font-medium">🎙 Call Recording</span>
          <input
            type="checkbox"
            checked={editForm.recording === 1}
            onChange={(e) =>
              setEditForm({ ...editForm, recording: e.target.checked ? 1 : 0 })
            }
          />
        </div>

      {/* Extensions */}
      <div className="border rounded-lg p-4">
        <p className="text-sm font-medium mb-2">
          Select Extensions
        </p>

        <div className="grid grid-cols-2 gap-2">
          {editUserExtensions.map((ext) => (
            <label
              key={ext.extension_no}
              className="flex items-center gap-2 border rounded p-2 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={editSelectedExtensions.includes(
                  ext.extension_no
                )}
                onChange={(e) => {
                  const id = ext.extension_no;
                  setEditSelectedExtensions((prev) =>
                    e.target.checked
                      ? [...prev, id]
                      : prev.filter((x) => x !== id)
                  );
                }}
              />
              {ext.extension_no}
            </label>
          ))}
        </div>
      </div>

      {/* Buttons */}
      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={() => setShowEditModal(false)}
          className="w-1/2 border py-2 rounded-lg"
        >
          Cancel
        </button>

        <button
          type="submit"
          className="w-1/2 bg-indigo-600 text-white py-2 rounded-lg"
        >
          Update Ring Group
        </button>
      </div>

    </form>
    </div>
  </Modal>
)}

        </div>
    );
}

export default RingGroups;

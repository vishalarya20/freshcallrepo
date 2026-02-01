import { useEffect ,useState } from "react";
import { Plus, Trash2, Search } from "lucide-react";
import Modal from "../Components/Modal";
import Input from "../Components/Input";
import Select from "../Components/Select";
import Swal from "sweetalert2";
import toast, { Toaster } from "react-hot-toast";
function BlockNumbers() {
  const [blockedNumbers, setBlockedNumbers] = useState([]);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState("");
const [currentPage, setCurrentPage] = useState(1);
const [recordsPerPage, setRecordsPerPage] = useState(10);

const authHeaders = () => ({
  "Content-Type": "application/json",
  "X-API-KEY": "nb@210209",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});


const loadBlockNumber = async () => {
  setLoading(true);

  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/getblocknumberlist.php`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-KEY": "nb@210209",
           Authorization: `Bearer ${localStorage.getItem("token")}`,
        }
      }
    );

    const data = await res.json();
   

  if (data.status === 'success') {
  setBlockedNumbers(data.blacklist || []);
}





  } catch (error) {
    console.log("CORS/Error:", error);
    toast.error("Failed to load data");
  }

  setLoading(false);
};

useEffect(() => {
  loadBlockNumber();
}, []);





    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({
  number: "",
  reason: "",
  blockType: "Permanent",
});


   const handleChange = (e) => {
  setForm({ ...form, [e.target.name]: e.target.value });
};


const handleAddBlocked = async (e) => {
  e.preventDefault();

  if (!form.number || !form.reason || !form.blockType) {
    toast.error("Please fill all required fields");
    return;
  }

  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/blocknumberadd.php`,
      {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          phone: form.number,
          reason: form.reason,
          block_type: form.blockType,
        }),
      }
    );

    const data = await res.json();

    if (data.status==true) {
      toast.success(data.message);

      setBlockedNumbers((prev) => [
        ...prev,
        {
          phone: form.number,
          reason: form.reason,
          addedBy: "Admin",
          dateAdded: new Date().toISOString(),
          expiry: "Never",
        },
      ]);

      setShowModal(false);
      setForm({
        number: "",
        reason: "Spam",
        blockType: "Permanent",
      });
    } else {
      toast.error(data.message || "Failed to block number");
    }
  } catch (err) {
    console.error("Add Error:", err);
    toast.error("Server Error");
  }
};




   const handleDelete = async (phone) => {

  if (!window.confirm("Unblock this number?")) return;

  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/blocknumberdelete.php`,
      {
        method: "POST",
        headers: {
          ...authHeaders(),
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          phone: phone
        })
      }
    );

    const data = await res.json();
    console.log("Delete API Response:", data);

    if (data.status == true) {
      toast.success(data.message);
      loadBlockNumber();
    } else {
      toast.error(data.message || "Failed to delete number");
    }

  } catch (err) {
    console.error("Delete Error:", err);
    toast.error("API error: Failed to delete number");
  }
};

const filteredBlockedNumbers = blockedNumbers.filter((item) =>
  `${item.phone} ${item.reason} ${item.blocktype}`
    .toLowerCase()
    .includes(search.toLowerCase())
);


const indexOfLastRecord = currentPage * recordsPerPage;
const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;

const currentBlockedNumbers = filteredBlockedNumbers.slice(
  indexOfFirstRecord,
  indexOfLastRecord
);

const totalPages = Math.ceil(
  filteredBlockedNumbers.length / recordsPerPage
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
         <Toaster position="top-right" reverseOrder={false} />
            {/* Header */}
      {/* HEADER + SEARCH + DROPDOWN + BUTTON (ONE LINE) */}
<div className="bg-white rounded-xl shadow border border-gray-100 p-4 mb-6">
  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">

    {/* LEFT: Title */}
    <div>
      <h2 className="text-xl font-semibold text-gray-800">
        Block Number
      </h2>
      <p className="text-sm text-gray-600">
        Manage blocked numbers and spam control
      </p>
    </div>

    {/* RIGHT: Actions */}
    <div className="flex flex-wrap items-center justify-end gap-3 w-full lg:w-auto">

      {/* Search */}
      <div className="flex items-center gap-2 border rounded-lg px-3 py-2 bg-gray-50 w-full sm:w-64">
        <Search className="w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search blocked numbers..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          className="bg-transparent outline-none text-sm w-full"
        />
      </div>

     

      {/* Add Button */}
      {permissions && permissions["create block number"] == true && (
      <button
        onClick={() => setShowModal(true)}
        className="flex items-center gap-2 bg-red-600 hover:bg-red-700
                   text-white text-sm font-medium px-4 py-2 rounded-lg shadow"
      >
        <Plus className="w-4 h-4" />
        Block Number
      </button>
      )}

    </div>
  </div>
</div>



            {/* Table */}
            <div className="bg-white rounded-xl shadow-lg hover:shadow-sm border border-gray-100 overflow-x-auto">
                <table className="w-full text-sm text-gray-700">
  <thead>
    <tr className="text-left bg-gray-50 text-gray-700">
      <th className="py-3 px-4">Phone Number</th>
      <th className="py-3 px-4">Reason</th>
      <th className="py-3 px-4">Block Type</th>
      <th className="py-3 px-4">Added By</th>
      <th className="py-3 px-4">Date Added</th>
     
      <th className="py-3 px-4 text-center">Actions</th>
    </tr>
  </thead>

  <tbody>
    {currentBlockedNumbers.length > 0 ? (
     currentBlockedNumbers.map((item, idx) => (

        <tr
          key={idx}
          className="border-b border-gray-100 hover:bg-gray-50 transition"
        >
          <td className="py-2 px-4">{item.phone}</td>
          <td className="py-2 px-4">{item.reason}</td>
           <td className="py-2 px-4">{item.blocktype}</td>
          <td className="py-2 px-4">Admin</td> {/* API me addedBy nahi hai */}
          <td className="py-2 px-4">{item.created_at}</td>
         
          <td className="py-2 px-4 text-center">
          {permissions && permissions["delete block number"] == true && (
            <button
              onClick={() => handleDelete(item.phone)}
              className="flex items-center gap-1 justify-center px-3 py-1 bg-red-100 text-red-600 hover:bg-red-200 text-xs font-medium rounded-md transition"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
            )}
          </td>
        </tr>
      ))
    ) : (
      <tr>
        <td colSpan="6" className="text-center py-6 text-gray-500">
          No blocked numbers
        </td>
      </tr>
    )}
  </tbody>
</table>

 {/* STANDARD TABLE FOOTER */}
<div className="mt-4 px-4 py-4 flex flex-wrap items-center justify-between gap-4 bg-white rounded-lg">

  {/* LEFT: Showing info */}
  <div className="text-sm text-gray-700 whitespace-nowrap">
    Showing{" "}
    <span className="font-semibold text-gray-900">
      {filteredBlockedNumbers.length === 0
        ? 0
        : indexOfFirstRecord + 1}
    </span>{" "}
    to{" "}
    <span className="font-semibold text-gray-900">
      {Math.min(indexOfLastRecord, filteredBlockedNumbers.length)}
    </span>{" "}
    of{" "}
    <span className="font-semibold text-gray-900">
      {filteredBlockedNumbers.length}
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
          disabled={currentPage === 1}
          onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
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
          disabled={currentPage === totalPages}
          onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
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

            {/* Add Block Modal */}
            {showModal && (
                <Modal
                    title="Block Phone Number"
                    onClose={() => setShowModal(false)}
                >
                    <p className="text-sm text-gray-500 mb-4">
                        Block a phone number from making calls to your system
                    </p>

                   <form onSubmit={handleAddBlocked} className="space-y-6">
  {/* Phone Number Input */}
  <div className="space-y-1.5">
    <label className="block text-sm font-semibold text-gray-700">
      Phone Number
    </label>
    <Input
      name="number"
      value={form.number}
      onChange={handleChange}
      placeholder="+1 555-123-4567"
      className="w-full border-gray-300 rounded-md focus:ring-sky-400 focus:border-sky-400"
    />
  </div>

  {/* Reason Textarea - Matches the larger box in screenshot */}
  <div className="space-y-1.5">
    <label className="block text-sm font-semibold text-gray-700">
      Reason
    </label>
    <textarea
      name="reason"
      rows={3}
      value={form.reason}
      onChange={handleChange}
      placeholder="Spam calls, harassment, etc."
      className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-sky-400 focus:border-sky-400 outline-none transition"
    />
  </div>

  {/* Block Type Select */}
  <div className="space-y-1.5">
    <label className="block text-sm font-semibold text-gray-700">
      Block Type
    </label>
  <Select
  name="blockType"
  value={form.blockType}
  onChange={handleChange}
  options={["Permanent", "Temporary"]}
/>

  </div>

  {/* Action Buttons */}
  <div className="flex justify-end space-x-3 pt-2">
   
    <button
      type="submit"
      className="px-6 py-2 bg-[#70d8f4] hover:bg-[#5bc8e4] text-white rounded-md font-medium transition"
    >
      Block Number
    </button>
  </div>
</form>

                </Modal>
            )}
        </div>
    );
}

export default BlockNumbers;

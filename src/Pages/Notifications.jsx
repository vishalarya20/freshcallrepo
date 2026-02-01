import { useEffect ,useState } from "react";
import { 
    Eye, Trash2, Plus, CheckCircle, AlertCircle, Info, X,Bell, ChevronRight 
} from "lucide-react";
import Swal from "sweetalert2";
import toast, { Toaster } from "react-hot-toast";
const Notifications = () => {
    // Modals state
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [selectedNotice, setSelectedNotice] = useState(null);
      

      const authHeaders = () => ({
  "Content-Type": "application/json",
  "X-API-KEY": "nb@210209",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});


     const [noticeForm, setNoticeForm] = useState({
  title: "",
  message: "",
  type: "Info",
  priority: "Low",
  send_to: "All",
});

const handleNoticeChange = (e) => {
  setNoticeForm({ ...noticeForm, [e.target.name]: e.target.value });
};


const [notices, setNotices] = useState([]);
const [stats, setStats] = useState({
  total: 0,
  unread: 0,
  critical: 0,
  high: 0,
});
const [loading, setLoading] = useState(false);


const loadNotices = async () => {
  setLoading(true);
  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/getnotices.php`,
      {
        headers: {
           "Content-Type": "application/json",
  "X-API-KEY": "nb@210209",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    const data = await res.json();

   if (data.status === true) {

      setNotices(data.data || []);
      setStats(data.stats || {});
    }
  } catch (e) {
    toast.error("Failed to load notices");
  }
  setLoading(false);
};

useEffect(() => {
  loadNotices();
}, []);


const handleCreateNotice = async (e) => {
  e.preventDefault();

  if (!noticeForm.title || !noticeForm.message) {
    alert("Title and message required");
    return;
  }

  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/createnotice.php`,
      {
        method: "POST",
       headers: authHeaders(),
        body: JSON.stringify(noticeForm),
      }
    );

    const data = await res.json();

    if (data.status==1) {
      toast.success(data.message);
      loadNotices();
      setIsCreateModalOpen(false);
      setNoticeForm({
        title: "",
        message: "",
        type: "Info",
        priority: "Low",
        send_to: "All",
      });
    } else {
       toast.success(data.message);
    }
  } catch (err) {
   
     toast.success("Server error");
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

   
   const statsUI = [
  ...(permissions?.["total notifications"]
    ? [{ label: "Total Notices", count: stats.total, color: "text-gray-600" }]
    : []),

  ...(permissions?.["unread notifications"]
    ? [{ label: "Unread", count: stats.unread, color: "text-blue-600" }]
    : []),

  ...(permissions?.["critical notifications"]
    ? [{ label: "Critical", count: stats.critical, color: "text-red-600" }]
    : []),

  ...(permissions?.["high priority notifications"]
    ? [{ label: "High Priority", count: stats.high, color: "text-orange-600" }]
    : []),
];



  const openViewModal = async (notice) => {
  setSelectedNotice(notice);
  setIsViewModalOpen(true);

  // Check if it's already read (using the property from your database: read_message)
  // If notice.read_message is 1, we stop here so no Toast or API call happens.
  if (parseInt(notice.read_message) === 1) {
    return;
  }

  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/markNoticeRead.php`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-KEY": "nb@210209",
        },
        body: JSON.stringify({
          notice_id: notice.notificationid,
        }),
      }
    );

    const data = await res.json();

    if (data.status === true) {
      // This toast ONLY fires the first time a notice is opened
      toast.success(data.message);
      
      // Refresh the global stats and list
      loadNotices(); 
      
      // Optional: Immediate local state update for smoother UI
      setNotices((prev) =>
        prev.map((n) =>
          n.notificationid === notice.notificationid ? { ...n, read_message: 1 } : n
        )
      );
    } 
    // We don't add an "else" for "Already read" here because the "if" at the top 
    // prevents the code from ever reaching this point if it was already read.
  } catch (err) {
    console.error(err);
    toast.error("Server Error");
  }
};






    const [activeTab, setActiveTab] = useState("All"); // Default to "All"
const filteredNotices = notices.filter((notice) => {
  if (activeTab === "All") return true;
  if (activeTab === "Unread") return notice.read_message == 0;
  if (activeTab === "Critical") return notice.type === "Critical";
  return true;
});


const handleDelete = async (noticeid) => {
  
     const result = await Swal.fire({
        title: "Are you sure?",
        text: `Delete Number: ${noticeid}?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, Delete!",
        cancelButtonText: "Cancel"
    });

    if (!result.isConfirmed) return;

    try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/deletenotice.php`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-API-KEY": "nb@210209"
            },
            body: JSON.stringify({ noticeid })
        });

        const data = await res.json();

        if (data.status == true) {
            
            toast.success(data.message);
            loadNotices();
            
        } else {
            toast.error(data.message);
        }
    } catch (err) {
        console.error(err);
        toast.error("Server Error");
    }
};




const handleReadAll = async () => {
  
     const result = await Swal.fire({
        title: "Are you sure?",
        text: `Read All Notifications`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, Read All!",
        cancelButtonText: "Cancel"
    });

    if (!result.isConfirmed) return;

    try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/readallnotice.php`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-API-KEY": "nb@210209"
            },
           
        });

        const data = await res.json();

        if (data.status == true) {
            
            toast.success(data.message);
            loadNotices();
            
        } else {
            toast.error(data.message);
        }
    } catch (err) {
        console.error(err);
        toast.error("Server Error");
    }
};


    return (
        <div className="p-6 bg-slate-50 min-h-screen font-sans">
         <Toaster position="top-right" reverseOrder={false} />
            {/* Header */}
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h2 className="text-xl font-bold text-slate-800">Notices & Notifications</h2>
                    <p className="text-sm text-slate-500">View system notices and announcements</p>
                </div>
                <div className="flex gap-3">
                {permissions && permissions["mark all notifications"] == true && (
                    <button onClick={() => handleReadAll()} className="flex items-center gap-2 px-4 py-2 border rounded-lg text-sm bg-white hover:bg-gray-50 transition">
                        <CheckCircle className="w-4 h-4" /> Mark All Read
                    </button>
                    )}
                {permissions && permissions["create notifications"] == true && (
                    <button 
                        onClick={() => setIsCreateModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white rounded-lg text-sm transition shadow-sm"
                    >
                        <Plus className="w-4 h-4" /> Create Notice
                    </button>
                    )}
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
               {statsUI.map((stat, i) => (
  <div key={i} className="bg-white p-5 rounded-xl border shadow-sm">
    <p className="text-xs text-slate-400">{stat.label}</p>
    <p className={`text-2xl font-bold ${stat.color}`}>{stat.count}</p>
  </div>
))}

            </div>

            {/* Tabs Filter */}
           {/* Tabs Filter */}
<div className="flex gap-6 border-b mb-6 text-sm font-medium text-slate-500">
    <button 
        onClick={() => setActiveTab("All")}
        className={`pb-3 border-b-2 transition-colors ${activeTab === "All" ? "border-sky-500 text-sky-600" : "border-transparent hover:text-slate-800"}`}
    >
        All Notices ({stats.total})
    </button>
    <button 
        onClick={() => setActiveTab("Unread")}
        className={`pb-3 border-b-2 transition-colors ${activeTab === "Unread" ? "border-sky-500 text-sky-600" : "border-transparent hover:text-slate-800"}`}
    >
        Unread ({stats.unread})
    </button>
    <button 
        onClick={() => setActiveTab("Critical")}
        className={`pb-3 border-b-2 transition-colors ${activeTab === "Critical" ? "border-sky-500 text-sky-600" : "border-transparent hover:text-slate-800"}`}
    >
        Critical ({stats.critical})
    </button>
</div>

            {/* Notices List */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-4 bg-slate-50/50 border-b flex items-center gap-2">
                    <Bell className="w-4 h-4 text-slate-400" />
                    <span className="text-sm font-semibold text-slate-700">All Notices</span>
                </div>
                <div className="divide-y">
                   {loading ? (
  <p className="p-6 text-center text-sm text-gray-500">Loading...</p>
) : filteredNotices.length === 0 ? (
  <p className="p-6 text-center text-sm text-gray-500">No {activeTab.toLowerCase()} notices found</p>
) : (
  filteredNotices.map((notice) => (
    <div
    key={notice.id}
    className="p-5 mx-4 my-4 bg-white border border-blue-100 rounded-xl hover:shadow-md transition-shadow relative group"
  >
    <div className="flex gap-4">
      {/* Icon Section */}
      <div className="mt-1">
        {notice.type === "Warning" || notice.type === "Critical" ? (
          <AlertCircle className="text-orange-400 w-5 h-5" />
        ) : notice.type === "Success" ? (
          <CheckCircle className="text-green-500 w-5 h-5" />
        ) : (
          <Info className="text-blue-400 w-5 h-5" />
        )}
      </div>

      {/* Content Section */}
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <h4 className="text-lg font-semibold text-slate-800">{notice.title}</h4>
          {notice.is_read == 0 && (
            <span className="bg-blue-600 text-white text-[10px] px-2 py-0.5 rounded-md font-bold uppercase">
              New
            </span>
          )}
        </div>
        
        <p className="text-sm text-slate-600 leading-relaxed mb-3">
          {notice.message}
        </p>

        {/* Badges & Meta */}
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className={`px-2 py-0.5 rounded font-bold uppercase ${
            notice.type === "Warning" ? "bg-orange-400 text-white" : 
            notice.type === "Success" ? "bg-green-500 text-white" : "bg-blue-400 text-white"
          }`}>
            {notice.type}
          </span>
          <span className="bg-red-600 text-white px-2 py-0.5 rounded font-bold uppercase">
            {notice.priority}
          </span>
          <span className="text-slate-400 ml-1">
            From: <span className="text-slate-500 font-medium">{notice.sendingFrom}</span>
          </span>
          <span className="text-slate-400">
            {notice.created_at}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3">
      {permissions && permissions["view notifications"] == true && (
        <button
          onClick={() => openViewModal(notice)}
          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
          title="View Details"
        >
          <Eye size={18} />
        </button>
        )}
      {permissions && permissions["delete notifications"] == true && (
        <button
          onClick={() => handleDelete(notice.notificationid)}
          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
          title="Delete Notice"
        >
          <Trash2 size={18} />
        </button>
        )}
      </div>
    </div>
  </div>
  ))
)}

                </div>
            </div>

            {/* ---------------- CREATE NOTICE MODAL (Screenshot 2) ---------------- */}
           {isCreateModalOpen && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
    <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-xl">
      <form onSubmit={handleCreateNotice}>
        {/* HEADER */}
        <div className="px-6 py-4 flex justify-between items-start">
          <div>
            <h3 className="text-xl font-bold text-gray-800">Create Notice</h3>
            <p className="text-sm text-gray-500">Send a notice to users</p>
          </div>
          <button 
            type="button" 
            onClick={() => setIsCreateModalOpen(false)}
            className="text-gray-400 hover:text-gray-600 transition"
          >
            <span className="text-2xl">×</span>
          </button>
        </div>

        {/* BODY */}
        <div className="px-6 pb-6 space-y-4">
          {/* Title */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Title
            </label>
            <input
              name="title"
              value={noticeForm.title}
              onChange={handleNoticeChange}
              placeholder="Notice title"
              className="w-full border border-gray-200 px-3 py-2 rounded-lg focus:ring-2 focus:ring-sky-400 focus:border-sky-400 outline-none transition"
            />
          </div>

          {/* Message */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Message
            </label>
            <textarea
              name="message"
              value={noticeForm.message}
              onChange={handleNoticeChange}
              rows="3"
              placeholder="Notice message..."
              className="w-full border border-gray-200 px-3 py-2 rounded-lg focus:ring-2 focus:ring-sky-400 focus:border-sky-400 outline-none transition"
            />
          </div>

          {/* Type & Priority - Two Column Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Type
              </label>
              <select
                name="type"
                value={noticeForm.type}
                onChange={handleNoticeChange}
                className="w-full border border-gray-200 px-3 py-2 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none bg-white"
              >
                <option value="Info">Info</option>
                <option value="Success">Success</option>
                <option value="Warning">Warning</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Priority
              </label>
              <select
                name="priority"
                value={noticeForm.priority}
                onChange={handleNoticeChange}
                className="w-full border border-gray-200 px-3 py-2 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none bg-white"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>

          {/* Send To */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Send To
            </label>
            <select
              name="send_to"
              value={noticeForm.send_to}
              onChange={handleNoticeChange}
              className="w-full border border-gray-200 px-3 py-2 rounded-lg focus:ring-2 focus:ring-sky-400 outline-none bg-white"
            >
              <option value="all">All Users</option>
              <option value="Admin">Admin Only</option>
              <option value="Reseller">Reseller Only</option>
              <option value="User">User Only</option>
            </select>
          </div>
        </div>

        {/* FOOTER */}
        <div className="px-6 py-4 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setIsCreateModalOpen(false)}
            className="px-6 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg font-medium transition"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="px-6 py-2 bg-[#00aeef] hover:bg-[#0092c8] text-white rounded-lg font-medium transition shadow-sm"
          >
            Create Notice
          </button>
        </div>
      </form>
    </div>
  </div>
)}

            {/* ---------------- VIEW DETAIL MODAL (Screenshot 3) ---------------- */}
            {isViewModalOpen && selectedNotice && (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            {/* Header */}
            <div className="p-5 flex justify-between items-start">
                <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${
                        selectedNotice.type === 'Warning' || selectedNotice.type === 'Critical' ? 'bg-orange-50' : 'bg-blue-50'
                    }`}>
                        <AlertCircle className={`w-5 h-5 ${
                            selectedNotice.type === 'Warning' || selectedNotice.type === 'Critical' ? 'text-orange-500' : 'text-blue-500'
                        }`} />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800">{selectedNotice.title}</h3>
                        <p className="text-xs text-slate-500">Notice details and information</p>
                    </div>
                </div>
                <button onClick={() => setIsViewModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-5 h-5" />
                </button>
            </div>

            {/* Dynamic Badges Section */}
            <div className="px-6 py-2 flex gap-2">
                {/* Dynamic Type Badge */}
                <span className={`text-white text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                    selectedNotice.type === "Warning" ? "bg-orange-400" : 
                    selectedNotice.type === "Critical" ? "bg-red-600" : 
                    selectedNotice.type === "Success" ? "bg-green-500" : "bg-blue-400"
                }`}>
                    {selectedNotice.type}
                </span>

                {/* Dynamic Priority Badge */}
                <span className={`text-white text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                    selectedNotice.priority === "High" ? "bg-red-500" : 
                    selectedNotice.priority === "Medium" ? "bg-orange-400" : "bg-slate-400"
                }`}>
                    {selectedNotice.priority}
                </span>
            </div>

            {/* Message Body */}
            <div className="p-6">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-sm text-slate-600 leading-relaxed mb-6">
                    {selectedNotice.message}
                </div>
                
                <div className="space-y-3">
                    <div className="flex justify-between text-xs">
                        <span className="text-slate-400 font-medium">From:</span>
                        <span className="text-slate-700 font-bold">{selectedNotice.sendingFrom || "System Admin"}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                        <span className="text-slate-400 font-medium">Date:</span>
                        <span className="text-slate-700 font-bold">{selectedNotice.created_at}</span>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="p-4 bg-slate-50 flex justify-end">
                <button 
                    onClick={() => setIsViewModalOpen(false)} 
                    className="px-6 py-2 bg-white border border-slate-200 text-slate-600 text-sm font-bold rounded-lg hover:bg-slate-100 transition shadow-sm"
                >
                    Close
                </button>
            </div>
        </div>
    </div>
)}
        </div>
    );
};

export default Notifications;
import { useEffect, useState } from "react";
import { Download, Search } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import Swal from "sweetalert2";
import * as XLSX from "xlsx";



function ActivityLogs() {
    const [searchTerm, setSearchTerm] = useState("");
    const [actionFilter, setActionFilter] = useState("All Actions");
      const [loading, setLoading] = useState(false);

   const exportCSV = () => {
  if (!filteredLogs.length) {
    toast.error("No data to export");
    return;
  }




  const headers = [
    "Timestamp",
    "User",
    "User ID",
    "Action",
    "Details",
    "IP Address",
  ];

  const rows = filteredLogs.map(log => [
    log.created_at,
    log.contactname,
    log.userid,
    log.action,
    log.details,
    log.ipaddress,
  ]);

  let csvContent =
    "data:text/csv;charset=utf-8," +
    [headers, ...rows].map(e => e.join(",")).join("\n");

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", "activity_logs.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};


    const actionColors = {
    "Login": "bg-green-500",
    "Number Assigned": "bg-blue-500",
    "Extension Created": "bg-purple-500",
    "Delete": "bg-red-500",
    "Update": "bg-amber-500",
    "Logout": "bg-gray-500",
    // Default fallback
    "default": "bg-slate-500"
};

    
     const [logs, setLoges] = useState([]);

      const authHeaders = () => ({
  "Content-Type": "application/json",
  "X-API-KEY": "nb@210209",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

  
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
  

     const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/getactivitylog.php`, {
        headers: authHeaders(),
      });
      const data = await res.json();
      if (data.status == true) {
        setLoges(data.activitylist || []);
       
      }
    } catch (e) {
      toast.error("Failed to load rates");
    } finally {
      setLoading(false);
    }
  };



  useEffect(() => { loadData(); }, []);

  const filteredLogs = logs.filter(log => {
  const matchSearch =
    log.contactname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.action?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.details?.toLowerCase().includes(searchTerm.toLowerCase());

  const matchAction =
    actionFilter === "All Actions" || log.action === actionFilter;

  return matchSearch && matchAction;
});


const uniqueActions = [
  "All Actions",
  ...Array.from(new Set(logs.map(l => l.action)))
];

const todayDate = new Date().toISOString().slice(0, 10);

const stats = [
  ...(permissions?.["total activity"]
    ? [{ label: "Total Activities", value: logs.length }]
    : []),

  ...(permissions?.["today activity"]
    ? [{
        label: "Today",
        value: logs.filter(l =>
          l.created_at?.startsWith(todayDate)
        ).length
      }]
    : []),

  ...(permissions?.["activity unique user"]
    ? [{
        label: "Unique Users",
        value: new Set(logs.map(l => l.userid)).size
      }]
    : []),

  ...(permissions?.["activity action type"]
    ? [{
        label: "Action Types",
        value: new Set(logs.map(l => l.action)).size
      }]
    : []),
];


const exportExcel = () => {
  if (!filteredLogs.length) {
    toast.error("No data to export");
    return;
  }

  const worksheet = XLSX.utils.json_to_sheet(
    filteredLogs.map(log => ({
      Timestamp: log.created_at,
      User: log.contactname,
      UserID: log.userid,
      Action: log.action,
      Details: log.details,
      IP: log.ipaddress,
    }))
  );

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Activity Logs");

  XLSX.writeFile(workbook, "activity_logs.xlsx");
};


const [currentPage, setCurrentPage] = useState(1);
const [recordsPerPage, setRecordsPerPage] = useState(10);

const totalRecords = filteredLogs.length;
const totalPages = Math.ceil(totalRecords / recordsPerPage);

const indexOfFirstRecord = (currentPage - 1) * recordsPerPage;
const indexOfLastRecord = currentPage * recordsPerPage;

const paginatedLogs = filteredLogs.slice(
  indexOfFirstRecord,
  indexOfLastRecord
);


useEffect(() => {
  setCurrentPage(1);
}, [searchTerm, actionFilter, recordsPerPage]);


const getPaginationPages = () => {
  const pages = [];
  const maxVisible = 5;
  let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
  let end = start + maxVisible - 1;

  if (end > totalPages) {
    end = totalPages;
    start = Math.max(1, end - maxVisible + 1);
  }

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  return pages;
};






    return (
        <div className="p-6 bg-[#f8fafc] min-h-screen font-sans">
           <Toaster position="top-right" />
            {/* Header Section */}
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Activity Logs</h2>
                    <p className="text-slate-500 text-sm mt-1">Monitor all system activities</p>
                </div>
                <div className="flex gap-2">
                 {permissions && permissions["activity csv"] === true && (
  <button
    onClick={exportCSV}
    className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 shadow-sm"
  >
    <Download size={16} />
    Export CSV
  </button>
  )}

       {permissions && permissions["activity excel"] === true && (

  <button
    onClick={exportExcel}
    className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 shadow-sm"
  >
    <Download size={16} />
    Export Excel
  </button>
  )}
</div>

            </div>

            {/* Search and Filter Bar */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Search</label>
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="Search by username, action, or details..."
                                className="w-full pl-4 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none text-sm"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                    <div>
                 {permissions && permissions["activity action type"] === true && (
  <>
    <label className="block text-sm font-semibold text-slate-700 mb-2">
      Filter by Action
    </label>

    <select
      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none text-sm bg-white"
      value={actionFilter}
      onChange={(e) => setActionFilter(e.target.value)}
    >
      {uniqueActions.map((action, i) => (
        <option key={i} value={action}>
          {action}
        </option>
      ))}
    </select>
  </>
)}


                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {stats.map((stat, idx) => (
                    <div key={idx} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{stat.label}</p>
                        <p className="text-2xl font-bold text-slate-800 mt-1">{stat.value}</p>
                    </div>
                ))}
            </div>

            {/* Data Table Section */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center gap-2">
                    <span className="text-sky-500 font-bold">~</span>
                   <h3 className="font-bold text-slate-800">
  Activity Logs ({filteredLogs.length})
</h3>

                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 text-slate-600 text-sm">
                                <th className="px-6 py-4 font-semibold">Timestamp</th>
                                <th className="px-6 py-4 font-semibold">User</th>
                                <th className="px-6 py-4 font-semibold">Action</th>
                                <th className="px-6 py-4 font-semibold">Details</th>
                                <th className="px-6 py-4 font-semibold">IP Address</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {paginatedLogs.map((log) => (
                                <tr key={log.activityid} className="hover:bg-slate-50 transition-colors text-sm">
                                    <td className="px-6 py-4 text-slate-600">{log.created_at}</td>
                                    <td className="px-6 py-4">
                                        <div className="font-bold text-slate-800">{log.contactname}</div>
                                        <div className="text-xs text-slate-400">{log.userid}</div>
                                    </td>
                                    <td className="px-6 py-4">
    <span className={`${actionColors[log.action] || actionColors.default} text-white px-3 py-1 rounded text-xs font-bold inline-block`}>
        {log.action}
    </span>
</td>
                                    <td className="px-6 py-4 text-slate-600">{log.details}</td>
                                    <td className="px-6 py-4 text-slate-500 font-mono">{log.ipaddress}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
      <div
  className="flex flex-col sm:flex-row justify-between items-center
             gap-4 px-6 py-4 border-t text-sm text-slate-600"
>
  {/* LEFT: SHOWING TEXT */}
  <div className="whitespace-nowrap">
    {totalRecords === 0 ? (
      <>Showing 0 to 0 of 0 entries</>
    ) : (
      <>
        Showing{" "}
        <span className="font-semibold text-slate-800">
          {indexOfFirstRecord + 1}
        </span>{" "}
        to{" "}
        <span className="font-semibold text-slate-800">
          {Math.min(indexOfLastRecord, totalRecords)}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-slate-800">
          {totalRecords}
        </span>{" "}
        entries
      </>
    )}
  </div>

  {/* RIGHT SIDE */}
  <div className="flex flex-wrap items-center gap-4">
    {/* SHOW DROPDOWN */}
    <div className="flex items-center gap-2 whitespace-nowrap">
      <span>Show</span>
      <select
        value={recordsPerPage}
        onChange={(e) => {
          setRecordsPerPage(Number(e.target.value));
          setCurrentPage(1);
        }}
        className="border border-slate-300 rounded-md px-2 py-1
                   focus:ring-2 focus:ring-indigo-500 focus:outline-none"
      >
        <option value={10}>10</option>
        <option value={50}>50</option>
        <option value={100}>100</option>
      </select>
      <span>entries</span>
    </div>

    {totalPages > 1 && (
  <div className="flex items-center gap-1">
    {/* PREV */}
    <button
      disabled={currentPage === 1}
      onClick={() => setCurrentPage(p => p - 1)}
      className="px-3 py-1 border rounded-md
                 disabled:opacity-50 hover:bg-slate-100"
    >
      Prev
    </button>

    {/* PAGE NUMBERS (ONLY 5) */}
    {getPaginationPages().map(page => (
      <button
        key={page}
        onClick={() => setCurrentPage(page)}
        className={`px-3 py-1 border rounded-md min-w-[36px]
          ${
            currentPage === page
              ? "bg-indigo-600 text-white border-indigo-600"
              : "hover:bg-slate-100"
          }`}
      >
        {page}
      </button>
    ))}

    {/* NEXT */}
    <button
      disabled={currentPage === totalPages}
      onClick={() => setCurrentPage(p => p + 1)}
      className="px-3 py-1 border rounded-md
                 disabled:opacity-50 hover:bg-slate-100"
    >
      Next
    </button>
  </div>
)}

  </div>
</div>



                </div>
            </div>

            {/* Footer */}
            <footer className="mt-8 text-center text-slate-400 text-xs">
                © 2025 TeleSync. All rights reserved.
            </footer>
        </div>
    );
}

export default ActivityLogs;
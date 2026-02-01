import { useEffect, useState } from "react";
import { 
  Search, Download, Filter, Plus, 
  ArrowUpRight, ArrowDownLeft, Wallet 
} from "lucide-react";

const Topup = () => {

  const [transactions, setTransactions] = useState([]);
  const [stats, setStats] = useState({ alladd: 0, alldeduct: 0 });
  const [loading, setLoading] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useState(10);

  const loadHistry = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/gettransactions.php`,
        {
          headers: {
             "Content-Type": "application/json",
  "X-API-KEY": "nb@210209",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const data = await res.json();

      if (data.status === 1) {
        setTransactions(data.data || []);
        setStats(data.stats || { alladd: 0, alldeduct: 0 });
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  // ✅ THIS WAS MISSING
  useEffect(() => {
    loadHistry();
  }, []);


  /* ---------------- PAGINATION LOGIC ---------------- */
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentRecords = transactions.slice(
    indexOfFirstRecord,
    indexOfLastRecord
  );
  const totalPages = Math.ceil(transactions.length / recordsPerPage);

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
            
            {/* 1. TOP HEADER SECTION */}
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-slate-800">Topup & Wallet History</h1>
                <p className="text-slate-500 text-sm">View all Add Money and Deduct Money transactions</p>
            </div>

            {/* 2. STATS CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {/* Total Add Money */}
                {permissions && permissions["view add topup"] === true && (
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center">

                    <div>
                        <p className="text-sm font-medium text-slate-500 mb-1">Total Add Money</p>
                        <h2 className="text-2xl font-bold text-green-600">
  ${stats.alladd.toFixed(2)}
</h2>

                    </div>
                    <div className="bg-green-50 p-3 rounded-full">
                        <ArrowUpRight className="text-green-500 w-6 h-6" />
                    </div>
                </div>
                )}

                {/* Total Deduct Money */}
                {permissions && permissions["view deduct topup"] === true && (
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center">
                    <div>
                        <p className="text-sm font-medium text-slate-500 mb-1">Total Deduct Money</p>
                        <h2 className="text-2xl font-bold text-red-500">
  ${stats.alldeduct.toFixed(2)}
</h2>

                    </div>
                    <div className="bg-red-50 p-3 rounded-full">
                        <ArrowDownLeft className="text-red-500 w-6 h-6" />
                    </div>
                </div>
                )}
            </div>

            {/* 3. TRANSACTION TABLE CARD */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                {/* Table Header */}
                <div className="p-6 border-b border-slate-50 flex items-center gap-3">
                    <div className="bg-slate-100 p-2 rounded-lg">
                        <Wallet className="w-5 h-5 text-slate-600" />
                    </div>
                    <h3 className="font-bold text-slate-800">Transaction History</h3>
                </div>

               

                {/* Table Wrapper */}
                {permissions && permissions["view topup"] === true && (
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="text-slate-400 text-sm uppercase tracking-wider border-b border-slate-50">
                                <th className="px-6 py-4 font-semibold">Date & Time</th>
                                <th className="px-6 py-4 font-semibold">User/Reseller</th>
                                <th className="px-6 py-4 font-semibold">Type</th>
                                <th className="px-6 py-4 font-semibold">Description</th>
                                <th className="px-6 py-4 font-semibold">Amount</th>
                                <th className="px-6 py-4 font-semibold text-right">Performed By</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {transactions.map((item) => (
                                <tr key={item.logid} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-5 text-sm font-medium text-slate-600">
                                        {item.created_at}
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-slate-800 text-sm">{item.user}</span>
                                            <span className="text-[10px] mt-1 w-fit px-2 py-0.5 bg-blue-50 text-blue-600 rounded-md font-bold uppercase">
                                                {item.username}
                                            </span>
                                            <span className="text-[10px] mt-1 w-fit px-2 py-0.5 bg-green-50 text-green-600 rounded-md font-bold uppercase">
                                                {item.accounttype}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg w-fit text-xs font-bold text-white ${
                                            item.type === 'add' ? 'bg-green-500' : 'bg-red-500'
                                        }`}>
                                            {item.type === 'add' ? <ArrowUpRight size={14}/> : <ArrowDownLeft size={14}/>}
                                            {item.type}
                                        </div>
                                    </td>
                                    <td className="px-6 py-5 text-sm text-slate-500 italic">
                                        {item.description}
                                    </td>
                                <td
  className={`px-6 py-5 font-bold text-sm ${
    item.type === "add" ? "text-green-600" : "text-red-500"
  }`}
>
  {item.type === "add"
    ? `+$${Number(item.amount).toFixed(2)}`
    : `-$${Number(item.amount).toFixed(2)}`}
</td>


                                    <td className="px-6 py-5 text-right">
                                        <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-bold border border-slate-200">
                                            {item.performedby}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

{/* Table Footer */}
<div
  className="flex flex-col sm:flex-row justify-between items-center
             px-6 py-4 text-sm text-gray-600 gap-4"
>
  {/* LEFT: Showing Entries Text */}
  <div>
    {transactions.length === 0 ? (
      <>Showing 0 to 0 of 0 entries</>
    ) : (
      <>
        Showing {indexOfFirstRecord + 1} to{" "}
        {Math.min(indexOfLastRecord, transactions.length)} of{" "}
        {transactions.length} entries
      </>
    )}
  </div>

  {/* RIGHT: Dropdown + Pagination */}
  <div className="flex flex-col sm:flex-row items-center gap-3">
    
    {/* Show Entries Dropdown */}
    <div className="flex items-center gap-2">
      <span className="text-gray-500">Show</span>
      <select
        value={recordsPerPage}
        onChange={(e) => {
          setRecordsPerPage(Number(e.target.value));
          setCurrentPage(1);
        }}
        className="border border-gray-300 rounded-lg px-2 py-1
                   focus:ring-2 focus:ring-indigo-500"
      >
        <option value={10}>10</option>
        <option value={50}>50</option>
        <option value={100}>100</option>
      </select>
      <span className="text-gray-500">entries</span>
    </div>

    {/* Pagination Buttons */}
    {totalPages > 1 && (
      <div className="flex gap-1">
        <button
          disabled={currentPage === 1}
          onClick={() => setCurrentPage((p) => p - 1)}
          className="px-3 py-1 border rounded disabled:opacity-50"
        >
          Prev
        </button>

        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
          <button
            key={page}
            onClick={() => setCurrentPage(page)}
            className={`px-3 py-1 border rounded
              ${
                currentPage === page
                  ? "bg-indigo-600 text-white"
                  : "hover:bg-gray-100"
              }`}
          >
            {page}
          </button>
        ))}

        <button
          disabled={currentPage === totalPages}
          onClick={() => setCurrentPage((p) => p + 1)}
          className="px-3 py-1 border rounded disabled:opacity-50"
        >
          Next
        </button>
      </div>
    )}
  </div>
</div>


                </div>
                )}
                
                {/* Footer Padding */}
                <div className="p-4 bg-slate-50/30"></div>
            </div>
        </div>
    );
};

export default Topup;
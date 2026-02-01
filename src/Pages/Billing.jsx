import { useState, useEffect,useRef } from "react";
import { Filter, Download, CalendarDays, Play,Pause ,Search, ChevronLeft, ChevronRight } from "lucide-react";
import * as XLSX from "xlsx";

const formatDuration = (seconds) => {
    if (typeof seconds !== 'number' || seconds < 0) return '00:00';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${String(minutes).padStart(2, '0')}m ${String(remainingSeconds).padStart(2, '0')}s`;
};

const token = localStorage.getItem('token');


function Billing() {
    const [showFilters, setShowFilters] = useState(false);
    const [cdrLogs, setCdrLogs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
     const [hangoncall, sethangoncall] = useState([]); // Dynamic data state
const [alluser, setalluser] = useState([]); // Dynamic data state
const [allreseller, setallreseller] = useState([]); // Dynamic data state
const [appliedFilters, setAppliedFilters] = useState(null);
const [exportLoading, setExportLoading] = useState(false);
const [currentAudio, setCurrentAudio] = useState(null); // store current playing AudioRef


 const authHeaders = () => ({
  "Content-Type": "application/json",
  "X-API-KEY": "nb@210209",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

const [totalPages, setTotalPages] = useState(1);
const recordsPerPage = 10; // sirf UI text ke liye



    
    // Figma fields states
    const [searchParams, setSearchParams] = useState({
        did: "",
        caller: "",
        user: "",
        extension: "",
        disposition: "All Dispositions",
        type: "All Types"
    });

   const fetchData = async () => {
  setLoading(true);
  setError(null);

  try {
    const response = await fetch(
      `${import.meta.env.VITE_API_URL}/Billing.php`,
      {
        method: "POST",
        headers: authHeaders(),
       body: JSON.stringify({
  page: currentPage,
  limit: 10,
  ...(appliedFilters ?? {})
})
,
      }
    );

    const data = await response.json();

   if (data.status === 1) {
  setCdrLogs(data.cdr_logs);
  setTotalPages(data.total_pages);

  // 🔥 collect unique callee numbers
  const didNumbers = [
    ...new Set(
      data.cdr_logs
        .map(item => item.callee)
        .filter(Boolean)
    )
  ];

  fetchInboundRates(didNumbers);
}




    else {
      throw new Error(data.message);
    }
  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  fetchData();
}, [currentPage, appliedFilters]);

const [rates, setRates] = useState({});


const fetchInboundRates = async (didNumbers) => {
  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/getInboundRate.php`,
      {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          dids: didNumbers
        }),
      }
    );

    const data = await res.json();

    if (data.status === 1) {
      /**
       * Expected response:
       * [
       *   { did: "0012132210139", inbound_rate: "0.05" },
       *   { did: "0014412345678", inbound_rate: "0.07" }
       * ]
       */

      const rateMap = {};
      data.rates.forEach(r => {
        rateMap[r.did] = r.inbound_rate;
      });

      setRates(rateMap);
    }
  } catch (err) {
    console.error("Rate fetch error", err);
  }
};



    const fetchHangData = async () => {
        setLoading(true);
        setError(null);
        
        try {
            // JWT Token ko localStorage se retrieve karna
            
            if (!token) {
                setError('Authentication token missing. Please log in.');
                setLoading(false);
                return;
            }

            // **TODO:** Filters (dateRange) ko API query mein use karein
            // Jaise: ?startDate=2024-01-01&endDate=2024-01-07

            const response = await fetch(`${import.meta.env.VITE_API_URL}/hangondetailsreason.php`, {
                 method: "POST",
                 headers: authHeaders(),
            });

            const data = await response.json();

            if (!response.ok || data.status !== 1) {
                // API se aayi hui error message dikhana
                throw new Error(data.message || 'Failed to fetch CDR logs.');
            }

            // State mein CDR logs ko store karna
            sethangoncall(data.reasons);

        } catch (err) {
            console.error("Fetch error:", err);
            setError(err.message || 'An unknown error occurred during fetch.');
        } finally {
            setLoading(false);
        }
    };

      useEffect(() => {
       
        fetchHangData();
    }, []); 




       const fetchUser = async () => {
        setLoading(true);
        setError(null);
        
        try {
            // JWT Token ko localStorage se retrieve karna
            
            if (!token) {
                setError('Authentication token missing. Please log in.');
                setLoading(false);
                return;
            }

            // **TODO:** Filters (dateRange) ko API query mein use karein
            // Jaise: ?startDate=2024-01-01&endDate=2024-01-07

            const response = await fetch(`${import.meta.env.VITE_API_URL}/reports-all-user-fetch.php`, {
                 method: "POST",
                 headers: authHeaders(),
            });

            const data = await response.json();

            if (!response.ok || data.status !== 1) {
                // API se aayi hui error message dikhana
                throw new Error(data.message || 'Failed to fetch CDR logs.');
            }

            // State mein CDR logs ko store karna
            setalluser(data.fetchuser);

        } catch (err) {
            console.error("Fetch error:", err);
            setError(err.message || 'An unknown error occurred during fetch.');
        } finally {
            setLoading(false);
        }
    };

      useEffect(() => {
       
        fetchUser();
    }, []); 
    

    const fetchRessler = async () => {
        setLoading(true);
        setError(null);
        
        try {
            // JWT Token ko localStorage se retrieve karna
            
            if (!token) {
                setError('Authentication token missing. Please log in.');
                setLoading(false);
                return;
            }

            // **TODO:** Filters (dateRange) ko API query mein use karein
            // Jaise: ?startDate=2024-01-01&endDate=2024-01-07

            const response = await fetch(`${import.meta.env.VITE_API_URL}/fetch-reports-reseller.php`, {
                 method: "POST",
                  headers: authHeaders(),
            });

            const data = await response.json();

            if (!response.ok || data.status !== 1) {
                // API se aayi hui error message dikhana
                throw new Error(data.message || 'Failed to fetch CDR logs.');
            }

            // State mein CDR logs ko store karna
            setallreseller(data.fetchreseller);

        } catch (err) {
            console.error("Fetch error:", err);
            setError(err.message || 'An unknown error occurred during fetch.');
        } finally {
            setLoading(false);
        }
    };

      useEffect(() => {
       
        fetchRessler();
    }, []); 


const downloadExcelByCallee = async (callee) => {
  try {
    setExportLoading(true);

    const response = await fetch(
      `${import.meta.env.VITE_API_URL}/calleeallrow.php`,
      {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          callee: callee
        }),
      }
    );

    const data = await response.json();

    if (data.status !== 1 || !data.cdr_logs?.length) {
      alert("No data to export for this callee");
      return;
    }

    // 🔹 Excel Data Mapping
    const exportData = data.cdr_logs.map((log) => ({
      "Start Time": new Date(log.start_stamp).toLocaleString(),
      "Caller Number": log.caller,
      "DID Number": log.callee,
      "User": log.contactname || "",
      "Extension": log.answered_agent || "",
      "Duration (sec)": log.duration,
      "Cost / Min": log.inbound_rate || 0,
      "Total Amount": log.duration * log.inbound_rate ,
      "Disposition": log.hangup_cause,
      "Type": "Inbound",
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Call Reports");

    XLSX.writeFile(
      workbook,
      `call-reports-${callee}-${new Date().toISOString().slice(0, 10)}.xlsx`
    );

  } catch (error) {
    console.error(error);
    alert("Export failed");
  } finally {
    setExportLoading(false);
  }
};


const secondsToMinutes = (seconds) => {
  if (!seconds) return 0;
  return seconds / 60;
};


const calculateAmount = (seconds, rate) => {
  if (!seconds || !rate) return 0;
  const minutes = seconds / 60;
  return minutes * rate;
};







    return (
        <div className="p-6 bg-[#f8fafc] min-h-screen font-sans">
            {/* Header Section */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Billing Reports</h2>
                    <p className="text-sm text-slate-500">View and analyze call history</p>
                </div>
              
            </div>


            {/* Table Container */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b bg-white flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <CalendarDays className="w-4 h-4 text-slate-400" />
                        <h3 className="font-bold text-slate-700 text-sm">Billing Records ({cdrLogs.length})</h3>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    {/* Fixed Table Layout to prevent design breaking */}
                    <table className="w-full text-left table-fixed min-w-[1000px]">
                        <thead>
                            <tr className="text-slate-400 border-b bg-slate-50/30 text-[11px] font-bold uppercase tracking-wider">
                                 <th className="py-4 px-6 w-[13%] text-right">Contact Name</th>
                                <th className="py-4 px-6 w-[18%]">Last Call</th>
                                <th className="py-4 px-6 w-[17%]">DID Number</th>
                                <th className="py-4 px-6 w-[13%] text-right">Duration</th>
                                <th className="py-4 px-6 w-[13%] text-right">Cost/min</th>
                               <th className="py-4 px-6 w-[13%] text-right">Total Amount</th>
                               <th className="py-4 px-6 w-[13%] text-right">Action</th>
                                
                            </tr>
                        </thead>
                       <tbody className="divide-y divide-slate-100">
  {loading ? (
    <tr>
      <td colSpan="10" className="py-20 text-center text-slate-400">
        Loading records...
      </td>
    </tr>
  ) : cdrLogs.length === 0 ? (
    <tr>
      <td colSpan="10" className="py-20 text-center text-slate-400">
        No records found
      </td>
    </tr>
  ) : (
    cdrLogs.map((log, idx) => {
  // Duration in minutes (same as UI)
  const durationMinutes = secondsToMinutes(log.total_bill);

  // Cost per minute
  const costPerMin = Number(log.inbound_rate || 0);

  // ✅ FINAL TOTAL (Duration × Cost/min)
  const totalAmount = log.total_bill * costPerMin;

  return (
    <tr key={idx} className="hover:bg-slate-50/50 transition">
      <td className="py-4 px-6 text-right text-[13px]">
        {log.contactname || "-"}
      </td>

      <td className="py-4 px-6 text-[13px]">
        {log.last_call}
      </td>

      <td className="py-4 px-6 text-[13px]">
        {log.callee}
      </td>

      {/* Duration */}
      <td className="py-4 px-6 text-right font-mono text-[13px]">
        {durationMinutes.toFixed(2)} min
      </td>

      {/* Cost/min */}
      <td className="py-4 px-6 text-right font-mono text-[13px]">
        $ {costPerMin.toFixed(2)}
      </td>

      {/* ✅ Total Amount */}
      <td className="py-4 px-6 text-right font-mono font-bold text-[13px]">
        $ {totalAmount.toFixed(2)}
      </td>
<td className="py-4 px-6 text-right">
  <button
    onClick={() => downloadExcelByCallee(log.callee)}
    className="px-3 py-1 text-xs font-semibold rounded-md
               bg-emerald-500 text-white
               hover:bg-emerald-600 transition"
  >
    Download
  </button>
</td>


    </tr>


  );
})

  )}
</tbody>


                    </table>
                </div>

                {/* Pagination Footer */}
                <div className="p-4 border-t flex justify-between items-center bg-white">
                    <span className="text-[12px] text-slate-400">
                    Showing {(currentPage - 1) * recordsPerPage + 1}
to {(currentPage - 1) * recordsPerPage + cdrLogs.length}
results
    
                    </span>
                    <div className="flex gap-1 items-center">
                        <button 
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage(p => p - 1)}
                            className="p-2 border border-slate-200 rounded hover:bg-slate-50 disabled:opacity-30 transition"
                        >
                            <ChevronLeft className="w-4 h-4 text-slate-600" />
                        </button>
                        {[...Array(totalPages)].map((_, i) => {
                            if (i < 5 || i === totalPages - 1) return (
                                <button 
                                    key={i} 
                                    onClick={() => setCurrentPage(i+1)}
                                    className={`w-8 h-8 rounded border text-xs font-bold transition ${
                                        currentPage === i+1 ? "bg-sky-500 text-white border-sky-500 shadow-sm" : "border-slate-200 text-slate-600 hover:bg-slate-50"
                                    }`}
                                >
                                    {i+1}
                                </button>
                            );
                            return null;
                        })}
                        <button 
                            disabled={currentPage === totalPages}
                            onClick={() => setCurrentPage(p => p + 1)}
                            className="p-2 border border-slate-200 rounded hover:bg-slate-50 disabled:opacity-30 transition"
                        >
                            <ChevronRight className="w-4 h-4 text-slate-600" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Billing;
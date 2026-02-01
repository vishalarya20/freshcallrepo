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


function AudioCell({ file, currentAudio, setCurrentAudio }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [audioSrc, setAudioSrc] = useState(null);
  const [loading, setLoading] = useState(false);

  // Jab global currentAudio change ho, toh check karein ki kya ye yehi audio hai
  useEffect(() => {
    if (currentAudio !== audioRef.current) {
      setPlaying(false);
      if (audioRef.current) {
        audioRef.current.pause();
      }
    }
  }, [currentAudio]);

  if (!file || !file.toLowerCase().endsWith(".wav")) {
    return <span className="text-[11px] text-slate-400">N/A</span>;
  }

  const fileName = file.split("/").pop();
  const apiUrl = `${import.meta.env.VITE_API_URL}/getdownload.php?file=${fileName}`;

  const loadAndPlay = async () => {
    try {
      setLoading(true);
      const res = await fetch(apiUrl, {
        headers: { "X-API-KEY": "nb@210209" },
      });
      if (!res.ok) throw new Error("Audio fetch failed");

      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      setAudioSrc(blobUrl);

      // Play logic after state update
      setTimeout(() => {
        if (audioRef.current) {
          audioRef.current.play();
          setPlaying(true);
          setCurrentAudio(audioRef.current);
        }
      }, 100);
    } catch (err) {
      console.error(err);
      alert("Unable to play audio");
    } finally {
      setLoading(false);
    }
  };

  const togglePlay = async () => {
    // Agar audio source nahi hai toh pehle load karein
    if (!audioSrc) {
      await loadAndPlay();
      return;
    }

    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
      setCurrentAudio(null);
    } else {
      // Naya audio play karne se pehle global state update karein
      // useEffect baki sab ko pause kar dega
      audioRef.current.play();
      setPlaying(true);
      setCurrentAudio(audioRef.current);
    }
  };

  const downloadRecording = async () => {
    try {
      const res = await fetch(apiUrl, {
        headers: { "X-API-KEY": "nb@210209" },
      });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      alert("Download failed");
    }
  };



  return (
    <div className="inline-flex items-center gap-2 bg-white">
      <button
        onClick={togglePlay}
        disabled={loading}
        className={`w-8 h-8 flex items-center justify-center rounded-full text-white transition
          ${playing ? "bg-red-500 hover:bg-red-600" : "bg-blue-500 hover:bg-blue-600"}`}
      >
        {loading ? <span className="animate-spin text-[10px]">...</span> : (playing ? <Pause size={14} /> : <Play size={14} />)}
      </button>

      <button
        onClick={downloadRecording}
        className="w-8 h-8 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center"
      >
        <Download size={14} />
      </button>

      <audio
        ref={audioRef}
        src={audioSrc}
        onEnded={() => {
          setPlaying(false);
          setCurrentAudio(null);
        }}
      />
    </div>
  );
}



function Reports() {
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
const [pageSize, setPageSize] = useState(10);


 const authHeaders = () => ({
  "Content-Type": "application/json",
  "X-API-KEY": "nb@210209",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

const [totalPages, setTotalPages] = useState(1);
const recordsPerPage = 10; // sirf UI text ke liye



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
      `${import.meta.env.VITE_API_URL}/Allreports.php`,
      {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          page: currentPage,
          limit: pageSize,
          ...(appliedFilters ?? {})
        }),
      }
    );

    const data = await response.json();

    if (data.status === 1) {
      setCdrLogs(data.cdr_logs);
      setTotalPages(data.total_pages);

      // ✅ collect unique callee numbers
      const didNumbers = [
        ...new Set(
          data.cdr_logs
            .map(item => item.callee)
            .filter(Boolean)
        )
      ];

      fetchInboundRates(didNumbers);
    } else {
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
}, [currentPage, appliedFilters, pageSize]);




useEffect(() => {
  setCurrentPage(1);
}, [pageSize]);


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


// ✅ EXPORT ALL DATA (pagination bypass)
  const exportAllToExcel = async () => {
    try {
      setExportLoading(true);

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/Allreports.php`,
        {
          method: "POST",
          headers: authHeaders(),
          body: JSON.stringify({
            page: 1,
            limit: 100000, // 🔥 big number = all records
            ...(appliedFilters ?? {})
          }),
        }
      );

      const data = await response.json();

      if (data.status !== 1 || !data.cdr_logs?.length) {
        alert("No data to export");
        return;
      }

      const exportData = data.cdr_logs.map((log) => ({
        "Start Time": new Date(log.start_stamp).toLocaleString(),
        "Caller Number": log.caller,
        "DID Number": log.callee,
        "User": log.contactname || "",
        "Extension": log.answered_agent || "",
        "Duration (sec)": log.duration,
        "Cost / Min": log.inbound_rate || 0,
        "Disposition": log.hangup_cause,
        "Type": "Inbound",
      }));

      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Call Reports");

      XLSX.writeFile(
        workbook,
        `call-reports-${new Date().toISOString().slice(0,10)}.xlsx`
      );

    } catch (error) {
      console.error(error);
      alert("Export failed");
    } finally {
      setExportLoading(false);
    }
  };



    return (
        <div className="p-6 bg-[#f8fafc] min-h-screen font-sans">
            {/* Header Section */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Call Reports</h2>
                    <p className="text-sm text-slate-500">View and analyze call history</p>
                </div>
                <div className="flex gap-3">
                {permissions && permissions["report filter"] == true && (
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-md text-sm font-medium text-slate-600 hover:bg-slate-50 transition"
                    >
                        <Filter className={`w-4 h-4 ${showFilters ? 'text-sky-500' : ''}`} />
                        {showFilters ? "Hide Filters" : "Show Filters"}
                    </button>
                    )}
                {permissions && permissions["report export all"] == true && (
                  <button
  onClick={exportAllToExcel}
  className="flex items-center gap-2 px-4 py-2 bg-sky-500 text-white rounded-md text-sm font-bold hover:bg-sky-600"
>
  <Download className="w-4 h-4" />
  Export All
</button>
)}


                </div>
            </div>

            {/* Advanced Filters Card */}
            {showFilters && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 mb-6">
                    <div className="flex items-center gap-2 mb-8 text-slate-700">
                        <Filter className="w-4 h-4" />
                        <span className="font-bold text-xs uppercase tracking-widest">Advanced Filters</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-x-12 gap-y-8">
                        {/* Row 1 */}
                       <div className="relative border-b border-slate-200 pb-1">
  <label className="text-[11px] font-bold text-slate-400 uppercase">
    DID Number
  </label>
  <input
    type="text"
    value={searchParams.did}
    onChange={(e) =>
      setSearchParams({ ...searchParams, did: e.target.value })
    }
    className="w-full bg-transparent py-1 outline-none text-sm text-slate-700"
    placeholder="Enter DID number"
  />
</div>

                    <div className="relative border-b border-slate-200 pb-1">
  <label className="text-[11px] font-bold text-slate-400 uppercase">
    Caller Number
  </label>
  <input
    type="text"
    value={searchParams.caller}
    onChange={(e) =>
      setSearchParams({ ...searchParams, caller: e.target.value })
    }
    className="w-full bg-transparent py-1 outline-none text-sm text-slate-700"
    placeholder="Enter caller number"
  />
</div>

                     
                        {/* Row 2 */}
                        <div className="relative border-b border-slate-200 pb-1">
                            <label className="text-[11px] font-bold text-slate-400 uppercase">Extension</label>
                            <input type="text" placeholder="Extension number..." className="w-full bg-transparent py-1 outline-none text-sm text-slate-700" />
                        </div>
                       <div className="relative border-b border-slate-200 pb-1">
  <label className="text-[11px] font-bold text-slate-400 uppercase">
    Disposition
  </label>

  <select
    value={searchParams.disposition}
    onChange={(e) =>
      setSearchParams({ ...searchParams, disposition: e.target.value })
    }
    className="w-full bg-transparent py-1 outline-none text-sm text-slate-700 cursor-pointer"
  >
    <option value="">Select Disposition</option>

    {hangoncall.map((reason, index) => (
      <option key={index} value={reason.title}>
        {reason.title
          ?.replace(/_/g, " ")
          .toLowerCase()}
      </option>
    ))}
  </select>
</div>

                        <div className="relative border-b border-slate-200 pb-1">
                            <label className="text-[11px] font-bold text-slate-400 uppercase">Call Type</label>
                            <select className="w-full bg-transparent py-1 outline-none text-sm text-slate-700 cursor-pointer">
                                <option>All Types</option>
                            </select>
                        </div>

                         <div className="relative border-b border-slate-200 pb-1">
                            <label className="text-[11px] font-bold text-slate-400 uppercase">User</label>
                            <select className="w-full bg-transparent py-1 outline-none text-sm text-slate-700 cursor-pointer">
                            <option value="">All User</option>
                             {alluser && alluser.map((user, index) => (
            <option key={index} value={user.tenantsid}>
                {/* Yahan user object ke properties ko sahi se map kiya gaya hai */}
                {user.contactname} ({user.email})
            </option>
        ))}
                            </select>
                        </div>

                        
                        <div className="relative border-b border-slate-200 pb-1">
                            <label className="text-[11px] font-bold text-slate-400 uppercase">Reseller</label>
                            <select className="w-full bg-transparent py-1 outline-none text-sm text-slate-700 cursor-pointer">
                            <option value="">All Reseller</option>
                             {allreseller && allreseller.map((reseller, index) => (
            <option key={index} value={reseller.tenantsid}>
                {/* Yahan user object ke properties ko sahi se map kiya gaya hai */}
                {reseller.contactname} ({reseller.email})
            </option>
        ))}
                            </select>
                        </div>


                         <div className="relative border-b border-slate-200 pb-1">
                            <label className="text-[11px] font-bold text-slate-400 uppercase">Date From</label>
                            <input type="date" placeholder="Search user..." className="w-full bg-transparent py-1 outline-none text-sm text-slate-700" />
                        </div>

                         <div className="relative border-b border-slate-200 pb-1">
                            <label className="text-[11px] font-bold text-slate-400 uppercase">Date To</label>
                            <input type="date" placeholder="Search user..." className="w-full bg-transparent py-1 outline-none text-sm text-slate-700" />
                        </div>
                    </div>

                    <button
  onClick={() => {
    setCurrentPage(1); // reset page
    setAppliedFilters({
      caller: searchParams.caller,
      did: searchParams.did,
      startDate,
      endDate,
    });
  }}
  className="px-20 py-2.5 bg-sky-500 text-white rounded-md text-sm font-bold hover:bg-sky-600 transition"
>
  Apply Filters
</button>


                   <button
  onClick={() => {
    setSearchParams({
      did: "",
      caller: "",
      user: "",
      extension: "",
      disposition: "All Dispositions",
      type: "All Types"
    });
    setStartDate("");
    setEndDate("");
    setAppliedFilters(null);
    setCurrentPage(1);
  }}
  className="px-20 py-2.5 bg-slate-100 text-slate-600 rounded-md text-sm font-bold hover:bg-slate-200 transition"
>
  Clear Filters
</button>

                </div>
            )}

            {/* Table Container */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b bg-white flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <CalendarDays className="w-4 h-4 text-slate-400" />
                        <h3 className="font-bold text-slate-700 text-sm">Call Records ({cdrLogs.length})</h3>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    {/* Fixed Table Layout to prevent design breaking */}
                    <table className="w-full text-left table-fixed min-w-[1000px]">
                        <thead>
                            <tr className="text-slate-400 border-b bg-slate-50/30 text-[11px] font-bold uppercase tracking-wider">
                                <th className="py-4 px-6 w-[18%]">Start stamp</th>
                                <th className="py-4 px-6 w-[17%]">Caller Number</th>
                                <th className="py-4 px-6 w-[17%]">DID Number</th>
                                <th className="py-4 px-6 w-[20%]">User/Reseller</th>
                                <th className="py-4 px-6 w-[25%]">Extentions</th>
                                
                                <th className="py-4 px-6 w-[13%] text-right">Duration</th>
                                 
                                <th className="py-4 px-6 w-[13%] text-right">Cost/min</th>
                               
                                <th className="py-4 px-6 w-[20%] text-center">Recording</th>

                                <th className="py-4 px-6 w-[25%] text-center">Disposition</th>
                                <th className="py-4 px-6 w-[12%] text-center">Type</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
  {cdrLogs.length === 0 ? (
    <tr>
      <td colSpan="10" className="py-20 text-center text-slate-400">
        No records found
      </td>
    </tr>
  ) : (
    cdrLogs.map((log, idx) => (
      <tr key={idx} className="hover:bg-slate-50/50 transition group">
        <td className="py-4 px-6 text-slate-600 text-[13px]">{new Date(log.start_stamp).toLocaleString()}</td>
        <td className="py-4 px-6 font-semibold text-slate-700 text-[13px]">{log.caller}</td>
        <td className="py-4 px-6 text-slate-600 text-[13px]">{log.callee}</td>
         <td className="py-4 px-6 text-slate-500 text-[13px] truncate">{log.contactname ? log.contactname : "-"}</td>
        <td className="py-4 px-6 text-slate-500 text-[13px] truncate">
  {log.answered_agent ? log.answered_agent : "-"}
</td>

       
        <td className="py-4 px-6 text-right font-mono text-slate-600 text-[13px]">{log.duration}</td>
        
        <td className="py-4 px-6 text-right font-mono text-slate-600 text-[13px]">{log.inbound_rate ? log.inbound_rate : "0"}</td>
        

        {/* Recording */}
        <td className="py-4 px-6 text-center text-[13px]">
         
  {log.hangup_cause === "NORMAL_CLEARING" ? (
    <AudioCell
      file={log.recording_file}
      currentAudio={currentAudio}
      setCurrentAudio={setCurrentAudio}
    />
  ) : (
    <span className="text-gray-400">N/A</span>
  )}

  
</td>


        <td className="py-4 px-6 text-center">
          <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-tight ${
            log.hangup_cause === "NORMAL_CLEARING" ? "bg-green-500 text-white" : "bg-orange-500 text-white"
          }`}>
            {log.hangup_cause}
          </span>
        </td>
        <td className="py-4 px-6 text-center">
          <span className="px-2 py-0.5 border border-slate-200 rounded text-[10px] text-slate-400 font-medium">
            inbound
          </span>
        </td>
      </tr>
    ))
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

                    <div className="flex items-center gap-2">
  <span className="text-[12px] text-slate-400">Show</span>

  <select
    value={pageSize}
    onChange={(e) => setPageSize(Number(e.target.value))}
    className="border border-slate-200 rounded px-2 py-1 text-xs text-slate-600 bg-white cursor-pointer"
  >
    <option value={10}>10</option>
    <option value={50}>50</option>
    <option value={100}>100</option>
  </select>

  <span className="text-[12px] text-slate-400">entries</span>
</div>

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

export default Reports;
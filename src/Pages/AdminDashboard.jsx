import React, { useState, useEffect,useRef  } from "react";
import { Link } from "react-router-dom";
import {
  Phone,
  PhoneIncoming,
  PhoneMissed,
  Clock,
  PhoneCall,
  Users,
  Download,
  Info,
  AlertCircle,
  Volume2,
  Pause, 
  Mic,
  PhoneOff,
  Play,
} from "lucide-react";

import {AreaChart,Area,LineChart,Line,XAxis,YAxis,Tooltip,ResponsiveContainer,CartesianGrid,PieChart,Pie,Cell,Legend} from "recharts";
const formatDuration = (seconds) => {
    if (typeof seconds !== 'number' || seconds < 0) return '00:00';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
};

const getDuration = (startTime) => {
  if (!startTime) return "0s";
  const start = new Date(startTime).getTime();
  const now = Date.now();
  const diff = Math.floor((now - start) / 1000);
  return formatDuration1(diff);
};

const getRemainingDays = (date) => {
  const expiry = new Date(date);
  const today = new Date();
  const diff = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
  return diff;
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
    <div className="inline-flex items-center gap-2 bg-white px-3 py-2">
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


const PieProgress = ({ progress, remainingDays }) => {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  const color =
    remainingDays <= 7
      ? "#ef4444"   // red
      : remainingDays <= 15
      ? "#f59e0b"   // yellow
      : "#22c55e";  // green

  return (
    <div className="relative h-24 w-24">
      <svg className="h-full w-full -rotate-90">
        {/* background circle */}
        <circle
          cx="48"
          cy="48"
          r={radius}
          stroke="#e5e7eb"
          strokeWidth="8"
          fill="none"
        />

        {/* progress circle */}
        <circle
          cx="48"
          cy="48"
          r={radius}
          stroke={color}
          strokeWidth="8"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-700"
        />
      </svg>

      {/* center text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-bold text-gray-800">
          {remainingDays}
        </span>
        <span className="text-xs text-gray-500">days</span>
      </div>
    </div>
  );
};


const AdminDashboard = () => {
 const exportCDR = () => {
  if (!cdrLogs || cdrLogs.length === 0) {
    alert("No CDR data to export");
    return;
  }

  const headers = [
    "Start stamp",
    "Caller Number",
    "DID Number",
    "User/Reseller",
    "Extensions",
    "Duration",
    "Cost/min",
    "Recording",
    "Disposition",
    "Type",
  ];

  // 🔐 CSV safe value
  const escapeCSV = (value) => {
    if (value === null || value === undefined) return '""';
    const str = value.toString().replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = cdrLogs.map(log => [
    escapeCSV(new Date(log.start_stamp).toLocaleString()),
    escapeCSV(log.caller),
    escapeCSV(log.callee),
    escapeCSV(log.contactname),
    escapeCSV(log.answered_agent),
    escapeCSV(log.duration),
    escapeCSV(log.inbound_rate),
    escapeCSV(log.recording_file ?? "N/A"),
    escapeCSV(log.hangup_cause ?? "UNKNOWN"),
    escapeCSV("inbound"),
  ]);

  const csvContent =
    "data:text/csv;charset=utf-8," +
    [headers.map(escapeCSV), ...rows].map(r => r.join(",")).join("\n");

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", "cdr_logs.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};


const iconMap = {
  "phone": <Phone size={20} />,
  "phone-incoming": <PhoneIncoming size={20} />,
  "phone-missed": <PhoneMissed size={20} />,
  "users": <Users size={20} />, // This must match the string from PHP
};

const COLORS = ["#3b82f6", "#06b6d4", "#8b5cf6", "#f59e0b"];
  const [token, setToken] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  useEffect(() => {
    const t = localStorage.getItem("token");
    if (t) {
      setToken(t);
      setAuthReady(true);
    }

  }, []);

    const authHeaders = () => ({
  "Content-Type": "application/json",
  "X-API-KEY": "nb@210209",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});


const [liveCalls, setLiveCalls] = useState([]);
const [activeCount, setActiveCount] = useState(0);
const [cdrLogs, setCdrLogs] = useState([]); // Dynamic data state
const [hangoncall, sethangoncall] = useState([]); // Dynamic data state
const [pieData, setPieData] = useState([]); // Dynamic data state

const [expiryInfo, setExpiryInfo] = useState(null);
const [currentAudio, setCurrentAudio] = useState(null); // store current playing AudioRef
const role = localStorage.getItem("role");


const [error, setError] = useState(null);
const [loading, setLoading] = useState(false);
const colorMap = {
blue: "bg-blue-500 text-white",
green: "bg-green-500 text-white",
red: "bg-red-500 text-white",
yellow: "bg-yellow-500 text-white",
};

const COLORSNEW = [
  "bg-blue-500",
  "bg-cyan-500",
  "bg-violet-500",
  "bg-amber-500",
];


const [extensions, setExtensions] = useState([]);
const [activeCountextention, setActiveCountextention] = useState(0);

useEffect(() => {
  if (!token) return;

  const loadExtensions = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/get-extention-api-dashboard.php`,
        {
          method: "POST",
          headers: authHeaders(),
        }
      );

      const data = await res.json();

      if (data.success && Array.isArray(data.users)) {

        // ✅ Correct field: extension_no
        const validUsers = data.users.filter(
          (u) => u.extension_no && u.extension_no.trim() !== ""
        );

        // ✅ API already sending registered=true only
        const formatted = validUsers.map((u) => ({
          caller_num: u.extension_no,
          caller_id: u.caller_id || "-",
          contact: u.contact || null,
          registered: u.registered,
        }));

        setExtensions(formatted);
        setActiveCountextention(formatted.length);
      } else {
        setExtensions([]);
        setActiveCountextention(0);
      }
    } catch (err) {
      toast.error("Failed to load extensions");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  loadExtensions();
}, [token]);



const [filter, setFilter] = useState('weekly'); // Default filter
  const [weeklyData, setWeeklyData] = useState([]);
  const [totalCalls, setTotalCalls] = useState(0);
  const [successRate, setSuccessRate] = useState(0);
  const [avgPerDay, setAvgPerDay] = useState(0);

  useEffect(() => {
    if (!token) return;

    const loadData = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/last7daysgraph.php`, {
          method: "POST",
         headers: authHeaders(),
          // Send the filter to the PHP backend
          body: JSON.stringify({ filter }), 
        });

        const json = await res.json();

        if (json.status === 1 && Array.isArray(json.data)) {
          setWeeklyData(json.data);
          setTotalCalls(json.total || 0);
          setSuccessRate(json.success_rate || 0);
          
          // Calculate average based on the number of data points returned
          const avg = json.data.length > 0 ? Math.round((json.total || 0) / json.data.length) : 0;
          setAvgPerDay(avg);
        }
      } catch (err) {
        console.error("Graph Error:", err);
      }
    };

    loadData();
  }, [token, filter]); // Re-run when filter changes


      const fetchLiveCalls = async () => {
  if (!authReady || !token) return;

  try {
    setLoading(true);

    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/live_calls.php`,
      {
        method: "GET",
       headers: authHeaders(),
      }
    );

    const data = await res.json();

    if (Array.isArray(data.calls)) {
      setLiveCalls(data.calls);
    }

    if (typeof data.count === "number") {
      setActiveCount(data.count);
    }

  } catch (err) {
    console.error("Live Calls API Error:", err);
  } finally {
    setLoading(false);
  }
};


useEffect(() => {
  if (!authReady) return;

  // first call immediately
  fetchLiveCalls();

  // then every 2 seconds
  const interval = setInterval(fetchLiveCalls, 2000);

  return () => clearInterval(interval);
}, [authReady]);


useEffect(() => {
  if (!authReady || !token) return;

  const loadPieData = async () => {
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/piegraph.php`,
        {
          method: "POST",
          headers: authHeaders(),
        }
      );

      const json = await res.json();

      if (json.status === 1 && Array.isArray(json.piegraph)) {
        const formatted = json.piegraph.map((item) => ({
          name: item.label
            ? item.label.replaceAll("_", " ")
            : "Unknown",
          value: Number(item.value || 0),
        }));

        setPieData(formatted);
      } else {
        setPieData([]);
      }
    } catch (err) {
      console.error("Pie API Error:", err);
      setPieData([]);
    }
  };

  loadPieData();
}, [authReady, token]);






    const fetchHangData = async () => {
        setLoading(true);
        setError(null);
        try {
            if (!token) {
                setError('Authentication token missing. Please log in.');
                setLoading(false);
                return;
            }

            const response = await fetch(`${import.meta.env.VITE_API_URL}/hangondetailsreason.php`, {
                 method: "POST",
                 headers: authHeaders(),
            });
            const data = await response.json();
            if (!response.ok || data.status !== 1) {
                throw new Error(data.message || 'Failed to fetch CDR logs.');
            }
            sethangoncall(data.reasons);
        } catch (err) {
            console.error("Fetch error:", err);
            setError(err.message || 'An unknown error occurred during fetch.');
        } finally {
            setLoading(false);
        }
    };



    // --- Data Fetching Logic ---

    const fetchData = async () => {
        setLoading(true);
        setError(null);
        try {

            if (!token) {
                setError('Authentication token missing. Please log in.');
                setLoading(false);
                return;
            }
            const response = await fetch(`${import.meta.env.VITE_API_URL}/dashboardtopfiftycdr.php`, {
                 method: "POST",
                 headers: authHeaders(),
            });
            const data = await response.json();
            if (!response.ok || data.status !== 1) {
                // API se aayi hui error message dikhana
                throw new Error(data.message || 'Failed to fetch CDR logs.');
            }
            setCdrLogs(data.cdr_logs);
        } catch (err) {
            console.error("Fetch error:", err);
            setError(err.message || 'An unknown error occurred during fetch.');
        } finally {
            setLoading(false);
        }
    };

   useEffect(() => {
  if (!authReady) return;
  fetchData();
  fetchHangData();
}, [authReady]);


const getDirectionColor = (dir) =>
dir === "Inbound"
? "bg-blue-100 text-blue-700"
: "bg-purple-100 text-purple-700";

const getStatusColor = (status) => {
switch (status) {
case "Completed":
return "bg-green-100 text-green-700";
case "Abandoned":
return "bg-yellow-100 text-yellow-700";
case "Failed":
return "bg-red-100 text-red-700";
default:
return "bg-gray-100 text-gray-700";
}
};

const totalReceived = weeklyData.reduce(
  (sum, d) => sum + d.received,
  0
);
const totalMissed = weeklyData.reduce(
  (sum, d) => sum + d.missed,
  0
);


const remainingDays = expiryInfo?.expiry_datetime
  ? getRemainingDays(expiryInfo.expiry_datetime)
  : 0;

const TOTAL_DAYS = 30;

const progress =
  remainingDays > 0
    ? Math.min(100, (remainingDays / TOTAL_DAYS) * 100)
    : 0;



const hangupCall = async (uuid) => {
  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/hangup_call.php`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ uuid }),
      }
    );

    const data = await res.json();

    if (data.status) {
      toast.success("Call disconnected successfully");
    } else {
      toast.error(data.message || "Failed to hangup call");
    }
  } catch (error) {
    console.error(error);
    toast.error("Server error");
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



const [cardsdata, setCards] = useState({});

useEffect(() => {
  if (!token) return;

  const loadCardStats = async () => {
    try {
      const token = localStorage.getItem("token") || "";
      const role  = localStorage.getItem("role")  || "";

      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/topupdynamic.php`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-API-KEY": "nb@210209",
            "X-ROLE": role,
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) {
        setCards([]);
        return;
      }

      const json = await res.json();

     if (json.status === 1 && json.cards) {
  setCards(json.cards);
} else {
  setCards({});
}

    } catch (e) {
      console.error("Dashboard card error:", e);
      setCards([]);
    }
  };

  loadCardStats();
}, [token]);



 const cards = [
  ...(permissions?.["total calls"] ? [{
    title: "Total Calls",
    value: cardsdata?.total_calls ?? 0,
    bg: "blue",
    icon: "phone",
  }] : []),

  ...(permissions?.["received calls"] ? [{
    title: "Received Calls",
    value: cardsdata?.received_calls ?? 0,
    bg: "green",
    icon: "phone-incoming",
  }] : []),

  ...(permissions?.["missed calls"] ? [{
    title: "Missed Calls",
    value: cardsdata?.missed_calls ?? 0,
    bg: "red",
    icon: "phone-missed",
  }] : []),

  ...(permissions?.["unique calls"] ? [{
    title: "Unique Calls",
    value: cardsdata?.unique_users ?? 0,
    bg: "yellow",
    icon: "users",
  }] : []),
];


const [expiryInfo2, setExpiryInfo2] = useState(null);
  const [remainingDays2, setRemainingDays2] = useState(0);
  const [totalDays2, setTotalDays2] = useState(0);

  useEffect(() => {
  if (!token) return;

  const fetchExpiryInfo = async () => {
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/accountexpiry.php`,
        {
          method: "POST",
          headers: authHeaders(),
        }
      );

      const json = await res.json();

      if (json.status === 1 && json.userData) {
        setExpiryInfo2(json.userData);
      }
    } catch (err) {
      console.error("Expiry fetch error:", err);
    }
  };

  fetchExpiryInfo(); // ✅ FIX
}, [token]);


  /* ================= DATE CALCULATION ================= */
  useEffect(() => {
    if (!expiryInfo2) return;

    const today = new Date();
    const expiryDate = new Date(expiryInfo2.expiry_datetime);
    const createdDate = new Date(expiryInfo2.created_datetime);

    const msInDay = 1000 * 60 * 60 * 24;

    const total = Math.ceil(
      (expiryDate - createdDate) / msInDay
    );

    const remaining = Math.ceil(
      (expiryDate - today) / msInDay
    );

    setTotalDays2(total > 0 ? total : 0);
    setRemainingDays2(remaining > 0 ? remaining : 0);
  }, [expiryInfo2]);

  /* ================= PIE DATA ================= */
  const pieData2 = [
    {
      name: "Used Days",
      value: totalDays2 - remainingDays2,
    },
    {
      name: "Remaining Days",
      value: remainingDays2,
    },
  ];

  /* ================= COLORS ================= */
  const COLORS2 =
  remainingDays2 <= 7
    ? ["#ef4444", "#fee2e2"]
    : remainingDays2 <= 15
    ? ["#f59e0b", "#fef3c7"]
    : ["#22c55e", "#dcfce7"];


  const COLORSNEW2 =
    remainingDays2 <= 7
      ? ["bg-red-500", "bg-red-200"]
      : remainingDays2 <= 15
      ? ["bg-yellow-500", "bg-yellow-200"]
      : ["bg-green-500", "bg-green-200"];

  /* ================= UI ================= */




return (

<div className="p-2 bg-gray-50 min-h-screen">
<h2 className="text-2xl font-semibold text-gray-800 mb-6">
Admin Dashboard
</h2>
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">

  {cards.map((card) => (
    <div
      key={card.title}
      className="bg-white rounded-xl shadow-lg p-5 flex items-center justify-between"
    >
      <div className="flex items-center gap-4">
        <div className={`p-3 rounded-xl ${colorMap[card.bg]}`}>
          {iconMap[card.icon]}
        </div>
        <div>
          <p className="text-sm text-gray-500">{card.title}</p>
          <h3 className="text-md font-semibold text-gray-800">
            {card.value.toLocaleString()}
          </h3>
        </div>
      </div>
    </div>
  ))}
</div>

{/* Charts Section */}
<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
{/* Line Chart */}
{permissions && permissions["weekly call analytics"] == true && (
<div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 lg:col-span-2">
  <div className="flex justify-between items-center mb-6">
    <div>
      <h3 className="text-gray-800 font-bold text-lg">Weekly Call Analytics</h3>
      <p className="text-gray-400 text-xs">Last 7 days performance overview</p>
    </div>
    
    {/* Corrected Filter Buttons to match Screenshot 1 */}
    <div className="flex bg-gray-50 border border-gray-100 p-1 rounded-lg">
      {['hourly', 'daily', 'weekly', 'yearly'].map((f) => (
        <button
          key={f}
          onClick={() => setFilter(f)}
          className={`px-4 py-1.5 text-xs font-semibold rounded-md capitalize transition-all ${
            filter === f 
              ? 'bg-indigo-600 text-white shadow-md' // Deep blue/indigo from design
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          {f}
        </button>
      ))}
    </div>
  </div>

  <div className="h-[300px] w-full">
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={weeklyData}>
        {/* Define the soft gradients for the "Area" fill */}
        <defs>
          <linearGradient id="colorReceived" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#22c55e" stopOpacity={0.1}/>
            <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
          </linearGradient>
          <linearGradient id="colorMissed" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/>
            <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
          </linearGradient>
        </defs>
        
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
        
        <XAxis 
          dataKey="label" 
          axisLine={false} 
          tickLine={false} 
          tick={{fill: '#9ca3af', fontSize: 12}} 
          dy={10}
        />
        <YAxis 
          axisLine={false} 
          tickLine={false} 
          tick={{fill: '#9ca3af', fontSize: 12}}
        />
        
        <Tooltip 
          contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
        />

        {/* Area components for the shaded look */}
        <Area
          type="monotone"
          dataKey="received"
          stroke="#22c55e"
          strokeWidth={3}
          fillOpacity={1}
          fill="url(#colorReceived)"
          dot={{ r: 4, fill: '#22c55e', strokeWidth: 2, stroke: '#fff' }}
          activeDot={{ r: 6, strokeWidth: 0 }}
        />
        <Area
          type="monotone"
          dataKey="missed"
          stroke="#ef4444"
          strokeWidth={3}
          fillOpacity={1}
          fill="url(#colorMissed)"
          dot={{ r: 4, fill: '#ef4444', strokeWidth: 2, stroke: '#fff' }}
          activeDot={{ r: 6, strokeWidth: 0 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  </div>

  {/* Footer Metrics - Optimized spacing and dots */}
  <div className="grid grid-cols-4 mt-8 pt-6 border-t border-gray-100">
    <div className="text-center">
      <p className="text-gray-400 text-[11px] uppercase tracking-wider mb-1 flex justify-center items-center gap-2">
        <span className="w-2 h-2 bg-blue-500 rounded-full"></span> Total Calls
      </p>
      <p className="text-xl font-bold text-gray-800">{totalCalls.toLocaleString()}</p>
    </div>
    <div className="text-center border-l border-gray-50">
      <p className="text-gray-400 text-[11px] uppercase tracking-wider mb-1 flex justify-center items-center gap-2">
        <span className="w-2 h-2 bg-green-500 rounded-full"></span> Received
      </p>
      <p className="text-xl font-bold text-green-600">
        {weeklyData.reduce((acc, curr) => acc + (curr.received || 0), 0)}
      </p>
    </div>
    <div className="text-center border-l border-gray-50">
      <p className="text-gray-400 text-[11px] uppercase tracking-wider mb-1 flex justify-center items-center gap-2">
        <span className="w-2 h-2 bg-red-500 rounded-full"></span> Missed
      </p>
      <p className="text-xl font-bold text-red-600">
        {weeklyData.reduce((acc, curr) => acc + (curr.missed || 0), 0)}
      </p>
    </div>
    <div className="text-center border-l border-gray-50">
      <p className="text-gray-400 text-[11px] uppercase tracking-wider mb-1 flex justify-center items-center gap-2">
        <span className="w-2 h-2 bg-yellow-500 rounded-full"></span> Success Rate
      </p>
      <p className="text-xl font-bold text-gray-800">{successRate}%</p>
    </div>
  </div>
</div>
)}
{/* Pie Chart - Calls by Destination */}


{permissions &&
  permissions["calls by destination"] === true &&
  role !== "User" && (
    <div className="bg-white rounded-2xl shadow p-6 border border-gray-100 flex flex-col items-center">
      <h3 className="text-gray-800 font-semibold mb-4 self-start">
        Calls by Destination
      </h3>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={pieData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={90}
            label={({ name, percent }) =>
              `${name}: ${(percent * 100).toFixed(1)}%`
            }
          >
            {pieData.map((_, index) => (
              <Cell
                key={index}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </Pie>

          <Tooltip
            formatter={(value) => [`${value} Calls`, "Total"]}
            contentStyle={{
              backgroundColor: "#fff",
              borderRadius: "8px",
              border: "1px solid #e5e7eb",
              boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
            }}
          />
        </PieChart>
      </ResponsiveContainer>

      {/* Legend */}
      <div className="mt-4 w-full">
        <div className="grid grid-cols-2 gap-y-2 text-sm text-gray-700">
          {pieData.map((item, index) => (
            <React.Fragment key={index}>
              <div className="flex items-center gap-2">
                <span
                  className={`w-3 h-3 rounded-full ${
                    COLORSNEW[index % COLORSNEW.length]
                  }`}
                ></span>
                <span className="capitalize">{item.name}</span>
              </div>
              <div className="text-right text-gray-600">
                {item.value.toLocaleString()} calls
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
)}


{expiryInfo2 && expiryInfo2.accounttype !== "Admin" && (
  <div className="bg-white rounded-2xl shadow p-6 border border-gray-100 flex flex-col items-center">

    <h3 className="text-gray-800 font-semibold mb-4 self-start">
      Subscription Usage
    </h3>

    {/* PIE CHART */}
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={pieData2}  // ✅ FIX
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius={90}
          label={({ name, percent }) =>
            `${name}: ${(percent * 100).toFixed(1)}%`
          }
        >
          {pieData2.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={COLORS2[index % COLORS2.length]}
            />
          ))}
        </Pie>

        <Tooltip
          formatter={(value) => [`${value} Days`, ""]}
        />
      </PieChart>
    </ResponsiveContainer>

    {/* LEGEND */}
    <div className="mt-4 w-full">
      <div className="grid grid-cols-2 gap-y-2 text-sm text-gray-700">
        {pieData2.map((item, index) => (
          <React.Fragment key={index}>
            <div className="flex items-center gap-2">
              <span
                className={`w-3 h-3 rounded-full ${COLORSNEW2[index]}`}
              ></span>
              <span>{item.name}</span>
            </div>
            <div className="text-right text-gray-600">
              {item.value} days
            </div>
          </React.Fragment>
        ))}
      </div>
    </div>

    {/* EXTRA INFO */}
    <div className="mt-4 text-sm text-gray-600 text-center">
      Valid till{" "}
      <span className="font-semibold text-indigo-600">
        {new Date(expiryInfo2.expiry_datetime).toLocaleDateString()}
      </span>
    </div>

    {remainingDays2 <= 7 && (
      <div className="mt-3 text-xs font-semibold text-red-600">
        Expiring Soon
      </div>
    )}
  </div>
)}


</div>





<div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 mt-6">
{permissions && permissions["logged-in extensions"] == true && (
<div className="bg-white rounded-xl shadow-lg hover:shadow-sm transition-shadow duration-300 p-6 border border-gray-100">
<div className="flex justify-between items-center mb-8">
<div className="flex items-center gap-2">
<Users className="text-purple-600 w-6 h-6" />
<h2 className="text-gray-800 text-xl">
Logged-in Extensions
</h2>
</div>
<span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-lg">
  {activeCountextention} Active
</span>
</div>
<div className="w-full overflow-x-auto">
  <table className="min-w-[600px] w-full text-sm text-gray-600">
    <thead>
      <tr className="text-left border-b border-gray-300 bg-gray-50">
        <th className="pb-2 px-2">Extension</th>
        <th className="pb-2 px-2">Name</th>
        <th className="pb-2 px-2">IP</th>
        <th className="pb-2 px-2">Status</th>
      </tr>
    </thead>

    <tbody>
      {extensions.length === 0 ? (
        <tr>
          <td colSpan="4" className="py-6 text-center text-gray-400">
            No active extensions found
          </td>
        </tr>
      ) : (
        extensions.map((ext, idx) => (
          <tr
            key={idx}
            className="border-b border-gray-100 hover:bg-gray-50 transition"
          >
            <td className="py-2 px-2 whitespace-nowrap">
              {ext.caller_num}
            </td>
            <td className="py-2 px-2 whitespace-nowrap">
              {ext.caller_id}
            </td>
          <td className="py-2 px-2 whitespace-nowrap">
  {ext.contact?.match(/@([^;]+)/)?.[1]}
</td>

            <td className="py-2 px-2 whitespace-nowrap">
              <span
                className={`text-xs px-3 py-1 rounded-full font-semibold ${
                  ext.registered
                    ? "bg-green-800 text-white"
                    : "bg-red-800 text-white"
                }`}
              >
                {ext.registered ? "Active" : "Inactive"}
              </span>
            </td>
          </tr>
        ))
      )}
    </tbody>
  </table>
</div>

</div>
)}

{permissions && permissions["active calls"] == true && (
<div className="bg-white rounded-xl shadow-lg hover:shadow-sm transition-shadow duration-300 p-6 border border-gray-100">
<div className="flex justify-between items-center mb-8">
<div className="flex items-center gap-2">
<PhoneCall className="text-green-600 w-6 h-6" />
<h2 className="text-gray-800 text-xl">Active Calls</h2>
</div>
<span className="text-xs bg-green-100 text-green-600 px-2 py-1 rounded-lg">
{activeCount} Live
</span>
</div>
<div className="w-full p-4 bg-gray-50 rounded-lg shadow-sm">
  {/* Responsive table wrapper */}
  <div className="w-full overflow-x-auto">
    <table className="min-w-[1100px] w-full text-sm text-gray-700 border-separate border-spacing-y-1">
      
      {/* Table Head */}
      <thead>
        <tr className="bg-blue-50 text-left uppercase text-gray-600 tracking-wide">
          <th className="py-3 px-4 whitespace-nowrap">User Type</th>
          <th className="py-3 px-4 whitespace-nowrap">Start Time</th>
          <th className="py-3 px-4 whitespace-nowrap">Caller ID</th>
          <th className="py-3 px-4 whitespace-nowrap">DID Number</th>
          <th className="py-3 px-4 whitespace-nowrap">Extension Number</th>
          <th className="py-3 px-4 whitespace-nowrap">Duration</th>
          <th className="py-3 px-4 whitespace-nowrap">Cost/min</th>
          <th className="py-3 px-4 whitespace-nowrap">Status</th>
          <th className="py-3 px-4 text-center whitespace-nowrap">Actions</th>
        </tr>
      </thead>

      {/* Table Body */}
      <tbody>
        {liveCalls.length === 0 ? (
          <tr>
            <td colSpan="9" className="py-6 text-center text-gray-400">
              No live calls found
            </td>
          </tr>
        ) : (
          liveCalls.map((call, idx) => (
            <tr
              key={idx}
              className="bg-white hover:bg-gray-50 transition-colors border-b last:border-b-0"
            >
              <td className="py-2 px-4 whitespace-nowrap">{call.accounttype}</td>
              <td className="py-2 px-4 whitespace-nowrap">{call.start_time}</td>
              <td className="py-2 px-4 whitespace-nowrap">{call.caller}</td>
              <td className="py-2 px-4 whitespace-nowrap">{call.callee}</td>
              <td className="py-2 px-4 whitespace-nowrap">{call.answered_agent}</td>
              <td className="py-2 px-4 whitespace-nowrap">{formatDuration(call.duration)}</td>
              <td className="py-2 px-4 whitespace-nowrap">{call.inbound_rate}</td>

              {/* Status Badge */}
              <td className="py-2 px-4 whitespace-nowrap">
                <span
                  className={`inline-flex items-center justify-center text-xs font-semibold px-4 py-1 rounded-full min-w-[90px] ${
                    call.status?.toUpperCase() === "ANSWERED"
                      ? "bg-green-700 text-white"
                      : call.status?.toUpperCase() === "RINGING"
                      ? "bg-yellow-500 text-white"
                      : call.status?.toUpperCase() === "FAILED"
                      ? "bg-red-700 text-white"
                      : "bg-gray-400 text-white"
                  }`}
                >
                  {call.status}
                </span>
              </td>

              {/* Actions */}
              <td className="py-2 px-4 text-center whitespace-nowrap">
                <div className="flex justify-center gap-3">
                 {permissions && permissions["hangon to calls"] == true && (
            <PhoneOff className="w-4 h-4 text-red-500 cursor-pointer hover:text-red-700" onClick={() => hangupCall(call.call_uuid)} />
            )}
                </div>
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  </div>
</div>

</div>
)}
</div>

{permissions && permissions["recent call detail records"] == true && (
<div className="bg-white rounded-xl shadow-lg hover:shadow-sm transition-shadow duration-300 p-6 border border-gray-100 mt-6">
{/* Header Section */}
<div className="flex justify-between items-center mb-6">
  <div className="flex items-center gap-2">
    <PhoneCall className="text-indigo-600 w-6 h-6" />
    <h2 className="text-gray-800 text-xl">
      Recent Call Detail Records
    </h2>
  </div>

  <div className="flex items-center gap-3">
    {/* View All */}
    <Link
      to="/reports"   // 👈 full CDR page route
       className="flex items-center gap-2 bg-indigo-50 text-indigo-700 text-sm px-4 py-2 rounded-lg border border-indigo-200 hover:bg-indigo-100 transition font-medium"
>
      View All
    </Link>

    {/* Export */}
    <button
      onClick={exportCDR}
      className="flex items-center gap-2 bg-sky-50 text-sky-700 text-sm px-3 py-2 rounded-lg hover:bg-sky-100 transition"
    >
      <Download className="w-4 h-4" />
      Export CDR
    </button>
  </div>
</div>


{/* Table */}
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

</div>

)}


{permissions && permissions["call hangup reason details"] == true && (
<div className="bg-white rounded-xl shadow-lg hover:shadow-sm transition-shadow duration-300 p-6 border border-gray-100 mt-6 w-full">
{/* Header */}
<div className="flex items-center gap-2 mb-6">
<AlertCircle className="text-amber-500 w-5 h-5" />
<h2 className="text-gray-800 text-lg font-semibold">
Call Hangup Reason Details
</h2>
</div>

<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
{hangoncall.map((r) => (
<div
key={r.title}
className={`p-4 rounded-lg border ${r.color} transition hover:shadow-sm`}
>
<div className="flex items-start gap-2 mb-2">
<span
className={`w-2 h-2 mt-2 rounded-full ${r.iconColor}`}
></span>
<div>
<h3 className="font-semibold">{r.title}</h3>
<p className="text-sm text-gray-600">{r.desc}</p>
</div>
</div>
<p className="font-semibold text-lg mt-2">{r.calls}</p>
</div>
))}
</div>
</div>
)}
</div>
);
};


export default AdminDashboard;
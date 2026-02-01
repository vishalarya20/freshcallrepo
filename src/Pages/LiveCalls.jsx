import { useEffect, useState } from "react";
import {
  Phone,
  PhoneIncoming,
  PhoneMissed,
  Clock,
  PhoneCall,
  Volume2,
  Mic,
  PhoneOff,
} from "lucide-react";


// Helper function to format duration in seconds to hh:mm:ss
function formatDuration(seconds) {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  const hoursStr = hrs > 0 ? `${hrs.toString().padStart(2, "0")}:` : "";
  const minsStr = `${mins.toString().padStart(2, "0")}:`;
  const secsStr = secs.toString().padStart(2, "0");

  return `${hoursStr}${minsStr}${secsStr}`;
}


function LiveCalls() {
  const [liveCalls, setLiveCalls] = useState([]);
  const [activeCount, setActiveCount] = useState(0);
  const [cardsdata, setCards] = useState([]);
  const [loading, setLoading] = useState(false);

  /* ================= ICON + COLOR MAP ================= */
  const colorMap = {
    blue: "bg-blue-500 text-white",
    green: "bg-green-500 text-white",
    red: "bg-red-500 text-white",
    yellow: "bg-yellow-500 text-white",
  };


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


const [token, setToken] = useState('');
const [authReady, setAuthReady] = useState(false);
  const iconMap = {
    phone: <Phone className="w-6 h-6" />,
    "phone-incoming": <PhoneIncoming className="w-6 h-6" />,
    "phone-missed": <PhoneMissed className="w-6 h-6" />,
    clock: <Clock className="w-6 h-6" />,
  };

   useEffect(() => {
    const t = localStorage.getItem("token");
    if (t) {
      setToken(t);
      setAuthReady(true);
    }
  }, []);

const fetchLiveCalls = async () => {
  if (!authReady || !token) return;

  try {
    setLoading(true);

    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/live_calls.php`,
      {
        method: "GET",
        headers: {
          "X-API-KEY": "nb@210209",
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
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



  /* ================= AUTO REFRESH ================= */
  useEffect(() => {
    fetchLiveCalls();
    const interval = setInterval(fetchLiveCalls, 2000);
    return () => clearInterval(interval);
  }, []);

  /* ================= DURATION ================= */
  const getDuration = (startTime) => {
    if (!startTime) return "0:00:00";
    const diff = Date.now() - startTime;

    const sec = Math.floor(diff / 1000) % 60;
    const min = Math.floor(diff / 60000) % 60;
    const hr = Math.floor(diff / 3600000);

    return `${hr}:${min}:${sec}`;
  };


     const cardsd = [
        {
            title: "Active Calls",
            value: activeCount,
            icon: <Phone className="w-6 h-6" />,
            bg: "blue",
        },
       
    ];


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



  /* ================= UI ================= */
  return (
    <div className="p-2 bg-gray-50 min-h-screen">
     
      {/* ===== TOP CARDS ===== */}
    

      {/* ===== TABLE ===== */}
      <div className="bg-white rounded-xl shadow-lg p-6 border">
        <div className="flex items-center gap-2 mb-6">
          <PhoneCall className="text-green-600 w-6 h-6" />
          <h2 className="text-xl font-semibold">Live Calls</h2>
        </div>

        <div className="overflow-x-auto">
         <table className="min-w-full text-sm text-gray-700">
  <thead>
    <tr className="bg-blue-50 text-left uppercase text-gray-600 tracking-wide">
      <th className="py-3 px-4">User Type</th>
      <th className="py-3 px-4">Start Time</th>
      <th className="py-3 px-4">Caller ID</th>
      <th className="py-3 px-4">DID Number</th>
      <th className="py-3 px-4">Extension Number</th>
      <th className="py-3 px-4">Duration</th>
      <th className="py-3 px-4">Cost/min</th>
      <th className="py-3 px-4">Status</th>
      <th className="py-3 px-4 text-center">Actions</th>
    </tr>
  </thead>
  <tbody>
    {liveCalls.map((call, idx) => (
      <tr
        key={idx}
        className="bg-white hover:bg-gray-50 transition-colors duration-200 border-b last:border-b-0"
      >
        <td className="py-2 px-4">{call.accounttype}</td>
        <td className="py-2 px-4">{call.start_time}</td>
        <td className="py-2 px-4">{call.caller}</td>
        <td className="py-2 px-4">{call.callee}</td>
       
        <td className="py-2 px-4">{call.answered_agent}</td>
        <td className="py-2 px-4">{formatDuration(call.duration)}</td>
        <td className="py-2 px-4">{call.inbound_rate}</td>
      <td className="py-2 px-4">
  <span
    className={`inline-flex items-center justify-center
      text-xs font-semibold px-4 py-1 rounded-full min-w-[90px]
      ${
        call.status?.toUpperCase() === "ANSWERED"
          ? "bg-green-500 text-white"
          : call.status?.toUpperCase() === "RINGING"
          ? "bg-yellow-400 text-white"
          : call.status?.toUpperCase() === "FAILED"
          ? "bg-red-500 text-white"
          : "bg-gray-300 text-gray-800"
      }`}
    >
      {call.status}
  </span>
</td>

        <td className="py-2 px-4 text-center">
          <div className="flex justify-center gap-2">
            {/*<Volume2 className="w-4 h-4 text-blue-500 cursor-pointer hover:text-blue-700" />
            <Mic className="w-4 h-4 text-green-500 cursor-pointer hover:text-green-700" />

            */}
            {permissions && permissions["hangon to calls"] == true && (
            <PhoneOff className="w-4 h-4 text-red-500 cursor-pointer hover:text-red-700" onClick={() => hangupCall(call.call_uuid)} />
            )}
          </div>
        </td>
      </tr>
    ))}
  </tbody>
</table>

        </div>
      </div>
    </div>
  );
}

export default LiveCalls;

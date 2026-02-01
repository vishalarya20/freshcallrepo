import React, { useEffect, useState } from "react";
import {
    Activity,
    Server,
    Cpu,
    HardDrive,
    CheckCircle,
    AlertTriangle,
    TrendingUp,
} from "lucide-react";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";

function Infrastructure() {
    const [system, setSystem] = useState(null);

 
  const [loading, setLoading] = useState(false);
 const token = localStorage.getItem("token");
const fetchSystemInfo = async () => {
  setLoading(true);

  try {
   

    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/system-info.php`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    if (res.status === 401) {
      console.log("Unauthorized - token expired or missing");
      return; // stop here
    }

    const data = await res.json();
    setSystem(data);

  } catch (err) {
    console.error(err);
  }

  setLoading(false);
};


   

    useEffect(() => {
        fetchSystemInfo();
        const interval = setInterval(fetchSystemInfo, 5000);
        return () => clearInterval(interval);
    }, []);

    if (!system) return <p className="p-6">Loading...</p>;

    // Prepare Dynamic Data
    const metrics = [
        {
            title: "System Uptime",
            value: system.uptime,
            status: "Running",
            icon: <Activity className="w-5 h-5 text-white" />,
            color: "bg-gradient-to-br from-emerald-500 to-green-400",
        },
        {
            title: "CPU Usage",
            value: system.cpu_usage,
            status: "Live",
            icon: <Cpu className="w-5 h-5 text-white" />,
            color: "bg-gradient-to-br from-blue-500 to-sky-400",
        },
        {
            title: "Memory Used",
            value: `${system.memory.used} / ${system.memory.total}`,
            status: `${system.memory.percent} used`,
            icon: <HardDrive className="w-5 h-5 text-white" />,
            color: "bg-gradient-to-br from-violet-500 to-purple-400",
        },
        {
            title: "Disk Usage",
            value: system.disk.used_percent,
            status: "Drive Health",
            icon: <HardDrive className="w-5 h-5 text-white" />,
            color: "bg-gradient-to-br from-amber-500 to-yellow-400",
        },
    ];

    // Convert load average into chart data
    const systemData = [
        { time: "1 min", load: system.load_average[0] * 100 },
        { time: "5 min", load: system.load_average[1] * 100 },
        { time: "15 min", load: system.load_average[2] * 100 },
    ];

    // Dynamic server status from services
    const servers = [
        {
            name: "Nginx",
            region: "Web Server",
            cpu: 0,
            memory: 0,
            disk: 0,
            uptime: "N/A",
            status: system.services.nginx === "active" ? "Healthy" : "Inactive",
        },
        {
            name: "MySQL",
            region: "Database Server",
            cpu: 0,
            memory: 0,
            disk: 0,
            uptime: "N/A",
            status: system.services.mysql === "active" ? "Healthy" : "Inactive",
        },
    ];

    const alerts = [
        {
            title: `CPU: ${system.cpu_usage}`,
            server: "System",
            time: "Live",
            icon: <Cpu className="w-4 h-4 text-blue-500" />,
        },
        {
            title: `Memory: ${system.memory.percent}`,
            server: "System",
            time: "Live",
            icon: <HardDrive className="w-4 h-4 text-amber-600" />,
        },
        {
            title: `Disk Used: ${system.disk.used_percent}`,
            server: "System",
            time: "Live",
            icon: <TrendingUp className="w-4 h-4 text-green-600" />,
        },
    ];

    return (
        <div className="p-2 bg-gray-50 min-h-screen">
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                Infrastructure Monitoring 
            </h2>
            <p className="text-sm text-gray-600 mb-6">
                Real-time health & performance overview (Auto-refreshes every 5 sec)
            </p>

            {/* Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {metrics.map((item) => (
                    <div
                        key={item.title}
                        className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 flex items-center gap-4"
                    >
                        <div className={`w-12 h-12 ${item.color} rounded-lg flex items-center justify-center`}>
                            {item.icon}
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">{item.title}</p>
                            <h3 className="text-xl font-semibold text-gray-800">{item.value}</h3>
                            <p className="text-xs text-gray-400">{item.status}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Load Average Chart */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8">
                <h3 className="text-gray-800 font-semibold mb-4 flex items-center gap-2">
                    <Cpu className="w-5 h-5 text-blue-500" /> System Load (1m / 5m / 15m)
                </h3>

                <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={systemData}>
                        <CartesianGrid strokeDasharray="4 4" stroke="#eee" />
                        <XAxis dataKey="time" />
                        <YAxis />
                        <Tooltip />
                        <Line
                            type="monotone"
                            dataKey="load"
                            stroke="#3b82f6"
                            strokeWidth={3}
                            dot={false}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            {/* Server Status & Alerts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 lg:col-span-2">
                    <h3 className="text-gray-800 font-semibold mb-4">Service Status</h3>

                    <div className="space-y-4">
                        {servers.map((srv) => (
                            <div
                                key={srv.name}
                                className="p-5 rounded-lg border bg-gray-50"
                            >
                                <div className="flex justify-between items-center mb-3">
                                    <div>
                                        <h4 className="text-gray-800 font-semibold flex items-center gap-2">
                                            <Server className="w-4 h-4 text-violet-600" />
                                            {srv.name}
                                        </h4>
                                        <p className="text-xs text-gray-500">{srv.region}</p>
                                    </div>
                                    <span
                                        className={`text-xs px-3 py-1 rounded-full font-medium ${
                                            srv.status === "Healthy"
                                                ? "bg-emerald-100 text-emerald-700"
                                                : "bg-red-100 text-red-700"
                                        }`}
                                    >
                                        {srv.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="text-gray-800 font-semibold mb-4">Live Alerts</h3>
                    <div className="space-y-3">
                        {alerts.map((alert, i) => (
                            <div
                                key={i}
                                className="p-4 bg-gray-50 rounded-lg border flex items-start gap-3"
                            >
                                <div>{alert.icon}</div>
                                <div>
                                    <p className="text-sm font-medium text-gray-800">{alert.title}</p>
                                    <p className="text-xs text-gray-500">{alert.server}</p>
                                    <p className="text-xs text-gray-400">{alert.time}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Infrastructure;

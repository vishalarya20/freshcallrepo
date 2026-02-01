import { useEffect, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import { 
  Settings, 
  Phone, 
  Bell, 
  Shield, 
  Mail, 
  Upload, 
  Save, 
  CheckCircle2, 
  AlertTriangle,
  ChevronDown
} from "lucide-react";

const UserSettings = () => {
  const [activeTab, setActiveTab] = useState("General");
  const [loading, setLoading] = useState(false);
  const [tenants, setTenants] = useState([]); // Added missing state

  const [settings, setSettings] = useState({
    company_name: "", // Matches the "name" attribute in InputGroup
    timezone: "",
    date_format: "",
    time_format: "",
    language: "",
    currency: "",
    maintenance: false,
    logo: null,
  });

  const [alldata, setalldata] = useState([]); // Added missing state

const fetchSettings = async () => {
  try {
    const res = await fetch(`${import.meta.env.VITE_API_URL}/get-settings.php`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-KEY": "nb@210209",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });
    const data = await res.json();
    if (data.status) {
      setalldata(data.settings); // All settings in one object
    } else {
      toast.error(data.message || "Failed to load settings");
    }
  } catch (err) {
    console.error(err);
    toast.error("Server error");
  }
};
useEffect(() => {
  fetchSettings();
}, []);



useEffect(() => {
  if (!alldata || Object.keys(alldata).length === 0) return;

  /* ---------- GENERAL ---------- */
  setSettings({
    company_name: alldata.companyname || "",
    timezone: alldata.timezone || "",
    date_format: alldata.dateformat || "",
    time_format: alldata.timeformat || "",
    language: alldata.language || "",
    currency: alldata.currency || "",
    maintenance: alldata.maintenance === "1",
    logo: alldata.logo
      ? `${import.meta.env.VITE_API_URL}/${alldata.logo}`
      : null,
  });

}, [alldata]);


  const tabs = [
    { name: "General", icon: Settings },
    { name: "Calls", icon: Phone },
    { name: "Notifications", icon: Bell },
    { name: "Security", icon: Shield },
    { name: "Email", icon: Mail },
  ];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleLogoChange = (e) => {
    setSettings((prev) => ({
      ...prev,
      logo: e.target.files[0],
    }));
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData();
    // Append all settings to formData
    Object.keys(settings).forEach(key => {
      formData.append(key, settings[key]);
    });

    if (!settings.company_name) {
      toast.error("Company name is required");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/save-general-settings.php`,
        {
          method: "POST",
          headers: {
            "X-API-KEY": "nb@210209",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: formData,
        }
      );

      const data = await res.json();

      if (data.status === true || data.status === 1) {
        toast.success(data.message);
      } else {
        toast.error(data.message || "Failed to update settings");
      }
    } catch (err) {
      console.error(err);
      toast.error("Server error");
    } finally {
      setLoading(false);
    }
  };

  const TIMEZONES = [
  { label: "UTC (Coordinated Universal Time)", value: "UTC" },
  { label: "EST (Eastern Standard Time)", value: "America/New_York" },
  { label: "CST (Central Standard Time)", value: "America/Chicago" },
  { label: "IST (India Standard Time)", value: "Asia/Kolkata" },
];

const TIME_FORMATS = [
  { label: "12 Hour (AM/PM)", value: "12" },
  { label: "24 Hour", value: "24" },
];


  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <Toaster position="top-right" />

      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-800">Settings</h2>
        <p className="text-sm text-gray-500 mt-1">Configure your PBX system settings</p>
      </div>

      {/* Cache Alert */}
      <div className="bg-[#f0fdf4] border border-[#bcf0da] p-3 rounded-lg flex items-center justify-between mb-6">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-green-800">Auto Cache Management Active</p>
            <p className="text-[12px] text-green-700">
              Cache is automatically cleared on all user interactions. This keeps your portal fast.
            </p>
          </div>
        </div>
        <span className="bg-green-600 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase">Active</span>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 mb-6 border-b border-gray-200">
        {tabs.map((tab) => (
          <button
            key={tab.name}
            onClick={() => setActiveTab(tab.name)}
            className={`flex items-center gap-2 px-6 py-3 text-sm font-medium transition-all relative ${
              activeTab === tab.name 
                ? "text-blue-600 border-b-2 border-blue-600 bg-white" 
                : "text-gray-500 hover:text-gray-700 hover:bg-gray-100"
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.name}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 min-h-[500px]">
        {activeTab === "General" && (
          <GeneralSettings
  settings={settings}
  handleSaveSettings={handleSaveSettings}
  handleChange={handleChange}
  handleLogoChange={handleLogoChange}
  loading={loading}
  TIMEZONES={TIMEZONES}
  TIME_FORMATS={TIME_FORMATS}
/>

        )}
       {activeTab === "Calls" && <CallSettings alldata={alldata} />}

        {activeTab === "Notifications" && <NotificationSettings alldata={alldata} />}
{activeTab === "Security" && <SecuritySettings alldata={alldata} />}
{activeTab === "Email" && <EmailSettings alldata={alldata} />}

      </div>
    </div>
  );
};

const GeneralSettings = ({
  settings,
  handleSaveSettings,
  handleChange,
  handleLogoChange,
  loading,
  TIMEZONES,
  TIME_FORMATS,
}) => (

  <form onSubmit={handleSaveSettings} className="space-y-8 animate-in fade-in duration-300">
    <div>
      <h3 className="text-lg font-semibold text-gray-800">General Settings</h3>
      <p className="text-sm text-gray-500">Configure basic system settings</p>
    </div>

    <div className="border border-gray-100 rounded-lg p-6 bg-gray-50/50">
      <label className="block text-sm font-semibold text-gray-700 mb-3">Company Logo</label>
      <div className="flex items-center gap-6">
       <div className="w-16 h-16 border bg-white rounded flex items-center justify-center text-gray-300 overflow-hidden">
  {settings.logo ? (
    typeof settings.logo === "string" ? (
      /* Logo from API */
      <img
        src={settings.logo}
        alt="Company Logo"
        className="w-full h-full object-cover"
      />
    ) : (
      /* Logo uploaded locally */
      <img
        src={URL.createObjectURL(settings.logo)}
        alt="Preview"
        className="w-full h-full object-cover"
      />
    )
  ) : (
    <Upload className="w-6 h-6" />
  )}
</div>

        <div className="flex-1">
           <p className="text-xs text-gray-400 mb-2">Upload your company logo (recommended size: 200x200px)</p>
           <input
            type="file"
            name="logo"
            onChange={handleLogoChange}
            className="text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
        </div>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
      <InputGroup label="Company Name" name="company_name" value={settings.company_name} onChange={handleChange} placeholder="My Company" />
      <InputGroup
  label="Timezone"
  name="timezone"
  value={settings.timezone}
  onChange={handleChange}
  isSelect
  placeholder="Select Timezone"
  options={TIMEZONES}
/>

<InputGroup
  label="Time Format"
  name="time_format"
  value={settings.time_format}
  onChange={handleChange}
  isSelect
  placeholder="Select Time Format"
  options={TIME_FORMATS}
/>

      <InputGroup
  label="Date Format"
  name="date_format"
  value={settings.date_format}
  onChange={handleChange}
  placeholder="MM/DD/YYYY"
/>

      <InputGroup label="Language" name="language" value={settings.language} onChange={handleChange} isSelect placeholder="English" />
      <InputGroup label="Currency" name="currency" value={settings.currency} onChange={handleChange} isSelect placeholder="USD ($)" />
    </div>

    <div className="border border-orange-100 bg-orange-50/30 p-4 rounded-lg flex items-center justify-between">
      <div className="flex gap-2">
        <AlertTriangle className="w-5 h-5 text-orange-500" />
        <div>
          <p className="text-sm font-semibold text-gray-800">Portal Maintenance Mode</p>
          <p className="text-xs text-orange-600">Prevent user access during updates</p>
        </div>
      </div>
      <Switch name="maintenance" checked={settings.maintenance} onChange={handleChange} />
    </div>

    <div className="flex justify-end">
      <button 
        type="submit" 
        disabled={loading}
        className="flex items-center gap-2 bg-[#00a3e0] hover:bg-[#008dbd] text-white px-8 py-2.5 rounded-lg text-sm font-medium transition-all disabled:opacity-50"
      >
        <Save className="w-4 h-4" />
        {loading ? "Saving..." : "Update Settings"}
      </button>
    </div>
  </form>
);

// Reusable Components
const InputGroup = ({
  label,
  placeholder,
  isSelect,
  type = "text",
  name,
  value,
  onChange,
  options = [],
}) => (
  <div className="space-y-1.5">
    <label className="text-[13px] font-semibold text-gray-700">
      {label}
    </label>

    <div className="relative">
      {isSelect ? (
        <select
          name={name}
          value={value}
          onChange={onChange}
          className="w-full appearance-none border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition bg-white"
        >
          <option value="">{placeholder}</option>

          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none transition"
        />
      )}

      {isSelect && (
        <ChevronDown className="absolute right-3 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
      )}
    </div>
  </div>
);



const Switch = ({ checked, onChange, name }) => (
  <label className="relative inline-flex items-center cursor-pointer">
    <input 
      type="checkbox" 
      name={name} 
      checked={checked} 
      onChange={onChange} 
      className="sr-only peer" 
    />
    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
  </label>
);

const CallSettings = ({ alldata }) => {
  const [loading, setLoading] = useState(false); // ✅ ADD THIS
  const [data, setData] = useState({
    max_duration: "3600",
    recording: false,
    voicemail: false,
    forwarding: false,
    sip_port: "",
    rtp_start: "",
    rtp_end: ""
  });

  useEffect(() => {
    if (!alldata) return;

    setData({
      max_duration: alldata.maxcallduration || "3600",
      recording: alldata.call_recording === "1",
      voicemail: alldata.voicemail === "1",
      forwarding: alldata.callforwarding === "1",
      sip_port: alldata.sip_post || "",
      rtp_start: alldata.rtp_port_start || "",
      rtp_end: alldata.rtp_port_end || ""
    });
  }, [alldata]);


  const handleSave = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/save-call-settings.php`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-KEY": "nb@210209", // Using your API key format
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (result.status === true || result.status === 1) {
        toast.success(result.message || "Call settings updated successfully");
      } else {
        toast.error(result.message || "Failed to update settings");
      }
    } catch (error) {
      console.error("API Error:", error);
      toast.error("Server connection failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div>
        <h3 className="text-lg font-semibold text-gray-800">Call Settings</h3>
        <p className="text-sm text-gray-500">Configure call routing and port features</p>
      </div>

      <div className="max-w-xs">
        <InputGroup 
          label="Max Call Duration (seconds)" 
          value={data.max_duration} 
          onChange={(e) => setData({...data, max_duration: e.target.value})} 
        />
      </div>

      <div className="space-y-4 max-w-2xl">
        <ToggleRow 
          label="Call Recording" 
          sub="Enable automatic call recording" 
          checked={data.recording} 
          onChange={() => setData({...data, recording: !data.recording})} 
        />
        <ToggleRow 
          label="Voicemail" 
          sub="Enable voicemail system" 
          checked={data.voicemail} 
          onChange={() => setData({...data, voicemail: !data.voicemail})} 
        />
        <ToggleRow 
          label="Call Forwarding" 
          sub="Allow call forwarding" 
          checked={data.forwarding} 
          onChange={() => setData({...data, forwarding: !data.forwarding})} 
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-gray-50">
         <InputGroup label="SIP Port" value={data.sip_port} onChange={(e) => setData({...data, sip_port: e.target.value})} />
         <InputGroup label="RTP Port Start" value={data.rtp_start} onChange={(e) => setData({...data, rtp_start: e.target.value})} />
         <InputGroup label="RTP Port End" value={data.rtp_end} onChange={(e) => setData({...data, rtp_end: e.target.value})} />
      </div>

      <div className="flex justify-end pt-4">
        <button 
          onClick={handleSave} 
          disabled={loading}
          className={`flex items-center gap-2 bg-[#00a3e0] hover:bg-[#008dbd] text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-all shadow-sm ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
        >
          {loading ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {loading ? "Saving..." : "Save Call Settings"}
        </button>
      </div>
    </div>
  );
};
const NotificationSettings = ({ alldata }) => {

  const [loading, setLoading] = useState(false);
  const [notifs, setNotifs] = useState({
    email: true,
    sms: false,
    missed_call: true,
    voicemail: true
  });

  useEffect(() => {
  if (!alldata) return;

  setNotifs({
    email: alldata.email_notification === "1",
    sms: alldata.sms_notification === "1",
    missed_call: alldata.missedcallalert === "1",
    voicemail: alldata.voicemail_alert === "1",
  });
}, [alldata]);


  const handleSave = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/save-notification-settings.php`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-KEY": "nb@210209",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(notifs),
      });

      const result = await response.json();

      if (result.status === true || result.status === 1) {
        toast.success(result.message || "Notification preferences saved!");
      } else {
        toast.error(result.message || "Failed to save preferences");
      }
    } catch (error) {
      console.error("API Error:", error);
      toast.error("Network error, please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div>
        <h3 className="text-lg font-semibold text-gray-800">Notification Settings</h3>
        <p className="text-sm text-gray-500">Manage how you receive alerts</p>
      </div>

      <div className="space-y-6 max-w-2xl">
        <ToggleRow 
          label="Email Notifications" 
          sub="Receive notifications via email" 
          checked={notifs.email} 
          onChange={() => setNotifs(prev => ({ ...prev, email: !prev.email }))} 
        />
        <ToggleRow 
          label="SMS Notifications" 
          sub="Receive notifications via SMS" 
          checked={notifs.sms} 
          onChange={() => setNotifs(prev => ({ ...prev, sms: !prev.sms }))} 
        />
        <ToggleRow 
          label="Missed Call Alerts" 
          sub="Get notified about missed calls" 
          checked={notifs.missed_call} 
          onChange={() => setNotifs(prev => ({ ...prev, missed_call: !prev.missed_call }))} 
        />
        <ToggleRow 
          label="Voicemail Alerts" 
          sub="Get notified about new voicemails" 
          checked={notifs.voicemail} 
          onChange={() => setNotifs(prev => ({ ...prev, voicemail: !prev.voicemail }))} 
        />
      </div>

      <div className="flex justify-end pt-4">
        <button 
          onClick={handleSave} 
          disabled={loading}
          className={`flex items-center gap-2 bg-[#00a3e0] hover:bg-[#008dbd] text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-all shadow-sm ${
            loading ? "opacity-70 cursor-not-allowed" : ""
          }`}
        >
          {loading ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {loading ? "Saving..." : "Save Preferences"}
        </button>
      </div>
    </div>
  );
};
const SecuritySettings = ({ alldata }) => {

  const [loading, setLoading] = useState(false);
  const [sec, setSec] = useState({ 
    tfa: false, 
    timeout: "30", 
    expiry: "90",
    failed_attempts: "5",
    ip_restriction: false 
  });

  useEffect(() => {
  if (!alldata) return;

  setSec({
    tfa: alldata.two_factor_auth === "1",
    ip_restriction: alldata.ip_restriction === "1",
    timeout: alldata.session_timeout || "30",
    expiry: alldata.password_expiry || "90",
    failed_attempts: alldata.failedloginattempt || "5",
  });
}, [alldata]);


  const handleSave = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/save-security-settings.php`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-KEY": "nb@210209",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(sec),
      });

      const result = await response.json();

      if (result.status === true || result.status === 1) {
        toast.success(result.message || "Security settings updated successfully");
      } else {
        toast.error(result.message || "Failed to update security");
      }
    } catch (error) {
      console.error("API Error:", error);
      toast.error("Server connection failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div>
        <h3 className="text-lg font-semibold text-gray-800">Security Settings</h3>
        <p className="text-sm text-gray-500">Configure security and access controls</p>
      </div>

      <div className="max-w-md space-y-6">
        {/* Two Factor Auth */}
        <ToggleRow 
          label="Two-Factor Authentication" 
          sub="Require 2FA for all users" 
          checked={sec.tfa} 
          onChange={() => setSec(prev => ({ ...prev, tfa: !prev.tfa }))} 
        />

        {/* IP Restriction */}
        <ToggleRow 
          label="IP Restriction" 
          sub="Enable IP based access control" 
          checked={sec.ip_restriction} 
          onChange={() => setSec(prev => ({ ...prev, ip_restriction: !prev.ip_restriction }))} 
        />

        <div className="grid grid-cols-1 gap-6 pt-2">
          <InputGroup 
            label="Session Timeout (minutes)" 
            placeholder="30"
            value={sec.timeout} 
            onChange={(e) => setSec({ ...sec, timeout: e.target.value })} 
          />
          
          <InputGroup 
            label="Password Expiry (days)" 
            placeholder="90"
            value={sec.expiry} 
            onChange={(e) => setSec({ ...sec, expiry: e.target.value })} 
          />

          <InputGroup 
            label="Failed Login Attempts" 
            placeholder="5"
            value={sec.failed_attempts} 
            onChange={(e) => setSec({ ...sec, failed_attempts: e.target.value })} 
          />
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <button 
          onClick={handleSave} 
          disabled={loading}
          className={`flex items-center gap-2 bg-[#00a3e0] hover:bg-[#008dbd] text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-all shadow-sm ${
            loading ? "opacity-70 cursor-not-allowed" : ""
          }`}
        >
          {loading ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {loading ? "Updating..." : "Update Security"}
        </button>
      </div>
    </div>
  );
};

const EmailSettings = ({ alldata }) => {

  const [loading, setLoading] = useState(false);
  const [smtp, setSmtp] = useState({
    host: "",
    port: "587",
    user: "",
    pass: "",
    from_email: "",
    from_name: "PBX System"
  });

  useEffect(() => {
  if (!alldata) return;

  setSmtp({
    host: alldata.smtp_server || "",
    port: alldata.smtp_port || "587",
    user: alldata.smtp_username || "",
    pass: alldata.smtp_password || "",
    from_email: alldata.from_email || "",
    from_name: alldata.from_name || "PBX System",
  });
}, [alldata]);


  const handleSave = async () => {
    // Basic validation
    if (!smtp.host || !smtp.user || !smtp.pass) {
      toast.error("Please fill in all required SMTP fields");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/save-email-settings.php`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-KEY": "nb@210209",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(smtp),
      });

      const result = await response.json();

      if (result.status === true || result.status === 1) {
        toast.success(result.message || "SMTP settings saved successfully");
      } else {
        toast.error(result.message || "Failed to save SMTP settings");
      }
    } catch (error) {
      console.error("API Error:", error);
      toast.error("Could not connect to the server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div>
        <h3 className="text-lg font-semibold text-gray-800">Email Settings</h3>
        <p className="text-sm text-gray-500">Configure SMTP settings for system-generated emails</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
        <InputGroup 
          label="SMTP Server" 
          placeholder="smtp.gmail.com" 
          value={smtp.host} 
          onChange={(e) => setSmtp({ ...smtp, host: e.target.value })} 
        />
        <InputGroup 
          label="SMTP Port" 
          placeholder="587" 
          value={smtp.port} 
          onChange={(e) => setSmtp({ ...smtp, port: e.target.value })} 
        />
        <InputGroup 
          label="SMTP Username" 
          placeholder="user@example.com" 
          value={smtp.user} 
          onChange={(e) => setSmtp({ ...smtp, user: e.target.value })} 
        />
        <InputGroup 
          label="SMTP Password" 
          type="password" 
          placeholder="••••••••" 
          value={smtp.pass} 
          onChange={(e) => setSmtp({ ...smtp, pass: e.target.value })} 
        />
        <InputGroup 
          label="From Email Address" 
          placeholder="noreply@yourdomain.com" 
          value={smtp.from_email} 
          onChange={(e) => setSmtp({ ...smtp, from_email: e.target.value })} 
        />
        <InputGroup 
          label="From Name" 
          placeholder="PBX Support" 
          value={smtp.from_name} 
          onChange={(e) => setSmtp({ ...smtp, from_name: e.target.value })} 
        />
      </div>

      <div className="flex justify-end pt-4">
        <button 
          onClick={handleSave} 
          disabled={loading}
          className={`flex items-center gap-2 bg-[#00a3e0] hover:bg-[#008dbd] text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-all shadow-sm ${
            loading ? "opacity-70 cursor-not-allowed" : ""
          }`}
        >
          {loading ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {loading ? "Saving Config..." : "Save SMTP Settings"}
        </button>
      </div>
    </div>
  );
};

const ToggleRow = ({ label, sub, checked, onChange }) => (
  <div className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
    <div>
      <p className="text-sm font-semibold text-gray-700">{label}</p>
      <p className="text-[12px] text-gray-500">{sub}</p>
    </div>
    <Switch checked={checked} onChange={onChange} />
  </div>
);

export default UserSettings;
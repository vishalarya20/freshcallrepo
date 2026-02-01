import { useEffect, useState } from "react";
import { Phone, Plus, Upload, Download, Edit,UploadCloud,FileText,X } from "lucide-react";
import Swal from "sweetalert2";
import toast, { Toaster } from "react-hot-toast";
import Input from "../Components/Input";

import Modal from "../Components/Modal";
import Select from "react-select";



function Numbers() {
const token = localStorage.getItem('token');
const [numbers, setNumbers] = useState([]);
const [currentPage, setCurrentPage] = useState(1);
const [recordsPerPage, setRecordsPerPage] = useState(10);
 const rolecheck = localStorage.getItem("role");
const [editCountry, setEditCountry] = useState("");
const [csvFile, setCsvFile] = useState(null);
const [uploading, setUploading] = useState(false);
const [filteredExtensions, setFilteredExtensions] = useState([]);
const [filteredGroups, setFilteredGroups] = useState([]);
const [editFilteredExtensions, setEditFilteredExtensions] = useState([]);
const [editFilteredGroups, setEditFilteredGroups] = useState([]);
const [showAddModal, setShowAddModal] = useState(false);
const [showImportModal, setShowImportModal] = useState(false);
const [showAssignModal, setShowAssignModal] = useState(false);
const [alluser, setalluser] = useState([]); // Dynamic data state
const [singleuser, setsingleuser] = useState([]); // Dynamic data state
    // Add modal fields
const [groups, setGroups] = useState([]);
const [extensions, setExtensions] = useState([]);
const [editDidId, setEditDidId] = useState(null);

const [searchText, setSearchText] = useState("");
const [showBulkAssignModal, setShowBulkAssignModal] = useState(false);

const [selectedDids, setSelectedDids] = useState([]);
// example: [{ did: 12, didnum: "18556463999" }]

const [bulkForm, setBulkForm] = useState({
  tenant: "",
  ringGroup: "",
  extension: "",
});


const [showEditModal, setShowEditModal] = useState(false);

const [editDid, setEditDid] = useState("");
const [editMonthlyCharge, setEditMonthlyCharge] = useState("");
const [editExpiry, setEditExpiry] = useState("");
const [addCountry, setAddCountry] = useState("");

const [editCallRatePlan, setEditCallRatePlan] = useState("");
const [editInboundRate, setEditInboundRate] = useState("");

const [editAssign, setEditAssign] = useState({
  tenant: "",
  ringGroup: "",
  extension: ""
});


const authHeaders = () => ({
  "Content-Type": "application/json",
  "X-API-KEY": "nb@210209",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});


const [extensionSearch, setExtensionSearch] = useState("");
const [groupSearch, setGroupSearch] = useState("");
const [addType, setAddType] = useState("");
const [ringGroups, setRingGroups] = useState([]);
const [addGroup, setAddGroup] = useState("");
const [addExtension, setAddExtension] = useState("");
const [addDid, setAddDid] = useState("");
const [monthlyCharge, setMonthlyCharge] = useState(0);
const [addExpiry, setAddExpiry] = useState("");
const [addCallRateName, setAddCallRateName] = useState("");
const [addCallRate, setAddCallRate] = useState("");
const [addCallRatePlan, setAddCallRatePlan] = useState("");

const [callRatePlans, setCallRatePlans] = useState([]);
 const fetchCallRates = async () => {
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/call-rate-plans.php`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json"
          }
        }
      );

      const data = await res.json();

      if (data.status) {
        setCallRatePlans(data.data);
      }
    } catch (err) {
      console.error("Failed to fetch call rates", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCallRates();
  }, []);



    // EDIT STATES
const [editId, setEditId] = useState("");

const [editType, setEditType] = useState("");         // NEW
const [editExtension, setEditExtension] = useState("");
const [editGroup, setEditGroup] = useState("");       // NEW

const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);
const [importText, setImportText] = useState("");
const fetchDidList = async () => {
        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/getdidlist.php`, {
                method: "POST",
               headers: authHeaders(),
            });
            const data = await res.json();
            if (data.status == true)
             {
             setNumbers(data.did_response);
             }
             else
             {

           
        }
        } catch (err) {
            console.error(err);
            alert("Unable to fetch DID list");
        }
    };


    const filteredNumbers = numbers.filter((num) =>
  `${num.did} ${num.contactname ?? ""} ${num.country ?? ""} ${num.provider ?? ""}`
    .toLowerCase()
    .includes(searchText.toLowerCase())
);

const indexOfLastRecord = currentPage * recordsPerPage;
const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;

const currentNumbers = filteredNumbers.slice(
  indexOfFirstRecord,
  indexOfLastRecord
);

const totalPages = Math.ceil(filteredNumbers.length / recordsPerPage);

  
  const handleAddNumber = async (e) => {
    e.preventDefault();

    if (!addDid || !addCountry || !addCallRate || !addExpiry) {
        toast.error("Please fill all required fields");
        return;
    }

    try {
        const res = await fetch(
          `${import.meta.env.VITE_API_URL}/addnewdidnumber.php`,
          {
            method: "POST",
            headers: authHeaders(),
            body: JSON.stringify({
                did: addDid,
                monthly_charge: monthlyCharge,
                country: addCountry,
               call_rate_name: addCallRateName, // USA Standard - United States
               inbound_rate: addCallRate,       // 0.0050
                expiry_days: addExpiry
            })
        });

        const data = await res.json();

        if (data.status) {
            toast.success(data.message);
            fetchDidList();

            setAddDid("");
            setMonthlyCharge(0);
            setAddCountry("");
            setAddCallRate("");
            setAddExpiry("");
            setShowAddModal(false);
        } else {
            toast.error(data.message);
        }
    } catch (err) {
        console.error(err);
        toast.error("Server Error");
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



const handleEditClick = (row) => {
 
    setEditDidId(row.didid);

  setEditDid(row.did);
  setEditMonthlyCharge(row.montly_charge);
  setEditExpiry(String(row.expiry_date));
  setEditCountry(row.country);

  // 🔥 USE call_rates (AS YOU SAID)
  if (row.call_rates) {
    setEditCallRatePlan(row.call_rates);
    setEditInboundRate(row.inbound_rate);
  } else {
    setEditCallRatePlan("");
    setEditInboundRate("");
  }
setEditAssign({
  tenant: row.assigned_user ? String(row.assigned_user) : "",
  extension: row.extention ? String(row.extention) : "",
  ringGroup: row.group_name ? String(row.group_name) : ""
});


  setShowEditModal(true);
};







   /** Update existing DID */
const handleUpdateNumber = async (e) => {
  e.preventDefault();

  if (!editDidId) {
    toast.error("Invalid DID selected.");
    return;
  }

  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/updatedid.php`,
      {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          did_id: editDidId,                 // 🔥 UNIQUE ID
          did_no: editDid,                   // DID NUMBER
          montly_charge: editMonthlyCharge,
          expiry_date: editExpiry,
          country: editCountry,
          call_rates: editCallRatePlan,      // 🔥 selected call rate
          inbound_rate: editInboundRate,
          assigned_user: editAssign.tenant,
          group_rings: editAssign.ringGroup,
          extention: editAssign.extension
        })
      }
    );

    const data = await res.json();

    if (data.status === true) {
      toast.success(data.message);

      fetchDidList();           // refresh list
      setShowEditModal(false);  // close modal

      // RESET STATES
      setEditDidId(null);
      setEditDid("");
      setEditMonthlyCharge("");
      setEditExpiry("");
      setEditCountry("");
      setEditCallRatePlan("");
      setEditInboundRate("");
      setEditAssign({
        tenant: "",
        ringGroup: "",
        extension: ""
      });

    } else {
      toast.error(data.message);
    }

  } catch (err) {
    console.error(err);
    toast.error("Server Error");
  }
};


    /** Delete DID */
const handleDelete = async (did,didnum) => {
  
     const result = await Swal.fire({
        title: "Are you sure?",
        text: `Delete Number: ${didnum}?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, Delete!",
        cancelButtonText: "Cancel"
    });

    if (!result.isConfirmed) return;

    try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/deletedid.php`, {
            method: "POST",
             headers: authHeaders(),
            body: JSON.stringify({ did,didnum })
        });

        const data = await res.json();

        if (data.status == true) {
            fetchDidList();
            toast.success(data.message);
            
        } else {
            toast.error(data.message);
        }
    } catch (err) {
        console.error(err);
        toast.error("Server Error");
    }
};


  /** Open assign modal */
const handleAssignClick = (num) => {
  setAssignForm({
    didid: num.didid,   // 👈 REAL ID (DB wala)
    number: num.did,      // 👈 display ke liye
    tenant: "",
    ringGroup: "",
    extension: "",
  });
  setShowAssignModal(true);
};



    /** Handle import numbers (bulk) */
    const handleImportNumbers = (e) => {
        e.preventDefault();
        if (!importText.trim()) return alert("Enter at least one number!");
        const newNumbers = importText
            .split("\n")
            .map(line => line.split(",").map(x => x.trim()))
            .filter(arr => arr.length >= 2)
            .map(([did, extension]) => ({ did, extension }));
        setNumbers(prev => [...prev, ...newNumbers]);
        setImportText("");
        setShowImportModal(false);
    };


    const handleSearchClick = async () => {
    if (!searchText.trim()) {   // ✅ If input is empty or just spaces
        fetchDidList();         // Fetch all data by default
        return;
    }

    try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/did_search.php`, {
            method: "POST",
             headers: authHeaders(),
            body: JSON.stringify({ did: searchText })
        });

        const data = await res.json();
        console.log("Search Response:", data);

        if (data.status === true && data.data) {
            setNumbers([data.data]); // Show search result
        } else {
            setNumbers([]);          // Empty result if nothing found
        }

    } catch (err) {
        console.error(err);
      
        toast.error("Search API Error");
    }
};


useEffect(() => {
    if (!searchText.trim()) {
        fetchDidList();
    }
}, [searchText]);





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




 const fetchSingleUser = async () => {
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

            const response = await fetch(`${import.meta.env.VITE_API_URL}/reports-single-user-fetch.php`, {
                 method: "POST",
                  headers: authHeaders(),
            });

            const data = await response.json();

            if (!response.ok || data.status !== 1) {
                // API se aayi hui error message dikhana
                throw new Error(data.message || 'Failed to fetch CDR logs.');
            }

            // State mein CDR logs ko store karna
            setsingleuser(data.fetchuser);

        } catch (err) {
            console.error("Fetch error:", err);
            setError(err.message || 'An unknown error occurred during fetch.');
        } finally {
            setLoading(false);
        }
    };

      useEffect(() => {
       
        fetchSingleUser();
    }, []); 
    


const [assignForm, setAssignForm] = useState({
  didid: "",       // 👈 IMPORTANT
  number: "",       // optional (display ke liye)
  tenant: "",
  ringGroup: "",
  extension: "",
});


 useEffect(() => {
  if (showAssignModal) {
    setAssignForm(prev => ({
      ...prev,
      tenant: "",
      ringGroup: "",
      extension: ""
    }));
  }
}, [showAssignModal]);


 const handleCallRateChange = (e) => {
  const selectedRateName = e.target.value;

  const plan = callRatePlans.find(
    p => p.rate_name === selectedRateName
  );

  // ✅ BOTH SET KARO
  setAddCallRateName(selectedRateName);
  setAddCallRate(plan ? plan.inbound_rate : "");
};





const handleAssignNumber = async (e) => {
  e.preventDefault();
  

  if (!assignForm.didid) {
     toast.error("Invalid DID");
   
    return;
  }

  if (!assignForm.tenant) {
     toast.error("Please select a user");
   
    return;
  }

  if (!assignForm.ringGroup && !assignForm.extension) {
   
     toast.error("Select either Ring Group or Extension");
    return;
  }

  const payload = {
    didid: assignForm.didid, 
    did: assignForm.number, 
    tenant_id: assignForm.tenant,
    ring_group_id: assignForm.ringGroup || null,
    extension_id: assignForm.extension || null,
  };

  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/assign_did.php`,
      {
        method: "POST",
         headers: authHeaders(),
        body: JSON.stringify(payload),
      }
    );

    const data = await res.json();

    if (data.status==true) {

      toast.success(data.message || "Assignment failed");
      fetchDidList();
    }

    else
    {
     toast.error(data.message)   
    }

    // ✅ Update UI instantly using did_id
    setNumbers(prev =>
      prev.map(n =>
        n.didid === assignForm.didid
          ? {
              ...n,
              tenant_id: assignForm.tenant,
              ring_group_id: assignForm.ringGroup,
              extension_id: assignForm.extension,
            }
          : n
      )
    );

    setShowAssignModal(false);
  } catch (err) {
    console.error("Assign error:", err);
    toast.error("Server error");
   
  }
};

const handleBulkAssign = async (e) => {
  e.preventDefault();

  if (!assignForm.tenant) {
    toast.error("Select user");
    return;
  }

  if (!assignForm.ringGroup && !assignForm.extension) {
    toast.error("Select ring group or extension");
    return;
  }

  const payload = {
    did_ids: selectedDids,
    tenant_id: assignForm.tenant,
    ring_group_id: assignForm.ringGroup || null,
    extension_id: assignForm.extension || null,
  };

  const res = await fetch(
    `${import.meta.env.VITE_API_URL}/bulk_assign_did.php`,
    {
      method: "POST",
      headers: {
        ...authHeaders(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  const data = await res.json();

  if (data.status === true) {
    toast.success(data.message);
    setShowBulkAssignModal(false);
    setSelectedDids([]);
    setAssignForm({ tenant: "", ringGroup: "", extension: "" });
    fetchDidList();
  } else {
    toast.error(data.message || "Bulk assign failed");
  }
};


const handleBulkUnassign = async () => {
  if (selectedDids.length === 0) return;

  const result = await Swal.fire({
    title: "Unassign selected numbers?",
    text: `Unassign ${selectedDids.length} numbers`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, Unassign",
  });

  if (!result.isConfirmed) return;

  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/bulk_unassign_did.php`,
      {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          dids: selectedDids
        })
      }
    );

    const data = await res.json();

    if (data.status === true) {
      toast.success(data.message);
      fetchDidList();
      setSelectedDids([]);
    } else {
      toast.error(data.message);
    }
  } catch (err) {
    console.error(err);
    toast.error("Server Error");
  }
};


const handleCheckAll = (e) => {
  if (e.target.checked) {
    const allDids = filteredNumbers.map(n => ({
      did: n.didid,
      didnum: n.did
    }));

    setSelectedDids(allDids);
  } else {
    setSelectedDids([]);
  }
};




const handleSingleCheck = (item) => {
  setSelectedDids(prev => {
    const exists = prev.some(d => d.did === item.didid);

    if (exists) {
      return prev.filter(d => d.did !== item.didid);
    } else {
      return [
        ...prev,
        {
          did: item.didid,
          didnum: item.did
        }
      ];
    }
  });
};



const downloadSampleCSV = () => {
  window.open(
    "https://console.telesyncpro.com/allapi/sample_did_upload.php",
    "_blank"
  );
};




const handleFileSelect = (e) => {
  const file = e.target.files[0];
  if (file && file.name.endsWith(".csv")) {
    setCsvFile(file);
  } else {
    toast.error("Only CSV files are allowed");
  }
};


const handleCSVUpload = async () => {
  if (!csvFile) {
    toast.error("Please select a CSV file");
    return;
  }

  const formData = new FormData();
  formData.append("file", csvFile);

  try {
    setUploading(true);

    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/bulk-upload-did.php`,
      {
        method: "POST",
        headers: authHeaders(),
        body: formData
      }
    );

    const data = await res.json();

    if (data.status==true) {
      toast.success(data.message || "Numbers uploaded successfully");
      fetchDidList();
      setShowImportModal(false);
      setCsvFile(null);
    } else {
      toast.error(data.message || "Upload failed");
    }
  } catch (err) {
    console.error(err);
    toast.error("Server Error");
  } finally {
    setUploading(false);
  }
};


  /** Load all extensions for dropdown */
    const loadExtensions = () => {
  fetch(`${import.meta.env.VITE_API_URL}/getallextentionapi.php`, {
    method: "GET",
     headers: authHeaders(),
  })
    .then(res => res.json())
    .then(data => {
      if (data.success && data.users) {
        setExtensions(data.users); // 🔥 direct full object
      }
    })
    .catch(err => console.error("Extension load error:", err));
};


/** Bulk Delete DIDs */
const handleBulkDelete = async () => {
  if (selectedDids.length === 0) return;

  const result = await Swal.fire({
    title: "Are you sure?",
    text: `Delete ${selectedDids.length} selected numbers?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, Delete!",
    cancelButtonText: "Cancel"
  });

  if (!result.isConfirmed) return;

  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/bulkdeletedid.php`,
      {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          bulk: true,
          dids: selectedDids   // 👉 array of did IDs
        })
      }
    );

    const data = await res.json();

    if (data.status == true) {
      fetchDidList();          // refresh list
      setSelectedDids([]);     // clear selection
      toast.success(data.message);
    } else {
      toast.error(data.message);
    }
  } catch (err) {
    console.error(err);
    toast.error("Server Error");
  }
};







        // Load Ring Groups
  const loadRingGroups = async () => {
  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/allringgrouplist.php`,
      {
        method: "POST",
         headers: authHeaders(),
        body: JSON.stringify({})
      }
    );

    const data = await res.json();
    console.log("RingGroup API:", data);

    if ((data.status ==1) && data.allgrouprings) {
      setGroups(data.allgrouprings);
    }
  } catch (err) {
    console.error("Failed loading groups:", err);
  }
};


    useEffect(() => {
        loadRingGroups();
        fetchDidList();
        loadExtensions();
    }, []);


useEffect(() => {
  if (!assignForm.tenant) {
    setFilteredExtensions([]);
    setFilteredGroups([]);
    return;
  }

  // ✅ EXTENSIONS → user_id
  const userExtensions = extensions.filter(
  ext => String(ext.user_id) === String(assignForm.tenant)
);


  // ✅ RING GROUPS → user_id
  const userGroups = groups.filter(
    grp => String(grp.user_id) === String(assignForm.tenant)
  );

  setFilteredExtensions(userExtensions);
  setFilteredGroups(userGroups);

}, [assignForm.tenant, extensions, groups]);



useEffect(() => {
  if (!editAssign.tenant) {
    setEditFilteredExtensions([]);
    setEditFilteredGroups([]);
    return;
  }

  setEditFilteredExtensions(
    extensions.filter(
      extnew => String(extnew.user_id) === String(editAssign.tenant))
  );

  setEditFilteredGroups(
    groups.filter(
      grp => String(grp.user_id) === String(editAssign.tenant)
    )
  );

}, [editAssign.tenant, extensions, groups]);

// ===== Assignment visibility flags =====
const hasUser = !!editAssign.tenant;
const hasRingGroup = !!editAssign.ringGroup;
const hasExtension = !!editAssign.extension;

// DB me dono blank hain
const noAssignmentInDB = hasUser && !hasRingGroup && !hasExtension;
    return (
        <div className="p-2 bg-gray-50 min-h-screen">
         <Toaster position="top-right" reverseOrder={false} />
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
                <div>
                    <h2 className="text-2xl font-semibold text-gray-800 mb-2">Number Calls</h2>
                    <p className="text-sm text-gray-600">Real-time monitoring of active calls</p>
                </div>
              
            </div>

           {/* Search + Actions */}
<div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 mb-6">
  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

    {/* Search Input */}
    <div className="relative flex-1 max-w-full md:max-w-xs">
      <input
        type="text"
        placeholder="Search by number, user or provider..."
        className="w-full border border-gray-300 rounded-lg pl-10 pr-4 py-2 text-sm
                   focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
      />
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
        🔍
      </span>
    </div>

   


    {/* Buttons */}
    <div className="flex flex-wrap gap-3 justify-end items-center">
      {/* Add Number */}
       {permissions && permissions["create number calls"] == true && (
      <button
        onClick={() => setShowAddModal(true)}
        className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700
                   text-white px-4 py-2.5 rounded-lg text-sm font-medium
                   shadow-sm hover:shadow transition"
      >
        <Plus className="w-4 h-4" />
        Add Number
      </button>
      )}

      {/* Bulk Actions */}
      {selectedDids.length > 0 && (
        <>
          <button
            onClick={() => setShowBulkAssignModal(true)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm"
          >
            Bulk Assign ({selectedDids.length})
          </button>

          <button
            onClick={handleBulkUnassign}
            className="bg-yellow-500 text-white px-4 py-2 rounded-lg text-sm"
          >
            Bulk Unassign ({selectedDids.length})
          </button>

          <button
            onClick={handleBulkDelete}
            className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm"
          >
            Bulk Delete ({selectedDids.length})
          </button>
        </>
      )}

      {/* Import Numbers */}
       {permissions && permissions["import number"] == true && (
      <button
        onClick={() => setShowImportModal(true)}
        className="flex items-center gap-2 border border-gray-300
                   text-gray-700 px-4 py-2.5 rounded-lg text-sm font-medium
                   hover:bg-gray-100 transition"
      >
        <Upload className="w-4 h-4" />
        Import Numbers
      </button>
      )}
    </div>
  </div>
</div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
  <table className="min-w-full text-sm text-gray-700">
    <thead className="bg-gray-50 border-b">
      <tr className="text-left text-gray-600">
        <th className="px-4 py-3">
         {permissions && permissions["checkbox number"] == true && (
    <input
  type="checkbox"
  onChange={handleCheckAll}
  checked={
    filteredNumbers.length > 0 &&
    selectedDids.length === filteredNumbers.length
  }
/> 
)}





        </th>
        <th className="px-4 py-3">Phone Number</th>
        <th className="px-4 py-3">Country</th>
       {rolecheck !== 'User' && (
    <th className="px-4 py-3">Provider</th>
)}

        <th className="px-4 py-3">Inbound Rate</th>
        
        <th className="px-4 py-3">Assigned User</th>
        <th className="px-4 py-3">Assign Date</th>
        <th className="px-4 py-3">Current Status</th>
        <th className="px-4 py-3 text-center">Actions</th>
      </tr>
    </thead>

    <tbody>
      {currentNumbers.map((num, idx) => (


        <tr
          key={idx}
          className="border-b last:border-none hover:bg-gray-50"
        >
          {/* Checkbox */}
       <td className="px-4 py-3">
  {permissions && permissions["checkbox number"] == true && (
    <input
      type="checkbox"
      checked={selectedDids.some(d => d.did === num.didid)}
      onChange={() => handleSingleCheck(num)}
      className="rounded border-gray-300"
    />
    )}

</td>



          {/* Phone */}
          <td className="px-4 py-3 font-medium text-gray-800">
            {num.did}
          </td>

          {/* Country */}
          <td className="px-4 py-3">
            <span className="px-2 py-1 text-xs font-medium rounded bg-blue-50 text-blue-600">
              {num.country || "USA"}
            </span>
          </td>

         {rolecheck !== 'User' && (
  <td className="px-4 py-3">
    {num.provider_name || "N/A"}
  </td>
)}

          <td className="px-4 py-3">
            {num.inbound_rate || "0"}
          </td>

          

          {/* Assigned User */}
          <td className="px-4 py-3">
            {num.contactname ? (
              <span className="px-2 py-1 text-xs rounded bg-indigo-50 text-indigo-600">
                {num.contactname}
              </span>
            ) : (
              "-"
            )}
          </td>

          {/* Assign Date */}
          <td className="px-4 py-3 text-gray-500">
            {num.assign_date || "-"}
          </td>

          {/* Status */}
          <td className="px-4 py-3">
            {num.assign_status ==1 ? (
              <span className="px-3 py-1 text-xs rounded-full bg-blue-100 text-blue-700">
                Assigned
              </span>
            ) : (
              <span className="px-3 py-1 text-xs rounded-full bg-gray-100 text-gray-600">
                Available
              </span>
            )}
          </td>

 
          {/* Actions */}
          <td className="px-4 py-3">
            <div className="flex items-center justify-center gap-2">
             {num.assign_status == 0 &&
      permissions &&
      permissions["assign number"] === true && (
        <button
          onClick={() => handleAssignClick(num)}
          className="p-2 rounded-md border border-gray-200 hover:bg-gray-100"
          title="Assign"
        >
          🔗
        </button>
      )}

             {permissions && permissions["edit number calls"] == true && (
              <button
                onClick={() => handleEditClick(num)}
                className="p-2 rounded-md border border-gray-200 hover:bg-gray-100"
                title="Edit"
              >
                ✏️
              </button>
              )}

            {permissions && permissions["delete number calls"] == true && (
              <button
                onClick={() => handleDelete(num.didid,num.did)}
                className="p-2 rounded-md border border-red-200 text-red-600 hover:bg-red-50"
                title="Delete"
              >
                🗑
              </button>
              )}
            </div>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
{/* STANDARD TABLE FOOTER */}
<div className="mt-4 px-4 py-4 flex flex-wrap items-center justify-between gap-4 bg-white rounded-lg">

  {/* LEFT: Showing info */}
  <div className="text-sm text-gray-700 whitespace-nowrap">
    Showing{" "}
    <span className="font-semibold text-gray-900">
      {filteredNumbers.length === 0
        ? 0
        : indexOfFirstRecord + 1}
    </span>{" "}
    to{" "}
    <span className="font-semibold text-gray-900">
      {Math.min(indexOfLastRecord, filteredNumbers.length)}
    </span>{" "}
    of{" "}
    <span className="font-semibold text-gray-900">
      {filteredNumbers.length}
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


            {/* Add Modal */}
            {showAddModal && (
  /* Main Overlay: Modal ko center mein lane ke liye */
  <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4">
    
    {/* Modal Box: max-h aur flex-col scroll handle karne ke liye */}
    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-[550px] max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
      
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 shrink-0">
        <h3 className="text-xl font-bold text-slate-800 tracking-tight">
          Add New Number
        </h3>
        <button
          onClick={() => setShowAddModal(false)}
          className="p-1.5 hover:bg-gray-100 rounded-full text-gray-400 transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      {/* Scrollable Form Body */}
      <div className="p-6 overflow-y-auto custom-scrollbar">
        <form onSubmit={handleAddNumber} className="space-y-5">
          
          <p className="text-sm text-gray-500 -mt-2">Add a new phone number to your inventory.</p>

          {/* Number Input */}
          <div className="space-y-1.5">
            <label className="text-sm font-bold text-slate-700">Number *</label>
            <input 
              type="text"
              value={addDid}
              onChange={e => setAddDid(e.target.value)}
              placeholder="+1 555-123-4567"
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-sky-100 focus:border-sky-400 outline-none transition-all"
            />
          </div>

          {/* Monthly Charges */}
          <label className="text-sm font-bold text-slate-700">Montly Charge *</label>
          <input 
  type="number"
  value={monthlyCharge}
  onChange={(e) => setMonthlyCharge(e.target.value)}
  className="w-full border rounded-lg px-4 py-2.5 text-sm"
/>


          {/* Country Dropdown */}
         {/* Country Dropdown */}
<div className="space-y-1.5">
  <label className="text-sm font-bold text-slate-700">Country *</label>
  <div className="relative">
    <select 
      required
      value={addCountry} // Aapki state variable
      onChange={(e) => setAddCountry(e.target.value)}
      className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-sky-100 focus:border-sky-400 outline-none transition-all appearance-none bg-white pr-10"
    >
      <option value="" disabled>Choose a country</option>
      {[
        "United States", "Canada", "United Kingdom", "India", "Australia", 
        "Germany", "France", "United Arab Emirates", "Saudi Arabia", 
        "Singapore", "China", "Japan", "Brazil", "Mexico", "South Africa"
      ].map((country) => (
        <option key={country} value={country}>
          {country}
        </option>
      ))}
    </select>
    
    {/* Custom Dropdown Arrow Icon (Screenshot ki tarah dikhne ke liye) */}
    <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-gray-400">
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
      </svg>
    </div>
  </div>
</div>

          {/* Call Rates Dropdown */}
         {/* Call Rates Dropdown */}
<div className="space-y-1.5">
  <label className="text-sm font-bold text-slate-700">Call Rates *</label>

  <select
  required
  value={addCallRateName}   // 🔥 IMPORTANT
  onChange={handleCallRateChange}
  className="w-full border rounded-lg px-4 py-2"
>
  <option value="">Select Call Rate</option>

  {callRatePlans.map(plan => (
    <option key={plan.rate_name} value={plan.rate_name}>
      {plan.rate_name}
    </option>
  ))}
</select>

</div>

<div className="space-y-1.5">
  <label className="text-sm font-bold text-slate-700">
    Inbound Rate (Auto)
  </label>

  <input
    disabled
    value={`${addCallRate} / min`}
    className="w-full border bg-gray-50 rounded-lg px-4 py-2"
  />
</div>


          {/* Expiry Date */}
         {/* Expiry Date Dropdown */}
<div className="space-y-1.5">
  <label className="text-sm font-bold text-slate-700">Expiry Date *</label>
  <div className="relative">
    <select 
      required
      value={addExpiry} // Top par const [addExpiry, setAddExpiry] = useState(""); add karein
      onChange={(e) => setAddExpiry(e.target.value)}
      className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-sky-100 focus:border-sky-400 outline-none appearance-none bg-white transition-all pr-10"
    >
      <option value="" disabled>Select expiry days</option>
      {/* 1 se 28 days ki loop */}
      {Array.from({ length: 28 }, (_, i) => i + 1).map((day) => (
        <option key={day} value={day}>
          {day} {day === 1 ? 'Day' : 'Days'}
        </option>
      ))}
    </select>
    
    {/* Custom Dropdown Arrow as per screenshot */}
    <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-gray-400">
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
      </svg>
    </div>
  </div>
  <p className="text-xs text-gray-400">
    Number of days until this call rate expires for this number
  </p>
</div>

          {/* Blue Info Box: Exact as screenshot */}
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex gap-3">
            <div className="text-blue-600 font-bold">Info:</div>
            <p className="text-[13px] text-blue-700 leading-relaxed">
              The rate information is automatically populated based on your selected call rate plan from Call Rate Management.
            </p>
          </div>

          {/* Submit/Cancel Buttons */}
          <div className="flex justify-end gap-3 pt-4 shrink-0">
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="px-6 py-2.5 text-slate-600 font-bold hover:bg-gray-100 rounded-xl transition-colors text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#40c4ff] hover:bg-[#00b0ff] text-white font-bold rounded-xl shadow-lg shadow-sky-100 transition-all text-sm"
            >
              Add Number
            </button>
          </div>
        </form>
      </div>
    </div>

    {/* Custom Scrollbar CSS */}
    <style jsx>{`
      .custom-scrollbar::-webkit-scrollbar { width: 5px; }
      .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
      .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
    `}</style>
  </div>
)}


{showBulkAssignModal && (
  <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/40">
    <div className="bg-white w-full max-w-[500px] rounded-xl shadow-xl">

      {/* Header */}
      <div className="px-6 py-4 border-b flex justify-between">
        <div>
          <h3 className="text-lg font-bold">Bulk Assign DID</h3>
          <p className="text-xs text-gray-500">
            Assigning {selectedDids.length} numbers
          </p>
        </div>
        <button onClick={() => setShowBulkAssignModal(false)}>✕</button>
      </div>

      <form onSubmit={handleBulkAssign} className="p-6 space-y-5">

        {/* User */}
      <div>
  <label className="text-sm font-bold">Select User</label>

  <Select
    options={singleuser?.map(user => ({
      value: user.tenantsid,
      label: `${user.contactname} (${user.email}) (${user.accounttype})`
    }))}
    value={
      singleuser
        ?.map(user => ({
          value: user.tenantsid,
          label: `${user.contactname} (${user.email}) (${user.accounttype})`
        }))
        .find(opt => opt.value === assignForm.tenant) || null
    }
    onChange={option =>
      setAssignForm({ ...assignForm, tenant: option?.value || "" })
    }
    placeholder="Search user..."
    isSearchable
  />
</div>

        {assignForm.tenant && (
          <>
            {/* Ring Group */}
            <div>
              <label className="text-sm font-bold">
                Select Ring Group (Optional)
              </label>
              <select
                disabled={!!assignForm.extension}
                value={assignForm.ringGroup}
                onChange={e =>
                  setAssignForm({
                    ...assignForm,
                    ringGroup: e.target.value,
                    extension: "",
                  })
                }
                className="w-full border rounded-lg px-4 py-2.5 text-sm disabled:bg-gray-100"
              >
                <option value="">Select Ring Group</option>
                {filteredGroups.map(g => (
  <option key={g.group_name} value={g.group_name}>
    {g.group_name} ({g.strategy})
  </option>
))}
              </select>
            </div>

            {/* Extension */}
            <div>
              <label className="text-sm font-bold">
                Select Extension (Optional)
              </label>
              <select
                disabled={!!assignForm.ringGroup}
                value={assignForm.extension}
                onChange={e =>
                  setAssignForm({
                    ...assignForm,
                    extension: e.target.value,
                    ringGroup: "",
                  })
                }
                className="w-full border rounded-lg px-4 py-2.5 text-sm disabled:bg-gray-100"
              >
                <option value="">Select Extension</option>
              {filteredExtensions.map(ext => (
  <option key={ext.extension_no} value={ext.extension_no}>
    {ext.extension_no} ({ext.username})
  </option>
))}
              </select>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg text-sm text-blue-700">
              Calls will route to selected extension or ring group.
            </div>
          </>
        )}

        {/* Footer */}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setShowBulkAssignModal(false)}
            className="px-5 py-2 border rounded-lg"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 bg-indigo-600 text-white rounded-lg"
          >
            Bulk Assign
          </button>
        </div>

      </form>
    </div>
  </div>
)}


         {/* Edit Modal */}
{/* Edit Modal */}
{showEditModal && (
  <Modal title={`Edit Number ${editDid}`} onClose={() => setShowEditModal(false)}>
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-[550px] max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 shrink-0">
        <h3 className="text-xl font-bold text-slate-800 tracking-tight">
          Update Number
        </h3>
        <button
          onClick={() => setShowEditModal(false)}
          className="p-1.5 hover:bg-gray-100 rounded-full text-gray-400 transition-colors"
        >
          <X size={20} />
        </button>
      </div>
        <form onSubmit={handleUpdateNumber} className="p-6 space-y-5">

          {/* DID */}
          <div>
            <label className="text-sm font-bold">Number</label>
            <input
              value={editDid}
              className="w-full border bg-gray-50 rounded-lg px-4 py-2"
            />
          </div>

          {/* Monthly + Expiry */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-bold">Monthly Charge</label>
              <input
                type="number"
                value={editMonthlyCharge}
                onChange={e => setEditMonthlyCharge(e.target.value)}
                className="w-full border rounded-lg px-4 py-2"
              />
            </div>

            <div>
              <label className="text-sm font-bold">Expiry Days</label>
              <select
                value={editExpiry}
                onChange={e => setEditExpiry(e.target.value)}
                className="w-full border rounded-lg px-4 py-2"
              >
                {Array.from({ length: 28 }, (_, i) => i + 1).map(d => (
                  <option key={d} value={d}>{d} Days</option>
                ))}
              </select>
            </div>
          </div>

          {/* Country */}
          <div>
            <label className="text-sm font-bold">Country</label>
            <select
              value={editCountry}
  onChange={e => setEditCountry(e.target.value)}
              className="w-full border rounded-lg px-4 py-2"
            >
              <option value="">Select Country</option>
              {["United States", "Canada", "United Kingdom", "India", "Australia", 
        "Germany", "France", "United Arab Emirates", "Saudi Arabia", 
        "Singapore", "China", "Japan", "Brazil", "Mexico", "South Africa"].map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Call Rate */}
    
<div>
  <label className="text-sm font-bold">Call Rate Plan</label>

  <select
    value={editCallRatePlan}
    onChange={(e) => {
      const selected = e.target.value;
      const plan = callRatePlans.find(
        p => p.rate_name === selected
      );

      setEditCallRatePlan(selected);
      setEditInboundRate(plan ? plan.inbound_rate : "");
    }}
    className="w-full border rounded-lg px-4 py-2"
  >
    <option value="">Select Call Rate</option>

    {callRatePlans.map(plan => (
      <option key={plan.rate_name} value={plan.rate_name}>
        {plan.rate_name}
      </option>
    ))}
  </select>
</div>

<div>
  <label className="text-sm font-bold">Inbound Rate</label>
  <input
    disabled
    value={`${editInboundRate} / min`}
    className="w-full border bg-gray-50 rounded-lg px-4 py-2"
  />
</div>


          {/* Assign User */}
          <div>
            <label className="text-sm font-bold">Assign User/Reseller</label>
            <select
              value={editAssign.tenant}
              onChange={e => setEditAssign({ ...editAssign, tenant: e.target.value })}
              className="w-full border rounded-lg px-4 py-2"
            >
              <option value="">Select User/Reseller</option>
              {singleuser.map(u => (
                <option key={u.tenantsid} value={u.tenantsid}>
                  {u.contactname} ({u.accounttype})
                </option>
              ))}
            </select>
          </div>

          {/* Ring Group */}
          {(hasRingGroup || noAssignmentInDB) && !hasExtension && (
            <div>
              <label className="text-sm font-bold">Ring Group</label>
              <select
                value={String(editAssign.ringGroup)}
                onChange={e =>
                  setEditAssign({ ...editAssign, ringGroup: e.target.value, extension: "" })
                }
                className="w-full border rounded-lg px-4 py-2"
              >
                <option value="">Select Ring Group</option>
            {editFilteredGroups.map(g => (
    <option key={g.group_name} value={String(g.group_name)}>
      {g.group_name}
    </option>
  ))}

              </select>
            </div>
          )}

          {/* Extension */}
          {(hasExtension || noAssignmentInDB) && !hasRingGroup && (
            <div>
              <label className="text-sm font-bold">Extension</label>
              <select
                value={String(editAssign.extension)}
                onChange={e =>
                  setEditAssign({ ...editAssign, extension: e.target.value, ringGroup: "" })
                }
                className="w-full border rounded-lg px-4 py-2"
              >
                <option value="">Select Extension</option>
                {editFilteredExtensions.map(ext => (
    <option key={ext.extension_no} value={String(ext.extension_no)}>
      {ext.extension_no} ({ext.username})
    </option>
  ))}

              </select>
            </div>
          )}

          {/* Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button type="button" onClick={() => setShowEditModal(false)}>Cancel</button>
            <button type="submit" className="bg-sky-500 text-white px-6 py-2 rounded-lg">
              Update Number
            </button>
          </div>

        </form>
      </div>
    </div>
  </Modal>
)}

            {/* Assign Modal */}
            {showAssignModal && (
  <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4">
    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-[500px] overflow-hidden animate-in fade-in zoom-in duration-200">
      
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
        <div>
          <h3 className="text-xl font-bold text-slate-800">Assign Number</h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Assign {assignForm.number}
          </p>
        </div>
        <button
          onClick={() => setShowAssignModal(false)}
          className="p-1.5 hover:bg-gray-100 rounded-full text-gray-400"
        >
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleAssignNumber} className="p-6 space-y-5">

        {/* 1. Select User */}
       <div className="space-y-1.5">
  <label className="text-sm font-bold text-slate-700">
    Select User / Reseller
  </label>

  <Select
    options={singleuser?.map(user => ({
      value: user.tenantsid,
      label: `${user.contactname} (${user.email}) (${user.accounttype})`
    }))}
    value={
      singleuser
        ?.map(user => ({
          value: user.tenantsid,
          label: `${user.contactname} (${user.email}) (${user.accounttype})`
        }))
        .find(opt => opt.value === assignForm.tenant) || null
    }
    onChange={option =>
      setAssignForm({ ...assignForm, tenant: option?.value || "" })
    }
    placeholder="Search user / reseller..."
    isSearchable
    classNamePrefix="react-select"
  />
</div>

        {/* Show only after user selected */}
        {assignForm.tenant && (
          <div className="space-y-5 animate-in slide-in-from-top-2 duration-300">

            {/* 2. Ring Group */}
            <div className="space-y-1.5">
              <label className="text-sm font-bold text-slate-700">
                Select Ring Group (Optional)
              </label>
            <select
  disabled={!!assignForm.extension}
  value={assignForm.ringGroup}
  onChange={e =>
    setAssignForm({
      ...assignForm,
      ringGroup: e.target.value,
      extension: ""
    })
  }
  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm disabled:bg-gray-50"
>
  <option value="">Select Ring Group</option>

  {filteredGroups.map(group => (
    <option key={group.group_name} value={group.group_name}>
      {group.group_name} ({group.strategy})
    </option>
  ))}
</select>


            </div>

            {/* 3. Extension */}
            <div className="space-y-1.5">
              <label className="text-sm font-bold text-slate-700">
                Select Extension (Optional)
              </label>
          <select
  disabled={!!assignForm.ringGroup}
  value={assignForm.extension}
  onChange={e =>
    setAssignForm({
      ...assignForm,
      extension: e.target.value,
      ringGroup: ""
    })
  }
  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm disabled:bg-gray-50"
>
  <option value="">Select Extension</option>

  {filteredExtensions.map(extn => (
    <option key={extn.extention_id} value={extn.extension_no}>
      {extn.extension_no} ({extn.username})
    </option>
  ))}
</select>



            </div>

            {/* Info box */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
              <p className="text-[13px] text-blue-700 leading-relaxed">
                <span className="font-bold">Info:</span> Calls will route to the
                selected extension or ring group.
              </p>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => setShowAssignModal(false)}
            className="px-6 py-2.5 text-slate-600 font-bold border rounded-xl"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 bg-[#00b0ff] hover:bg-[#0091ea] text-white font-bold rounded-xl shadow-lg"
          >
            Assign Number
          </button>
        </div>

      </form>
    </div>
  </div>
)}

            {/* Import Modal */}
    {showImportModal && (
  <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4">

    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-[520px] max-h-[90vh] flex flex-col overflow-hidden">

      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b">
        <div className="flex items-center gap-3 text-sky-500">
          <UploadCloud size={24} />
          <h3 className="text-xl font-bold text-slate-800">
            Bulk Upload Phone Numbers
          </h3>
        </div>
        <button onClick={() => setShowImportModal(false)}>
          <X size={20} />
        </button>
      </div>

      {/* Body */}
      <div className="p-6 overflow-y-auto space-y-6">

        {/* Step 1 */}
        <div className="border rounded-xl p-5">
          <h4 className="font-bold mb-1">1. Download CSV Template</h4>
          <p className="text-sm text-gray-500 mb-3">
            Use this template to prepare your data
          </p>
         <button
  onClick={downloadSampleCSV}
  className="flex items-center gap-2 text-[#2563eb] text-[13px] font-bold border-2 border-[#2563eb] px-4 py-2 rounded-xl hover:bg-blue-50 transition-all"
>
  <Download size={18} />
  Download Sample Template
</button>

        </div>

        {/* Step 2 */}
        <div className="border rounded-xl p-5">
          <h4 className="font-bold mb-2">2. Upload CSV File</h4>

          <label className="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer block hover:bg-sky-50">
            <input
              type="file"
              accept=".csv"
              hidden
              onChange={handleFileSelect}
            />

            <UploadCloud size={32} className="mx-auto text-gray-400" />
            <p className="mt-3 font-bold text-slate-700">
              {csvFile ? csvFile.name : "Click to select CSV file"}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Only .csv files supported
            </p>
          </label>
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t flex justify-end gap-3">
        <button
          onClick={() => setShowImportModal(false)}
          className="px-5 py-2 font-bold text-gray-500"
        >
          Cancel
        </button>

        <button
          disabled={uploading}
          onClick={handleCSVUpload}
          className="px-6 py-2 bg-sky-500 text-white font-bold rounded-lg flex items-center gap-2 disabled:opacity-50"
        >
          <UploadCloud size={16} />
          {uploading ? "Uploading..." : "Upload Numbers"}
        </button>
      </div>

    </div>
  </div>
)}



        </div>
    );
}

export default Numbers;

import { useState, useEffect } from "react";

import { Search, Plus, Edit, Trash2,Shield,Mail,ToggleLeft,ToggleRight} from "lucide-react";
import Swal from "sweetalert2";
import toast, { Toaster } from "react-hot-toast";

import Modal from "../Components/Modal"
import Input from "../Components/Input"

const UserRoleManagement = () => {
    const [modal, setModal] = useState(false);
    const [editModal, setEditModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [sendInvite, setSendInvite] = useState(true);
    const [user, setUsers] = useState([]);
     const [extentions, setExtensions] = useState([]);
    const [search, setSearch] = useState("");

const [name, setName] = useState("");
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [valextention, valSetextention] = useState("");
const [role, setRole] = useState("");
const [msg, setMsg] = useState("");
const [msgType, setMsgType] = useState(""); // success or error
    

    const handleSearch = (e) => {
    const value = e.target.value;
    setSearch(value);
    fetchUsers(value); // pass search to API
};


    useEffect(() => {
    fetchUsers();
}, []);


     useEffect(() => {
    fetchExtention();
}, []);

const fetchUsers = async (query = "") => {
    try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/getalluser.php`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`
            },
            body: JSON.stringify({ search: query }) // send to backend
        });

        const data = await res.json();

        if (data.status === 1) {
            setUsers(data.user);
        } else {
            console.error(data.message);
        }
    } catch (error) {
        console.error("Fetch Users Error:", error);
    }
};


const fetchExtention = async () => {
    try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/getallextention.php`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            }
        });

        const data = await res.json();

        if (data.status === 1) {
            setExtensions(data.extention);
        }
    } catch (error) {
        console.error("Fetch Users Error:", error);
    }
};






const deleteUser = async (userid) => {
     const result = await Swal.fire({
        title: "Are you sure?",
        text: `Delete User: ${userid}?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, Delete!",
        cancelButtonText: "Cancel"
    });

    if (!result.isConfirmed) return;

    try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/deleteuser.php`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
            body: JSON.stringify({ userid })
        });

        const data = await res.json();

        if (data.status === 1) {
           toast.success(data.message);

            // Refresh table data
            fetchUsers();
        } else {
            toast.success(data.message);
        }
    } catch (error) {
        console.error("Delete User Error:", error);
    }
};


const handleUpdateUser = async (e) => {
    e.preventDefault();
    if (!editingUser) return;

    const formData = {
        userid: editingUser.userid,
        fullname: name,
        email,
        password, // blank = no change
        role,
        valextention
    };

    try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/updateuser.php`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${localStorage.getItem("token")}`
            },
            body: JSON.stringify(formData)
        });

        const data = await res.json();

        if (data.status === 1) {
            toast.success(data.message);

            // Reset form
            setName("");
            setEmail("");
            setPassword("");
            valSetextention("");
            setRole("");
            setEditingUser(null);
            setEditModal(false);

            fetchUsers(); // Refresh table
        } else {
           toast.error(data.message);
        }
    } catch (error) {
       
       
        toast.error("Something went wrong!");
        console.error(error);
    }
};





    const roles = [
        {
            name: "Super Admin",
            desc: "Complete system access and control",
            count: 1,
            tags: ["All"],
        },
        {
            name: "Billing Manager",
            desc: "Manage billing, invoicing, and payments",
            count: 2,
            tags: ["Billing", "Reports", "Invoicing"],
        },
        {
            name: "Support Staff",
            desc: "Basic support and monitoring",
            count: 5,
            tags: ["View CDR", "View Tenants", "Basic Support"],
        },
    ];


const handleCreateUser = async (e) => {
    e.preventDefault();

    const formData = {
        name,
        email,
        password,
        role,
        valextention
    };

    try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/add-user.php`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(formData)
        });

        const data = await res.json();

        if (data.status === 1) {
           
             toast.success("Successfully created user..!");

            // ✔ Reset AFTER success — correct place
            setName("");
            setEmail("");
            setPassword("");
            valSetextention("");
            setRole("");

            setModal(false);
            fetchUsers();
        }

        else if (data.status === 2) {
           
             toast.error("Email already exists!");
        } else {
            
             toast.error("Something went wrong..!");
        }

    } catch (error) {
        toast.error("Something went wrong..!");
        console.error(error);
    }
};


    return (
        <div className="p-2 bg-gray-50 min-h-screen">
          <Toaster position="top-right" reverseOrder={false} />
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                        User & Role Management
                    </h2>
                    <p className="text-sm text-gray-600">
                        Manage platform users and permission roles
                    </p>
                </div>
                <button
                    onClick={() => setModal(true)}
                    className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white text-sm px-4 py-2 rounded-lg"
                >
                    <Plus className="w-4 h-4" /> Add User
                </button>
            </div>
              
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Users Table */}
                <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-4">
                    {/* Search */}
                    <div className="relative mb-4">
                        <Search className="absolute left-3 top-2.5 text-gray-400 w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Search users..."
                            className="w-full border border-gray-200 rounded-lg py-2 pl-10 pr-3 focus:ring-2 focus:ring-amber-400 focus:outline-none" value={search}
    onChange={handleSearch}
                        />
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-gray-700">
                            <thead className="bg-gray-100 text-gray-600 font-medium">
                                <tr>
                                    <th className="px-4 py-3 text-left">User</th>
                                    <th className="px-4 py-3 text-left">Role</th>
                                    <th className="px-4 py-3 text-left">Last Login</th>
                                    <th className="px-4 py-3 text-left">Status</th>
                                    <th className="px-4 py-3 text-left">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {user.map((user, i) => (
                                    <tr
                                        key={i}
                                        className="border-b last:border-0 hover:bg-gray-50 transition"
                                    >
                                        <td className="px-4 py-3 flex items-center gap-3">
                                            <div className="bg-yellow-100 text-yellow-600 p-2 rounded-full">
                                                <Shield className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <p className="font-medium">{user.fullname}</p>
                                                <p className="text-xs text-gray-500">{user.email}</p>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-gray-600">
                                            {user.lastLogin}
                                        </td>
                                       <td className="px-4 py-3">
    <span
        className={`px-2 py-1 rounded text-xs ${
            user.status === "1"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
        }`}
    >
        {user.status === "1" ? "Active" : "Inactive"}
    </span>
</td>

                                        <td className="px-4 py-3 flex gap-2">
                                         <button
    onClick={() => {
        setEditingUser(user); // Fill modal with user data
        setName(user.fullname);
        setEmail(user.email);
        valSetextention(user.extention);
        setPassword(""); // blank, user can change if needed
        setRole(user.role);
        setEditModal(true); // Open edit modal
    }}
    className="flex items-center gap-1 bg-gray-100 text-gray-600 px-2 py-1 rounded hover:bg-gray-200"
>
    <Edit className="w-4 h-4" /> Edit
</button>


                                           <button
    onClick={() => deleteUser(user.userid)}
    className="flex items-center gap-1 bg-red-100 text-red-600 px-2 py-1 rounded hover:bg-red-200"
>
    <Trash2 className="w-4 h-4" /> Delete
</button>

                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Roles Sidebar */}
                <div className="bg-white rounded-xl shadow-sm p-4">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-gray-800">Available Roles</h3>
                        <button className="flex items-center gap-1 border border-gray-200 text-gray-600 px-2 py-1 text-sm rounded-lg hover:bg-gray-50">
                            <Plus className="w-4 h-4" /> New Role
                        </button>
                    </div>
                    <div className="space-y-3">
                        {roles.map((role, i) => (
                            <div
                                key={i}
                                className="border border-gray-200 rounded-lg p-3 hover:bg-gray-50"
                            >
                                <div className="flex justify-between items-center mb-1">
                                    <div className="flex items-center gap-2">
                                        <Shield className="w-4 h-4 text-amber-500" />
                                        <span className="font-medium text-gray-800">
                                            {role.name}
                                        </span>
                                    </div>
                                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                                        {role.count}
                                    </span>
                                </div>
                                <p className="text-xs text-gray-500 mb-2">{role.desc}</p>
                                <div className="flex flex-wrap gap-1">
                                    {role.tags.map((tag, j) => (
                                        <span
                                            key={j}
                                            className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded"
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {editModal && (
    <Modal title="Update User" onClose={() => setEditModal(false)}>
        {msg && (
            <div
                style={{
                    padding: "10px",
                    marginBottom: "10px",
                    borderRadius: "5px",
                    fontWeight: "bold",
                    color: msgType === "success" ? "#0f5132" : "#842029",
                    background: msgType === "success" ? "#d1e7dd" : "#f8d7da",
                    border: "1px solid",
                    borderColor: msgType === "success" ? "#badbcc" : "#f5c2c7",
                }}
            >
                {msg}
            </div>
        )}

        <form className="space-y-3" onSubmit={handleUpdateUser}>
            <Input
                label="Full Name"
                placeholder="Enter full name" required
                value={name}
                onChange={(e) => setName(e.target.value)}
            />

            <Input
                label="Email Address"
                placeholder="user@pbx.com" required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
            />

              <Input
        label="Password"
        placeholder="password"
        type="hidden" 
        
    />


    <select
        className="w-full border border-gray-200 rounded-lg p-2 text-sm 
                   focus:ring-2 focus:ring-amber-400 focus:outline-none"
        value={valextention}
        onChange={(e) => valSetextention(e.target.value)}
        required
    >
        <option value="">Select Extension</option>

        {extentions.map((ext) => (
            <option key={ext.extension} value={ext.extension}>
                {ext.extension}</option>
        ))}
    </select>

           

            <div>
                <label className="block text-sm text-gray-700 mb-1">Role</label>
                <select
                    className="w-full border border-gray-200 rounded-lg p-2 text-sm focus:ring-2 focus:ring-amber-400 focus:outline-none" required
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                >
                    <option value="">Select role</option>
                    <option value="Super Admin">Super Admin</option>
                    <option value="User">User</option>
                    <option value="Reseller">Reseller</option>
                   
                </select>
            </div>

            <button
                type="submit"
                className="w-full bg-amber-600 hover:bg-amber-700 text-white py-2 rounded-lg text-sm"
            >
                Update User
            </button>
        </form>
    </Modal>
)}


            {/* Create User Modal */}
            {modal && (
                <Modal title="Create New User" onClose={() => setModal(false)}>
               {msg && (
    <div
        style={{
            padding: "10px",
            marginBottom: "10px",
            borderRadius: "5px",
            fontWeight: "bold",
            color: msgType === "success" ? "#0f5132" : "#842029",
            background: msgType === "success" ? "#d1e7dd" : "#f8d7da",
            border: "1px solid",
            borderColor: msgType === "success" ? "#badbcc" : "#f5c2c7",
        }}
    >
        {msg}
    </div>
)}

                    <form className="space-y-3" onSubmit={handleCreateUser}>
                        <Input
        label="Full Name"
        placeholder="Enter full name" required
        
        onChange={(e) => setName(e.target.value)}
    />

    <Input
        label="Email Address"
        placeholder="user@pbx.com" required
       
        onChange={(e) => setEmail(e.target.value)}
    />

    <Input
        label="Password"
        placeholder="password"
        type="password" required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
    />

    <div>
    <label className="block text-sm text-gray-700 mb-1">Extension</label>

    <select
        className="w-full border border-gray-200 rounded-lg p-2 text-sm 
                   focus:ring-2 focus:ring-amber-400 focus:outline-none"
        value={valextention}
        onChange={(e) => valSetextention(e.target.value)}
        required
    >
        <option value="">Select Extension</option>

        {extentions.map((ext) => (
            <option key={ext.extension} value={ext.extension}>
                {ext.extension}</option>
        ))}
    </select>
</div>


    <div>
        <label className="block text-sm text-gray-700 mb-1">Role</label>
        <select
            className="w-full border border-gray-200 rounded-lg p-2 text-sm focus:ring-2 focus:ring-amber-400 focus:outline-none" required
            value={role}
            onChange={(e) => setRole(e.target.value)}
        >
            <option value="">Select role</option>
            <option value="Super Admin">Super Admin</option>
            <option value="User">User</option>
             <option value="Reseller">Reseller</option>
           
        </select>
    </div>
                        <div className="flex items-center justify-between">
                            <label className="text-sm text-gray-700 flex items-center gap-2">
                                <Mail className="w-4 h-4 text-gray-500" />
                                Send Invitation Email
                            </label>
                            <button
                                type="button"
                                onClick={() => setSendInvite(!sendInvite)}
                                className="focus:outline-none"
                            >
                                {sendInvite ? (
                                    <ToggleRight className="w-6 h-6 text-blue-600" />
                                ) : (
                                    <ToggleLeft className="w-6 h-6 text-gray-400" />
                                )}
                            </button>
                        </div>
                        <button type="submit" className="w-full bg-amber-600 hover:bg-amber-700 text-white py-2 rounded-lg text-sm"
                        >Create User</button>
                    </form>
                </Modal>
            )}
        </div>
    );
};


export default UserRoleManagement;

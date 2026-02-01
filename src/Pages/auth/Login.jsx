import AdminLoginForm from "../../Components/auth/AdminLoginForm";

const Login = () => {
    return (
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-sky-400 to-blue-600">
            <div className="bg-white rounded-2xl shadow-lg w-full max-w-md p-8">

                {/* Logo Section */}
                <div className="flex flex-col items-center mb-12">
                    <div className="bg-purple-100 p-4 rounded-xl mb-3">
                        <span className="text-2xl font-bold text-purple-600">⚡</span>
                    </div>
                    <h1 className="text-2xl font-semibold text-gray-800">Free Switch Portal</h1>
                    <p className="text-gray-500 text-sm">
                        Multi-Tenant Free Switch Management
                    </p>
                </div>

                {/* Single Login Form */}
                <AdminLoginForm />

            </div>
        </div>
    );
};

export default Login;

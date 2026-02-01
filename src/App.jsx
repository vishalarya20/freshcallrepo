import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import React, { useEffect  } from "react";
import Layout from "./Layouts/Layout";
import ProtectedRoute from "./Routes/ProtectedRoute";

import Login from "./Pages/auth/Login";
import AdminDashboard from "./Pages/AdminDashboard";
import LiveCalls from "./Pages/LiveCalls"
import Reports from "./Pages/Reports";
import Numbers from "./Pages/Numbers";
import Extensions from "./Pages/Extensions"
import BlockNumbers from "./Pages/BlockNumbers";
import ActivityLogs from "./Pages/ActivityLogs";
import UserProfile from "./Pages/UserProfile";
import RingGroups from "./Pages/RingGroups";
import Notifications from "./Pages/Notifications";
import TenantManagement from "./Pages/TenantManagement"
import MasterRateDeck from "./Pages/MasterRateDeck"
import TopUpHistory from "./Pages/TopUpHistory"
import UserRoleManagement from "./Pages/UserRoleManagement";
import Infrastructure from "./Pages/Infrastructure"
import TrunkManagement from "./Pages/TrunkManagement";
import UeserSettings from "./Pages/UserSettings";
import Topup from "./Pages/Topup";
import CallRate from "./Pages/CallRate";
import IpWhitelistBlacklist from "./Pages/IpWhitelistBlacklist";
import RolesPermissions from "./Pages/RolesPermissions";

import Billing from "./Pages/Billing";


function App() {
  useEffect(() => {
    document.body.style.zoom = "90%";
  }, []);
  return (
    <Router>
      <Routes>
        {/* Public Route */}
        <Route path="/login" element={<Login />} />

        {/* Protected Routes */}
        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<AdminDashboard />} />
          <Route path="/calls/live" element={<LiveCalls />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/numbers" element={<Numbers />} />
          <Route path="/billing" element={<Billing />} />
          
          <Route path="/numbers/block" element={<BlockNumbers />} />
          <Route path="/extensions" element={<Extensions />} />
          { <Route path="/logs/activity" element={<ActivityLogs />} />}
          <Route path="/user/profile" element={<UserProfile />} />
          <Route path="/groups/ring" element={<RingGroups />} />
          <Route path="/topup" element={<Topup />} />
          <Route path="/callrate" element={<CallRate />} />
           <Route path="/ipblackwhitelist" element={<IpWhitelistBlacklist />} />
           <Route path="/rolespermission" element={<RolesPermissions />} />
           
          {<Route path="/notifications" element={<Notifications />} /> }
          <Route path="/manage/tenant" element={<TenantManagement />} />
          <Route path="/manage/trunk" element={<TrunkManagement />} />
          <Route path="/manage/user/role" element={<UserRoleManagement />} />
          <Route path="/rate-deck/master" element={<MasterRateDeck />} />
          <Route path="/history/top-up" element={<TopUpHistory />} />
          <Route path="/infrastructure" element={<Infrastructure />} />
          <Route path="/settings" element={<UeserSettings />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;

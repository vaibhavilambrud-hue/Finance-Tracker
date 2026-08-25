import React from "react";
import SideBar from "../common/Sidebar";
import { Navigate, Route, Routes } from "react-router-dom";
import Dashboard from "../../pages/Dashboard/Dashboard";
import Expenses from "../../pages/Expense/Expenses";
import Transaction from "../../pages/Transaction/Transaction";
import Category from "../../pages/Category/Category";
import Login from "../../pages/Login/Login";
import Register from "../../pages/Register";
import Report from "../../pages/Reports";
import FriendsAndFamily from "../../pages/FriendsAndFamily/FriendsAndFamily";
import Investment from "../../pages/Investment/investment";
import Bank from "../../pages/Bank/Bank";

function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function AppLayout() {
  return (
    <div className="app-shell">
      <div className="sidebar-wrapper">
        <SideBar />
      </div>

      <main className="app-content">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/expenses" element={<ProtectedRoute><Expenses /></ProtectedRoute>} />
          <Route path="/category" element={<ProtectedRoute><Category /></ProtectedRoute>} />
          <Route path="/transaction" element={<ProtectedRoute><Transaction /></ProtectedRoute>} />
          <Route path="/friends-and-family" element={<ProtectedRoute><FriendsAndFamily /></ProtectedRoute>} />
          <Route path="/investment" element={<ProtectedRoute><Investment /></ProtectedRoute>} />
          <Route path="/bank" element={<ProtectedRoute><Bank /></ProtectedRoute>} />
          <Route path="/report" element={<ProtectedRoute><Report /></ProtectedRoute>} />
        </Routes>
      </main>
    </div>
  );
}

export default AppLayout;

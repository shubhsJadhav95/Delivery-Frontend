import React, { useState, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import AddMedicine from "./pages/AddMedicine/AddMedicine";
import ListMedicine from "./pages/ListMedicine/ListMedicine";
import Orders from "./pages/Orders/Orders";
import Login from "./pages/Login/Login";

import Sidebar from "./components/Sidebar/Sidebar";
import Menubar from "./components/Menubar/Menubar";
import {ToastContainer} from 'react-toastify';

const App = () => {
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const toggleSidebar = () => {
    setSidebarVisible(!sidebarVisible);
  };

  // Check authentication on mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsAuthenticated(!!token);
  }, []);

  // Protected Route Component
  const ProtectedRoute = ({ children }) => {
    const token = localStorage.getItem('token');
    if (!token) {
      return <Navigate to="/login" replace />;
    }
    return children;
  };

  return (
    <>
      <Routes>
        {/* Login Route */}
        <Route path="/login" element={<Login />} />
        
        {/* Protected Routes */}
        <Route path="/" element={
          <ProtectedRoute>
            <div className="d-flex" id="wrapper">
              <Sidebar sidebarVisible={sidebarVisible} />
              <div id="page-content-wrapper" className="flex-fill">
                <Menubar toggleSidebar={toggleSidebar} />
                <div className="container-fluid mt-4">
                  <ListMedicine />
                </div>
              </div>
            </div>
          </ProtectedRoute>
        } />
        
        <Route path="/list" element={
          <ProtectedRoute>
            <div className="d-flex" id="wrapper">
              <Sidebar sidebarVisible={sidebarVisible} />
              <div id="page-content-wrapper" className="flex-fill">
                <Menubar toggleSidebar={toggleSidebar} />
                <div className="container-fluid mt-4">
                  <ListMedicine />
                </div>
              </div>
            </div>
          </ProtectedRoute>
        } />
        
        <Route path="/add" element={
          <ProtectedRoute>
            <div className="d-flex" id="wrapper">
              <Sidebar sidebarVisible={sidebarVisible} />
              <div id="page-content-wrapper" className="flex-fill">
                <Menubar toggleSidebar={toggleSidebar} />
                <div className="container-fluid mt-4">
                  <AddMedicine />
                </div>
              </div>
            </div>
          </ProtectedRoute>
        } />
        
        <Route path="/orders" element={
          <ProtectedRoute>
            <div className="d-flex" id="wrapper">
              <Sidebar sidebarVisible={sidebarVisible} />
              <div id="page-content-wrapper" className="flex-fill">
                <Menubar toggleSidebar={toggleSidebar} />
                <div className="container-fluid mt-4">
                  <Orders />
                </div>
              </div>
            </div>
          </ProtectedRoute>
        } />
        
        {/* Redirect unknown routes to login */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
      <ToastContainer />
    </>
  );
};

export default App;

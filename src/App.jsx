import React, { useState } from "react";
import { Routes, Route } from "react-router-dom";

import AddMedicine from "./pages/AddMedicine/AddMedicine";
import ListMedicine from "./pages/ListMedicine/ListMedicine";
import Orders from "./pages/Orders/Orders";

import Sidebar from "./components/Sidebar/Sidebar";
import Menubar from "./components/Menubar/Menubar";
import {ToastContainer} from 'react-toastify';

const App = () => {
  const [sidebarVisible, setSidebarVisible] = useState(true);

  const toggleSidebar = () => {
    setSidebarVisible(!sidebarVisible);
  };

  return (
    <div className="d-flex" id="wrapper">
      
      {/* Sidebar */}
      <Sidebar sidebarVisible={sidebarVisible} />


      {/* Page Content */}
      <div id="page-content-wrapper" className="flex-fill">
        
        {/* Pass toggle function to Menubar */}
        <Menubar toggleSidebar={toggleSidebar} />
        <ToastContainer />

        <div className="container-fluid mt-4">
          <Routes>
            <Route path="/add" element={<AddMedicine />} />
            <Route path="/list" element={<ListMedicine />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/" element={<ListMedicine />} />
          </Routes>
        </div>

      </div>
      <ToastContainer />
    </div>
  );
};

export default App;

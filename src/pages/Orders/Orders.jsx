import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import "./Orders.css";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const Orders = () => {

  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const [showLoginButton, setShowLoginButton] = useState(false);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [initialExpanded, setInitialExpanded] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Status options
  const STATUS_OPTIONS = [
    { value: "Preparing", label: "Preparing", color: "warning" },
    { value: "Shipped", label: "Shipped", color: "info" },
    { value: "Out for Delivery", label: "Out for Delivery", color: "info" },
    { value: "Delivered", label: "Delivered", color: "success" },
    { value: "Cancelled", label: "Cancelled", color: "danger" },
    { value: "Failed", label: "Failed", color: "danger" }
  ];

  // ✅ FETCH ALL ORDERS
  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);

      // Debug: Check token
      console.log("Token:", token ? "exists" : "missing");
      console.log("Token length:", token?.length || 0);

      const res = await axios.get(
        "http://localhost:8081/api/pharmacy/order/all",
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setOrders(res.data || []);
      toast.success("Orders loaded successfully");

    } catch (err) {
      console.error("API Error:", err);
      console.error("Response status:", err.response?.status);
      console.error("Response data:", err.response?.data);

      if (err.response?.status === 401) {
        toast.error("Session expired");
        localStorage.removeItem("token");
        navigate("/login");
      } else if (err.response?.status === 403) {
        toast.error("Access denied - Admin only. Check your permissions.");
        // Don't navigate away on 403, just show the error
      } else {
        toast.error(`Failed to load orders: ${err.response?.data?.message || err.message}`);
      }

    } finally {
      setLoading(false);
    }
  }, [token, navigate]);

  // ✅ UPDATE ORDER STATUS
  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      setUpdatingOrderId(orderId);

      await axios.put(
        `http://localhost:8081/api/pharmacy/order/updatestatus/${orderId}?status=${newStatus}`,
        {}, // empty body
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order.id === orderId
            ? { ...order, orderStatus: newStatus }
            : order
        )
      );

      toast.success(`Order status updated to ${newStatus}`);

    } catch (err) {
      console.error(err);

      if (err.response?.status === 401) {
        toast.error("Session expired");
        localStorage.removeItem("token");
        navigate("/login");
      } else if (err.response?.status === 404) {
        toast.error("Order not found");
      } else {
        toast.error("Failed to update order status");
      }

    } finally {
      setUpdatingOrderId(null);
    }
  };

  // On load
  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }
    setShowLoginButton(true);
    fetchOrders();
  }, [token, fetchOrders, navigate]);

  // Handle login/logout
  const handleAuthAction = () => {
    if (token) {
      localStorage.removeItem("token");
      toast.success("Logged out successfully");
      navigate("/login");
    } else {
      navigate("/login");
    }
  };

  // Handle order card click
  const handleOrderClick = (orderId) => {
    if (expandedOrder === orderId) {
      setExpandedOrder(null); // Collapse if already expanded
    } else {
      setExpandedOrder(orderId); // Expand if not expanded
    }
  };

  // Filter orders based on status and search
  const filteredOrders = orders.filter((order) => {
    const matchesStatus = filterStatus === "all" || order.orderStatus === filterStatus;
    const matchesSearch =
      order.id?.toString().includes(searchQuery) ||
      order.userAddress?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.phoneNumber?.includes(searchQuery);
    return matchesStatus && matchesSearch;
  });

  // Get status badge class
  const getStatusBadge = (status) => {
    if (!status) return "status-secondary";
    status = status.toLowerCase();

    if (status.includes("delivered")) return "status-success";
    if (status.includes("shipped") || status.includes("delivery")) return "status-info";
    if (status.includes("preparing")) return "status-warning";
    if (status.includes("failed") || status.includes("cancelled")) return "status-danger";

    return "status-secondary";
  };

  // Get payment status
  const getPaymentStatus = (order) => {
    return order.razorpayOrderId ? "Paid" : "Pending";
  };

  // Get stats
  const stats = {
    total: orders.length,
    preparing: orders.filter(o => o.orderStatus === "Preparing").length,
    shipped: orders.filter(o => o.orderStatus === "Shipped" || o.orderStatus === "Out for Delivery").length,
    delivered: orders.filter(o => o.orderStatus === "Delivered").length,
    cancelled: orders.filter(o => o.orderStatus === "Cancelled" || o.orderStatus === "Failed").length,
  };

  // Loading state
  if (loading && orders.length === 0) {
    return (
      <div className="admin-orders-container">
        <div className="loader-wrapper">
          <div className="loader"></div>
          <p className="loader-text">Loading orders...</p>
        </div>
      </div>
    );
  }

  // Error state for 403
  if (!loading && orders.length === 0) {
    return (
      <div className="admin-orders-container">
        <div className="empty-state">
          <div className="empty-icon">🔒</div>
          <h3 className="empty-title">Access Restricted</h3>
          <p className="empty-subtitle">
            You don't have permission to view orders. Please check with your administrator.
          </p>
          <button
            className="btn-refresh-main"
            onClick={fetchOrders}
            disabled={loading}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-orders-wrapper">
      <div className="admin-orders-container">

        {/* Header Section */}
        <div className="admin-header">
          <div>
            <h1 className="admin-title">📦 Order Management</h1>
            <p className="admin-subtitle">Manage and track all customer orders</p>
          </div>
          <div className="header-actions">
            {showLoginButton && (
              <button
                className="auth-btn"
                onClick={handleAuthAction}
              >
                {token ? "🚪 Logout" : "🔐 Login"}
              </button>
            )}
            <button
              className="btn-refresh-main"
              onClick={fetchOrders}
              disabled={loading}
            >
              {loading ? "Loading..." : "↻ Refresh All Orders"}
            </button>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="stats-grid">
          <div className="stat-card stat-total">
            <div className="stat-number">{stats.total}</div>
            <div className="stat-label">Total Orders</div>
          </div>
          <div className="stat-card stat-preparing">
            <div className="stat-number">{stats.preparing}</div>
            <div className="stat-label">Preparing</div>
          </div>
          <div className="stat-card stat-shipped">
            <div className="stat-number">{stats.shipped}</div>
            <div className="stat-label">In Transit</div>
          </div>
          <div className="stat-card stat-delivered">
            <div className="stat-number">{stats.delivered}</div>
            <div className="stat-label">Delivered</div>
          </div>
          <div className="stat-card stat-cancelled">
            <div className="stat-number">{stats.cancelled}</div>
            <div className="stat-label">Cancelled</div>
          </div>
        </div>

        {/* Filter and Search Section */}
        <div className="filter-section">
          <div className="search-box">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              className="search-input"
              placeholder="Search by Order ID, Phone, or Address..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="filter-buttons">
            <button
              className={`filter-btn ${filterStatus === "all" ? "active" : ""}`}
              onClick={() => setFilterStatus("all")}
            >
              All Orders
            </button>
            <button
              className={`filter-btn ${filterStatus === "Preparing" ? "active" : ""}`}
              onClick={() => setFilterStatus("Preparing")}
            >
              Preparing
            </button>
            <button
              className={`filter-btn ${filterStatus === "Shipped" ? "active" : ""}`}
              onClick={() => setFilterStatus("Shipped")}
            >
              Shipped
            </button>
            <button
              className={`filter-btn ${filterStatus === "Delivered" ? "active" : ""}`}
              onClick={() => setFilterStatus("Delivered")}
            >
              Delivered
            </button>
          </div>
        </div>

        {/* Orders List */}
        {filteredOrders.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h3 className="empty-title">No Orders Found</h3>
            <p className="empty-subtitle">
              {searchQuery || filterStatus !== "all"
                ? "Try adjusting your filters"
                : "No orders yet"}
            </p>
          </div>
        ) : (
          <div className="orders-list">
            {filteredOrders.map((order, index) => (
              <div
                key={order.id}
                className={`order-card ${expandedOrder === order.id ? "expanded" : ""}`}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                {/* Card Header */}
                <div
                  className="order-card-header"
                  onClick={() => handleOrderClick(order.id)}
                >
                  <div className="order-id-section">
                    <div className="order-number">Order #{order.id}</div>
                    <div className="order-meta">
                      <span className="order-amount">₹{order.amount?.toFixed(2) || "0.00"}</span>
                      <span className="order-phone">📞 {order.phoneNumber}</span>
                    </div>
                  </div>

                  <div className="order-badges">
                    <span className={`badge payment-badge ${getPaymentStatus(order) === "Paid" ? "paid" : "pending"}`}>
                      {getPaymentStatus(order)}
                    </span>
                    <span className={`badge status-badge ${getStatusBadge(order.orderStatus)}`}>
                      {order.orderStatus || "Processing"}
                    </span>
                  </div>

                  <div className="expand-icon">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <path d="M7 8L10 11L13 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                </div>

                {/* Card Content */}
                <div className="order-card-content">
                  {/* Quick Summary */}
                  <div className="summary-row">
                    <div className="summary-item">
                      <span className="summary-label">Amount</span>
                      <span className="summary-value">₹{order.amount?.toFixed(2) || "0.00"}</span>
                    </div>
                    <div className="summary-item">
                      <span className="summary-label">Items</span>
                      <span className="summary-value">{order.orderedItems?.length || 0}</span>
                    </div>
                    <div className="summary-item">
                      <span className="summary-label">Delivery Address</span>
                      <span className="summary-value address">{order.userAddress || "N/A"}</span>
                    </div>
                  </div>

                  {/* Items List */}
                  <div className="items-section">
                    <h4 className="items-title">Items in Order</h4>
                    <div className="items-list">
                      {order.orderedItems?.length ? (
                        order.orderedItems.map((item, i) => (
                          <div key={i} className="item-row">
                            <div className="item-details">
                              <span className="item-name">{item.name}</span>
                              <span className="item-price">₹{item.price?.toFixed(2)}</span>
                            </div>
                            <span className="item-qty">x{item.quantity}</span>
                          </div>
                        ))
                      ) : (
                        <p className="no-items">No items in this order</p>
                      )}
                    </div>
                  </div>

                  {/* Status Update Section */}
                  <div className="status-update-section">
                    <h4 className="status-title">Update Status</h4>
                    <div className="status-buttons">
                      {STATUS_OPTIONS.map((status) => (
                        <button
                          key={status.value}
                          className={`status-btn ${status.color} ${order.orderStatus === status.value ? "active" : ""
                            }`}
                          onClick={() => updateOrderStatus(order.id, status.value)}
                          disabled={updatingOrderId === order.id}
                        >
                          {updatingOrderId === order.id ? (
                            <>
                              <span className="spinner-mini"></span>
                              {status.label}
                            </>
                          ) : (
                            status.label
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="card-actions">
                    <button
                      className="btn btn-outline"
                      onClick={fetchOrders}
                      disabled={loading}
                    >
                      <span>↻</span> Refresh
                    </button>
                    <button className="btn btn-info">
                      <span>📧</span> Send Update
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;

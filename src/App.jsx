
import { useEffect, useState } from "react";
import { Routes, Route, Navigate, NavLink, useNavigate } from "react-router-dom";
import { supabase } from "./lib/supabase";

import {
  FaBars, FaTimes, FaTachometerAlt, FaBox,
  FaShoppingCart, FaUsers, FaCog, FaSignOutAlt,
  FaSearch, FaBell, FaPlus, FaEdit, FaTrash,
  FaEye, FaDollarSign, FaChartLine, FaWarehouse,
  FaCheckCircle, FaClock, FaTimesCircle, FaUserShield,
  FaEnvelope, FaLock, FaArrowRight, FaSyncAlt
} from "react-icons/fa";

import "./App.css";

const money = (amount) =>
  new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    maximumFractionDigits: 0
  }).format(Number(amount || 0));

const dateFormat = (date) =>
  new Date(date).toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });

// ======================================
// LOGIN PAGE
// ======================================

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      await onLogin(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <FaUserShield />
        </div>

        <h1>Administrator</h1>
        <p className="login-subtitle">
          Sign in to access your management dashboard.
        </p>

        <form onSubmit={handleLogin}>
          <label>Email Address</label>
          <div className="input-wrapper">
            <FaEnvelope />
            <input
              type="email"
              placeholder="admin@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <label>Password</label>
          <div className="input-wrapper">
            <FaLock />
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button className="primary-btn login-btn" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
            <FaArrowRight />
          </button>
        </form>

        <p className="login-footer">
          Secure Administrator Portal
        </p>
      </div>
    </div>
  );
}

// ======================================
// SIDEBAR
// ======================================

function Sidebar({ open, close, profile, onLogout }) {
  const links = [
    { name: "Dashboard", path: "/", icon: <FaTachometerAlt /> },
    { name: "Products", path: "/products", icon: <FaBox /> },
    { name: "Orders", path: "/orders", icon: <FaShoppingCart /> },
    { name: "Customers", path: "/customers", icon: <FaUsers /> },
    { name: "Settings", path: "/settings", icon: <FaCog /> }
  ];

  return (
    <>
      {open && <div className="sidebar-overlay" onClick={close}></div>}

      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><FaUserShield /></div>
          <div>
            <h2>Admin<span>Panel</span></h2>
            <small>Management System</small>
          </div>
          <button className="close-sidebar" onClick={close}>
            <FaTimes />
          </button>
        </div>

        <div className="sidebar-label">MAIN MENU</div>

        <nav>
          {links.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              onClick={close}
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              {link.icon}
              <span>{link.name}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="avatar">
              {(profile.full_name || profile.email || "A")[0].toUpperCase()}
            </div>
            <div className="user-details">
              <strong>{profile.full_name || "Administrator"}</strong>
              <small>Administrator</small>
            </div>
          </div>

          <button className="logout-btn" onClick={onLogout}>
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </aside>
    </>
  );
}

// ======================================
// HEADER
// ======================================

function Header({ profile, onMenu }) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="menu-btn" onClick={onMenu}>
          <FaBars />
        </button>
        <div>
          <h3>Administrator Panel</h3>
          <p>Welcome back, {profile.full_name || "Administrator"}</p>
        </div>
      </div>

      <div className="topbar-right">
        <div className="admin-status">
          <span></span> Online
        </div>
        <div className="topbar-avatar">
          {(profile.full_name || "A")[0].toUpperCase()}
        </div>
      </div>
    </header>
  );
}

// ======================================
// REUSABLE PAGE TITLE
// ======================================

function PageTitle({ title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}

// ======================================
// DASHBOARD
// ======================================

function Dashboard() {
  const [stats, setStats] = useState({
    products: 0,
    orders: 0,
    customers: 0,
    revenue: 0,
    pending: 0,
    lowStock: 0
  });

  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    setLoading(true);

    try {
      const [products, orders, customers] = await Promise.all([
        supabase.from("products").select("*"),
        supabase.from("orders").select("*").order("created_at", { ascending: false }),
        supabase.from("profiles").select("id")
      ]);

      if (products.error) throw products.error;
      if (orders.error) throw orders.error;
      if (customers.error) throw customers.error;

      const completed = orders.data.filter(
        (order) => order.status === "Completed"
      );

      setStats({
        products: products.data.length,
        orders: orders.data.length,
        customers: customers.data.length,
        revenue: completed.reduce(
          (sum, order) => sum + Number(order.total), 0
        ),
        pending: orders.data.filter(
          (order) => order.status === "Pending"
        ).length,
        lowStock: products.data.filter(
          (product) => Number(product.stock) < 10
        ).length
      });

      setRecentOrders(orders.data.slice(0, 5));
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const cards = [
    {
      title: "Total Products",
      value: stats.products,
      icon: <FaBox />,
      color: "blue",
      note: "Products in inventory"
    },
    {
      title: "Total Orders",
      value: stats.orders,
      icon: <FaShoppingCart />,
      color: "purple",
      note: "All recorded orders"
    },
    {
      title: "Customers",
      value: stats.customers,
      icon: <FaUsers />,
      color: "green",
      note: "Registered accounts"
    },
    {
      title: "Total Revenue",
      value: money(stats.revenue),
      icon: <FaDollarSign />,
      color: "orange",
      note: "Completed orders only"
    }
  ];

  return (
    <>
      <PageTitle
        title="Dashboard Overview"
        description="Monitor your business performance and activities."
        action={
          <button className="outline-btn" onClick={loadDashboard}>
            <FaSyncAlt /> Refresh
          </button>
        }
      />

      {loading ? (
        <div className="loading">Loading dashboard...</div>
      ) : (
        <>
          <div className="stats-grid">
            {cards.map((card) => (
              <div className="stat-card" key={card.title}>
                <div className="stat-top">
                  <div>
                    <p>{card.title}</p>
                    <h2>{card.value}</h2>
                  </div>
                  <div className={`stat-icon ${card.color}`}>
                    {card.icon}
                  </div>
                </div>
                <small>{card.note}</small>
              </div>
            ))}
          </div>

          <div className="info-grid">
            <div className="info-card">
              <div className="info-card-icon pending-icon">
                <FaClock />
              </div>
              <div>
                <p>Pending Orders</p>
                <h2>{stats.pending}</h2>
              </div>
            </div>

            <div className="info-card">
              <div className="info-card-icon stock-icon">
                <FaWarehouse />
              </div>
              <div>
                <p>Low Stock Products</p>
                <h2>{stats.lowStock}</h2>
              </div>
            </div>
          </div>

          <div className="content-card">
            <div className="section-heading">
              <div>
                <h2>Recent Orders</h2>
                <p>Latest business transactions</p>
              </div>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Email</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.length === 0 ? (
                    <tr><td colSpan="5" className="empty">
                      No orders available.
                    </td></tr>
                  ) : recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td><strong>{order.customer_name}</strong></td>
                      <td>{order.customer_email}</td>
                      <td>{money(order.total)}</td>
                      <td><StatusBadge status={order.status} /></td>
                      <td>{dateFormat(order.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </>
  );
}

// ======================================
// STATUS BADGE
// ======================================

function StatusBadge({ status }) {
  const className = status.toLowerCase();

  return (
    <span className={`status-badge ${className}`}>
      {status === "Completed" && <FaCheckCircle />}
      {status === "Pending" && <FaClock />}
      {status === "Cancelled" && <FaTimesCircle />}
      {status === "Processing" && <FaChartLine />}
      {status}
    </span>
  );
}

// ======================================
// PRODUCTS PAGE
// ======================================

function Products() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);

  const emptyForm = {
    name: "",
    category: "",
    price: "",
    stock: "",
    image_url: "",
    description: ""
  };

  const [form, setForm] = useState(emptyForm);

  const loadProducts = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) alert(error.message);
    else setProducts(data || []);

    setLoading(false);
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEdit = (product) => {
    setEditing(product.id);
    setForm({
      name: product.name,
      category: product.category,
      price: product.price,
      stock: product.stock,
      image_url: product.image_url || "",
      description: product.description || ""
    });
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();

    const productData = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
      image_url: form.image_url.trim() || null
    };

    try {
      let result;

      if (editing) {
        result = await supabase
          .from("products")
          .update(productData)
          .eq("id", editing);
      } else {
        result = await supabase
          .from("products")
          .insert([productData]);
      }

      if (result.error) throw result.error;

      alert(editing ? "Product updated successfully!" : "Product added successfully!");

      setShowForm(false);
      setForm(emptyForm);
      setEditing(null);
      loadProducts();
    } catch (error) {
      alert(error.message);
    }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", id);

    if (error) alert(error.message);
    else {
      alert("Product deleted successfully!");
      loadProducts();
    }
  };

  const filtered = products.filter((product) =>
    `${product.name} ${product.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <>
      <PageTitle
        title="Product Management"
        description="Manage your products, prices and inventory."
        action={
          <button className="primary-btn" onClick={openAdd}>
            <FaPlus /> Add Product
          </button>
        }
      />

      <div className="content-card">
        <div className="table-toolbar">
          <h2>All Products ({filtered.length})</h2>
          <div className="search-box">
            <FaSearch />
            <input
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? <div className="loading">Loading products...</div> : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Date Added</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan="6" className="empty">No products found.</td></tr>
                ) : filtered.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="product-info">
                        {product.image_url ? (
                          <img
                            src={product.image_url}
                            alt={product.name}
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        ) : <div className="product-placeholder"><FaBox /></div>}
                        <strong>{product.name}</strong>
                      </div>
                    </td>
                    <td>{product.category}</td>
                    <td>{money(product.price)}</td>
                    <td>
                      <span className={Number(product.stock) < 10 ? "stock-low" : "stock-normal"}>
                        {product.stock} units
                      </span>
                    </td>
                    <td>{dateFormat(product.created_at)}</td>
                    <td>
                      <div className="action-buttons">
                        <button className="edit-btn" onClick={() => openEdit(product)} title="Edit">
                          <FaEdit />
                        </button>
                        <button className="delete-btn" onClick={() => deleteProduct(product.id)} title="Delete">
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-heading">
              <h2>{editing ? "Edit Product" : "Add New Product"}</h2>
              <button onClick={() => setShowForm(false)}><FaTimes /></button>
            </div>

            <form onSubmit={handleSave}>
              <label>Product Name</label>
              <input
                value={form.name}
                onChange={(e) => setForm({...form, name: e.target.value})}
                placeholder="Enter product name"
                required
              />

              <label>Category</label>
              <input
                value={form.category}
                onChange={(e) => setForm({...form, category: e.target.value})}
                placeholder="e.g. Electronics"
                required
              />

              <div className="form-row">
                <div>
                  <label>Price (KES)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => setForm({...form, price: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label>Stock Quantity</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={form.stock}
                    onChange={(e) => setForm({...form, stock: e.target.value})}
                    required
                  />
                </div>
              </div>

              <label>Image URL</label>
              <input
                type="url"
                value={form.image_url}
                onChange={(e) => setForm({...form, image_url: e.target.value})}
                placeholder="https://example.com/image.jpg"
              />

              <label>Description</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({...form, description: e.target.value})}
                placeholder="Product description..."
                rows="3"
              />

              <div className="modal-actions">
                <button type="button" className="outline-btn" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button className="primary-btn">
                  {editing ? "Update Product" : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

// ======================================
// ORDERS PAGE
// ======================================

function Orders() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    customer_name: "",
    customer_email: "",
    total: "",
    status: "Pending"
  });

  const loadOrders = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) alert(error.message);
    else setOrders(data || []);

    setLoading(false);
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const addOrder = async (e) => {
    e.preventDefault();

    const { error } = await supabase.from("orders").insert([{
      ...form,
      total: Number(form.total)
    }]);

    if (error) {
      alert(error.message);
      return;
    }

    alert("Order created successfully!");
    setShowForm(false);
    setForm({
      customer_name: "",
      customer_email: "",
      total: "",
      status: "Pending"
    });
    loadOrders();
  };

  const updateStatus = async (id, status) => {
    const { error } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", id);

    if (error) alert(error.message);
    else loadOrders();
  };

  const deleteOrder = async (id) => {
    if (!window.confirm("Delete this order?")) return;

    const { error } = await supabase
      .from("orders")
      .delete()
      .eq("id", id);

    if (error) alert(error.message);
    else loadOrders();
  };

  const filtered = orders.filter((order) => {
    const matchesSearch =
      `${order.customer_name} ${order.customer_email}`
        .toLowerCase().includes(search.toLowerCase());

    return matchesSearch &&
      (filter === "All" || order.status === filter);
  });

  return (
    <>
      <PageTitle
        title="Order Management"
        description="Track, manage and update customer orders."
        action={
          <button className="primary-btn" onClick={() => setShowForm(true)}>
            <FaPlus /> Add Order
          </button>
        }
      />

      <div className="content-card">
        <div className="table-toolbar order-toolbar">
          <h2>All Orders ({filtered.length})</h2>
          <div className="toolbar-controls">
            <div className="search-box">
              <FaSearch />
              <input
                placeholder="Search customers..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option>All</option>
              <option>Pending</option>
              <option>Processing</option>
              <option>Completed</option>
              <option>Cancelled</option>
            </select>
          </div>
        </div>

        {loading ? <div className="loading">Loading orders...</div> : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Email</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan="7" className="empty">No orders found.</td></tr>
                ) : filtered.map((order) => (
                  <tr key={order.id}>
                    <td>#{order.id.slice(0, 8)}</td>
                    <td><strong>{order.customer_name}</strong></td>
                    <td>{order.customer_email}</td>
                    <td>{money(order.total)}</td>
                    <td>
                      <select
                        className="status-select"
                        value={order.status}
                        onChange={(e) => updateStatus(order.id, e.target.value)}
                      >
                        <option>Pending</option>
                        <option>Processing</option>
                        <option>Completed</option>
                        <option>Cancelled</option>
                      </select>
                    </td>
                    <td>{dateFormat(order.created_at)}</td>
                    <td>
                      <button className="delete-btn" onClick={() => deleteOrder(order.id)}>
                        <FaTrash />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-heading">
              <h2>Create New Order</h2>
              <button onClick={() => setShowForm(false)}><FaTimes /></button>
            </div>

            <form onSubmit={addOrder}>
              <label>Customer Name</label>
              <input
                value={form.customer_name}
                onChange={(e) => setForm({...form, customer_name: e.target.value})}
                required
              />

              <label>Customer Email</label>
              <input
                type="email"
                value={form.customer_email}
                onChange={(e) => setForm({...form, customer_email: e.target.value})}
                required
              />

              <label>Total Amount (KES)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.total}
                onChange={(e) => setForm({...form, total: e.target.value})}
                required
              />

              <label>Order Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({...form, status: e.target.value})}
              >
                <option>Pending</option>
                <option>Processing</option>
                <option>Completed</option>
                <option>Cancelled</option>
              </select>

              <div className="modal-actions">
                <button type="button" className="outline-btn" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button className="primary-btn">Create Order</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

// ======================================
// CUSTOMERS PAGE
// ======================================

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCustomers = async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) alert(error.message);
      else setCustomers(data || []);

      setLoading(false);
    };

    loadCustomers();
  }, []);

  const filtered = customers.filter((customer) =>
    `${customer.full_name} ${customer.email}`
      .toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <PageTitle
        title="Customer Management"
        description="View registered users and customer information."
      />

      <div className="content-card">
        <div className="table-toolbar">
          <h2>Registered Customers ({filtered.length})</h2>
          <div className="search-box">
            <FaSearch />
            <input
              placeholder="Search customers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? <div className="loading">Loading customers...</div> : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Email Address</th>
                  <th>Account Role</th>
                  <th>Registered</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan="4" className="empty">No customers found.</td></tr>
                ) : filtered.map((customer) => (
                  <tr key={customer.id}>
                    <td>
                      <div className="customer-cell">
                        <div className="customer-avatar">
                          {(customer.full_name || "U")[0].toUpperCase()}
                        </div>
                        <strong>{customer.full_name}</strong>
                      </div>
                    </td>
                    <td>{customer.email}</td>
                    <td>
                      <span className="role-badge">{customer.role}</span>
                    </td>
                    <td>{dateFormat(customer.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

// ======================================
// SETTINGS PAGE
// ======================================

function Settings({ profile }) {
  const [name, setName] = useState(profile.full_name || "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setName(profile.full_name || "");
  }, [profile.full_name]);

  const saveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const { error } = await supabase
      .from("profiles")
      .update({ full_name: name })
      .eq("id", profile.id);

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Profile updated successfully. Refresh to see the new name everywhere.");
    }

    setSaving(false);
  };

  return (
    <>
      <PageTitle
        title="Account Settings"
        description="Manage your administrator account information."
      />

      <div className="settings-card">
        <div className="settings-header">
          <div className="settings-avatar"><FaUserShield /></div>
          <div>
            <h2>Administrator Profile</h2>
            <p>Update your account details.</p>
          </div>
        </div>

        <form onSubmit={saveSettings}>
          <label>Full Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label>Email Address</label>
          <input value={profile.email || ""} disabled />

          <label>Account Role</label>
          <input value={profile.role || "user"} disabled />

          {message && <p className="settings-message">{message}</p>}

          <button className="primary-btn" disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </>
  );
}

// ======================================
// MAIN APPLICATION
// ======================================

export default function App() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [checking, setChecking] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  const navigate = useNavigate();

  const loadProfile = async (user) => {
    if (!user) {
      setSession(null);
      setProfile(null);
      return;
    }

    setSession(user);

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    if (error) throw error;

    if (!data || data.role !== "admin") {
      await supabase.auth.signOut();
      setSession(null);
      setProfile(null);
      throw new Error("Access denied. This account is not an administrator.");
    }

    setProfile(data);
  };

  useEffect(() => {
    let mounted = true;

    const initialize = async () => {
      try {
        const { data } = await supabase.auth.getSession();

        if (data.session) {
          await loadProfile(data.session.user);
        }
      } catch (error) {
        console.error(error.message);
      } finally {
        if (mounted) setChecking(false);
      }
    };

    initialize();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, currentSession) => {
        if (event === "SIGNED_OUT") {
          setSession(null);
          setProfile(null);
        }
      }
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const handleLogin = async (user) => {
    try {
      await loadProfile(user);
    } catch (error) {
      await supabase.auth.signOut();
      throw error;
    }
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    setSession(null);
    setProfile(null);
    navigate("/login");
  };

  if (checking) {
    return <div className="loading-screen">Loading Administrator Website...</div>;
  }

  if (!session || !profile) {
    return (
      <Routes>
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <div className="app-layout">
      <Sidebar
        open={menuOpen}
        close={() => setMenuOpen(false)}
        profile={profile}
        onLogout={handleLogout}
      />

      <main className="main-area">
        <Header profile={profile} onMenu={() => setMenuOpen(true)} />

        <div className="page-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/products" element={<Products />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/settings" element={<Settings profile={profile} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>

        <footer className="footer">
          © {new Date().getFullYear()} Administrator Website. All rights reserved.
        </footer>
      </main>
    </div>
  );
}

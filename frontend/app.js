// --- CONFIGURATION ---
const API_BASE = 'http://localhost:8080';

// --- STATE MANAGEMENT ---
let currentUser = null;
let dispatchList = []; // Formerly "Cart"

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();

    // Event Listeners for Auth
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('register-form').addEventListener('submit', handleRegister);
});

// --- AUTHENTICATION (Maps to AuthController.java) ---
function checkAuth() {
    const storedUser = localStorage.getItem('erp_user');
    if (storedUser) {
        currentUser = JSON.parse(storedUser);
        document.getElementById('user-display-name').textContent = `Operator: ${currentUser.name}`;
        showApp();
    } else {
        showLogin();
    }
}

function toggleAuth(type) {
    document.getElementById('login-form').style.display = type === 'login' ? 'block' : 'none';
    document.getElementById('register-form').style.display = type === 'register' ? 'block' : 'none';
    document.getElementById('auth-error').textContent = '';
}

async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
        const response = await fetch(`${API_BASE}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await response.json();

        if (data.success) {
            localStorage.setItem('erp_user', JSON.stringify(data.user));
            checkAuth();
        } else {
            document.getElementById('auth-error').textContent = data.message || "Invalid credentials";
        }
    } catch (err) {
        document.getElementById('auth-error').textContent = "System Error: Cannot connect to Backend API.";
    }
}

async function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;

    try {
        const response = await fetch(`${API_BASE}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });
        const data = await response.json();

        if (data.success) {
            toggleAuth('login');
            document.getElementById('auth-error').style.color = "green";
            document.getElementById('auth-error').textContent = "Registration successful. Please login.";
        } else {
            document.getElementById('auth-error').style.color = "red";
            document.getElementById('auth-error').textContent = data.message || "Registration failed";
        }
    } catch (err) {
        document.getElementById('auth-error').textContent = "System Error: Cannot connect to Backend API.";
    }
}

function logout() {
    localStorage.removeItem('erp_user');
    currentUser = null;
    showLogin();
}

// --- VIEW ROUTING ---
function showApp() {
    document.getElementById('auth-portal').style.display = 'none';
    document.getElementById('app-portal').style.display = 'flex';
    showModule('dashboard');
    loadSystemData();
}

function showLogin() {
    document.getElementById('auth-portal').style.display = 'flex';
    document.getElementById('app-portal').style.display = 'none';
}

function showModule(moduleId) {
    // Hide all modules
    document.querySelectorAll('.module').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.sidebar-nav a').forEach(el => el.classList.remove('active'));

    // Show selected
    document.getElementById(`module-${moduleId}`).classList.add('active');
    document.getElementById(`nav-${moduleId}`).classList.add('active');
}

// --- DATA POPULATION & FALLBACKS ---
// If the backend doesn't have these endpoints yet, these act as enterprise fallback data.

function loadSystemData() {
    loadWMSData();
    loadERPData();
    loadCRMData();
}

// Formerly Products
function loadWMSData() {
    // Fallback data mapping "products" to "inventory items"
    const mockInventory = [
        { sku: "WC-883", name: "Heavyweight Cotton Hoodie", category: "Outerwear", location: "Aisle 4, Rack B", stock: 1250, status: "success", statusText: "In Stock" },
        { sku: "WC-902", name: "Premium Denim Jeans", category: "Bottoms", location: "Aisle 2, Rack A", stock: 85, status: "warning", statusText: "Low Stock" },
        { sku: "WC-110", name: "Basic Crew T-Shirt (Bulk)", category: "Tops", location: "Aisle 1, Rack C", stock: 5400, status: "success", statusText: "In Stock" }
    ];

    const tbody = document.getElementById('inventory-table-body');
    tbody.innerHTML = mockInventory.map(item => `
        <tr>
            <td><strong>${item.sku}</strong></td>
            <td>${item.name}</td>
            <td>${item.category}</td>
            <td>${item.location}</td>
            <td>${item.stock} <span class="badge ${item.status}">${item.statusText}</span></td>
            <td><button class="btn-secondary btn-sm" onclick="addToDispatch('${item.sku}', '${item.name}')"><i class="fa-solid fa-plus"></i> Add to Dispatch</button></td>
        </tr>
    `).join('');
}

// Formerly Cart Management
function addToDispatch(sku, name) {
    dispatchList.push({ sku, name });
    document.getElementById('dispatch-count').textContent = dispatchList.length;
    renderDispatchList();
}

function toggleDispatch() {
    const panel = document.getElementById('dispatch-panel');
    panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
}

function renderDispatchList() {
    const container = document.getElementById('dispatch-items');
    if (dispatchList.length === 0) {
        container.innerHTML = "<p style='color:var(--text-muted); font-size:0.9rem;'>No items pending for dispatch.</p>";
        return;
    }
    container.innerHTML = dispatchList.map(item => `
        <div class="dispatch-item">
            <span>${item.sku} - ${item.name}</span>
            <span>Qty: 1 Plt</span>
        </div>
    `).join('');
}

// Formerly Checkout
function processDispatch() {
    if (dispatchList.length === 0) return alert("Dispatch list is empty.");
    alert("System: Warehouse Dispatch Order created successfully. Sent to fulfillment.");
    dispatchList = [];
    document.getElementById('dispatch-count').textContent = "0";
    renderDispatchList();
    toggleDispatch();
}

// Formerly Orders View
function loadERPData() {
    const mockOrders = [
        { id: "ERP-2026-001", date: "2026-06-05", customer: "Nordstrom Wholesale", total: "$45,200.00", status: "success", statusText: "Invoiced" },
        { id: "ERP-2026-002", date: "2026-06-06", customer: "Macy's Distribution", total: "$12,450.00", status: "warning", statusText: "Pending Processing" }
    ];

    document.getElementById('erp-table-body').innerHTML = mockOrders.map(order => `
        <tr>
            <td><strong>${order.id}</strong></td>
            <td>${order.date}</td>
            <td>${order.customer}</td>
            <td>${order.total}</td>
            <td><span class="badge ${order.status}">${order.statusText}</span></td>
        </tr>
    `).join('');
}

// Formerly Users/Profiles View
function loadCRMData() {
    const mockCustomers = [
        { company: "Nordstrom Wholesale", contact: "Jane Doe", email: "procurement@nordstrom.com", tier: "Enterprise", status: "Active" },
        { company: "Macy's Distribution", contact: "John Smith", email: "vendor.relations@macys.com", tier: "Gold", status: "Active" }
    ];

    document.getElementById('crm-table-body').innerHTML = mockCustomers.map(client => `
        <tr>
            <td><strong>${client.company}</strong></td>
            <td>${client.contact}</td>
            <td>${client.email}</td>
            <td><span class="badge primary">${client.tier}</span></td>
            <td><span class="badge success">${client.status}</span></td>
        </tr>
    `).join('');
}
// js/admin.js
// Handles Admin Panel Logic, Dashboard, Orders, Menu Management

const CREDS = { admin: 'spice123', manager: 'manager456' };

// INIT
document.addEventListener('DOMContentLoaded', () => {
    initData(); // From data.js
    
    // Check if logged in (in real app, use sessions)
    const storedAuth = sessionStorage.getItem('sg_admin_logged_in');
    if (storedAuth) {
        document.getElementById('login-screen').style.display = 'none';
        document.getElementById('app').style.display = 'block';
        initApp();
    }
});

function doLogin() {
    const u = document.getElementById('login-user').value.trim();
    const p = document.getElementById('login-pass').value;
    if (CREDS[u] && CREDS[u] === p) {
        sessionStorage.setItem('sg_admin_logged_in', 'true');
        document.getElementById('login-screen').style.display = 'none';
        document.getElementById('app').style.display = 'block';
        initApp();
    } else {
        document.getElementById('login-err').style.display = 'block';
        document.getElementById('login-pass').value = '';
    }
}

document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && document.getElementById('login-screen').style.display !== 'none') {
        doLogin();
    }
});

function doLogout() {
    sessionStorage.removeItem('sg_admin_logged_in');
    document.getElementById('login-screen').style.display = 'flex';
    document.getElementById('app').style.display = 'none';
}

function initApp() {
    showPage('dashboard');
    updateLiveBadge();
    populateTableFilter();
    
    // Auto-refresh data to sync with menu app locally
    setInterval(() => {
        initData();
        updateLiveBadge();
        
        // Refresh active page
        const activePage = document.querySelector('.nav-item.active').dataset.page;
        if(activePage === 'dashboard') renderDashboard();
        else if(activePage === 'live-orders') renderLiveOrders();
        else if(activePage === 'order-history') renderHistoryTable();
        // Skip menu-mgmt & reports to avoid resetting user interactions
    }, 5000);
}

function updateLiveBadge() {
    const live = allOrders.filter(o => o.status === 'pending' || o.status === 'preparing').length;
    document.getElementById('live-count').textContent = live;
}

function populateTableFilter() {
    const sel = document.getElementById('hist-table');
    const tables = [...new Set(allOrders.map(o => o.table))].sort();
    
    // reset avoiding duplicates
    sel.innerHTML = '<option value="">All Tables</option>';
    tables.forEach(t => {
        const opt = document.createElement('option');
        opt.value = t; opt.textContent = t;
        sel.appendChild(opt);
    });
}

// ===== NAVIGATION =====
function showPage(page) {
    document.querySelectorAll('[id^="page-"]').forEach(p => p.style.display = 'none');
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.getElementById('page-' + page).style.display = 'block';

    const titles = { 
        'dashboard': '📊 Dashboard', 
        'live-orders': '🍳 Live Orders',
        'order-history': '📋 Order History', 
        'menu-mgmt': '🍽️ Menu Management', 
        'reports': '📈 Reports' 
    };
    document.getElementById('page-title').textContent = titles[page];

    document.querySelectorAll('.nav-item').forEach(n => {
        if (n.dataset.page === page) n.classList.add('active');
    });

    if (page === 'dashboard') renderDashboard();
    else if (page === 'live-orders') renderLiveOrders();
    else if (page === 'order-history') renderHistoryTable();
    else if (page === 'menu-mgmt') { currentMenuCat = 'starters'; renderMenuMgmt('starters'); }
    else if (page === 'reports') renderReports();

    if (window.innerWidth < 768) {
        document.getElementById('sidebar').classList.remove('open');
    }
}

// ===== DASHBOARD =====
function renderDashboard() {
    const completed = allOrders.filter(o => o.status === 'completed');
    const totalRev = completed.reduce((s, o) => s + o.grand, 0);
    const pending = allOrders.filter(o => o.status === 'pending' || o.status === 'preparing').length;

    document.getElementById('stats-grid').innerHTML = `
        <div class="stat-card gold" style="animation-delay:.0s">
            <div class="stat-label">Today's Revenue</div>
            <div class="stat-value">Rs. ${totalRev.toLocaleString()}</div>
            <div class="stat-sub">From completed orders</div>
        </div>
        <div class="stat-card green" style="animation-delay:.1s">
            <div class="stat-label">Total Orders</div>
            <div class="stat-value">${allOrders.length}</div>
            <div class="stat-sub">Today's total</div>
        </div>
        <div class="stat-card orange" style="animation-delay:.2s">
            <div class="stat-label">Live Orders</div>
            <div class="stat-value">${pending}</div>
            <div class="stat-sub">Currently processing</div>
        </div>
        <div class="stat-card blue" style="animation-delay:.3s">
            <div class="stat-label">Average Order</div>
            <div class="stat-value">Rs. ${completed.length ? Math.round(totalRev / completed.length).toLocaleString() : 0}</div>
            <div class="stat-sub">Per completed order</div>
        </div>
    `;

    renderHourlyChart();
    renderTopItems();
    renderRecentOrders();
}

function renderHourlyChart() {
    const hours = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];
    const data = hours.map(h => ({
        h, val: Math.floor(Math.random() * 8 + 1) * 500
    }));
    const max = Math.max(...data.map(d => d.val));
    document.getElementById('hourly-chart').innerHTML = data.map(d => `
        <div class="bar-wrap">
            <div class="bar-val">Rs.${(d.val / 1000).toFixed(1)}k</div>
            <div class="bar" style="height:${(d.val / max * 100)}%" title="${d.h}:00 - Rs.${d.val}"></div>
            <div class="bar-label">${d.h}:00</div>
        </div>
    `).join('');
}

function renderTopItems() {
    const counts = {};
    allOrders.forEach(o => o.items.forEach(i => {
        counts[i.name] = (counts[i.name] || 0) + i.qty;
    }));
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
    document.getElementById('top-items').innerHTML = sorted.map(([name, cnt], i) => `
        <div class="top-item">
            <div class="top-rank ${i === 0 ? 'gold' : ''}">
                ${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '#' + (i + 1)}
            </div>
            <div class="top-item-name">${getAllItems().find(x => x.name === name)?.emoji || '🍽️'} ${name}</div>
            <div class="top-item-count">${cnt}x</div>
        </div>
    `).join('');
}

function renderRecentOrders() {
    const recent = allOrders.slice(0, 8); // Latest orders first
    const statusL = { pending: '🟠 Pending', preparing: '🟡 Preparing', ready: '🟢 Ready', completed: '✅ Done' };
    document.getElementById('recent-tbody').innerHTML = recent.map(o => `
        <tr>
            <td><strong>#${o.id}</strong></td>
            <td>${o.table}</td>
            <td>${o.items.length} item${o.items.length > 1 ? 's' : ''}</td>
            <td style="color:var(--gold);font-weight:600">Rs. ${o.grand.toLocaleString()}</td>
            <td><span class="status-pill ${o.status}">${statusL[o.status] || o.status}</span></td>
            <td style="color:var(--dark-muted)">${o.time}</td>
        </tr>
    `).join('');
}

// ===== LIVE ORDERS =====
function renderLiveOrders() {
    const live = allOrders.filter(o => o.status === 'pending' || o.status === 'preparing');
    const grid = document.getElementById('live-orders-grid');

    document.getElementById('live-stats').innerHTML = `
        <div class="stat-card orange"><div class="stat-label">Pending</div>
            <div class="stat-value">${allOrders.filter(o => o.status === 'pending').length}</div></div>
        <div class="stat-card gold"><div class="stat-label">Preparing</div>
            <div class="stat-value">${allOrders.filter(o => o.status === 'preparing').length}</div></div>
        <div class="stat-card green"><div class="stat-label">Ready</div>
            <div class="stat-value">${allOrders.filter(o => o.status === 'ready').length}</div></div>
        <div class="stat-card blue"><div class="stat-label">Completed</div>
            <div class="stat-value">${allOrders.filter(o => o.status === 'completed').length}</div></div>
    `;

    if (!live.length) {
        grid.innerHTML = `<div style="text-align:center;padding:4rem;color:var(--dark-muted);grid-column:1/-1;">
            <div style="font-size:3rem;margin-bottom:.75rem;">🎉</div>
            <div>All orders are completed!</div></div>`;
        return;
    }

    const sL = { pending: '🟠 Pending', preparing: '🟡 Preparing', ready: '🟢 Ready' };
    grid.innerHTML = live.map(o => `
        <div class="table-wrap" style="padding:1.25rem;border-radius:14px;border-left:4px solid ${o.status === 'pending' ? 'var(--orange)' : 'var(--gold)'}">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:1rem;">
                <div>
                    <div style="color:var(--dark-muted);font-size:.7rem;font-weight:700;letter-spacing:.1em">ORDER #${o.id}</div>
                    <div style="font-size:1.1rem;font-weight:700;margin-top:.15rem">🪑 ${o.table}</div>
                </div>
                <span class="status-pill ${o.status}">${sL[o.status]}</span>
            </div>
            ${o.items.map(i => `
                <div style="display:flex;justify-content:space-between;padding:.3rem 0;font-size:.85rem;border-bottom:1px solid var(--dark-border);">
                    <span>${i.emoji} ${i.name} ×${i.qty}</span>
                    <span style="color:var(--gold)">Rs.${i.total.toLocaleString()}</span>
                </div>`).join('')}
            <div style="display:flex;justify-content:space-between;margin-top:.75rem;font-weight:700;color:var(--gold)">
                <span>Total</span><span>Rs. ${o.grand.toLocaleString()}</span>
            </div>
            <div style="color:var(--dark-muted);font-size:.75rem;margin:.4rem 0 .75rem">⏰ ${o.time}</div>
            <div style="display:flex;gap:.5rem;">
                ${o.status === 'pending' ? `<button onclick="quickStatus('${o.id}', 'preparing')" style="flex:1;padding:.4rem;background:rgba(212,160,23,.15);color:var(--gold);border:none;border-radius:8px;font-size:.75rem;font-weight:600;cursor:pointer;">👨‍🍳 Start</button>` : ''}
                <button onclick="quickStatus('${o.id}', 'ready')" style="flex:1;padding:.4rem;background:rgba(64,145,108,.15);color:var(--green-light);border:none;border-radius:8px;font-size:.75rem;font-weight:600;cursor:pointer;">✅ Ready</button>
                <button onclick="quickStatus('${o.id}', 'completed')" style="flex:1;padding:.4rem;background:rgba(88,166,255,.15);color:#58a6ff;border:none;border-radius:8px;font-size:.75rem;font-weight:600;cursor:pointer;">🏁 Finish</button>
            </div>
        </div>
    `).join('');
}

function quickStatus(id, status) {
    const o = allOrders.find(x => x.id === id);
    if (o) { 
        o.status = status; 
        saveOrders();
        renderLiveOrders(); 
        updateLiveBadge(); 
        showNotif('✅ Order #' + id + ' → ' + status); 
    }
}

// ===== ORDER HISTORY =====
function renderHistoryTable() {
    const search = document.getElementById('hist-search').value.toLowerCase();
    const status = document.getElementById('hist-status').value;
    const table = document.getElementById('hist-table').value;

    let filtered = allOrders.filter(o => {
        if (status && o.status !== status) return false;
        if (table && o.table !== table) return false;
        if (search && !o.id.includes(search) && !o.table.toLowerCase().includes(search)) return false;
        return true;
    });

    const sL = { pending: '🟠 Pending', preparing: '🟡 Preparing', ready: '🟢 Ready', completed: '✅ Done' };
    document.getElementById('history-tbody').innerHTML = filtered.map(o => `
        <tr>
            <td><button onclick="toggleExpand('ex-${o.id}')" style="background:transparent;border:1px solid var(--dark-border);color:var(--dark-muted);width:22px;height:22px;border-radius:5px;cursor:pointer;font-size:.8rem;">▶</button></td>
            <td><strong style="color:var(--gold)">#${o.id}</strong></td>
            <td>${o.table}</td>
            <td>${o.items.length} items</td>
            <td>Rs. ${o.subtotal.toLocaleString()}</td>
            <td style="color:var(--dark-muted)">Rs. ${o.tax}</td>
            <td><strong>Rs. ${o.grand.toLocaleString()}</strong></td>
            <td><span class="status-pill ${o.status}">${sL[o.status] || o.status}</span></td>
            <td style="color:var(--dark-muted)">${o.time}</td>
            <td>
                <button class="table-action" onclick="changeHistStatus('${o.id}')">Status</button>
                <button class="table-action danger" onclick="deleteOrder('${o.id}')">Del</button>
            </td>
        </tr>
        <tr class="expand-row" id="ex-${o.id}">
            <td colspan="10">
                <div class="expand-content">
                    ${o.items.map(i => `
                        <div class="expand-item">
                            <span>${i.emoji} ${i.name} ×${i.qty}</span>
                            <span>Rs. ${i.total.toLocaleString()}</span>
                        </div>`).join('')}
                </div>
            </td>
        </tr>
    `).join('');

    const total = filtered.reduce((s, o) => s + o.grand, 0);
    document.getElementById('hist-summary').textContent =
        `${filtered.length} order(s) | Total: Rs. ${total.toLocaleString()}`;
}

function toggleExpand(id) {
    const row = document.getElementById(id);
    const isOpen = row.style.display === 'table-row';
    row.style.display = isOpen ? 'none' : 'table-row';
}

function changeHistStatus(id) {
    const o = allOrders.find(x => x.id === id);
    if (!o) return;
    const cycle = { pending: 'preparing', preparing: 'ready', ready: 'completed', completed: 'pending' };
    o.status = cycle[o.status] || 'pending';
    saveOrders();
    renderHistoryTable(); updateLiveBadge();
    showNotif('🔄 Order #' + id + ' → ' + o.status);
}

function deleteOrder(id) {
    if (confirm('Are you sure you want to delete Order #' + id + '?')) {
        allOrders = allOrders.filter(o => o.id !== id);
        saveOrders();
        renderHistoryTable(); updateLiveBadge();
        showNotif('🗑️ Order #' + id + ' deleted');
    }
}

function exportCSV() {
    const rows = [['Order#', 'Table', 'Items', 'Subtotal', 'Tax', 'Total', 'Status', 'Time']];
    allOrders.forEach(o => rows.push([
        '#' + o.id, o.table,
        o.items.map(i => i.name + 'x' + i.qty).join('; '),
        o.subtotal, o.tax, o.grand, o.status, o.time
    ]));
    const csv = rows.map(r => r.join(',')).join('\n');
    const a = document.createElement('a');
    a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    a.download = 'orders.csv';
    a.click();
    showNotif('📁 CSV downloading');
}

// ===== MENU MANAGEMENT =====
let currentMenuCat = 'starters';

function switchMenuCat(btn, cat) {
    document.querySelectorAll('.sec-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentMenuCat = cat;
    renderMenuMgmt(cat);
    
    // reset form
    document.getElementById('new-name').value = '';
    document.getElementById('new-desc').value = '';
    document.getElementById('new-emoji').value = '';
    document.getElementById('new-price').value = '';
}

function renderMenuMgmt(cat) {
    const items = menuData[cat] || [];
    const catNames = { starters: 'Starter', biryani: 'Biryani', karahi: 'Karahi', naan: 'Bread', drinks: 'Drinks', desserts: 'Dessert' };
    document.getElementById('menu-mgmt-grid').innerHTML = items.map((item, i) => `
        <div class="menu-item-card" style="animation-delay:${i * .05}s;${!item.available && item.available !== undefined ? 'opacity:.5' : ''}">
            <div class="menu-emoji">${item.emoji}</div>
            <div class="menu-item-info">
                <div class="menu-item-name">${item.name} ${item.best ? '⭐' : ''}</div>
                <div class="menu-item-cat">${catNames[cat] || cat} ${item.spice > 0 ? '🌶️'.repeat(item.spice) : ''}</div>
                <div class="menu-item-price">Rs. ${item.price.toLocaleString()}</div>
                <div class="menu-item-cat" style="margin-top:.2rem">${item.desc}</div>
            </div>
            <div class="menu-item-actions">
                <button class="avail-toggle ${item.available !== false ? 'on' : 'off'}" onclick="toggleAvail('${cat}','${item.id}')">
                    ${item.available !== false ? '✅ Available' : '❌ Unavail'}
                </button>
                <button class="edit-btn" onclick="openEditModal('${cat}','${item.id}')">✏️ Edit</button>
                <button class="del-btn" onclick="deleteItem('${cat}','${item.id}')">🗑️</button>
            </div>
        </div>
    `).join('');
}

function toggleAvail(cat, id) {
    const item = menuData[cat].find(x => x.id === id);
    if (item) { 
        item.available = item.available === false ? true : false; 
        saveMenuData();
        renderMenuMgmt(cat); 
        showNotif(`${item.name} → ${item.available ? 'Available' : 'Unavailable'}`); 
    }
}

function openEditModal(cat, id) {
    const item = menuData[cat].find(x => x.id === id);
    if (!item) return;
    document.getElementById('edit-id').value = id;
    document.getElementById('edit-cat').value = cat;
    document.getElementById('edit-name').value = item.name;
    document.getElementById('edit-emoji').value = item.emoji;
    document.getElementById('edit-desc').value = item.desc;
    document.getElementById('edit-price').value = item.price;
    document.getElementById('edit-spice').value = item.spice || 0;
    document.getElementById('edit-best').value = item.best ? 'true' : 'false';
    document.getElementById('edit-modal-bg').classList.add('open');
}

function closeEditModal() { document.getElementById('edit-modal-bg').classList.remove('open'); }

function saveEdit() {
    const cat = document.getElementById('edit-cat').value;
    const id = document.getElementById('edit-id').value;
    const item = menuData[cat].find(x => x.id === id);
    if (!item) return;
    
    item.name = document.getElementById('edit-name').value;
    item.emoji = document.getElementById('edit-emoji').value;
    item.desc = document.getElementById('edit-desc').value;
    item.price = parseInt(document.getElementById('edit-price').value) || item.price;
    item.spice = parseInt(document.getElementById('edit-spice').value);
    item.best = document.getElementById('edit-best').value === 'true';
    
    saveMenuData();
    closeEditModal();
    renderMenuMgmt(cat);
    showNotif('✅ ' + item.name + ' updated!');
}

function deleteItem(cat, id) {
    const item = menuData[cat].find(x => x.id === id);
    if (!item) return;
    if (confirm('Delete ' + item.name + '?')) {
        menuData[cat] = menuData[cat].filter(x => x.id !== id);
        saveMenuData();
        renderMenuMgmt(cat);
        showNotif('🗑️ ' + item.name + ' deleted');
    }
}

function addNewItem() {
    const name = document.getElementById('new-name').value.trim();
    const emoji = document.getElementById('new-emoji').value.trim() || '🍽️';
    const desc = document.getElementById('new-desc').value.trim();
    const price = parseInt(document.getElementById('new-price').value);
    const spice = parseInt(document.getElementById('new-spice').value);
    const best = document.getElementById('new-best').value === 'true';

    if (!name || !price) { showNotif('❌ Name and Price required!'); return; }

    const id = currentMenuCat[0] + Date.now();
    menuData[currentMenuCat].push({ id, name, emoji, desc: desc || 'Fresh & delicious', price, spice, best, available: true });
    
    saveMenuData();
    renderMenuMgmt(currentMenuCat);
    
    document.getElementById('new-name').value = '';
    document.getElementById('new-desc').value = '';
    document.getElementById('new-emoji').value = '';
    document.getElementById('new-price').value = '';
    
    showNotif('✅ ' + name + ' added!');
}

// ===== REPORTS =====
function renderReports() {
    const completed = allOrders.filter(o => o.status === 'completed');
    const totalRev = completed.reduce((s, o) => s + o.grand, 0);
    const avgOrder = completed.length ? Math.round(totalRev / completed.length) : 0;

    const counts = {};
    allOrders.forEach(o => o.items.forEach(i => { counts[i.name] = (counts[i.name] || 0) + i.qty; }));
    const topItem = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];

    document.getElementById('report-stats').innerHTML = `
        <div class="stat-card gold"><div class="stat-label">Total Revenue</div><div class="stat-value">Rs.${totalRev.toLocaleString()}</div><div class="stat-sub">Completed orders</div></div>
        <div class="stat-card green"><div class="stat-label">Completed Orders</div><div class="stat-value">${completed.length}</div></div>
        <div class="stat-card orange"><div class="stat-label">Avg Order Value</div><div class="stat-value">Rs.${avgOrder.toLocaleString()}</div></div>
        <div class="stat-card blue"><div class="stat-label">Top Item</div><div class="stat-value" style="font-size:1.1rem">${topItem ? topItem[0] : '—'}</div><div class="stat-sub">${topItem ? topItem[1] + ' sold' : ''}</div></div>
    `;

    // Weekly chart
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const dayVals = days.map(d => ({ d, val: (Math.floor(Math.random() * 10) + 5) * 1000 }));
    const maxV = Math.max(...dayVals.map(x => x.val));
    document.getElementById('weekly-chart').innerHTML = dayVals.map(d => `
        <div class="bar-wrap">
            <div class="bar-val">${(d.val / 1000).toFixed(0)}k</div>
            <div class="bar" style="height:${(d.val / maxV * 100)}%"></div>
            <div class="bar-label">${d.d}</div>
        </div>
    `).join('');

    // Category chart
    const catTotals = {};
    Object.keys(menuData).forEach(cat => {
        catTotals[cat] = allOrders.reduce((s, o) => s + o.items.filter(i =>
            menuData[cat].some(m => m.id === i.id)
        ).reduce((ss, i) => ss + i.total, 0), 0);
    });
    
    const catMax = Math.max(...Object.values(catTotals));
    const catEmoji = { starters: '🥗', biryani: '🍚', karahi: '🍲', naan: '🫓', drinks: '🥤', desserts: '🍮' };
    
    document.getElementById('cat-chart').innerHTML = Object.entries(catTotals).map(([cat, val]) => `
        <div style="display:flex;align-items:center;gap:.75rem;margin-bottom:.5rem;">
            <div style="width:60px;font-size:.75rem;color:var(--dark-muted)">${catEmoji[cat]} ${cat}</div>
            <div style="flex:1;background:#21262d;border-radius:4px;height:18px;overflow:hidden">
                <div style="width:${catMax ? ((val / catMax) * 100) : 0}%;background:linear-gradient(to right,var(--deep-red),var(--orange));height:100%;border-radius:4px;transition:width .6s ease"></div>
            </div>
            <div style="font-size:.75rem;color:var(--gold);min-width:60px">Rs.${(val / 1000).toFixed(1)}k</div>
        </div>
    `).join('');

    // Top 10
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 10);
    document.getElementById('top10-list').innerHTML = sorted.map(([name, cnt], i) => `
        <div class="top-item">
            <div class="top-rank ${i < 3 ? 'gold' : ''}">${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '#' + (i + 1)}</div>
            <div class="top-item-name">${getAllItems().find(x => x.name === name)?.emoji || '🍽️'} ${name}</div>
            <div class="top-item-count">${cnt}x sold</div>
        </div>
    `).join('');
}

// ===== UTILS =====
function showNotif(msg) {
    const el = document.getElementById('notif');
    el.textContent = msg;
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 2500);
}

function toggleMobileSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
}

// Handle responsive layout
window.addEventListener('resize', () => {
    if (window.innerWidth > 768) document.getElementById('sidebar').classList.remove('open');
});

// Fix grid on small screens
window.addEventListener('load', () => {
    if (window.innerWidth < 600) {
        document.getElementById('dash-bottom').style.gridTemplateColumns = '1fr';
    }
});
window.addEventListener('resize', () => {
    const el = document.getElementById('dash-bottom');
    if (el) el.style.gridTemplateColumns = window.innerWidth < 600 ? '1fr' : '1fr 1fr';
});

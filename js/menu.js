// js/menu.js
// Handles customer facing Menu, Cart, and interaction

let cart = {};
let currentTable = getTableFromURL() || 'Table 1';

// Initialise
document.addEventListener('DOMContentLoaded', () => {
    initData(); // From data.js

    document.getElementById('table-indicator').textContent = '🪑 ' + currentTable;
    document.getElementById('table-select').value = currentTable;

    renderMenu();

    // Poll for order status updates (simulation)
    setInterval(() => {
        initData(); // Reload from storage to see admin updates
        if (kitchenOpen) renderKitchenOrders();
    }, 5000);
});

function getTableFromURL() {
    const p = new URLSearchParams(window.location.search);
    return p.get('table') ? 'Table ' + p.get('table') : null;
}

function renderMenu() {
    Object.entries(menuData).forEach(([cat, items], catIdx) => {
        const grid = document.getElementById(cat + '-grid');
        if (!grid) return;

        grid.innerHTML = '';
        items.forEach((item, i) => {
            const card = document.createElement('div');
            card.className = 'food-card';
            card.style.animationDelay = (catIdx * 0.05 + i * 0.07) + 's';

            const spiceHTML = item.spice > 0
                ? `<div class="spice-level">${'🌶️'.repeat(item.spice)}</div>` : '';

            const unavailableOver = item.available === false
                ? `<div class="unavailable-overlay">Not Available</div>` : '';

            card.innerHTML = `
                <div class="food-img">
                    ${item.best ? '<div class="bestseller-tag">⭐ Bestseller</div>' : ''}
                    ${unavailableOver}
                    <span>${item.emoji}</span>
                </div>
                <div class="food-info">
                    <div class="food-name">${item.name}</div>
                    <div class="food-desc">${item.desc}</div>
                    ${spiceHTML}
                    <div class="food-footer">
                        <span class="price">Rs. ${item.price}</span>
                        ${item.available !== false ? `<button class="add-btn" id="btn-${item.id}" onclick="addToCart('${item.id}')">+</button>` : ''}
                    </div>
                </div>
            `;
            grid.appendChild(card);
        });
    });
}

function addToCart(id) {
    const item = getAllItems().find(i => i.id === id);
    if (!item || item.available === false) return;

    cart[id] = (cart[id] || 0) + 1;
    updateCartUI();

    const btn = document.getElementById('btn-' + id);
    if (btn) {
        btn.textContent = '✓';
        btn.classList.add('added');
        setTimeout(() => {
            btn.textContent = cart[id] > 1 ? cart[id] : '+';
            btn.classList.remove('added');
        }, 800);
    }

    showNotification('🛒 ' + item.name + ' added!');
}

function updateCartUI() {
    const total = Object.values(cart).reduce((a, b) => a + b, 0);
    const price = Object.entries(cart).reduce((sum, [id, qty]) => {
        const item = getAllItems().find(i => i.id === id);
        return sum + (item ? item.price * qty : 0);
    }, 0);

    document.getElementById('cart-count').textContent = total;
    document.getElementById('cart-total-price').textContent = 'Rs. ' + price.toLocaleString();
    document.getElementById('cart-bar').style.display = total > 0 ? 'block' : 'none';
}

function openCart() {
    renderCartItems();
    document.getElementById('cart-modal').classList.add('open');
}

function closeCart() {
    document.getElementById('cart-modal').classList.remove('open');
}

document.getElementById('cart-modal')?.addEventListener('click', function (e) {
    if (e.target === this) closeCart();
});

function renderCartItems() {
    const list = document.getElementById('cart-items-list');
    const summary = document.getElementById('order-summary');
    list.innerHTML = '';

    let subtotal = 0;
    Object.entries(cart).forEach(([id, qty]) => {
        const item = getAllItems().find(i => i.id === id);
        if (!item) return;
        const itemTotal = item.price * qty;
        subtotal += itemTotal;

        const row = document.createElement('div');
        row.className = 'cart-item';
        row.innerHTML = `
            <div class="cart-item-emoji">${item.emoji}</div>
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">Rs. ${item.price} × ${qty} = Rs. ${itemTotal.toLocaleString()}</div>
            </div>
            <div class="qty-control">
                <button class="qty-btn" onclick="changeQty('${id}', -1)">−</button>
                <span class="qty-num">${qty}</span>
                <button class="qty-btn" onclick="changeQty('${id}', 1)">+</button>
            </div>
        `;
        list.appendChild(row);
    });

    const tax = Math.round(subtotal * 0.05);
    const grand = subtotal + tax;
    summary.innerHTML = `
        <div class="total-row"><span>Subtotal</span><span>Rs. ${subtotal.toLocaleString()}</span></div>
        <div class="total-row"><span>Tax (5%)</span><span>Rs. ${tax.toLocaleString()}</span></div>
        <div class="total-row grand"><span>Total</span><span>Rs. ${grand.toLocaleString()}</span></div>
    `;
}

function changeQty(id, delta) {
    cart[id] = (cart[id] || 0) + delta;
    if (cart[id] <= 0) delete cart[id];
    updateCartUI();
    renderCartItems();

    const btn = document.getElementById('btn-' + id);
    if (btn) {
        btn.textContent = cart[id] ? cart[id] : '+';
    }

    if (Object.keys(cart).length === 0) closeCart();
}

function placeOrder() {
    const table = document.getElementById('table-select').value;
    if (!table) { alert('Please select a table number!'); return; }
    if (Object.keys(cart).length === 0) { alert('Cart is empty!'); return; }

    // Always fetch latest orderCounter in case admin or other clients made orders
    initData();

    const orderNum = String(orderCounter++).padStart(3, '0');
    const orderItems = Object.entries(cart).map(([id, qty]) => {
        const item = getAllItems().find(i => i.id === id);
        return { ...item, qty, total: item.price * qty };
    });

    const subtotal = orderItems.reduce((s, i) => s + i.total, 0);
    const tax = Math.round(subtotal * 0.05);
    const grand = subtotal + tax;

    const order = {
        id: orderNum,
        table,
        items: orderItems,
        subtotal,
        tax,
        grand,
        status: 'pending',
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        date: new Date().toLocaleDateString('en-US')
    };

    allOrders.unshift(order);
    saveOrders();

    cart = {};
    updateCartUI();

    // reset menu buttons
    document.querySelectorAll('.add-btn').forEach(btn => btn.textContent = '+');

    closeCart();
    if (kitchenOpen) renderKitchenOrders();

    document.getElementById('success-order-num').textContent = '#' + orderNum;
    document.getElementById('success-msg').textContent = `Order sent to kitchen for ${table}! Number: #${orderNum}`;
    document.getElementById('success-overlay').style.display = 'flex';
}

function closeSuccess() {
    document.getElementById('success-overlay').style.display = 'none';
}

// ===== KITCHEN DASHBOARD =====
let kitchenOpen = false;

function renderKitchenOrders() {
    const grid = document.getElementById('orders-grid');
    if (allOrders.length === 0) {
        grid.innerHTML = `
            <div class="empty-kitchen">
                <div class="empty-kitchen-icon">🍽️</div>
                <h3>No Orders Yet</h3>
                <p style="color:#444;font-size:0.8rem;margin-top:0.5rem;">New orders will appear here</p>
            </div>`;
        return;
    }

    // Only show non-completed for Kitchen View in this app
    const activeOrders = allOrders.filter(o => o.status !== 'completed');

    if (activeOrders.length === 0) {
        grid.innerHTML = `
            <div class="empty-kitchen">
                <div class="empty-kitchen-icon">✅</div>
                <h3>All Caught Up!</h3>
                <p style="color:#444;font-size:0.8rem;margin-top:0.5rem;">Waiting for new orders</p>
            </div>`;
        return;
    }

    grid.innerHTML = '';
    activeOrders.forEach(order => {
        const card = document.createElement('div');
        card.className = `order-card ${order.status}`;

        const statusLabels = { pending: '🟠 Pending', preparing: '🟡 Preparing', ready: '🟢 Ready' };

        card.innerHTML = `
            <div class="order-card-header">
                <div>
                    <div class="order-num">ORDER #${order.id}</div>
                    <div class="table-num">🪑 ${order.table}</div>
                </div>
                <div class="status-badge ${order.status}">${statusLabels[order.status]}</div>
            </div>
            <div class="order-items-list">
                ${order.items.map(i => `
                    <div class="order-item-row">
                        <span>${i.emoji} ${i.name} × ${i.qty}</span>
                        <span>Rs. ${i.total.toLocaleString()}</span>
                    </div>
                `).join('')}
            </div>
            <div class="order-total-row">
                <span>Total</span>
                <span>Rs. ${order.grand.toLocaleString()}</span>
            </div>
            <div class="order-time">⏰ ${order.time}</div>
        `;
        grid.appendChild(card);
    });
}

function toggleKitchen() {
    kitchenOpen = !kitchenOpen;
    document.getElementById('kitchen-dashboard').style.display = kitchenOpen ? 'block' : 'none';
    document.getElementById('kitchen-btn').innerHTML = kitchenOpen ? '← Back to Menu' : '👨‍🍳 Kitchen View';
    if (kitchenOpen) renderKitchenOrders();
}

function scrollToSection(id) {
    document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
}

function showNotification(msg) {
    const el = document.getElementById('notification');
    el.textContent = msg;
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 2000);
}

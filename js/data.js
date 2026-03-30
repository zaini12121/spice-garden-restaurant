// js/data.js
// Shared Menu Database (Mocked for Demo)

const defaultMenuData = {
  starters: [
    { id: 's1', name: 'Chicken Tikka', desc: 'Famous tandoori style', price: 450, emoji: '🍗', best: true, spice: 3, available: true },
    { id: 's2', name: 'Samosa Chaat', desc: 'Tangy & crispy', price: 150, emoji: '🫔', spice: 2, available: true },
    { id: 's3', name: 'Seekh Kabab', desc: 'Juicy minced beef', price: 350, emoji: '🥩', best: true, spice: 2, available: true },
    { id: 's4', name: 'Dahi Bhalla', desc: 'Creamy yogurt delight', price: 180, emoji: '🥣', spice: 1, available: true },
  ],
  biryani: [
    { id: 'b1', name: 'Chicken Biryani', desc: 'Dum style, aromatic', price: 550, emoji: '🍚', best: true, spice: 2, available: true },
    { id: 'b2', name: 'Beef Biryani', desc: 'Slow cooked perfection', price: 650, emoji: '🫕', spice: 3, available: true },
    { id: 'b3', name: 'Mutton Biryani', desc: 'Classic authentic taste', price: 750, emoji: '🍛', best: true, spice: 2, available: true },
    { id: 'b4', name: 'Vegetable Biryani', desc: 'Garden fresh veggies', price: 380, emoji: '🌾', spice: 1, available: true },
  ],
  karahi: [
    { id: 'k1', name: 'Chicken Karahi', desc: 'Tomato & spice base', price: 900, emoji: '🍲', best: true, spice: 3, available: true },
    { id: 'k2', name: 'Beef Karahi', desc: 'Rich & meaty', price: 1100, emoji: '🫕', spice: 3, available: true },
    { id: 'k3', name: 'Palak Gosht', desc: 'Spinach & lamb', price: 850, emoji: '🥬', spice: 2, available: true },
    { id: 'k4', name: 'Nihari', desc: 'Overnight slow cook', price: 700, emoji: '🍜', best: true, spice: 3, available: true },
    { id: 'k5', name: 'Daal Makhni', desc: 'Creamy lentil luxury', price: 350, emoji: '🫘', spice: 1, available: true },
  ],
  naan: [
    { id: 'n1', name: 'Butter Naan', desc: 'Soft & buttery', price: 60, emoji: '🫓', spice: 0, available: true },
    { id: 'n2', name: 'Garlic Naan', desc: 'With fresh garlic', price: 80, emoji: '🥖', best: true, spice: 0, available: true },
    { id: 'n3', name: 'Roghni Naan', desc: 'Sesame topped', price: 70, emoji: '🍞', spice: 0, available: true },
    { id: 'n4', name: 'Paratha', desc: 'Crispy layers', price: 50, emoji: '🫔', spice: 0, available: true },
  ],
  drinks: [
    { id: 'd1', name: 'Mango Lassi', desc: 'Fresh & creamy', price: 200, emoji: '🥭', spice: 0, available: true },
    { id: 'd2', name: 'Rooh Afza', desc: 'Rose & sweet', price: 120, emoji: '🌹', spice: 0, available: true },
    { id: 'd3', name: 'Mint Lemonade', desc: 'Refreshing summer', price: 150, emoji: '🍋', spice: 0, best: true, available: true },
    { id: 'd4', name: 'Chai', desc: 'Classic tea', price: 80, emoji: '☕', spice: 0, available: true },
  ],
  desserts: [
    { id: 'ds1', name: 'Gulab Jamun', desc: 'Warm & syrupy', price: 180, emoji: '🟤', best: true, spice: 0, available: true },
    { id: 'ds2', name: 'Kheer', desc: 'Rice pudding', price: 150, emoji: '🍮', spice: 0, available: true },
    { id: 'ds3', name: 'Kulfi', desc: 'Pistachio ice cream', price: 200, emoji: '🍦', best: true, spice: 0, available: true },
    { id: 'ds4', name: 'Halwa Puri', desc: 'Classic breakfast', price: 250, emoji: '🍯', spice: 0, available: true },
  ]
};

// Global Data variables
let menuData = {};
let allOrders = [];
let orderCounter = 100;

// Initialize data from LocalStorage to keep Admin and Menu pages somewhat in sync across multiple tabs/refreshes
function initData() {
    const storedMenu = localStorage.getItem('sg_menu');
    if (storedMenu) {
        menuData = JSON.parse(storedMenu);
    } else {
        menuData = JSON.parse(JSON.stringify(defaultMenuData));
        localStorage.setItem('sg_menu', JSON.stringify(menuData));
    }

    const storedOrders = localStorage.getItem('sg_orders');
    if (storedOrders) {
        allOrders = JSON.parse(storedOrders);
        if (allOrders.length > 0) {
            orderCounter = Math.max(...allOrders.map(o => parseInt(o.id, 10))) + 1;
        }
    } else {
        generateDemoOrders(); 
        saveOrders();
    }
}

function saveMenuData() {
    localStorage.setItem('sg_menu', JSON.stringify(menuData));
}

function saveOrders() {
    localStorage.setItem('sg_orders', JSON.stringify(allOrders));
}

function getAllItems() {
    return Object.values(menuData).flat();
}

// Generate some demo data for fresh installs
function generateDemoOrders() {
    const tables = ['Table 1', 'Table 2', 'Table 3', 'Table 4', 'Table 5'];
    const statuses = ['completed', 'completed', 'completed', 'ready', 'preparing', 'pending'];
    const all = getAllItems();
    const times = ['09:15', '10:30', '11:45', '12:20', '13:05', '14:30', '15:15', '16:00', '17:20', '18:45', '19:30', '20:15'];

    for (let i = 0; i < 15; i++) {
        const numItems = Math.floor(Math.random() * 3) + 1;
        const items = [];
        for (let j = 0; j < numItems; j++) {
            const item = all[Math.floor(Math.random() * all.length)];
            const qty = Math.floor(Math.random() * 2) + 1;
            items.push({ ...item, qty, total: item.price * qty });
        }
        const subtotal = items.reduce((s, x) => s + x.total, 0);
        const tax = Math.round(subtotal * 0.05);
        allOrders.push({
            id: String(orderCounter++).padStart(3, '0'),
            table: tables[Math.floor(Math.random() * tables.length)],
            items,
            subtotal,
            tax,
            grand: subtotal + tax,
            status: statuses[Math.floor(Math.random() * statuses.length)],
            time: times[Math.floor(Math.random() * times.length)],
            date: new Date().toLocaleDateString('en-US')
        });
    }

    // Add immediate live orders for display
    allOrders.unshift({
        id: String(orderCounter++).padStart(3, '0'),
        table: 'Table 3',
        items: [
            { ...all.find(x => x.id === 'k1'), qty: 1, total: 900 },
            { ...all.find(x => x.id === 'n2'), qty: 2, total: 160 },
        ],
        subtotal: 1060, tax: 53, grand: 1113,
        status: 'pending', time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        date: new Date().toLocaleDateString('en-US')
    });
}

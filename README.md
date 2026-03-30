# Spice Garden Restaurant QR App

A complete, dual-interface single page application system designed for restaurants to provide contactless menus to customers, while offering order management and live processing directly to the kitchen and admin staff.

## Project Structure

The project has been refactored into a scalable structure with separated concerns:

```text
/
├── admin.html       # The Admin & Kitchen Dashboard
├── menu.html        # The Customer-Facing Digital Menu
├── qr.html          # Utility to generate Table QR Codes
├── css/
│   ├── admin.css    # Styles specific to the admin panel
│   ├── menu.css     # Styles specific to the digital menu
│   └── variables.css # Global design tokens, brand colours, and typography 
└── js/
    ├── admin.js     # Admin interactivity, charts, and table management
    ├── data.js      # Global mock database, menu arrays, and LocalStorage sync
    └── menu.js      # Customer cart, menu rendering, and ordering logic
```

## Features

### 1. Customer Menu (`menu.html`)
- **QR Table Tracking:** Customers scan a QR code tailored to their table (e.g., `?table=3`).
- **Dynamic Cart:** Fluid animations for adding items and calculating subtotals.
- **Micro-Animations:** Beautiful entrance animations for a modern feel.
- **Dark Mode Kitchen View:** A toggleable view to track active orders (for demo purposes).

### 2. Admin Panel (`admin.html`)
- **Secure Login:** Basic mock login system (`admin` / `spice123`).
- **Live Dashboard:** Keep track of live orders, daily revenue, and dynamic chart representations.
- **Order History:** Full data-table with expandable rows showing line-items and a CSV export feature.
- **Menu Management:** Fully functional CMS interface to add, edit, or delete menu items and toggle their availability in real-time.
- **Reporting System:** Simple, elegant visualizations for categories and best sellers.

### 3. QR Generator (`qr.html`)
- Auto-generates scannable QR codes for `Table 1` through `Table 8` which deep-link to the `menu.html` file using JavaScript query parameters.

## Setup & Running

This project does not require a complex build system or Node packages. 
1. Open the project folder in VS Code or any text editor.
2. Spin up a local server (e.g., "Live Server" extension in VS Code).
3. Access `qr.html` to generate links, or navigate straight to `admin.html` / `menu.html`.

## Cross-Page Synchronization

Since this is a client-side demo, it uses **Local Storage** to synchronize state between the customer menu and the admin panel natively simulating a backend database. Modifications you make to the menu inventory on the Admin side will visually reflect on the menu page!

## Technology Used 
* Pure HTML5
* CSS3 & Native CSS Variables (No Tailwind, No Bootstrap)
* Vanilla JavaScript (ES6) 
* External library for QR code generation: `qrcode.js`


// Cart configuration
const CART_STORAGE_KEY = 'latys_merch_cart';

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-CA', {
        style: 'currency',
        currency: 'CAD',
    }).format(amount);
}

// Initialize cart from localStorage
function getCart() {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);
    return savedCart ? JSON.parse(savedCart) : [];
}

// Save cart to localStorage
function saveCart(cart) {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    updateCartUI();
}

// Add item to cart
async function addToCart(product) {
    try {
        // Fetch current inventory for real-time stock check
        const res = await fetch('/inventory');
        const inventory = await res.json();
        const itemId = product.id + (product.id === 'laty-shirt' ? `-${product.size}` : '');
        const availableStock = inventory[itemId] ? inventory[itemId].stock : 0;

        let cart = getCart();
        const existingIndex = cart.findIndex(item => item.id === product.id && item.size === product.size);
        const currentInCart = existingIndex > -1 ? cart[existingIndex].quantity : 0;
        const requestedQuantity = (product.quantity || 1);

        if (currentInCart + requestedQuantity > availableStock) {
            showNotification(`Only ${availableStock} available in stock.`, 'error');
            return;
        }

        if (existingIndex > -1) {
            cart[existingIndex].quantity += requestedQuantity;
        } else {
            cart.push({
                ...product,
                quantity: requestedQuantity
            });
        }

        saveCart(cart);
        showCartNotification(product.name);
    } catch (e) {
        console.error('Inventory check failed:', e);
        showNotification('Unable to verify stock.', 'error');
    }
}

// Remove item from cart
function removeFromCart(productId, size) {
    let cart = getCart();
    cart = cart.filter(item => !(item.id === productId && item.size === size));
    saveCart(cart);
}

// Update quantity
async function updateQuantity(productId, size, delta) {
    if (delta <= 0) {
        let cart = getCart();
        const index = cart.findIndex(item => item.id === productId && item.size === size);
        if (index > -1) {
            cart[index].quantity += delta;
            if (cart[index].quantity <= 0) {
                cart.splice(index, 1);
            }
            saveCart(cart);
        }
        return;
    }

    // Increasing quantity requires stock check
    try {
        const res = await fetch('/inventory');
        const inventory = await res.json();
        const itemId = productId + (productId === 'laty-shirt' ? `-${size}` : '');
        const availableStock = inventory[itemId] ? inventory[itemId].stock : 0;

        let cart = getCart();
        const index = cart.findIndex(item => item.id === productId && item.size === size);

        if (index > -1) {
            if (cart[index].quantity + delta > availableStock) {
                showNotification(`Limit reached: ${availableStock} in stock.`, 'error');
                return;
            }
            cart[index].quantity += delta;
            saveCart(cart);
        }
    } catch (e) {
        console.error('Inventory check failed:', e);
        showNotification('Unable to verify stock.', 'error');
    }
}

// Update Cart UI everywhere
function updateCartUI() {
    const cart = getCart();

    // Update count badges
    const totalItems = cart.reduce((count, item) => count + item.quantity, 0);
    document.querySelectorAll('.cart-count').forEach(el => {
        el.textContent = totalItems;
        el.classList.toggle('hidden', totalItems === 0);
    });

    // Update Cart Drawer if it exists
    const cartDrawerItems = document.getElementById('cart-drawer-items');
    if (cartDrawerItems) {
        renderCartDrawer(cart);
    }
}

// Show notification
function showCartNotification(productName) {
    // Create notification if it doesnt exist
    let notification = document.getElementById('cart-notification');
    if (!notification) {
        notification = document.createElement('div');
        notification.id = 'cart-notification';
        notification.className = 'fixed bottom-6 right-6 z-[60] transform transition-all duration-500 translate-y-20 opacity-0';
        document.body.appendChild(notification);
    }

    notification.innerHTML = `
        <div class="bg-[#2a2a2a] border-l-4 border-[#c8102e] p-4 shadow-2xl rounded flex items-center space-x-4">
            <div class="bg-[#c8102e] p-2 rounded-full">
                <i class="fas fa-shopping-basket text-white"></i>
            </div>
            <div>
                <p class="text-white font-bold text-sm">Added to Cart!</p>
                <p class="text-gray-400 text-xs">${productName} has been added.</p>
            </div>
            <button onclick="toggleCartDrawer(true)" class="text-[#c8102e] font-bold text-xs hover:underline uppercase">View Cart</button>
        </div>
    `;

    // Animate in
    notification.classList.remove('translate-y-20', 'opacity-0');

    // Animate out after 4 seconds
    setTimeout(() => {
        notification.classList.add('translate-y-20', 'opacity-0');
    }, 4000);
}

// Render Cart Drawer Content
function renderCartDrawer(cart) {
    const container = document.getElementById('cart-drawer-items');
    const totalEl = document.getElementById('cart-drawer-total');

    if (cart.length === 0) {
        container.innerHTML = `
            <div class="flex flex-col items-center justify-center py-20 text-gray-500">
                <i class="fas fa-shopping-cart text-5xl mb-4"></i>
                <p>Your cart is empty</p>
            </div>
        `;
        totalEl.textContent = formatCurrency(0);
        return;
    }

    let total = 0;
    container.innerHTML = cart.map(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        return `
            <div class="flex items-center space-x-4 py-4 border-b border-gray-800">
                <img src="${item.image}" alt="${item.name}" class="w-16 h-16 object-cover rounded bg-gray-900 border border-gray-800">
                <div class="flex-grow">
                    <h4 class="text-white font-bold text-sm">${item.name}</h4>
                    <p class="text-gray-400 text-xs capitalize">${item.size ? 'Size: ' + item.size : ''}</p>
                    <div class="flex items-center space-x-3 mt-2">
                        <button onclick="updateQuantity('${item.id}', '${item.size}', -1)" class="text-gray-500 hover:text-white"><i class="fas fa-minus-circle"></i></button>
                        <span class="text-white text-sm font-mono">${item.quantity}</span>
                        <button onclick="updateQuantity('${item.id}', '${item.size}', 1)" class="text-gray-500 hover:text-white"><i class="fas fa-plus-circle"></i></button>
                    </div>
                </div>
                <div class="text-right">
                    <p class="text-white font-bold text-sm">${formatCurrency(itemTotal)}</p>
                    <button onclick="removeFromCart('${item.id}', '${item.size}')" class="text-red-500 text-xs hover:underline mt-2">Remove</button>
                </div>
            </div>
        `;
    }).join('');

    totalEl.textContent = formatCurrency(total);
}

// Toggle Cart Drawer
function toggleCartDrawer(show) {
    const drawer = document.getElementById('cart-drawer');
    const overlay = document.getElementById('cart-overlay');

    if (show) {
        drawer.classList.remove('translate-x-full');
        overlay.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    } else {
        drawer.classList.add('translate-x-full');
        overlay.classList.add('hidden');
        document.body.style.overflow = '';
    }
}

// Show error/info notification (replaces alert and provides premium feedback)
function showNotification(message, type = 'error') {
    let notification = document.getElementById('latys-toast');
    if (!notification) {
        notification = document.createElement('div');
        notification.id = 'latys-toast';
        notification.className = 'fixed top-10 left-1/2 -translate-x-1/2 z-[100] transform transition-all duration-500 -translate-y-20 opacity-0';
        document.body.appendChild(notification);
    }

    const bgColor = type === 'error' ? 'bg-[#c8102e]' : 'bg-[#1a1a1a]';
    const icon = type === 'error' ? 'fas fa-exclamation-circle' : 'fas fa-check-circle';

    notification.innerHTML = `
        <div class="${bgColor} text-white px-8 py-4 rounded-2xl shadow-2xl flex items-center space-x-4 border border-white/10 backdrop-blur-xl">
            <i class="${icon} text-xl"></i>
            <span class="font-black uppercase tracking-widest text-[11px]">${message}</span>
        </div>
    `;

    // Animate in
    setTimeout(() => {
        notification.classList.remove('-translate-y-20', 'opacity-0');
    }, 10);

    // Animate out
    setTimeout(() => {
        notification.classList.add('-translate-y-20', 'opacity-0');
    }, 3000);
}

// Checkout flow - Redirect to local custom checkout page
async function proceedToCheckout() {
    const cart = getCart();
    if (cart.length === 0) {
        showNotification('Your cart is empty');
        return;
    }

    window.location.href = 'merch-checkout.html';
}

// Run on load
document.addEventListener('DOMContentLoaded', updateCartUI);

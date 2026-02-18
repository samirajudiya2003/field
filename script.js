const menuData = {
    "Burger": { price: "₹120", icon: "🍔", desc: "A juicy grilled patty with fresh vegetables and our special sauce." },
    "Pizza": { price: "₹250", icon: "🍕", desc: "Wood-fired crust topped with gooey mozzarella and fresh toppings." },
    "Tacos": { price: "₹180", icon: "🌮", desc: "Soft corn tortillas filled with seasoned meat and fresh salsa." },
    "Salad": { price: "₹150", icon: "🥗", desc: "Crisp garden greens with a zesty vinaigrette dressing." },
    "Cold Drink": { price: "₹60", icon: "🥤", desc: "Refreshing chilled beverage to quench your thirst." },
    "Coffee": { price: "₹80", icon: "☕", desc: "Rich and aromatic coffee brewed to perfection." },
    "Juice": { price: "₹100", icon: "🍹", desc: "Freshly squeezed seasonal fruit juice." },
    "Milkshake": { price: "₹120", icon: "🥤", desc: "Thick and creamy milkshake with your favorite flavors." },
    "Pasta": { price: "₹200", icon: "🍝", desc: "Authentic Italian pasta in a rich savory sauce." },
    "Sandwich": { price: "₹90", icon: "🥪", desc: "Toasted bread with a variety of delicious fillings." },
    "Fries": { price: "₹70", icon: "🍟", desc: "Golden crispy potato fries with a pinch of salt." },
    "Momos": { price: "₹100", icon: "🥟", desc: "Steamed dumplings served with spicy chutney." },
    "Noodles": { price: "₹130", icon: "🍜", desc: "Stir-fried noodles with a mix of veggies and spices." },
    "Paneer Tikka": { price: "₹220", icon: "🍢", desc: "Marinated paneer cubes grilled to a smoky finish." },
    "Dosa": { price: "₹110", icon: "🍛", desc: "Crispy South Indian crepe served with sambar and chutney." },
    "Pav Bhaji": { price: "₹130", icon: "🥘", desc: "Spiced vegetable mash served with buttery bread rolls." },
    "Manchurian": { price: "₹140", icon: "🍲", desc: "Crispy veg balls in a tangy and spicy Indo-Chinese sauce." },
    "Samosa": { price: "₹40", icon: "🥟", desc: "Traditional crispy pastry filled with spiced potatoes." },
    "Garlic Bread": { price: "₹120", icon: "🥖", desc: "Baked bread infused with garlic butter and herbs." },
    "Lemonade": { price: "₹50", icon: "🍋", desc: "Zesty and refreshing lemon drink." }
};

// Cart Logic
let cart = JSON.parse(localStorage.getItem('cart')) || [];

function updateCartUI() {
    const cartCount = document.getElementById('cart-count');
    const cartItems = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total-price');

    if (cartCount) cartCount.innerText = cart.reduce((acc, item) => acc + item.quantity, 0);

    if (cartItems) {
        cartItems.innerHTML = '';
        let total = 0;
        cart.forEach((item, index) => {
            const itemTotal = parseInt(item.price.replace('₹', '')) * item.quantity;
            total += itemTotal;
            const itemElement = document.createElement('div');
            itemElement.className = 'cart-item';
            itemElement.innerHTML = `
                <div class="cart-item-info">
                    <span>${item.icon} ${item.name} x ${item.quantity}</span>
                    <span>₹${itemTotal}</span>
                </div>
                <button onclick="removeFromCart(${index})" class="remove-btn">Remove</button>
            `;
            cartItems.appendChild(itemElement);
        });
        if (cartTotal) cartTotal.innerText = total;
    }
    localStorage.setItem('cart', JSON.stringify(cart));
}

function addToCart() {
    const name = document.getElementById("modal-name").innerText;
    const price = document.getElementById("modal-price").innerText;
    const icon = document.getElementById("modal-icon").innerText;
    const quantity = parseInt(document.getElementById("modal-qty").value) || 1;

    const existingItem = cart.find(item => item.name === name);
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({ name, price, icon, quantity });
    }

    updateCartUI();
    closeModal();
    alert(name + " added to cart! 🛒");
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartUI();
}

function toggleCart() {
    const drawer = document.getElementById("cart-drawer");
    if (drawer) {
        drawer.classList.toggle("open");
    }
}

function openCheckoutModal() {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }
    document.getElementById("checkout-modal").style.display = "flex";
}

function closeCheckoutModal() {
    document.getElementById("checkout-modal").style.display = "none";
}

async function placeOrder() {
    const customerDetails = {
        name: document.getElementById("cust-name").value,
        email: document.getElementById("cust-email").value,
        address: document.getElementById("cust-address").value
    };

    const totalAmount = parseInt(document.getElementById("cart-total-price").innerText);
    const orderData = {
        items: cart.map(item => ({
            name: item.name,
            price: parseInt(item.price.replace('₹', '')),
            quantity: item.quantity,
            icon: item.icon
        })),
        totalAmount,
        customerDetails
    };

    try {
        const response = await fetch('http://localhost:5000/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderData)
        });

        if (response.ok) {
            const result = await response.json();
            alert("Order successfully placed! 🥳\nOrder ID: " + result.orderId);
            cart = [];
            updateCartUI();
            closeCheckoutModal();
            toggleCart();
        } else {
            const error = await response.json();
            alert("Failed to place order: " + error.message);
        }
    } catch (err) {
        console.error("Error placing order:", err);
        alert("Server error. Please make sure the backend is running.");
    }
}

// Initialize Cart UI on load
document.addEventListener('DOMContentLoaded', () => {
    updateCartUI();
});

function goMenu() {
    window.location.href = "menu.html";
}

function toggleMenu() {
    var menu = document.getElementById("menu-section");
    if (menu) {
        if (menu.style.display === "none") {
            menu.style.display = "grid";
        } else {
            menu.style.display = "none";
        }
    }
}

function showDetails(itemName) {
    const data = menuData[itemName];
    if (data) {
        document.getElementById("modal-icon").innerText = data.icon;
        document.getElementById("modal-name").innerText = itemName;
        document.getElementById("modal-price").innerText = data.price;
        document.getElementById("modal-desc").innerText = data.desc;
        document.getElementById("modal-qty").value = 1;
        document.getElementById("menu-modal").style.display = "flex";
    }
}

function closeModal() {
    document.getElementById("menu-modal").style.display = "none";
}

function submitForm() {
    const nameValue = document.getElementById("name").value;
    const emailValue = document.getElementById("email").value;
    const messageValue = document.getElementById("message").value;

    const list = document.getElementById("submissions-list");
    const container = document.getElementById("submissions-container");

    if (list) {
        if (container) container.style.display = "block";
        const card = document.createElement("div");
        card.className = "submission-card";
        card.style.position = "relative";
        card.innerHTML = `
            <h3 style="color: #d62828; margin-top: 0;">  Message Details</h3>
            <p><strong>Name:</strong> ${nameValue}</p>
            <p><strong>Email:</strong> ${emailValue}</p>
            <p><strong>Message:</strong> ${messageValue}</p>
            <button class="delete-btn" onclick="deleteSubmission(this)" style="display: block; width: auto; margin-top: 15px;">Delete Message</button>
        `;
        list.appendChild(card);

        // Clear form
        document.getElementById("name").value = "";
        document.getElementById("email").value = "";
        document.getElementById("message").value = "";

        alert("Thank you! Your message details are added below.");
    }
    return false;
}

function deleteSubmission(btn) {
    const list = document.getElementById("submissions-list");
    const container = document.getElementById("submissions-container");

    btn.parentElement.remove();

    if (list && list.children.length === 0) {
        if (container) container.style.display = "none";
    }
}


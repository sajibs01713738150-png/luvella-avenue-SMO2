// Make sure products load as soon as the page opens
document.addEventListener("DOMContentLoaded", function() {
    if (typeof products !== "undefined" && typeof renderProducts === "function") {
        renderProducts(products);
    }
});

let cart = JSON.parse(localStorage.getItem('luvella_cart')) || [];
let wishlist = JSON.parse(localStorage.getItem('luvella_wish')) || [];
let currentOrderItems = [];

// Everything is set up when the page loads
window.onload = function () {
    renderProducts(products);
    updateBadges();
    checkSharedProductLink();
};

// Build and display product cards (with Save % and rating)
function renderProducts(list) {
    const grid = document.getElementById('productGrid');
    const countText = document.getElementById('productCountText');
    grid.innerHTML = '';
    countText.innerText = `${list.length} Products`;

    if (list.length === 0) {
        grid.innerHTML = '<p style="grid-column: 1/-1; text-align:center; padding:20px;">No products found!</p>';
        return;
    }

    list.forEach(item => {
        // Automatically calculate Save %
        let discountPercent = 0;
        if (item.oldPrice && item.oldPrice > item.price) {
            discountPercent = Math.round(((item.oldPrice - item.price) / item.oldPrice) * 100);
        }

        const isWished = wishlist.some(w => w.id === item.id) ? 'wished' : '';

        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            ${discountPercent > 0 ? `<span class="discount-badge">Save ${discountPercent}%</span>` : ''}
            
                        <div class="card-top-actions">
                <button class="card-icon-btn ${isWished}" onclick="toggleWishlist(${item.id})" title="Wishlist">
                    ${isWished ? '❤️' : '🤍'}
                </button>
                <button class="card-icon-btn" onclick="copyProductLink(${item.id})" title="Copy link">
                    🔗
                </button>
            </div>

            <div class="product-img-wrap" onclick="openZoom(${item.id})">
                <img src="${item.image}" alt="${item.name}">
            </div>

            <div class="product-info">
                <span class="product-cat-tag">${item.isSpecialOffer ? 'Special Offer' : item.category}</span>
                <h3 class="product-title">${item.name}</h3>
                <div class="product-rating">★ ${item.rating}</div>
                              <div class="price-row" style="justify-content: space-between; align-items: center; width: 100%;">
                    <div>
                        <span class="current-price">${item.price}৳</span>
                        ${item.oldPrice ? `<span class="old-price">${item.oldPrice}৳</span>` : ''}
                    </div>
                    <button class="wish-inline-btn ${isWished}" onclick="toggleWishlist(${item.id})" title="1 click: Wishlist | 4 clicks: Copy Link">
                        ${isWished ? '❤️' : '🤍'}
                    </button>
                </div>

        `;
        grid.appendChild(card);
    });
}

// Search function
function searchProducts() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    const filtered = products.filter(p =>
        p.name.toLowerCase().includes(query) || p.category.toLowerCase().includes(query)
    );
    renderProducts(filtered);
}

// Category filter
function filterCategory(cat, btnElement) {
    document.querySelectorAll('.cat-btn, .special-btn').forEach(b => b.classList.remove('active'));
    if (btnElement) btnElement.classList.add('active');

    if (cat === 'all') {
        renderProducts(products);
    } else if (cat === 'Special Offer') {
        renderProducts(products.filter(p => p.isSpecialOffer));
    } else {
        renderProducts(products.filter(p => p.category === cat));
    }
}

// Click the product image to zoom
function openZoom(id) {
    const item = products.find(p => p.id === id);
    if (!item) return;
    document.getElementById('zoomImg').src = item.image;
    document.getElementById('zoomTitle').innerText = item.name;
    document.getElementById('zoomPrice').innerText = `Price: ${item.price}৳`;
    openModal('zoomModal');
}

// Copy and share a direct product link
function copyProductLink(id) {
    const url = `${window.location.origin}${window.location.pathname}?product=${id}`;
    navigator.clipboard.writeText(url).then(() => {
        alert('Product link copied! You can now share it with anyone.');
    });
}

// When someone opens a shared link, open that product in zoom
function checkSharedProductLink() {
    const params = new URLSearchParams(window.location.search);
    const prodId = parseInt(params.get('product'));
    if (prodId) {
        openZoom(prodId);
    }
}
// Wishlist: add and remove
function toggleWishlist(id) {
    const item = products.find(p => p.id === id);
    const index = wishlist.findIndex(w => w.id === id);

    if (index > -1) {
        wishlist.splice(index, 1);
    } else {
        wishlist.push(item);
    }

    localStorage.setItem('luvella_wish', JSON.stringify(wishlist));
    updateBadges();
    renderProducts(products);
    renderWishlistModal();
}

function renderWishlistModal() {
    const container = document.getElementById('wishlistItemsList');
    if (wishlist.length === 0) {
        container.innerHTML = '<p style="text-align:center; padding:15px;">No products in your wishlist.</p>';
        return;
    }
    container.innerHTML = wishlist.map(item => `
        <div class="list-item">
            <div>
                <strong>${item.name}</strong><br>
                <small style="color:#8B1E41;">${item.price}৳</small>
            </div>
            <div>
                <button class="btn-order" style="padding:5px 10px; font-size:12px;" onclick="addToCart(${item.id}); closeModal('wishlistModal')">Add to Cart</button>
                <button class="remove-btn" onclick="toggleWishlist(${item.id})">Remove</button>
            </div>
        </div>
    `).join('');
}

// Cart (Add to Cart) function
function addToCart(id) {
    const item = products.find(p => p.id === id);
    const existing = cart.find(c => c.id === id);

    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ ...item, qty: 1 });
    }

    localStorage.setItem('luvella_cart', JSON.stringify(cart));
    updateBadges();
    alert(`"${item.name}" has been added to your bag!`);
}

function removeFromCart(id) {
    cart = cart.filter(c => c.id !== id);
    localStorage.setItem('luvella_cart', JSON.stringify(cart));
    updateBadges();
    renderCartModal();
}

function renderCartModal() {
    const container = document.getElementById('cartItemsList');
    const totalBox = document.getElementById('cartTotalBox');

    if (cart.length === 0) {
        container.innerHTML = '<p style="text-align:center; padding:15px;">Your shopping bag is empty.</p>';
        if (totalBox) totalBox.innerHTML = '';
        return;
    }

    let total = 0;
    container.innerHTML = cart.map(item => {
        total += item.price * item.qty;
        return `
            <div class="list-item">
                <div>
                    <strong>${item.name}</strong><br>
                    <small>${item.price}৳ × ${item.qty} = ${item.price * item.qty}৳</small>
                </div>
                <button class="remove-btn" onclick="removeFromCart(${item.id})">Delete</button>
            </div>
        `;
    }).join('');

    if (totalBox) {
        totalBox.innerHTML = `<p style="text-align:right; font-weight:bold; margin:10px 0; color:#8B1E41;">Total: ${total}৳</p>`;
    }
}

function updateBadges() {
    document.getElementById('wishCount').innerText = wishlist.length;
    const totalCartQty = cart.reduce((sum, item) => sum + item.qty, 0);
    document.getElementById('cartCount').innerText = totalCartQty;
}

// Start an order for a single product or from the cart
function openSingleOrder(id) {
    const item = products.find(p => p.id === id);
    currentOrderItems = [{ ...item, qty: 1 }];
    showOrderSummary();
    openModal('orderModal');
}

function checkoutFromCart() {
    if (cart.length === 0) {
        alert('There are no products in your bag!');
        return;
    }
    currentOrderItems = cart.map(c => ({ ...c }));
    closeModal('cartModal');
    showOrderSummary();
    openModal('orderModal');
}

function showOrderSummary() {
    const summaryBox = document.getElementById('orderProductSummary');
    let total = 0;
    let html = currentOrderItems.map(i => {
        total += i.price * i.qty;
        const sizeText = i.selectedSize ? ` [Size: ${i.selectedSize}]` : '';
        return `<div>• ${i.name}${sizeText} (${i.qty} pcs) - <strong>${i.price * i.qty}৳</strong></div>`;
    }).join('');
    html += `<hr style="margin:6px 0; border-color:#F3D1DC;"><div>Grand Total: <strong style="color:#8B1E41;">${total}৳</strong></div>`;
    summaryBox.innerHTML = html;
    renderSizeSelectors();
}

// Size select option (only for products that have sizes)
function renderSizeSelectors() {
    const box = document.getElementById('sizeSelectBox');
    if (!box) return;
    box.innerHTML = currentOrderItems.map((item, idx) => {
        if (!item.sizes || item.sizes.length === 0) return '';
        return `
            <div style="margin:8px 0;">
                <label>${item.name} - Select size: *</label>
                <select onchange="setItemSize(${idx}, this.value)">
                    <option value="">-- Choose a size --</option>
                    ${item.sizes.map(sz => `<option value="${sz}" ${item.selectedSize === sz ? 'selected' : ''}>${sz}</option>`).join('')}
                </select>
            </div>`;
    }).join('');
}

function setItemSize(idx, size) {
    if (currentOrderItems[idx]) currentOrderItems[idx].selectedSize = size;
    showOrderSummary();
}

// Payment method (show bKash / Nagad number)
function togglePaymentInfo() {
    const method = document.getElementById('paymentMethod').value;
    const infoBox = document.getElementById('mobileBankingInfo');
    infoBox.style.display = (method === 'bKash' || method === 'Nagad') ? 'block' : 'none';
}

// Confirm order and generate printable receipt
function confirmOrder() {
    const name = document.getElementById('custName').value.trim();
    const phone = document.getElementById('custPhone').value.trim();
    const address = document.getElementById('custAddress').value.trim();
    const payment = document.getElementById('paymentMethod').value;
    const trxId = document.getElementById('trxId').value.trim();

    if (!name || !phone || !address) {
        alert('Please enter your name, mobile number and address correctly.');
        return;
    }

    if ((payment === 'bKash' || payment === 'Nagad') && !trxId) {
        alert('Please enter the Transaction ID (TrxID) for bKash or Nagad payment.');
        return;
    }

    const orderId = 'LUV-' + Math.floor(1000 + Math.random() * 9000);
    const totalAmount = currentOrderItems.reduce((sum, i) => sum + (i.price * i.qty), 0);
    const orderDate = new Date().toLocaleDateString('en-GB');

    const orderData = {
        orderId,
        name,
        phone,
        address,
        payment,
        trxId: trxId || 'N/A',
        items: currentOrderItems,
        totalAmount,
        date: orderDate,
        status: 'Order confirmed (packaging in progress)'
    };

    // Save for order tracking
    let savedOrders = JSON.parse(localStorage.getItem('luvella_orders')) || [];
    savedOrders.push(orderData);
    localStorage.setItem('luvella_orders', JSON.stringify(savedOrders));

    // Show receipt
    document.getElementById('receiptDetails').innerHTML = `
        <p><strong>Order ID:</strong> ${orderId}</p>
        <p><strong>Date:</strong> ${orderDate}</p>
        <p><strong>Customer Name:</strong> ${name}</p>
        <p><strong>Mobile:</strong> ${phone}</p>
        <p><strong>Address:</strong> ${address}</p>
        <p><strong>Payment:</strong> ${payment} ${trxId ? `(TrxID: ${trxId})` : ''}</p>
        <hr style="margin:8px 0;">
        ${currentOrderItems.map(i => `<p>${i.name} × ${i.qty} = ${i.price * i.qty}৳</p>`).join('')}
        <hr style="margin:8px 0;">
        <p style="font-size:16px; color:#8B1E41;"><strong>Grand Total: ${totalAmount}৳</strong></p>
        <p style="font-size:12px; color:#666; margin-top:6px;">* Please save your Order ID (${orderId}) to track your order.</p>
    `;

    closeModal('orderModal');
    openModal('receiptModal');
}

function orderViaWhatsApp(waNumber) {
    const name = document.getElementById('custName').value.trim() || 'Not provided';
    const phone = document.getElementById('custPhone').value.trim() || 'Not provided';
    const address = document.getElementById('custAddress').value.trim() || 'Not provided';
    const payment = document.getElementById('paymentMethod').value;

    let itemText = currentOrderItems.map(i => `${i.name} (${i.qty} pcs - ${i.price * i.qty}৳)`).join(', ');
    let total = currentOrderItems.reduce((sum, i) => sum + (i.price * i.qty), 0);

    const message = `Hello Luvella Avenue,\nI would like to place an order:\n\nProduct: ${itemText}\nTotal: ${total}৳\nPayment: ${payment}\n\nName: ${name}\nMobile: ${phone}\nAddress: ${address}`;
    
    const finalUrl = 'https://wa.me/' + waNumber + '?text=' + encodeURIComponent(message);
    window.open(finalUrl, '_blank');
}



// Order tracking function


 // Only real orders placed on the website can be tracked by Order ID or mobile number
function trackOrder() {
    const query = document.getElementById('trackOrderId').value.trim().toUpperCase();
    const resultBox = document.getElementById('trackResult');

    if (!query) {
        resultBox.innerHTML = `<p style="color:#E11D48;">Please enter your Order ID or mobile number.</p>`;
        return;
    }

    // Find the real order record placed on the website
    let savedOrders = JSON.parse(localStorage.getItem('luvella_orders')) || [];
    
    // A customer may have multiple orders, so find all of them
    const matchedOrders = savedOrders.filter(o => 
        o.orderId.toUpperCase() === query || o.phone.trim() === query
    );

    if (matchedOrders.length > 0) {
        resultBox.innerHTML = matchedOrders.map(order => `
            <div style="border-bottom: 1px dashed #F3D1DC; padding-bottom: 8px; margin-bottom: 8px;">
                <p style="color:#8B1E41; font-weight:bold;">Order ID: ${order.orderId}</p>
                <p><strong>Customer:</strong> ${order.name} (${order.phone})</p>
                <p><strong>Items:</strong> ${order.items.map(i => `${i.name} (${i.qty} pcs)`).join(', ')}</p>
                <p><strong>Total:</strong> ${order.totalAmount}৳ (${order.payment})</p>
                <p><strong>Date:</strong> ${order.date}</p>
                <p><strong>Current Status:</strong> <span style="color:green; font-weight:bold;">${order.status}</span></p>
            </div>
        `).join('');
    } else {
        resultBox.innerHTML = `<p style="color:#E11D48;">Sorry! No order was found for this Order ID or mobile number (${query}).</p>`;
    }
}

// Show saved reviews when the page loads
let savedReviews = JSON.parse(localStorage.getItem('luvella_reviews')) || [];

function renderReviews() {
    const reviewList = document.getElementById('reviewList');
    if (!reviewList) return;

    if (savedReviews.length === 0) {
        reviewList.innerHTML = '<p style="font-size: 13px; color: #666;">No reviews yet. After purchasing, leave a review using your Order ID.</p>';
        return;
    }

    reviewList.innerHTML = savedReviews.map(r => `
        <div class="review-card" style="padding: 10px;">
            <div class="stars" style="font-size: 13px;">★★★★★ (${r.rating}) <span style="color:green; font-size:11px;">✔ Verified Buyer</span></div>
            <p style="font-size: 13px; margin: 4px 0;">"${r.text}"</p>
            <h4 style="font-size: 12px;">- ${r.name}</h4>
        </div>
    `).join('');
}

// Post a review with or without order ID, with or without a photo
function addReview() {
    const orderIdInput = document.getElementById('revOrderId').value.trim().toUpperCase();
    const name = document.getElementById('revName').value.trim();
    const rating = document.getElementById('revRating').value;
    const text = document.getElementById('revText').value.trim();
    const imageInput = document.getElementById('revImage');

    if (!name || !text) {
        alert('Please enter your name and feedback.');
        return;
    }

    // Check whether the order ID belongs to a real buyer
    let savedOrders = JSON.parse(localStorage.getItem('luvella_orders')) || [];
    const isVerified = orderIdInput && savedOrders.some(o => o.orderId.toUpperCase() === orderIdInput);

    const saveReviewData = (imgData) => {
        let reviews = JSON.parse(localStorage.getItem('luvella_reviews')) || [];
        reviews.unshift({
            id: Date.now(),
            name,
            rating,
            text,
            verified: isVerified,
            image: imgData || null,
            hidden: false
        });
        localStorage.setItem('luvella_reviews', JSON.stringify(reviews));
        renderReviews();

        document.getElementById('revOrderId').value = '';
        document.getElementById('revName').value = '';
        document.getElementById('revText').value = '';
        if (imageInput) imageInput.value = '';
        alert('Thank you! Your valuable feedback has been added.');
    };

    if (imageInput && imageInput.files && imageInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function (e) {
            const img = new Image();
            img.onload = function () {
                const canvas = document.createElement('canvas');
                const maxW = 400;
                const scale = maxW / img.width;
                canvas.width = maxW;
                canvas.height = img.height * scale;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                saveReviewData(canvas.toDataURL('image/jpeg', 0.7));
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(imageInput.files[0]);
    } else {
        saveReviewData(null);
    }
}


// Load reviews as soon as the page loads
document.addEventListener('DOMContentLoaded', renderReviews);



// Help popup and modal controls
function toggleHelp() {
    document.getElementById('helpPopup').classList.toggle('show');
}

function openModal(modalId) {
    if (modalId === 'cartModal') renderCartModal();
    if (modalId === 'wishlistModal') renderWishlistModal();
    document.getElementById(modalId).classList.add('show');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('show');
}
         
      
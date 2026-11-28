let isAdminReviewMode = false;
// 1. Block the WhatsApp button until the order is confirmed, and send the message with the Order ID
function orderViaWhatsApp(waNumber) {
    const name = document.getElementById('custName').value.trim();
    const phone = document.getElementById('custPhone').value.trim();
    const address = document.getElementById('custAddress').value.trim();
    const payment = document.getElementById('paymentMethod').value;
    const trxId = document.getElementById('trxId').value.trim();

    // If the customer hasn't filled the form, don't let them go to WhatsApp
    if (!name || !phone || !address) {
        alert('Please enter your name, mobile number and address, then click the "Confirm Order & Print Receipt" button first!');
        return;
    }

    if ((payment === 'bKash' || payment === 'Nagad') && !trxId) {
        alert('Please enter your bKash or Nagad Transaction ID (TrxID) first!');
        return;
    }

    // Check whether the customer has clicked the "Confirm Order" button first
    let savedOrders = JSON.parse(localStorage.getItem('luvella_orders')) || [];
    const confirmedOrder = savedOrders.find(o => o.phone.trim() === phone && o.name.trim() === name);

    if (!confirmedOrder) {
        alert('Please click the "Confirm Order & Print Receipt" button above first to generate your Order ID, then send it on WhatsApp!');
        return;
    }

    let itemText = confirmedOrder.items.map(i => `${i.name} (${i.qty} pcs - ${i.price * i.qty}৳)`).join(', ');

    const message = `Hello Luvella Avenue,\nI have confirmed an order on your website:\n\n🆔 Order ID: ${confirmedOrder.orderId}\nProduct: ${itemText}\nTotal: ${confirmedOrder.totalAmount}৳\nPayment: ${confirmedOrder.payment} ${confirmedOrder.trxId !== 'N/A' ? `(TrxID: ${confirmedOrder.trxId})` : ''}\n\n👤 Customer details:\nName: ${confirmedOrder.name}\nMobile: ${confirmedOrder.phone}\nAddress: ${confirmedOrder.address}`;

    // Opens the WhatsApp app chat box directly
    window.location.href = "whatsapp://send?phone=" + waNumber + "&text=" + encodeURIComponent(message);
}



// 2. Automatically fix the 3 WhatsApp links in the Help popup
document.addEventListener("DOMContentLoaded", function () {
    const waLinks = document.querySelectorAll('.wa-text-btn, .wa-link');
    waLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href && href.includes('880')) {
            const numMatch = href.match(/880\d+/);
            if (numMatch) {
                link.removeAttribute('target');
                link.setAttribute('href', 'whatsapp://send?phone=' + numMatch[0] + '&text=' + encodeURIComponent('Hello Luvella Avenue'));
            }
        }
    });
});
// Permanent fix for the Track button and status check
document.addEventListener("DOMContentLoaded", function () {
    const trackBtn = document.querySelector('#trackModal .confirm-order-btn');
    if (trackBtn) {
        trackBtn.onclick = function () {
            const inputEl = document.getElementById('trackOrderId');
            const resultBox = document.getElementById('trackResult');
            const query = inputEl.value.trim().toUpperCase();

            if (!query) {
                resultBox.innerHTML = `<p style="color:#E11D48;">Please enter your Order ID or mobile number.</p>`;
                return;
            }

            let savedOrders = JSON.parse(localStorage.getItem('luvella_orders')) || [];
            const matchedOrders = savedOrders.filter(o =>
                (o.orderId && o.orderId.toUpperCase() === query) ||
                (o.phone && o.phone.trim() === query)
            );

            if (matchedOrders.length > 0) {
                resultBox.innerHTML = matchedOrders.map(order => `
                    <div style="border-bottom: 1px dashed #F3D1DC; padding-bottom: 8px; margin-bottom: 8px;">
                        <p style="color:#8B1E41; font-weight:bold;">Order ID: ${order.orderId}</p>
                        <p><strong>Customer:</strong> ${order.name} (${order.phone})</p>
                        <p><strong>Items:</strong> ${order.items.map(i => `${i.name} (${i.qty} pcs)`).join(', ')}</p>
                        <p><strong>Total:</strong> ${order.totalAmount}৳ (${order.payment})</p>
                        <p><strong>Current Status:</strong> <span style="color:green; font-weight:bold;">${order.status}</span></p>
                    </div>
                `).join('');
            } else {
                resultBox.innerHTML = `<p style="color:#E11D48;">Sorry! No order was found for "${query}".</p>`;
            }
        };
    }
});
// Clicking the dark area outside a zoom or any popup closes it easily
window.addEventListener('click', function (event) {
    if (event.target.classList.contains('modal')) {
        event.target.classList.remove('show');
    }
});
// Show no empty text when there are no reviews
function renderReviews() {
    const reviewList = document.getElementById('reviewList');
    if (!reviewList) return;

    let reviews = JSON.parse(localStorage.getItem('luvella_reviews')) || [];
    const visibleReviews = isAdminReviewMode ? reviews : reviews.filter(r => !r.hidden);

    if (visibleReviews.length === 0) {
        reviewList.innerHTML = '';
        reviewList.style.marginBottom = '0';
        return;
    }

    reviewList.style.marginBottom = '15px';
    reviewList.innerHTML = visibleReviews.map(r => `
        <div class="review-card" style="padding: 10px; opacity: ${r.hidden ? '0.5' : '1'};">
            <div class="stars" style="font-size: 13px;">
                ★★★★★ (${r.rating}) <span style="color:green; font-size:11px;">✔ Verified Buyer</span>
                ${r.hidden ? '<span style="color:red; font-size:11px;"> [Hidden]</span>' : ''}
            </div>
            <p style="font-size: 13px; margin: 5px 0;">"${r.text}"</p>
            ${r.image ? `<img src="${r.image}" alt="Review Photo" onclick="openZoomImage('${r.image}')" style="width: 65px; height: 65px; object-fit: cover; border-radius: 6px; margin: 5px 0; cursor: zoom-in; border: 1px solid #ddd;">` : ''}
            <h4 style="font-size: 12px;">- ${r.name}</h4>
            ${isAdminReviewMode ? `
                <div style="margin-top: 6px; display: flex; gap: 5px;">
                    <button onclick="toggleHideReview(${r.id})" style="background:#f59e0b; color:#fff; border:none; padding:3px 7px; border-radius:4px; font-size:11px; cursor:pointer;">
                        ${r.hidden ? '👁️ Show' : '🙈 Hide'}
                    </button>
                    <button onclick="deleteReview(${r.id})" style="background:#e11d48; color:#fff; border:none; padding:3px 7px; border-radius:4px; font-size:11px; cursor:pointer;">
                        🗑️ Delete
                    </button>
                </div>
            ` : ''}
        </div>
    `).join('');
}

// Ask for the admin password after 3 taps on phone and laptop
(function setupAdminFooterTap() {
    const footer = document.querySelector('.footer');
    if (!footer) return;
    footer.style.touchAction = 'manipulation'; // Prevents double-tap zoom on phones
    let tapCount = 0;
    let tapTimer = null;

    footer.addEventListener('click', function () {
        tapCount++;
        clearTimeout(tapTimer);
        tapTimer = setTimeout(() => { tapCount = 0; }, 1200);

        if (tapCount >= 3) {
            tapCount = 0;
            const pass = prompt('Enter admin password:');
            if (pass === 'SMO') {
                isAdminReviewMode = !isAdminReviewMode;
                renderReviews();
                alert(isAdminReviewMode ? 'Admin mode is ON!' : 'Admin mode is OFF.');
            } else if (pass !== null) {
                alert('Wrong password!');
            }
        }
    });
    renderReviews();
})();
// Permanent fix so the phone Back button doesn't leave the website
(function bulletproofBackButton() {
    // 1. Create a base history state as soon as the page opens
    if (!window.location.hash) {
        history.replaceState({ page: 'home' }, '', '#home');
    }

    const oldOpenModal = window.openModal;
    const oldCloseModal = window.closeModal;

    // 2. Opening any popup (Order, Zoom, Cart, Track) adds #modal to the URL
    window.openModal = function (modalId) {
        if (typeof oldOpenModal === 'function') {
            oldOpenModal(modalId);
        } else {
            const m = document.getElementById(modalId);
            if (m) m.classList.add('show');
        }
        history.pushState({ modal: modalId }, '', '#' + modalId);
    };

    // 3. Closing with the cross (×) button takes history back to #home
    window.closeModal = function (modalId) {
        if (typeof oldCloseModal === 'function') {
            oldCloseModal(modalId);
        } else {
            const m = document.getElementById(modalId);
            if (m) m.classList.remove('show');
        }
        if (window.location.hash !== '#home') {
            history.back();
        }
    };

    // 4. Phone Back button closes all open popups and the help box instead of leaving the site
    window.addEventListener('popstate', function () {
        document.querySelectorAll('.modal.show').forEach(modal => {
            modal.classList.remove('show');
        });
        const helpPopup = document.getElementById('helpPopup');
        if (helpPopup) helpPopup.classList.remove('show');
    });
})();
// 1 click on Love button = Wishlist, 4 clicks in a row = copy Product Link
let loveTapCount = 0;
let loveTapTimer = null;
let lastTappedProductId = null;


// 1 click on Love button = Wishlist, 4 clicks in a row = Copy Link (reliable fix)
(function setupFourTapLinkCopy() {
    const originalToggleWishlist = window.toggleWishlist;
    let tapCount = 0;
    let tapTimer = null;
    let currentProductId = null;

    window.toggleWishlist = function (id) {
        if (currentProductId !== id) {
            tapCount = 0;
            currentProductId = id;
        }

        tapCount++;
        clearTimeout(tapTimer);

        // If clicked 4 times in a row -> copy link
        if (tapCount >= 4) {
            tapCount = 0;
            const url = window.location.origin + window.location.pathname + '?product=' + id;
            copyProductUrlSafely(url);
            return;
        }

        // If not 4 clicks -> after 600 ms, works as a normal 1-click Wishlist
        tapTimer = setTimeout(() => {
            if (tapCount > 0 && tapCount < 4) {
                if (typeof originalToggleWishlist === 'function') {
                    originalToggleWishlist(id);
                }
            }
            tapCount = 0;
        }, 600);
    };

    // Function that reliably copies the link on all phone and laptop browsers
    function copyProductUrlSafely(text) {
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(text).then(() => {
                showToastMessage('🔗 Product link copied!');
            }).catch(() => {
                manualCopyFallback(text);
            });
        } else {
            manualCopyFallback(text);
        }
    }

    function manualCopyFallback(text) {
        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.position = "fixed";
        textArea.style.left = "-9999px";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        try {
            document.execCommand('copy');
            showToastMessage('🔗 Product link copied!');
        } catch (err) {
            prompt('Copy the link:', text);
        }
        document.body.removeChild(textArea);
    }

    // Show the "copied" message at the bottom of the screen
    function showToastMessage(msg) {
        let toast = document.getElementById('copyToast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'copyToast';
            toast.style.cssText = 'position:fixed; bottom:85px; left:50%; transform:translateX(-50%); background:#8B1E41; color:#fff; padding:8px 18px; border-radius:20px; font-size:13px; font-weight:600; z-index:99999; box-shadow:0 4px 12px rgba(0,0,0,0.25); white-space:nowrap;';
            document.body.appendChild(toast);
        }
        toast.innerText = msg;
        toast.style.display = 'block';
        setTimeout(() => { toast.style.display = 'none'; }, 2500);
    }

    // Hide the separate Link button on the image and block the Love button zoom
    setInterval(() => {
        document.querySelectorAll('.card-top-actions').forEach(el => el.style.display = 'none');
        document.querySelectorAll('.wish-inline-btn').forEach(btn => btn.style.touchAction = 'manipulation');
    }, 300);
})();
// Make sure the card has a clear red heart (♥) and an Order Now button
setInterval(function () {
    document.querySelectorAll('.product-card').forEach(card => {
        const infoBox = card.querySelector('.product-info');
        const priceRow = card.querySelector('.price-row');
        if (!infoBox || !priceRow) return;

        // Find the product ID
        let prodId = null;
        const anyBtn = card.querySelector('[onclick]');
        if (anyBtn) {
            const m = anyBtn.getAttribute('onclick').match(/\d+/);
            if (m) prodId = parseInt(m);
        }
        if (!prodId) return;

        // 1. Hide the Add to Cart button if present
        const cartBtn = card.querySelector('.btn-cart');
        if (cartBtn) cartBtn.style.display = 'none';

        // 2. If there is no Order Now button, create it and place it at the bottom
        let btnWrap = card.querySelector('.card-buttons');
        if (!btnWrap) {
            btnWrap = document.createElement('div');
            btnWrap.className = 'card-buttons';
            infoBox.appendChild(btnWrap);
        }
        if (!btnWrap.querySelector('.btn-order')) {
            btnWrap.innerHTML = `<button class="btn-order" onclick="openSingleOrder(${prodId})">Order Now</button>`;
        }

        // 3. Place a clear heart (♥) button next to the price
        priceRow.style.justifyContent = 'space-between';
        priceRow.style.alignItems = 'center';
        priceRow.style.width = '100%';

        const wishList = JSON.parse(localStorage.getItem('luvella_wish')) || [];
        const isWished = wishList.some(w => w.id === prodId);

        let loveBtn = priceRow.querySelector('.wish-inline-btn');
        if (!loveBtn) {
            loveBtn = document.createElement('button');
            loveBtn.className = 'wish-inline-btn';
            loveBtn.style.touchAction = 'manipulation';
            loveBtn.setAttribute('onclick', `toggleWishlist(${prodId})`);
            priceRow.appendChild(loveBtn);
        }
        loveBtn.innerHTML = isWished ? '❤️' : '♡';
        loveBtn.style.color = '#8B1E41';
        loveBtn.style.fontSize = '16px';
        loveBtn.style.fontWeight = 'bold';
    });
}, 300);
// ==========================================
// Public online review system for everyone (Firebase)
// ==========================================
// Put your Firebase Realtime Database link inside the quotes below (no / at the end)
const FIREBASE_URL = "https://luvella-reviews-default-rtdb.firebaseio.com";

// 1. Load all reviews from the online database and show them on everyone's screen
async function renderReviews() {
    const reviewList = document.getElementById('reviewList');
    if (!reviewList) return;

    try {
        const res = await fetch(`${FIREBASE_URL}/reviews.json`);
        const data = await res.json();

        let reviews = [];
        if (data) {
            reviews = Object.keys(data).map(key => ({
                fbKey: key,
                ...data[key]
            })).reverse(); // Newest reviews show at the top
        }

        const visibleReviews = isAdminReviewMode ? reviews : reviews.filter(r => !r.hidden);

        if (visibleReviews.length === 0) {
            reviewList.innerHTML = '';
            reviewList.style.marginBottom = '0';
            return;
        }

        reviewList.style.marginBottom = '15px';
        reviewList.innerHTML = visibleReviews.map(r => `
            <div class="review-card" style="padding: 10px; opacity: ${r.hidden ? '0.5' : '1'};">
                <div class="stars" style="font-size: 13px;">
                    ★★★★★ (${r.rating}) ${r.verified ? '<span style="color:green; font-size:11px;">✔ Verified Buyer</span>' : ''}
                    ${r.hidden ? '<span style="color:red; font-size:11px;"> [Hidden]</span>' : ''}
                </div>
                <p style="font-size: 13px; margin: 5px 0;">"${r.text}"</p>
                ${r.image ? `<img src="${r.image}" alt="Review Photo" onclick="openZoomImage('${r.image}')" style="width: 65px; height: 65px; object-fit: cover; border-radius: 6px; margin: 5px 0; cursor: zoom-in; border: 1px solid #ddd;">` : ''}
                <h4 style="font-size: 12px;">- ${r.name}</h4>
                
                ${isAdminReviewMode ? `
                    <div style="margin-top: 6px; display: flex; gap: 5px;">
                        <button onclick="toggleHideReview('${r.fbKey}', ${!!r.hidden})" style="background:#f59e0b; color:#fff; border:none; padding:3px 7px; border-radius:4px; font-size:11px; cursor:pointer;">
                            ${r.hidden ? '👁️ Show' : '🙈 Hide'}
                        </button>
                        <button onclick="deleteReview('${r.fbKey}')" style="background:#e11d48; color:#fff; border:none; padding:3px 7px; border-radius:4px; font-size:11px; cursor:pointer;">
                            🗑️ Delete
                        </button>
                    </div>
                ` : ''}
            </div>
        `).join('');
    } catch (err) {
        console.log("Review load error:", err);
    }
}
// Simple function to post a public review, with or without a photo
function addReview() {
    const orderIdEl = document.getElementById('revOrderId');
    const nameEl = document.getElementById('revName');
    const ratingEl = document.getElementById('revRating');
    const textEl = document.getElementById('revText');
    const imageInput = document.getElementById('revImage');

    const orderIdInput = orderIdEl ? orderIdEl.value.trim().toUpperCase() : '';
    const name = nameEl ? nameEl.value.trim() : '';
    const rating = ratingEl ? ratingEl.value : '5.0';
    const text = textEl ? textEl.value.trim() : '';

    if (!name || !text) {
        alert('Please enter your name and feedback.');
        return;
    }

    let savedOrders = JSON.parse(localStorage.getItem('luvella_orders')) || [];
    const isVerified = orderIdInput && savedOrders.some(o => o.orderId && o.orderId.toUpperCase() === orderIdInput);

    // Main part that saves the review to the online database
    const postToCloud = async (imgData) => {
        const newReview = {
            name: name,
            rating: rating,
            text: text,
            verified: !!isVerified,
            image: imgData || null,
            hidden: false,
            createdAt: Date.now()
        };

        try {
            const response = await fetch(`${FIREBASE_URL}/reviews.json`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newReview)
            });

            if (!response.ok) {
                throw new Error('Server response error');
            }

            if (orderIdEl) orderIdEl.value = '';
            if (nameEl) nameEl.value = '';
            if (textEl) textEl.value = '';
            if (imageInput) imageInput.value = '';
            
            renderReviews();
            alert('Thank you! Your valuable review has been published for everyone.');
        } catch (e) {
            alert('There was a problem saving your review. Please check your internet connection and try again.');
        }
    };

    // If the customer selects a photo it is compressed and sent; with no photo the text review is sent directly
    if (imageInput && imageInput.files && imageInput.files.length > 0) {
        const reader = new FileReader();
        reader.onload = function (e) {
            const img = new Image();
            img.onload = function () {
                const canvas = document.createElement('canvas');
                const maxW = 350;
                const scale = img.width > maxW ? (maxW / img.width) : 1;
                canvas.width = img.width * scale;
                canvas.height = img.height * scale;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                postToCloud(canvas.toDataURL('image/jpeg', 0.65));
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(imageInput.files);
    } else {
        // Even without a photo, the review is posted immediately
        postToCloud(null);
    }
}
// Permanent function that saves a public review directly to the Firebase database
window.addReview = function () {
    const DB_URL = "https://luvella-reviews-default-rtdb.firebaseio.com/reviews.json";

    const orderIdEl = document.getElementById('revOrderId');
    const nameEl = document.getElementById('revName');
    const ratingEl = document.getElementById('revRating');
    const textEl = document.getElementById('revText');
    const imageInput = document.getElementById('revImage');

    const orderIdInput = orderIdEl ? orderIdEl.value.trim().toUpperCase() : '';
    const name = nameEl ? nameEl.value.trim() : '';
    const rating = ratingEl ? ratingEl.value : '5.0';
    const text = textEl ? textEl.value.trim() : '';

    if (!name || !text) {
        alert('Please enter your name and feedback.');
        return;
    }

    let savedOrders = JSON.parse(localStorage.getItem('luvella_orders')) || [];
    const isVerified = orderIdInput && savedOrders.some(o => o.orderId && o.orderId.toUpperCase() === orderIdInput);

    const saveToFirebase = async (imgData) => {
        const newReview = {
            name: name,
            rating: rating,
            text: text,
            verified: !!isVerified,
            image: imgData || null,
            hidden: false,
            createdAt: Date.now()
        };

        try {
            const response = await fetch(DB_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newReview)
            });

            if (!response.ok) {
                throw new Error('HTTP Error: ' + response.status);
            }

            if (orderIdEl) orderIdEl.value = '';
            if (nameEl) nameEl.value = '';
            if (textEl) textEl.value = '';
            if (imageInput) imageInput.value = '';
            
            if (typeof renderReviews === 'function') renderReviews();
            alert('Thank you! Your review has been published for everyone.');
        } catch (err) {
            alert('Problem: ' + err.message);
        }
    };

    if (imageInput && imageInput.files && imageInput.files.length > 0) {
        const reader = new FileReader();
        reader.onload = function (e) {
            const img = new Image();
            img.onload = function () {
                const canvas = document.createElement('canvas');
                const maxW = 350;
                const scale = img.width > maxW ? (maxW / img.width) : 1;
                canvas.width = img.width * scale;
                canvas.height = img.height * scale;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                saveToFirebase(canvas.toDataURL('image/jpeg', 0.65));
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(imageInput.files);
    } else {
        saveToFirebase(null);
    }
};
// 1. Update the confirmOrder function directly
window.confirmOrder = function () {
    const name = document.getElementById('custName').value.trim();
    const phone = document.getElementById('custPhone').value.trim();
    const address = document.getElementById('custAddress').value.trim();
    const payment = document.getElementById('paymentMethod').value;
    const trxId = document.getElementById('trxId').value.trim();

    if (!name || !phone || !address) {
        alert('Please enter your name, mobile number and address.');
        return false;
    }
    if ((payment === 'bKash' || payment === 'Nagad') && !trxId) {
        alert('Please enter the Transaction ID (TrxID) for bKash or Nagad.');
        return false;
    }

    const orderId = 'LUV-' + Math.floor(1000 + Math.random() * 9000);
    const itemsList = (typeof currentOrderItems !== 'undefined' && currentOrderItems.length > 0) ? currentOrderItems : [];
    const totalAmount = itemsList.reduce((sum, i) => sum + (i.price * i.qty), 0);
    const orderDate = new Date().toLocaleDateString('en-GB');

    // Save the order record
    let savedOrders = JSON.parse(localStorage.getItem('luvella_orders')) || [];
    savedOrders.push({
        orderId, name, phone, address, payment,
        trxId: trxId || 'N/A', items: itemsList, totalAmount, date: orderDate,
        status: 'Order confirmed'
    });
    localStorage.setItem('luvella_orders', JSON.stringify(savedOrders));

    // Put the details in the receipt box
    const receiptBox = document.getElementById('receiptDetails');
    if (receiptBox) {
        receiptBox.innerHTML = `
            <p><strong>Order ID:</strong> ${orderId}</p>
            <p><strong>Date:</strong> ${orderDate}</p>
            <p><strong>Customer Name:</strong> ${name}</p>
            <p><strong>Mobile:</strong> ${phone}</p>
            <p><strong>Address:</strong> ${address}</p>
            <p><strong>Payment:</strong> ${payment} ${trxId ? `(TrxID: ${trxId})` : ''}</p>
            <hr style="margin:8px 0;">
            ${itemsList.map(i => `<p>${i.name} × ${i.qty} = ${i.price * i.qty}৳</p>`).join('')}
            <hr style="margin:8px 0;">
            <p style="font-size:16px; color:#8B1E41;"><strong>Grand Total: ${totalAmount}৳</strong></p>
        `;
    }

    // Skip history.back() and directly close the order box and show the receipt box
    const orderModal = document.getElementById('orderModal');
    const receiptModal = document.getElementById('receiptModal');
    if (orderModal) orderModal.classList.remove('show');
    if (receiptModal) receiptModal.classList.add('show');

    return false;
};

// 2. Stop the form from submitting and reloading the page completely
document.addEventListener('submit', function (e) {
    e.preventDefault();
});

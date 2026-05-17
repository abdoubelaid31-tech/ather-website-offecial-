// ==================== EmailJS Configuration ====================
emailjs.init("HnKl89FECufWCGrDO");
console.log("✅ EmailJS initialized successfully");

// ==================== Cart Management ====================
let cart = [];
const CART_STORAGE_KEY = 'atherCart';
const DELIVERY_COST_KEY = 'deliveryCost';

document.addEventListener('DOMContentLoaded', function() {
    console.log("📄 Page loaded - Loading cart from storage");
    loadCartFromStorage();
    updateCartCount();
    
    // Initialize Wilayas dropdown
    const wilayaSelect = document.getElementById('wilaya');
    if (wilayaSelect) {
        wilayasList.forEach(wilaya => {
            const option = document.createElement('option');
            option.value = wilaya;
            option.textContent = wilaya;
            wilayaSelect.appendChild(option);
        });
    }
});

function saveCartToStorage() {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    console.log("💾 Cart saved to LocalStorage:", cart);
}

function loadCartFromStorage() {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    if (saved) {
        try {
            cart = JSON.parse(saved);
            updateCartCount();
            showToast('✅ تم تحميل السلة المحفوظة', 'info');
            console.log("📦 Cart loaded from storage:", cart);
        } catch (e) {
            console.error("❌ Error loading cart:", e);
            cart = [];
        }
    }
}

// ==================== Price Calculation ====================
function getTotalPrice(qty) {
    if (qty === 1) return 3200;
    if (qty === 2) return 6000;
    if (qty === 3) return 8400;
    return qty * 3200;
}

// ==================== Size Selection ====================
function selectSize(btn) {
    const parent = btn.parentElement;
    parent.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
}

// ==================== Add to Cart ====================
function addToCart(btn) {
    const card = btn.closest('.product-card');
    const name = card.querySelector('.product-name').textContent;
    const activeSize = card.querySelector('.size-btn.active');
    
    if (!activeSize) {
        showToast('❌ اختر المقاس أولاً', 'error');
        return;
    }
    
    const item = {
        id: Date.now(),
        name: name,
        size: activeSize.textContent,
        price: 3200
    };
    
    cart.push(item);
    saveCartToStorage();
    updateCartCount();
    showToast(`✅ تم إضافة ${name} - مقاس ${activeSize.textContent}`, 'success');
}

// ==================== Delete from Cart ====================
function deleteFromCart(itemId) {
    cart = cart.filter(item => item.id !== itemId);
    saveCartToStorage();
    updateCartCount();
    openOrderModal(); // Refresh modal content
    showToast('🗑️ تم حذف المنتج من السلة', 'info');
}

// ==================== Update Cart Count ====================
function updateCartCount() {
    const count = cart.length;
    document.getElementById('cartCount').textContent = count;
    
    const floatingBtn = document.getElementById('floatingCartBtn');
    if (floatingBtn) {
        floatingBtn.style.display = count > 0 ? 'flex' : 'none';
        const floatingCount = document.getElementById('floatingCartCount');
        if (floatingCount) floatingCount.textContent = count;
    }
}

// ==================== Wilaya and Baladiya Logic ====================
function updateBaladiyas() {
    const wilayaName = document.getElementById('wilaya').value;
    const baladiyaSelect = document.getElementById('baladiya');
    baladiyaSelect.innerHTML = '<option value="">اختر البلدية</option>';
    
    if (!wilayaName) return;
    
    const wilayaData = wilayaToBaladiyas.find(w => w.name === wilayaName);
    if (wilayaData) {
        wilayaData.municipalities.forEach(baladiya => {
            const option = document.createElement('option');
            option.value = baladiya;
            option.textContent = baladiya;
            baladiyaSelect.appendChild(option);
        });
    }
}

function updateDeliveryCost() {
    const delivery = document.getElementById('delivery').value;
    const deliveryCostDisplay = document.getElementById('deliveryCostDisplay');
    const totalDisplay = document.getElementById('totalPriceDisplay');
    
    if (!delivery) {
        deliveryCostDisplay.textContent = '0 دج';
        return;
    }
    
    const productTotal = getTotalPrice(cart.length);
    const deliveryCost = parseInt(delivery);
    const total = productTotal + deliveryCost;
    
    deliveryCostDisplay.textContent = `${deliveryCost} دج`;
    totalDisplay.textContent = `${total} دج`;
}

// ==================== Modal Management ====================
function openOrderModal() {
    const modal = document.getElementById('orderModal');
    const cartItemsList = document.getElementById('cartItemsList');
    const productTotalDisplay = document.getElementById('productTotalDisplay');
    const totalPriceDisplay = document.getElementById('totalPriceDisplay');
    
    if (cart.length === 0) {
        showToast('🛒 السلة فارغة! أضف منتجات أولاً', 'info');
        return;
    }
    
    cartItemsList.innerHTML = '';
    cart.forEach(item => {
        const div = document.createElement('div');
        div.className = 'cart-item';
        div.innerHTML = `
            <div>
                <strong>${item.name}</strong> (مقاس ${item.size})
            </div>
            <div>
                <button class="delete-btn" onclick="deleteFromCart(${item.id})">حذف</button>
            </div>
        `;
        cartItemsList.appendChild(div);
    });
    
    const productTotal = getTotalPrice(cart.length);
    productTotalDisplay.textContent = `${productTotal} دج`;
    
    const delivery = document.getElementById('delivery').value;
    const deliveryCost = delivery ? parseInt(delivery) : 0;
    totalPriceDisplay.textContent = `${productTotal + deliveryCost} دج`;
    
    modal.style.display = 'flex';
}

function closeModal() {
    document.getElementById('orderModal').style.display = 'none';
}

// ==================== Form Submission ====================
function handleOrderSubmit(event) {
    event.preventDefault();
    
    const submitBtn = event.target.querySelector('.submit-btn');
    const fullName = document.getElementById('fullName').value;
    const phone = document.getElementById('phone').value;
    const wilaya = document.getElementById('wilaya').value;
    const baladiya = document.getElementById('baladiya').value;
    const address = document.getElementById('address').value;
    const delivery = document.getElementById('delivery').value;
    
    if (!fullName || !phone || !wilaya || !baladiya || !address || !delivery) {
        showToast('⚠️ يرجى ملء جميع الخانات المطلوبة', 'error');
        return;
    }
    
    if (phone.length < 10) {
        showToast('⚠️ رقم الهاتف غير صحيح', 'error');
        return;
    }
    
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري إرسال الطلب...';
    
    const qty = cart.length;
    const productTotal = getTotalPrice(qty);
    const deliveryCost = parseInt(delivery);
    const totalPrice = productTotal + deliveryCost;
    
    const cartItems = cart.map(item => `${item.name} (${item.size})`).join(', ');
    const sizes = cart.map(item => item.size).join(', ');
    
    const templateParams = {
        name: fullName,
        phone: phone,
        wilaya: wilaya,
        commune: baladiya,
        address: address,
        quantity: qty,
        delivery_type: delivery === '500' ? 'توصيل للمكتب' : 'توصيل للمنزل',
        total_price: totalPrice,
        products: cartItems,
        sizes: sizes,
        time: new Date().toLocaleString('ar-DZ')
    };
    
    console.log("🚀 Sending email with parameters:", templateParams);
    
    emailjs.send('service_3ieuj43', 'template_1tj8x57', templateParams)
        .then(response => {
            console.log("✅ Email sent successfully:", response);
            showToast('✅ تم إرسال طلبك بنجاح! سنتصل بك قريباً لتأكيد الطلب', 'success');
            
            cart = [];
            localStorage.removeItem(CART_STORAGE_KEY);
            updateCartCount();
            
            event.target.reset();
            
            setTimeout(() => {
                closeModal();
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> تأكيد الطلب';
            }, 2000);
        })
        .catch(error => {
            console.error("❌ EmailJS Error:", error);
            showToast('❌ عذراً، حدث خطأ في إرسال الطلب. يرجى المحاولة مرة أخرى', 'error');
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> تأكيد الطلب';
        });
}

// ==================== Toast Notifications ====================
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    console.log(`📢 Toast [${type}]:`, message);
    
    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ==================== Close modal when clicking outside ====================
document.addEventListener('click', (e) => {
    const modal = document.getElementById('orderModal');
    if (e.target === modal) {
        closeModal();
    }
});

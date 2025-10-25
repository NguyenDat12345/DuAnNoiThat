$(document).ready(function () {
    const $cartItemsContainer = $('.cart-items');
    const $subtotal = $('.subtotal');
    const $grandTotal = $('.grand-total');

    // ================== 1. LẤY & HIỂN THỊ GIỎ HÀNG TỪ localStorage ==================
    function renderCart() {
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        $cartItemsContainer.empty();

        if (cart.length === 0) {
            $cartItemsContainer.html(`
                <div class="text-center py-5">
                    <i class="fas fa-shopping-cart fa-3x text-muted mb-3"></i>
                    <p class="text-muted">Giỏ hàng của bạn đang trống</p>
                    <a href="index.html" class="btn btn-primary">Tiếp tục mua sắm</a>
                </div>
            `);
            updateTotals(0);
            return;
        }

        let total = 0;

        cart.forEach((item, index) => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;

            const $item = $(`
                <div class="cart-item" data-index="${index}">
                    <div class="item-image">
                        <img src="${item.image}" alt="${item.name}" class="img-fluid">
                    </div>
                    <div class="item-details">
                        <h5 class="mb-1">${item.name}</h5>
                        ${item.size ? `<p class="text-muted mb-0"><small>Kích thước: ${item.size}</small></p>` : ''}
                        ${item.color && item.color !== 'Màu mặc định' ? `<p class="text-muted mb-0"><small>Màu: <span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${item.color};vertical-align:middle;margin-right:4px;"></span></small></p>` : ''}
                        <p class="item-price text-primary fw-bold">${item.price.toLocaleString('vi-VN')} VNĐ</p>
                    </div>
                    <div class="item-quantity">
                        <button class="qty-btn minus">-</button>
                        <input type="number" class="qty-input" value="${item.quantity}" min="1">
                        <button class="qty-btn plus">+</button>
                    </div>
                    <div class="item-total">
                        <p class="fw-bold text-danger">${itemTotal.toLocaleString('vi-VN')} VNĐ</p>
                    </div>
                    <button class="btn btn-danger btn-remove">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `);

            $cartItemsContainer.append($item);
        });

        updateTotals(total);
        updateHeaderCartCount(); // Cập nhật số lượng ở header
    }

    // ================== 2. CẬP NHẬT TỔNG TIỀN ==================
    function updateTotals(total) {
        const formatted = total.toLocaleString('vi-VN') + ' VNĐ';
        $subtotal.text(formatted);
        $grandTotal.text(formatted);
    }

    // ================== 3. CẬP NHẬT SỐ LƯỢNG Ở HEADER ==================
    function updateHeaderCartCount() {
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        $('.cart-count').text(totalItems);
    }

    // ================== 4. SỰ KIỆN: THAY ĐỔI SỐ LƯỢNG (NÚT + / -) ==================
    $(document).on('click', '.qty-btn', function () {
        const $item = $(this).closest('.cart-item');
        const index = $item.data('index');
        const isPlus = $(this).hasClass('plus');

        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        let qty = cart[index].quantity;

        if (isPlus) {
            qty++;
        } else if (qty > 1) {
            qty--;
        }

        cart[index].quantity = qty;
        localStorage.setItem('cart', JSON.stringify(cart));

        renderCart(); // Render lại toàn bộ
    });

    // ================== 5. SỰ KIỆN: NHẬP SỐ LƯỢNG TRỰC TIẾP ==================
    $(document).on('change', '.qty-input', function () {
        const $item = $(this).closest('.cart-item');
        const index = $item.data('index');
        let qty = parseInt($(this).val()) || 1;
        if (qty < 1) qty = 1;

        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        cart[index].quantity = qty;
        localStorage.setItem('cart', JSON.stringify(cart));

        renderCart();
    });

    // ================== 6. SỰ KIỆN: XÓA SẢN PHẨM ==================
    $(document).on('click', '.btn-remove', function () {
        if (!confirm('Bạn có chắc muốn xóa sản phẩm này?')) return;

        const index = $(this).closest('.cart-item').data('index');
        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        cart.splice(index, 1);
        localStorage.setItem('cart', JSON.stringify(cart));

        renderCart();
    });

    // ================== 7. NGĂN NHẬP SỐ ÂM / KHÔNG PHẢI SỐ ==================
    $(document).on('keydown', '.qty-input', function (e) {
        // Cho phép: backspace, delete, tab, escape, enter
        if ([8, 9, 46, 27, 13].indexOf(e.keyCode) !== -1 ||
            // Cho phép: Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X
            (e.keyCode === 65 && e.ctrlKey === true) ||
            (e.keyCode === 67 && e.ctrlKey === true) ||
            (e.keyCode === 86 && e.ctrlKey === true) ||
            (e.keyCode === 88 && e.ctrlKey === true) ||
            // Cho phép: home, end, left, right
            (e.keyCode >= 35 && e.keyCode <= 39)) {
            return;
        }
        // Chỉ cho phép số
        if ((e.shiftKey || (e.keyCode < 48 || e.keyCode > 57)) && (e.keyCode < 96 || e.keyCode > 105)) {
            e.preventDefault();
        }
    });

    // ================== 8. KHỞI TẠO KHI LOAD TRANG ==================
    renderCart();
});
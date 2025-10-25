$(document).ready(function () {
    // ================== 1. TABS ==================
    $('#productTabs a').click(function (e) {
        e.preventDefault();
        $(this).tab('show');
    });

    // ================== 2. QUANTITY BUTTONS ==================
    $('.qty-btn').click(function () {
        var $input = $(this).siblings('.qty-input');
        var qty = parseInt($input.val()) || 1;
        if ($(this).text() === '-') {
            qty = Math.max(1, qty - 1);
        } else {
            qty++;
        }
        $input.val(qty);
    });

    // ================== 3. SLICK CAROUSEL GALLERY ==================
    $('.gallery-thumbs').slick({
        slidesToShow: 4,
        slidesToScroll: 1,
        focusOnSelect: true,
        asNavFor: '.main-image',
        arrows: false,
        responsive: [
            { breakpoint: 768, settings: { slidesToShow: 3 } }
        ]
    });

    $('.main-image').slick({
        slidesToShow: 1,
        slidesToScroll: 1,
        fade: true,
        asNavFor: '.gallery-thumbs',
        arrows: false
    });

    // ================== 4. GỌI HÀNG CHỨC NĂNG ==================
    const product = {
        id: 'bed-europe-001', // ID duy nhất cho sản phẩm
        name: $('.product-title').text().trim(),
        price: parseFloat($('.product-price .price').text().replace(/[^0-9.-]+/g, "")),
        image: $('.main-image img').attr('src'),
        size: '',
        color: '',
        quantity: 1
    };

    // Cập nhật size khi chọn
    $('.form-select').change(function () {
        product.size = $(this).val();
    });

    // Cập nhật màu khi click
    $('.color-btn').click(function () {
        $('.color-btn').removeClass('active');
        $(this).addClass('active');
        const colorStyle = $(this).attr('style');
        const match = colorStyle.match(/background-color:\s*(#[0-9a-fA-F]+|rgb\([\d,\s]+\))/);
        product.color = match ? match[0] : 'Màu mặc định';
    });

    // ================== 5. THÊM VÀO GIỎ HÀNG ==================
    $('.btn-cart').click(function () {
        // Lấy số lượng
        product.quantity = parseInt($('.qty-input').val()) || 1;

        // Lấy size & color hiện tại
        product.size = $('.form-select').val() || 'Không chọn';
        const activeColorBtn = $('.color-btn.active');
        const colorStyle = activeColorBtn.length ? activeColorBtn.attr('style') : '';
        const match = colorStyle.match(/background-color:\s*(#[0-9a-fA-F]+|rgb\([\d,\s]+\))/);
        product.color = match ? match[0] : 'Màu mặc định';

        // Lấy giỏ hàng từ localStorage
        let cart = JSON.parse(localStorage.getItem('cart')) || [];

        // Kiểm tra trùng (id + size + color)
        const existingIndex = cart.findIndex(item =>
            item.id === product.id &&
            item.size === product.size &&
            item.color === product.color
        );

        if (existingIndex > -1) {
            cart[existingIndex].quantity += product.quantity;
        } else {
            cart.push({ ...product });
        }

        localStorage.setItem('cart', JSON.stringify(cart));

        // Cập nhật giỏ hàng mini
        updateCartPreview();

        // Hiệu ứng nút
        const $btn = $(this);
        $btn.text('Đã thêm!').removeClass('btn-outline-secondary').addClass('btn-success');
        setTimeout(() => {
            $btn.text("Thêm Vào Giỏ Hàng").removeClass('btn-success').addClass('btn-outline-secondary');
        }, 1500);
    });

    // ================== 6. CẬP NHẬT GIỎ HÀNG MINI (HEADER) ==================
    function updateCartPreview() {
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

        $('.cart-count').text(totalItems);
        $('.cart-total-items').text(totalItems + ' sản phẩm');
        $('.cart-total-price').text(totalPrice.toLocaleString('vi-VN') + ' VNĐ');

        $('.cart-items-list').empty();

        if (cart.length === 0) {
            $('.cart-empty').show();
            $('.cart-footer').hide();
        } else {
            $('.cart-empty').hide();
            $('.cart-footer').show();

            cart.forEach(item => {
                const itemHtml = `
                    <div class="cart-hover-item d-flex align-items-center py-2 border-bottom">
                        <img src="${item.image}" alt="${item.name}" style="width:50px;height:50px;object-fit:cover;margin-right:10px;border-radius:4px;">
                        <div class="flex-grow-1">
                            <strong class="d-block text-truncate" style="max-width:150px;">${item.name}</strong>
                            <small>${item.size} | ${item.quantity} × ${item.price.toLocaleString('vi-VN')} VNĐ</small>
                        </div>
                        <button class="btn btn-sm btn-danger remove-from-mini-cart" 
                                data-id="${item.id}" 
                                data-size="${item.size}" 
                                data-color="${item.color}">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                `;
                $('.cart-items-list').append(itemHtml);
            });
        }
    }

    // Xóa trong giỏ hàng mini
    $(document).on('click', '.remove-from-mini-cart', function () {
        const id = $(this).data('id');
        const size = $(this).data('size');
        const color = $(this).data('color');

        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        cart = cart.filter(item => !(item.id === id && item.size === size && item.color === color));
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartPreview();
    });

    // ================== 7. HOVER GIỎ HÀNG MINI ==================
    let hoverTimeout;
    $('.cart-link').hover(
        function () {
            clearTimeout(hoverTimeout);
            $('.cart-hover-dropdown').stop().fadeIn(200);
        },
        function () {
            hoverTimeout = setTimeout(() => {
                $('.cart-hover-dropdown').stop().fadeOut(200);
            }, 300);
        }
    );

    $('.cart-hover-dropdown').hover(
        function () { clearTimeout(hoverTimeout); },
        function () {
            $(this).stop().fadeOut(200);
        }
    );

    // ================== 8. KHỞI TẠO KHI LOAD TRANG ==================
    updateCartPreview();
});
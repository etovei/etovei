// ===== ETOVEI - Main JavaScript =====

(function() {
    'use strict';

    // ===== Render Products =====
    var productsGrid = document.getElementById('productsGrid');
    var productCount = document.getElementById('productCount');
    
    function formatPrice(price) {
        return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' \u20BD';
    }
    
    function getCatName(cat) {
        var map = { fishing: 'Рыбалка', camping: 'Кемпинг', accessories: 'Аксессуары', other: 'Разное' };
        return map[cat] || cat;
    }
    
    function renderProducts(filter) {
        filter = filter || 'all';
        var html = '';
        var count = 0;
        
        PRODUCTS.forEach(function(p) {
            if (filter !== 'all' && p.cat !== filter) return;
            count++;
            
            var badge = '';
            if (count <= 3) badge = '<span class="product-badge">Хит</span>';
            else if (count <= 6) badge = '<span class="product-badge badge-new">Новинка</span>';
            
            html += '<article class="product-card" data-category="' + p.cat + '">' +
                '<div class="product-image">' +
                '<img src="' + p.image + '" alt="' + p.name + '" loading="lazy" onerror="this.style.display=\'none\';this.parentElement.classList.add(\'img-error\')">' +
                badge +
                '</div>' +
                '<div class="product-info">' +
                '<span class="product-cat-tag">' + getCatName(p.cat) + '</span>' +
                '<h3 class="product-name">' + p.name + '</h3>' +
                '<p class="product-desc">' + p.desc + '</p>' +
                '<div class="product-footer">' +
                '<div class="price-block">' +
                '<span class="product-price">' + formatPrice(p.discountPrice) + '</span>' +
                '<span class="product-old-price">' + formatPrice(p.ozonPrice) + '</span>' +
                '</div>' +
                '<button class="btn btn-small add-to-cart" data-product="' + p.name.replace(/"/g, '&quot;') + '" data-price="' + p.discountPrice + '">В корзину</button>' +
                '</div>' +
                '</div>' +
                '</article>';
        });
        
        productsGrid.innerHTML = html;
        if (productCount) productCount.textContent = count;
        
        // Re-bind add to cart buttons
        bindAddToCart();
    }
    
    // ===== Header scroll effect =====
    var header = document.getElementById('header');

    window.addEventListener('scroll', function() {
        if (window.pageYOffset > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // ===== Mobile navigation =====
    var burger = document.getElementById('burger');
    var nav = document.getElementById('nav');

    burger.addEventListener('click', function() {
        burger.classList.toggle('active');
        nav.classList.toggle('active');
    });

    document.querySelectorAll('.nav-link').forEach(function(link) {
        link.addEventListener('click', function() {
            burger.classList.remove('active');
            nav.classList.remove('active');
        });
    });

    // ===== Active nav link on scroll =====
    var sections = document.querySelectorAll('section[id]');
    var navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', function() {
        var current = '';
        sections.forEach(function(section) {
            if (window.pageYOffset >= section.offsetTop - 100) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(function(link) {
            link.classList.remove('active');
            if (link.getAttribute('href') === '#' + current) {
                link.classList.add('active');
            }
        });
    });

    // ===== Product filter =====
    var filterBtns = document.querySelectorAll('.filter-btn');
    
    filterBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
            filterBtns.forEach(function(b) { b.classList.remove('active'); });
            btn.classList.add('active');
            renderProducts(btn.getAttribute('data-filter'));
        });
    });

    // ===== Cart functionality =====
    var cart = [];
    var cartBtn = document.getElementById('cartBtn');
    var cartOverlay = document.getElementById('cartOverlay');
    var cartClose = document.getElementById('cartClose');
    var cartBody = document.getElementById('cartBody');
    var cartFooter = document.getElementById('cartFooter');
    var cartCount = document.getElementById('cartCount');
    var cartTotal = document.getElementById('cartTotal');
    var checkoutBtn = document.getElementById('checkoutBtn');

    function bindAddToCart() {
        document.querySelectorAll('.add-to-cart').forEach(function(btn) {
            btn.onclick = function(e) {
                e.preventDefault();
                var product = btn.getAttribute('data-product');
                var price = parseInt(btn.getAttribute('data-price'));

                cart.push({ name: product, price: price });
                updateCart();
                showToast('Товар добавлен в корзину');

                btn.textContent = 'Добавлено!';
                btn.style.background = '#2D7A3D';
                setTimeout(function() {
                    btn.textContent = 'В корзину';
                    btn.style.background = '';
                }, 1500);
            };
        });
    }

    function updateCart() {
        cartCount.textContent = cart.length;

        if (cart.length === 0) {
            cartBody.innerHTML = '<p class="cart-empty">Ваша корзина пуста</p>';
            cartFooter.style.display = 'none';
        } else {
            var html = '';
            var total = 0;

            cart.forEach(function(item, index) {
                total += item.price;
                html += '<div class="cart-item">' +
                    '<div class="cart-item-info">' +
                    '<p class="cart-item-name">' + item.name + '</p>' +
                    '<p class="cart-item-price">' + formatPrice(item.price) + '</p>' +
                    '</div>' +
                    '<button class="cart-item-remove" data-index="' + index + '">&times;</button>' +
                    '</div>';
            });

            cartBody.innerHTML = html;
            cartFooter.style.display = 'block';
            cartTotal.textContent = formatPrice(total);

            document.querySelectorAll('.cart-item-remove').forEach(function(btn) {
                btn.onclick = function() {
                    var index = parseInt(btn.getAttribute('data-index'));
                    cart.splice(index, 1);
                    updateCart();
                    showToast('Товар удалён из корзины');
                };
            });
        }
    }

    cartBtn.addEventListener('click', function() {
        cartOverlay.classList.add('active');
    });

    cartClose.addEventListener('click', function() {
        cartOverlay.classList.remove('active');
    });

    cartOverlay.addEventListener('click', function(e) {
        if (e.target === cartOverlay) {
            cartOverlay.classList.remove('active');
        }
    });

    checkoutBtn.addEventListener('click', function() {
        showToast('Заказ оформлен! Мы свяжемся с вами в ближайшее время.');
        cart = [];
        updateCart();
        cartOverlay.classList.remove('active');
    });

    // ===== Contact form =====
    var contactForm = document.getElementById('contactForm');

    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        showToast('Сообщение отправлено! Мы ответим в течение 24 часов.');
        contactForm.reset();
    });

    // ===== Toast notification =====
    var toastTimer;
    function showToast(message) {
        var toast = document.getElementById('toast');
        toast.textContent = message;
        toast.classList.add('show');

        clearTimeout(toastTimer);
        toastTimer = setTimeout(function() {
            toast.classList.remove('show');
        }, 3000);
    }

    // ===== Smooth scroll =====
    document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
        anchor.addEventListener('click', function(e) {
            var targetId = this.getAttribute('href');
            if (targetId === '#') return;

            var target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                window.scrollTo({
                    top: target.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ===== Init: render all products =====
    renderProducts('all');

    // ===== Add fadeIn animation =====
    var style = document.createElement('style');
    style.textContent = '@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }';
    document.head.appendChild(style);

})();

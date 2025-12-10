// Инициализация данных
const initializeData = () => {
    if (!localStorage.getItem('comicshub_products')) {
        const initialProducts = [
            {
                id: 1,
                title: "Человек-паук: Возвращение домой",
                price: 899,
                image: "images/comics/spiderman.jpg",
                category: "Marvel",
                publisher: "Marvel Comics",
                year: 2022,
                language: "Русский",
                stock: 10
            },
            {
                id: 2,
                title: "Бэтмен: Тёмный рыцарь возвращается",
                price: 1099,
                image: "images/comics/batman.jpg",
                category: "DC",
                publisher: "DC Comics",
                year: 2021,
                language: "Русский",
                stock: 5
            },
            {
                id: 3,
                title: "Хранители",
                price: 1299,
                image: "images/comics/watchmen.jpg",
                category: "Other",
                publisher: "Vertigo",
                year: 2023,
                language: "Русский",
                stock: 8
            }
        ];
        localStorage.setItem('comicshub_products', JSON.stringify(initialProducts));
    }

    if (!localStorage.getItem('comicshub_categories')) {
        const categories = ["Marvel", "DC", "Other"];
        localStorage.setItem('comicshub_categories', JSON.stringify(categories));
    }

    if (!localStorage.getItem('comicshub_orders')) {
        localStorage.setItem('comicshub_orders', JSON.stringify([]));
    }

    if (!localStorage.getItem('comicshub_cart')) {
        localStorage.setItem('comicshub_cart', JSON.stringify([]));
    }

    if (!localStorage.getItem('comicshub_users')) {
        const adminUser = {
            id: 1,
            firstname: "Admin",
            lastname: "Adminov",
            login: "admin",
            email: "admin@comicshub.ru",
            password: "admin44",
            isAdmin: true
        };
        localStorage.setItem('comicshub_users', JSON.stringify([adminUser]));
    }
};

// Загрузка новинок на главную страницу
const loadNovelties = () => {
    const noveltiesGrid = document.getElementById('novelties-grid');
    if (!noveltiesGrid) return;

    const products = JSON.parse(localStorage.getItem('comicshub_products') || '[]');
    const novelties = products.slice(-5).reverse(); // Последние 5 товаров

    noveltiesGrid.innerHTML = novelties.map(product => `
        <div class="product-card">
            <img src="${product.image}" alt="${product.title}" class="product-image">
            <div class="product-info">
                <h3 class="product-title">${product.title}</h3>
                <p class="product-price">${product.price} ₽</p>
            </div>
        </div>
    `).join('');
};

// Обновление счетчика корзины
const updateCartCounter = () => {
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
        const cart = JSON.parse(localStorage.getItem('comicshub_cart') || '[]');
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
    }
};

// Проверка авторизации пользователя
const checkAuth = () => {
    const userMenu = document.querySelector('.user-menu');
    const navAuth = document.querySelector('.nav-auth');
    const currentUser = JSON.parse(localStorage.getItem('comicshub_currentUser'));

    if (currentUser) {
        if (userMenu) {
            userMenu.style.display = 'flex';
            userMenu.querySelector('.username').textContent = currentUser.firstname;
        }
        if (navAuth) {
            navAuth.style.display = 'none';
        }
    } else {
        if (userMenu) userMenu.style.display = 'none';
        if (navAuth) navAuth.style.display = 'flex';
    }
};

// Выход из системы
const setupLogout = () => {
    const logoutBtn = document.querySelector('.btn-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('comicshub_currentUser');
            window.location.href = 'index.html';
        });
    }
};

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    initializeData();
    loadNovelties();
    updateCartCounter();
    checkAuth();
    setupLogout();
});
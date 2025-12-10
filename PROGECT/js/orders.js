// Загрузка заказов пользователя
const loadUserOrders = () => {
    const ordersEmpty = document.getElementById('orders-empty');
    const ordersContent = document.getElementById('orders-content');
    const ordersList = document.getElementById('orders-list');
    
    const currentUser = JSON.parse(localStorage.getItem('comicshub_currentUser'));
    
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }
    
    const orders = JSON.parse(localStorage.getItem('comicshub_orders') || '[]');
    const userOrders = orders.filter(order => order.userId === currentUser.id);
    
    if (userOrders.length === 0) {
        ordersEmpty.style.display = 'block';
        ordersContent.style.display = 'none';
        return;
    }
    
    ordersEmpty.style.display = 'none';
    ordersContent.style.display = 'block';
    
    // Сортировка заказов по дате (новые сначала)
    userOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    // Отображение заказов
    ordersList.innerHTML = userOrders.map(order => {
        const date = new Date(order.createdAt).toLocaleDateString('ru-RU');
        
        return `
            <div class="order-card" data-id="${order.id}">
                <div class="order-header">
                    <div class="order-info">
                        <h3>Заказ #${order.id}</h3>
                        <p class="order-date">${date}</p>
                    </div>
                    <div class="order-status status-${order.status.toLowerCase()}">
                        ${order.status}
                    </div>
                </div>
                
                <div class="order-items">
                    ${order.items.map(item => `
                        <div class="order-item">
                            <span class="item-title">${item.title}</span>
                            <span class="item-quantity">${item.quantity} × ${item.price} ₽</span>
                            <span class="item-total">${item.total} ₽</span>
                        </div>
                    `).join('')}
                </div>
                
                <div class="order-footer">
                    <div class="order-total">
                        Итого: <strong>${order.total} ₽</strong>
                    </div>
                </div>
            </div>
        `;
    }).join('');
};

// Инициализация страницы заказов
if (document.getElementById('orders-list')) {
    loadUserOrders();
    checkAuth();
    updateCartCounter();
}
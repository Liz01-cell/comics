// Вход в систему
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const login = document.getElementById('login').value;
        const password = document.getElementById('password').value;
        
        // Сброс ошибок
        document.getElementById('login-error').textContent = '';
        document.getElementById('password-error').textContent = '';
        
        // Валидация
        let hasError = false;
        
        if (!login.trim()) {
            document.getElementById('login-error').textContent = 'Введите логин';
            hasError = true;
        }
        
        if (!password) {
            document.getElementById('password-error').textContent = 'Введите пароль';
            hasError = true;
        }
        
        if (hasError) return;
        
        // Проверка пользователя
        const users = JSON.parse(localStorage.getItem('comicshub_users') || '[]');
        const user = users.find(u => u.login === login && u.password === password);
        
        if (user) {
            localStorage.setItem('comicshub_currentUser', JSON.stringify(user));
            
            // Перенаправление
            if (user.isAdmin) {
                window.location.href = 'admin.html';
            } else {
                window.location.href = 'index.html';
            }
        } else {
            document.getElementById('password-error').textContent = 'Неверный логин или пароль';
        }
    });
}

// Регистрация
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Получение данных формы
        const firstname = document.getElementById('firstname').value;
        const lastname = document.getElementById('lastname').value;
        const middlename = document.getElementById('middlename').value;
        const login = document.getElementById('login').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const passwordConfirm = document.getElementById('password-confirm').value;
        const rules = document.getElementById('rules').checked;
        
        // Сброс ошибок
        document.querySelectorAll('.error-message').forEach(el => el.textContent = '');
        
        // Валидация
        let hasError = false;
        
        // Имя (кириллица, пробел, тире)
        const nameRegex = /^[а-яА-ЯёЁ\s-]+$/;
        if (!nameRegex.test(firstname)) {
            document.getElementById('firstname-error').textContent = 'Только кириллица, пробел и тире';
            hasError = true;
        }
        
        if (!nameRegex.test(lastname)) {
            document.getElementById('lastname-error').textContent = 'Только кириллица, пробел и тире';
            hasError = true;
        }
        
        if (middlename && !nameRegex.test(middlename)) {
            document.getElementById('middlename-error').textContent = 'Только кириллица, пробел и тире';
            hasError = true;
        }
        
        // Логин (латиница, цифры, тире)
        const loginRegex = /^[a-zA-Z0-9-]+$/;
        if (!loginRegex.test(login)) {
            document.getElementById('login-error').textContent = 'Только латиница, цифры и тире';
            hasError = true;
        }
        
        // Email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            document.getElementById('email-error').textContent = 'Введите корректный email';
            hasError = true;
        }
        
        // Пароль
        if (password.length < 6) {
            document.getElementById('password-error').textContent = 'Не менее 6 символов';
            hasError = true;
        }
        
        if (password !== passwordConfirm) {
            document.getElementById('password-confirm-error').textContent = 'Пароли не совпадают';
            hasError = true;
        }
        
        if (!rules) {
            document.getElementById('rules-error').textContent = 'Необходимо согласие с правилами';
            hasError = true;
        }
        
        if (hasError) return;
        
        // Проверка уникальности логина и email
        const users = JSON.parse(localStorage.getItem('comicshub_users') || '[]');
        if (users.some(u => u.login === login)) {
            document.getElementById('login-error').textContent = 'Логин уже занят';
            return;
        }
        
        if (users.some(u => u.email === email)) {
            document.getElementById('email-error').textContent = 'Email уже зарегистрирован';
            return;
        }
        
        // Создание нового пользователя
        const newUser = {
            id: Date.now(),
            firstname,
            lastname,
            middlename,
            login,
            email,
            password,
            isAdmin: false
        };
        
        users.push(newUser);
        localStorage.setItem('comicshub_users', JSON.stringify(users));
        localStorage.setItem('comicshub_currentUser', JSON.stringify(newUser));
        
        // Перенаправление
        window.location.href = 'index.html';
    });
}

// Выход из системы
const logoutBtn = document.querySelector('.btn-logout');
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('comicshub_currentUser');
        window.location.href = 'index.html';
    });
}
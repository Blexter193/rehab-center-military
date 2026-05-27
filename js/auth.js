// js/auth.js
document.addEventListener('DOMContentLoaded', () => {
    // 1. Ініціалізація бази даних у LocalStorage, якщо її ще немає
    if (!localStorage.getItem('usersDB')) {
        // Створюємо демо-користувача за замовчуванням
        const defaultDB = [
            { username: 'admin', password: 'password123', role: 'veteran' }
        ];
        localStorage.setItem('usersDB', JSON.stringify(defaultDB));
    }

    // 2. Оновлення Navbar
    const navLinks = document.querySelector('.nav-links');
    const currentUser = localStorage.getItem('currentUser');
    
    if (navLinks) {
        const authLi = document.createElement('li');
        
        if (currentUser) {
            authLi.innerHTML = `<span style="color: var(--primary); font-weight: 600;">Вітаємо, ${currentUser}</span> 
                                <a href="#" id="logout-btn" style="margin-left: 16px; font-size: 0.9rem; color: var(--text-muted); cursor: pointer;">Вийти</a>`;
            navLinks.appendChild(authLi);

            document.getElementById('logout-btn').addEventListener('click', (e) => {
                e.preventDefault();
                localStorage.removeItem('currentUser');
                window.location.reload();
            });
        } else {
            // Якщо ми на сторінці логіну, кнопку "Увійти" в меню не дублюємо
            if (!window.location.pathname.includes('login.html')) {
                authLi.innerHTML = `<a href="login.html" class="btn btn-sm btn-primary" style="color: white; border: none; padding: 6px 16px;">Увійти / Реєстрація</a>`;
                authLi.querySelector('a').style.setProperty('--primary', 'transparent'); 
                navLinks.appendChild(authLi);
            }
        }
    }

    // 3. Обробка форми логіну (тільки на сторінці login.html)
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('login-username').value.trim();
            const password = document.getElementById('login-password').value;
            
            const db = JSON.parse(localStorage.getItem('usersDB'));
            const user = db.find(u => u.username.toLowerCase() === username.toLowerCase());

            const alertBox = document.getElementById('auth-alert');
            
            if (!user) {
                showAlert(alertBox, 'Користувача з таким логіном не знайдено!', 'error');
                return;
            }

            if (user.password !== password) {
                showAlert(alertBox, 'Невірний пароль!', 'error');
                return;
            }

            // Успішний вхід
            localStorage.setItem('currentUser', user.username);
            window.location.href = 'index.html';
        });
    }

    // 4. Обробка форми реєстрації (тільки на сторінці login.html)
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('reg-username').value.trim();
            const role = document.getElementById('reg-role').value;
            const password = document.getElementById('reg-password').value;
            const passwordConfirm = document.getElementById('reg-password-confirm').value;

            const alertBox = document.getElementById('auth-alert');

            if (password !== passwordConfirm) {
                showAlert(alertBox, 'Паролі не співпадають!', 'error');
                return;
            }

            const db = JSON.parse(localStorage.getItem('usersDB'));
            
            // Перевірка чи логін вже існує
            const exists = db.some(u => u.username.toLowerCase() === username.toLowerCase());
            if (exists) {
                showAlert(alertBox, 'Користувач з таким іменем вже існує!', 'error');
                return;
            }

            // Додаємо нового користувача
            db.push({ username, password, role });
            localStorage.setItem('usersDB', JSON.stringify(db));

            // Автоматичний вхід після реєстрації
            localStorage.setItem('currentUser', username);
            
            showAlert(alertBox, 'Реєстрація успішна! Перенаправлення...', 'success');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        });
    }

    function showAlert(box, message, type) {
        box.style.display = 'block';
        box.textContent = message;
        if (type === 'error') {
            box.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
            box.style.color = '#ef4444';
            box.style.border = '1px solid rgba(239, 68, 68, 0.3)';
        } else {
            box.style.backgroundColor = 'rgba(16, 185, 129, 0.1)';
            box.style.color = '#10b981';
            box.style.border = '1px solid rgba(16, 185, 129, 0.3)';
        }
    }
});

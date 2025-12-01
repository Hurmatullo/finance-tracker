class AuthManager {
    constructor() {
        console.log('AuthManager создан');
        this.users = JSON.parse(localStorage.getItem('financeUsers')) || {};
        this.currentUser = null;
        this.SALT = 'finance_tracker_salt_2024_v2';
        this.init();
    }

    init() {
        console.log('AuthManager.init() вызван');
        this.initAuthForms();
        this.checkAutoLogin();
    }

    initAuthForms() {
    const container = document.querySelector('.auth-container');
    const switchToRegisterBtn = document.getElementById('switchToRegister');
    const welcomeTitle = document.querySelector('.welcome-text h2');
    const welcomeParagraph = document.querySelector('.welcome-text p');

    // Для отладки
    console.log('Элементы найдены:', {
        container: !!container,
        switchToRegisterBtn: !!switchToRegisterBtn,
        welcomeTitle: !!welcomeTitle,
        welcomeParagraph: !!welcomeParagraph
    });

    const originalTitle = 'Добро пожаловать!';
    const originalParagraph = 'Если у вас нет аккаунта';
    const originalButtonText = 'Регистрация';

    const registerTitle = 'Создайте аккаунт!';
    const registerParagraph = 'Уже есть аккаунт?';
    const registerButtonText = 'Войти';

    // Исправленный обработчик
    switchToRegisterBtn.addEventListener('click', (e) => {
        e.preventDefault();
        console.log('Кнопка переключения нажата');

        if (container.classList.contains('active')) {
            container.classList.remove('active');
            if (welcomeTitle) welcomeTitle.textContent = originalTitle;
            if (welcomeParagraph) welcomeParagraph.textContent = originalParagraph;
            switchToRegisterBtn.textContent = originalButtonText;
        } else {
            container.classList.add('active');
            if (welcomeTitle) welcomeTitle.textContent = registerTitle;
            if (welcomeParagraph) welcomeParagraph.textContent = registerParagraph;
            switchToRegisterBtn.textContent = registerButtonText;
        }
    });

    // Проверка существования форм перед привязкой событий
    const registerForm = document.getElementById('registerForm');
    const loginForm = document.getElementById('loginForm');
    const forgotPasswordBtn = document.getElementById('forgotPasswordBtn');
    const guestLoginBtn = document.getElementById('guestLogin');

    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            console.log('Форма регистрации отправлена');
            this.register();
        });
    } else {
        console.error('Форма регистрации не найдена');
    }

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            console.log('Форма входа отправлена');
            this.login();
        });
    } else {
        console.error('Форма входа не найдена');
    }

    this.initAvatarUpload();

    // Восстановление пароля
    if (forgotPasswordBtn) {
        forgotPasswordBtn.addEventListener('click', (e) => {
            e.preventDefault();
            console.log('Кнопка "Забыли пароль" нажата');
            this.showForgotPasswordModal();
        });
    } else {
        console.error('Кнопка "Забыли пароль" не найдена');
    }

    // Гостевой вход
    if (guestLoginBtn) {
        guestLoginBtn.addEventListener('click', (e) => {
            e.preventDefault();
            console.log('Гостевой вход нажат');
            this.loginAsGuest();
        });
    } else {
        console.error('Кнопка гостевого входа не найдена');
    }
}

    initAvatarUpload() {
        const avatarInput = document.getElementById('avatarInput');
        const avatarPreview = document.getElementById('avatarPreview');

        if (!avatarInput || !avatarPreview) return;

        avatarInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                if (file.size > 2 * 1024 * 1024) {
                    window.authManager.showMessage('Размер файла не должен превышать 2MB', 'error');
                    this.value = '';
                    return;
                }

                if (!file.type.startsWith('image/')) {
                    window.authManager.showMessage('Пожалуйста, выберите изображение', 'error');
                    this.value = '';
                    return;
                }

                const reader = new FileReader();
                reader.onload = function(e) {
                    avatarPreview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
                    avatarPreview.classList.add('has-image');
                };
                reader.onerror = function() {
                    window.authManager.showMessage('Ошибка при загрузке изображения', 'error');
                    avatarInput.value = '';
                };
                reader.readAsDataURL(file);
            }
        });
    }

    showForgotPasswordModal() {
        // Проверяем, не открыто ли уже модальное окно
        if (document.getElementById('passwordRecoveryModal')) {
            return;
        }

        const modal = document.createElement('div');
        modal.id = 'passwordRecoveryModal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.5);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 10000;
        `;

        modal.innerHTML = `
            <div style="
                background: white;
                padding: 30px;
                border-radius: 12px;
                max-width: 400px;
                width: 90%;
                box-shadow: 0 4px 20px rgba(0,0,0,0.2);
            ">
                <h2 style="margin-bottom: 20px; color: #333;">Восстановление пароля</h2>
                <p style="margin-bottom: 20px; color: #666;">Введите логин вашего аккаунта</p>

                <div style="margin-bottom: 20px;">
                    <input type="text" id="recoveryUsername" placeholder="Логин"
                           style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 6px;">
                </div>

                <div style="margin-bottom: 20px;">
                    <input type="password" id="recoveryNewPassword" placeholder="Новый пароль"
                           style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 6px; margin-bottom: 10px;">
                    <input type="password" id="recoveryConfirmPassword" placeholder="Повторите пароль"
                           style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 6px;">
                </div>

                <div style="display: flex; gap: 10px; justify-content: flex-end;">
                    <button id="cancelRecovery" style="
                        padding: 10px 20px;
                        background: #f5f5f5;
                        color: #333;
                        border: none;
                        border-radius: 6px;
                        cursor: pointer;
                        font-weight: 500;
                        transition: all 0.2s ease;
                    ">Отмена</button>
                    <button id="submitRecovery" style="
                        padding: 10px 20px;
                        background: #667eea;
                        color: white;
                        border: none;
                        border-radius: 6px;
                        cursor: pointer;
                        font-weight: 500;
                        transition: all 0.2s ease;
                    ">Изменить пароль</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Добавляем обработчики событий
        this.attachModalEventListeners(modal);

        // Фокус на поле логина
        setTimeout(() => {
            const usernameInput = document.getElementById('recoveryUsername');
            if (usernameInput) {
                usernameInput.focus();
            }
        }, 100);
    }

    // Новый метод для привязки обработчиков событий
    attachModalEventListeners(modal) {
        const cancelBtn = document.getElementById('cancelRecovery');
        const submitBtn = document.getElementById('submitRecovery');

        if (cancelBtn) {
            // Удаляем старый обработчик, если есть
            cancelBtn.removeEventListener('click', this.handleCancelRecovery);
            // Добавляем новый
            cancelBtn.addEventListener('click', this.handleCancelRecovery.bind(this));
        }

        if (submitBtn) {
            // Удаляем старый обработчик, если есть
            submitBtn.removeEventListener('click', this.handleSubmitRecovery);
            // Добавляем новый с правильным контекстом
            submitBtn.addEventListener('click', () => this.handleSubmitRecovery(modal));
        }

        // Также закрываем по клику вне модального окна
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeRecoveryModal();
            }
        });

        // Закрытие по нажатию Escape
        document.addEventListener('keydown', this.handleEscapeKey.bind(this));
    }

    // Обработчик отмены
    handleCancelRecovery() {
        this.closeRecoveryModal();
    }

    // Обработчик отправки формы
    handleSubmitRecovery(modal) {
        this.simplePasswordReset(modal);
    }

    // Обработчик клавиши Escape
    handleEscapeKey(e) {
        if (e.key === 'Escape') {
            this.closeRecoveryModal();
        }
    }

    // Метод закрытия модального окна
    closeRecoveryModal() {
        const modal = document.getElementById('passwordRecoveryModal');
        if (modal) {
            // Удаляем обработчик Escape
            document.removeEventListener('keydown', this.handleEscapeKey);
            // Удаляем модальное окно
            modal.remove();
        }
    }

    // Обновленный метод simplePasswordReset
    async simplePasswordReset(modal) {
        const username = document.getElementById('recoveryUsername').value.trim();
        const newPassword = document.getElementById('recoveryNewPassword').value;
        const confirmPassword = document.getElementById('recoveryConfirmPassword').value;

        // Проверки
        if (!username || !newPassword || !confirmPassword) {
            this.showMessage('Заполните все поля', 'error');
            return;
        }

        if (!this.users[username]) {
            this.showMessage('Пользователь не найден', 'error');
            return;
        }

        if (newPassword.length < 6) {
            this.showMessage('Пароль должен содержать минимум 6 символов', 'error');
            return;
        }

        if (newPassword !== confirmPassword) {
            this.showMessage('Пароли не совпадают', 'error');
            return;
        }

        try {
            const hashedPassword = await this.hashPassword(newPassword);
            this.users[username].password = hashedPassword;
            localStorage.setItem('financeUsers', JSON.stringify(this.users));

            this.showMessage('Пароль успешно изменен! Теперь вы можете войти.', 'success');
            this.closeRecoveryModal();

            // Авто-заполнение логина в форме входа
            const loginUsernameInput = document.getElementById('loginUsername');
            const loginPasswordInput = document.getElementById('loginPassword');

            if (loginUsernameInput) {
                loginUsernameInput.value = username;
            }

            if (loginPasswordInput) {
                loginPasswordInput.focus();
            }

        } catch (error) {
            console.error('Password reset error:', error);
            this.showMessage('Ошибка при смене пароля', 'error');
        }
    }

    loginAsGuest() {
        const guestUsername = `Гость_${Date.now().toString().slice(-6)}`;

        // Создаем временного гостевого пользователя
        if (!this.users[guestUsername]) {
            this.users[guestUsername] = {
                email: 'guest@example.com',
                password: '', // Пустой пароль для гостя
                isGuest: true,
                createdAt: new Date().toISOString(),
                lastLogin: new Date().toISOString(),
                avatar: '' // Без аватара
            };

            localStorage.setItem('financeUsers', JSON.stringify(this.users));
        }

        this.currentUser = guestUsername;
        localStorage.setItem('currentFinanceUser', guestUsername);

        this.showMessage(`Добро пожаловать, ${guestUsername}! Данные будут сохранены локально.`, 'success');
        this.showApp();
    }

    async register() {
        const username = document.getElementById('regUsername').value.trim();
        const email = document.getElementById('regEmail').value.trim();
        const password = document.getElementById('regPassword').value;

        let avatar = '';
        const avatarPreview = document.getElementById('avatarPreview');
        if (avatarPreview && avatarPreview.classList.contains('has-image')) {
            const avatarImg = avatarPreview.querySelector('img');
            if (avatarImg && avatarImg.src) {
                avatar = avatarImg.src;
            }
        }

        if (!username || !email || !password) {
            this.showMessage('Заполните все поля', 'error');
            return;
        }

        if (username.length < 3) {
            this.showMessage('Логин должен содержать минимум 3 символа', 'error');
            return;
        }

        if (!this.isValidEmail(email)) {
            this.showMessage('Введите корректный email', 'error');
            return;
        }

        if (password.length < 6) {
            this.showMessage('Пароль должен содержать минимум 6 символов', 'error');
            return;
        }

        if (this.users[username]) {
            this.showMessage('Пользователь с таким логином уже существует', 'error');
            return;
        }

        const existingUser = Object.values(this.users).find(user => user.email === email);
        if (existingUser) {
            this.showMessage('Пользователь с таким email уже существует', 'error');
            return;
        }

        try {
            const hashedPassword = await this.hashPassword(password);

            this.users[username] = {
                email: email,
                password: hashedPassword,
                avatar: avatar,
                isGuest: false,
                createdAt: new Date().toISOString(),
                lastLogin: null
            };

            localStorage.setItem('financeUsers', JSON.stringify(this.users));

            this.showMessage('Регистрация успешна! Теперь вы можете войти.', 'success');

            // Сбрасываем форму
            document.querySelector('.auth-container').classList.remove('active');
            document.querySelector('.welcome-text h2').textContent = 'Добро пожаловать!';
            document.querySelector('.welcome-text p').textContent = 'Если у вас нет аккаунта';
            document.getElementById('switchToRegister').textContent = 'Регистрация';
            document.getElementById('registerForm').reset();
            if (avatarPreview) {
                avatarPreview.innerHTML = '';
                avatarPreview.classList.remove('has-image');
            }

        } catch (error) {
            console.error('Registration error:', error);
            this.showMessage('Ошибка при регистрации. Попробуйте еще раз.', 'error');
        }
    }

    async login() {
        const username = document.getElementById('loginUsername').value.trim();
        const password = document.getElementById('loginPassword').value;

        if (!username || !password) {
            this.showMessage('Заполните все поля', 'error');
            return;
        }

        const user = this.users[username];

        if (!user) {
            await this.delay(500);
            this.showMessage('Неверный логин или пароль', 'error');
            return;
        }

        try {
            const hashedPassword = await this.hashPassword(password);

            if (user.password !== hashedPassword) {
                await this.delay(500);
                this.showMessage('Неверный логин или пароль', 'error');
                return;
            }

            this.currentUser = username;
            user.lastLogin = new Date().toISOString();
            localStorage.setItem('currentFinanceUser', username);
            localStorage.setItem('financeUsers', JSON.stringify(this.users));

            this.showMessage(`Добро пожаловать, ${username}!`, 'success');
            this.showApp();

        } catch (error) {
            console.error('Login error:', error);
            this.showMessage('Ошибка при входе. Попробуйте еще раз.', 'error');
        }
    }

    async hashPassword(password) {
        const encoder = new TextEncoder();
        const data = encoder.encode(password + this.SALT);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentFinanceUser');
        this.showAuth();
        this.showMessage('Вы вышли из системы', 'info');
    }

    checkAutoLogin() {
        const savedUser = localStorage.getItem('currentFinanceUser');
        if (savedUser && this.users[savedUser]) {
            this.currentUser = savedUser;
            this.showApp();
        }
    }

    showApp() {
        try {
            document.getElementById('authScreen').style.display = 'none';
            document.getElementById('appScreen').style.display = 'block';

            const user = this.users[this.currentUser];
            document.getElementById('currentUser').textContent = this.currentUser;

            const userAvatar = document.getElementById('userAvatar');
            if (userAvatar) {
                if (user && user.avatar) {
                    userAvatar.src = user.avatar;
                    userAvatar.style.display = 'block';
                } else {
                    userAvatar.style.display = 'none';
                }
            }

            // Уничтожаем старый трекер если существует
            if (window.financeTracker) {
                window.financeTracker.destroy();
            }

            window.financeTracker = new FinanceTracker(this.currentUser);

            if (window.financeTracker) {
                window.backupManager = new BackupManager(window.financeTracker);
                window.backupManager.setupBackupUI();
            }
        } catch (error) {
            console.error('Error showing app:', error);
            this.showMessage('Ошибка при загрузке приложения', 'error');
            this.showAuth();
        }
    }

    showAuth() {
        document.getElementById('authScreen').style.display = 'flex';
        document.getElementById('appScreen').style.display = 'none';
        document.getElementById('loginForm').reset();
        document.getElementById('registerForm').reset();

        const authContainer = document.querySelector('.auth-container');
        if (authContainer) {
            authContainer.classList.remove('active');
            const welcomeTitle = document.querySelector('.welcome-text h2');
            const welcomeParagraph = document.querySelector('.welcome-text p');
            const switchBtn = document.getElementById('switchToRegister');

            if (welcomeTitle && welcomeParagraph && switchBtn) {
                welcomeTitle.textContent = 'Добро пожаловать!';
                welcomeParagraph.textContent = 'Если у вас нет аккаунта';
                switchBtn.textContent = 'Регистрация';
            }
        }
    }

    showMessage(message, type = 'info') {
        const notification = document.createElement('div');
        const bgColor = type === 'error' ? '#ef4444' :
            type === 'success' ? '#059669' :
                type === 'warning' ? '#f59e0b' : '#3b82f6';

        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${bgColor};
            color: white;
            padding: 12px 20px;
            border-radius: 6px;
            font-weight: 600;
            z-index: 10000;
            transform: translateX(100%);
            transition: transform 0.3s ease;
            max-width: 300px;
            word-wrap: break-word;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        `;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => notification.style.transform = 'translateX(0)', 100);

        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => notification.remove(), 300);
        }, 4000);
    }

    initPasswordRecovery() {
        const forgotPasswordLink = document.querySelector('.forgot-link a');
        const backToLoginBtn = document.getElementById('backToLogin');
        const forgotPasswordForm = document.getElementById('forgotPasswordForm');
        const resetPasswordForm = document.getElementById('resetPasswordForm');
        const authContainer = document.querySelector('.auth-container');

        if (forgotPasswordLink) {
            forgotPasswordLink.addEventListener('click', (e) => {
                e.preventDefault();
                this.showForgotPasswordForm();
            });
        }

        if (backToLoginBtn) {
            backToLoginBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.showLoginForm();
            });
        }

        if (forgotPasswordForm) {
            forgotPasswordForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleForgotPassword();
            });
        }

        if (resetPasswordForm) {
            resetPasswordForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleResetPassword();
            });
        }
    }

    showForgotPasswordForm() {
        const authContainer = document.querySelector('.auth-container');
        if (authContainer) {
            authContainer.classList.add('show-forgot');
            authContainer.classList.remove('active', 'show-reset');
        }
    }

    showResetPasswordForm(email) {
        const authContainer = document.querySelector('.auth-container');
        if (authContainer) {
            authContainer.classList.add('show-reset');
            authContainer.classList.remove('active', 'show-forgot');
            // Сохраняем email для сброса пароля
            authContainer.dataset.resetEmail = email;
        }
    }

    showLoginForm() {
        const authContainer = document.querySelector('.auth-container');
        if (authContainer) {
            authContainer.classList.remove('active', 'show-forgot', 'show-reset');
        }
    }

    async handleForgotPassword() {
        const email = document.getElementById('forgotEmail').value.trim();

        if (!email) {
            this.showMessage('Введите email', 'error');
            return;
        }

        if (!this.isValidEmail(email)) {
            this.showMessage('Введите корректный email', 'error');
            return;
        }

        // Ищем пользователя по email
        let foundUser = null;
        let username = '';

        for (const [userKey, userData] of Object.entries(this.users)) {
            if (userData.email === email) {
                foundUser = userData;
                username = userKey;
                break;
            }
        }

        if (!foundUser) {
            this.showMessage('Пользователь с таким email не найден', 'error');
            return;
        }

        // Генерируем временный токен для сброса пароля
        const resetToken = this.generateResetToken();

        // Сохраняем токен в localStorage (в реальном приложении это отправлялось бы на сервер)
        localStorage.setItem('passwordResetToken', resetToken);
        localStorage.setItem('passwordResetEmail', email);
        localStorage.setItem('passwordResetUser', username);
        localStorage.setItem('passwordResetExpiry', Date.now() + 3600000); // 1 час

        this.showMessage(`На ${email} отправлена инструкция по восстановлению пароля.`, 'success');

        // Показываем форму сброса пароля (в реальном приложении здесь была бы ссылка в email)
        this.showResetPasswordForm(email);
    }

    async handleResetPassword() {
        const newPassword = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        // Проверяем токен восстановления
        const storedToken = localStorage.getItem('passwordResetToken');
        const storedEmail = localStorage.getItem('passwordResetEmail');
        const storedUser = localStorage.getItem('passwordResetUser');
        const expiryTime = localStorage.getItem('passwordResetExpiry');

        if (!storedToken || !storedEmail || !storedUser) {
            this.showMessage('Сессия восстановления истекла. Начните заново.', 'error');
            this.showLoginForm();
            return;
        }

        if (Date.now() > parseInt(expiryTime)) {
            this.showMessage('Срок действия ссылки восстановления истек.', 'error');
            this.clearResetData();
            this.showLoginForm();
            return;
        }

        if (!newPassword || !confirmPassword) {
            this.showMessage('Заполните все поля', 'error');
            return;
        }

        if (newPassword.length < 6) {
            this.showMessage('Пароль должен содержать минимум 6 символов', 'error');
            return;
        }

        if (newPassword !== confirmPassword) {
            this.showMessage('Пароли не совпадают', 'error');
            return;
        }

        try {
            // Хешируем новый пароль
            const hashedPassword = await this.hashPassword(newPassword);

            // Обновляем пароль пользователя
            if (this.users[storedUser]) {
                this.users[storedUser].password = hashedPassword;
                this.users[storedUser].passwordChangedAt = new Date().toISOString();

                // Сохраняем изменения
                localStorage.setItem('financeUsers', JSON.stringify(this.users));

                // Очищаем данные восстановления
                this.clearResetData();

                this.showMessage('Пароль успешно изменен! Теперь вы можете войти.', 'success');
                this.showLoginForm();

                // Сбрасываем форму
                document.getElementById('resetPasswordForm').reset();
            } else {
                throw new Error('Пользователь не найден');
            }

        } catch (error) {
            console.error('Password reset error:', error);
            this.showMessage('Ошибка при смене пароля. Попробуйте еще раз.', 'error');
        }
    }

    generateResetToken() {
        const array = new Uint8Array(32);
        crypto.getRandomValues(array);
        return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
    }

    clearResetData() {
        localStorage.removeItem('passwordResetToken');
        localStorage.removeItem('passwordResetEmail');
        localStorage.removeItem('passwordResetUser');
        localStorage.removeItem('passwordResetExpiry');
    }
}
// Класс AuthManager заканчивается здесь, дальше начинаются другие классы
class FinanceTracker {
    constructor(username) {
        this.username = username;
        this.transactions = this.loadUserData();
        this.budgets = this.loadBudgets();
        this.templates = this.loadTemplates();
        this.recurringPayments = this.loadRecurringPayments();
        this.currentSearch = '';
        this.init();
    }

    loadUserData() {
        const userData = JSON.parse(localStorage.getItem(`financeData_${this.username}`)) || [];
        return userData.filter(transaction => this.validateStoredTransaction(transaction));
    }

    saveUserData() {
        localStorage.setItem(`financeData_${this.username}`, JSON.stringify(this.transactions));
    }

    loadBudgets() {
        const budgets = JSON.parse(localStorage.getItem(`budgets_${this.username}`)) || [];
        return budgets.filter(budget => this.validateStoredBudget(budget));
    }

    saveBudgets() {
        localStorage.setItem(`budgets_${this.username}`, JSON.stringify(this.budgets));
    }

    loadTemplates() {
        const templates = JSON.parse(localStorage.getItem(`templates_${this.username}`)) || [];
        return templates.filter(template => this.validateStoredTemplate(template));
    }

    saveTemplates() {
        localStorage.setItem(`templates_${this.username}`, JSON.stringify(this.templates));
    }

    loadRecurringPayments() {
        const payments = JSON.parse(localStorage.getItem(`recurring_${this.username}`)) || [];
        return payments.filter(payment => this.validateStoredRecurringPayment(payment));
    }

    saveRecurringPayments() {
        localStorage.setItem(`recurring_${this.username}`, JSON.stringify(this.recurringPayments));
    }

    validateTransaction(transaction) {
        const errors = [];

        if (!transaction.description || transaction.description.trim().length === 0) {
            errors.push('Описание не может быть пустым');
        } else if (transaction.description.length > 200) {
            errors.push('Описание слишком длинное (максимум 200 символов)');
        } else if (/[<>]/.test(transaction.description)) {
            errors.push('Описание содержит запрещенные символы');
        }

        if (!transaction.amount || isNaN(transaction.amount)) {
            errors.push('Сумма должна быть числом');
        } else if (transaction.amount <= 0) {
            errors.push('Сумма должна быть положительной');
        } else if (transaction.amount > 1000000000) {
            errors.push('Сумма слишком большая');
        } else if (!Number.isFinite(transaction.amount)) {
            errors.push('Некорректное значение суммы');
        }

        if (!transaction.date) {
            errors.push('Дата не может быть пустой');
        } else {
            const transactionDate = new Date(transaction.date);
            const today = new Date();
            const oneYearAgo = new Date();
            oneYearAgo.setFullYear(today.getFullYear() - 1);

            if (isNaN(transactionDate.getTime())) {
                errors.push('Некорректная дата');
            } else if (transactionDate > today) {
                errors.push('Дата не может быть в будущем');
            } else if (transactionDate < oneYearAgo) {
                errors.push('Дата не может быть больше года назад');
            }
        }

        const validCategories = {
            income: ['зарплата', 'фриланс', 'инвестиции', 'подарок', 'другое'],
            expense: ['еда', 'транспорт', 'развлечения', 'покупки', 'здоровье', 'другое']
        };

        if (!transaction.category) {
            errors.push('Выберите категорию');
        } else if (!validCategories[transaction.type].includes(transaction.category)) {
            errors.push('Некорректная категория');
        }

        if (!transaction.type || !['income', 'expense'].includes(transaction.type)) {
            errors.push('Некорректный тип операции');
        }

        if (errors.length > 0) {
            throw new Error(errors.join(', '));
        }

        return true;
    }

    validateStoredTransaction(transaction) {
        try {
            return this.validateTransaction(transaction);
        } catch {
            return false;
        }
    }

    validateStoredBudget(budget) {
        return budget &&
            budget.category &&
            budget.amount > 0 &&
            budget.createdAt;
    }

    validateStoredTemplate(template) {
        return template &&
            template.description &&
            template.amount > 0 &&
            ['income', 'expense'].includes(template.type) &&
            template.category;
    }

    validateStoredRecurringPayment(payment) {
        return payment &&
            payment.description &&
            payment.amount > 0 &&
            ['income', 'expense'].includes(payment.type) &&
            payment.category &&
            payment.frequency &&
            payment.startDate;
    }

    init() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('incomeDate').value = today;
        document.getElementById('expenseDate').value = today;
        document.getElementById('recurringStartDate').value = today;

        // ВАЖНО: initSearch должен быть ПЕРВЫМ
        this.initSearch();

        this.renderTransactions();
        this.attachEventListeners();
        this.updateStats();
        this.initTabs();
        this.initAnalytics();
        this.updateTemplates();
        this.updateRecurringPayments();
        this.processRecurringPayments();
        this.checkBudgetAlerts();

        // Инициализация новых функций
        this.initSavingsCalculator();
        this.initReminders();
        this.updateWeekdayAnalysis();
        this.checkUpcomingPayments();

        document.getElementById('logoutBtn').addEventListener('click', () => {
            window.authManager.logout();
        });
    }
    // Инициализация калькулятора экономии
        initSavingsCalculator() {
            const calculateBtn = document.getElementById('calculateSavings');
            if (calculateBtn) {
                calculateBtn.addEventListener('click', () => {
                    this.calculatePotentialSavings();
                });
            }
            this.updateExpenseCategoriesCheckboxes();
        }

        // Инициализация напоминаний
        initReminders() {
            const enableCheckbox = document.getElementById('enableReminders');
            if (enableCheckbox) {
                enableCheckbox.addEventListener('change', () => {
                    this.checkUpcomingPayments();
                });
            }

            const reminderDaysInput = document.getElementById('reminderDays');
            if (reminderDaysInput) {
                reminderDaysInput.addEventListener('change', () => {
                    this.checkUpcomingPayments();
                });
            }
        }

        // Обновить чекбоксы категорий расходов
        updateExpenseCategoriesCheckboxes() {
            const container = document.getElementById('expenseCategoriesCheckboxes');
            if (!container) return;

            const expenseCategories = ['еда', 'транспорт', 'развлечения', 'покупки', 'здоровье', 'другое'];

            container.innerHTML = expenseCategories.map(category => {
                const monthlyAmount = this.getMonthlyExpenseForCategory(category);
                return `
                    <div class="expense-category-checkbox">
                        <input type="checkbox" id="category_${category}" value="${category}"
                               data-amount="${monthlyAmount}">
                        <label for="category_${category}">
                            ${category}
                            <span style="color: #666; font-size: 12px; margin-left: 5px;">
                                (${monthlyAmount.toFixed(2)} TJS/мес)
                            </span>
                        </label>
                    </div>
                `;
            }).join('');
        }

        // Получить месячные расходы по категории
        getMonthlyExpenseForCategory(category) {
            const now = new Date();
            const currentMonth = now.getMonth();
            const currentYear = now.getFullYear();

            return this.transactions
                .filter(t => t.type === 'expense' &&
                            t.category === category &&
                            new Date(t.date).getMonth() === currentMonth &&
                            new Date(t.date).getFullYear() === currentYear)
                .reduce((sum, t) => sum + t.amount, 0);
        }

        // Рассчитать потенциальную экономию
        calculatePotentialSavings() {
            const checkboxes = document.querySelectorAll('.expense-category-checkbox input:checked');
            let monthlySavings = 0;

            checkboxes.forEach(checkbox => {
                const amount = parseFloat(checkbox.dataset.amount) || 0;
                monthlySavings += amount;
            });

            const yearlySavings = monthlySavings * 12;
            const fiveYearSavings = yearlySavings * 5;

            document.getElementById('monthlySavings').textContent = `${monthlySavings.toFixed(2)} TJS`;
            document.getElementById('yearlySavings').textContent = `${yearlySavings.toFixed(2)} TJS`;
            document.getElementById('fiveYearSavings').textContent = `${fiveYearSavings.toFixed(2)} TJS`;

            if (monthlySavings > 0) {
                window.authManager.showMessage(`Вы можете сэкономить до ${yearlySavings.toFixed(2)} TJS в год!`, 'success');
            }
        }

        // Анализ расходов по дням недели
        updateWeekdayAnalysis() {
    // Проверяем, существует ли canvas элемент
    const canvas = document.getElementById('weekdayChart');
    if (!canvas) {
        console.warn('Canvas weekdayChart not found');
        return;
    }

    // Обновить график
    this.updateWeekdayChart();

    // Обновить статистику
    this.updateWeekdayStats();
}

        updateWeekdayChart() {
    const ctx = document.getElementById('weekdayChart');
    if (!ctx) return;

    // Уничтожить предыдущий график, если он существует
    if (this.weekdayChart) {
        this.weekdayChart.destroy();
        this.weekdayChart = null;
    }

    const weekdayData = this.getExpensesByWeekday();
    const days = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

    this.weekdayChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: days,
            datasets: [{
                label: 'Расходы по дням недели',
                data: weekdayData,
                backgroundColor: [
                    '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4',
                    '#feca57', '#ff9ff3', '#54a0ff'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false, // Добавьте эту строку
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Сумма (TJS)'
                    }
                }
            }
        }
    });
}
        getExpensesByWeekday() {
            const weekdayTotals = new Array(7).fill(0);

            this.transactions
                .filter(t => t.type === 'expense')
                .forEach(transaction => {
                    const date = new Date(transaction.date);
                    const weekday = date.getDay(); // 0-6 (Вс-Сб)
                    weekdayTotals[weekday] += transaction.amount;
                });

            return weekdayTotals;
        }

        updateWeekdayStats() {
            const container = document.getElementById('weekdayStats');
            if (!container) return;

            const weekdayData = this.getExpensesByWeekday();
            const days = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

            // Найти день с максимальными расходами
            const maxExpense = Math.max(...weekdayData);
            const maxDayIndex = weekdayData.indexOf(maxExpense);

            container.innerHTML = days.map((day, index) => {
                const amount = weekdayData[index];
                const isHighest = index === maxDayIndex;

                return `
                    <div class="weekday-stat ${isHighest ? 'highest' : ''}">
                        <div class="day">${day}</div>
                        <div class="amount">${amount.toFixed(2)} TJS</div>
                    </div>
                `;
            }).join('');
        }

        // Проверить предстоящие платежи
        checkUpcomingPayments() {
            const remindersList = document.getElementById('remindersList');
            if (!remindersList) return;

            const enableReminders = document.getElementById('enableReminders')?.checked ?? true;
            const reminderDays = parseInt(document.getElementById('reminderDays')?.value || 2);

            if (!enableReminders) {
                remindersList.innerHTML = '<p style="text-align: center; color: #666;">Напоминания отключены</p>';
                return;
            }

            const today = new Date();
            const upcomingPayments = [];

            // Проверить повторяющиеся платежи
            this.recurringPayments.forEach(payment => {
                const nextDate = this.getNextPaymentDate(payment);
                if (nextDate) {
                    const daysUntil = Math.floor((nextDate - today) / (1000 * 60 * 60 * 24));

                    if (daysUntil >= 0 && daysUntil <= reminderDays) {
                        upcomingPayments.push({
                            type: 'recurring',
                            description: payment.description,
                            amount: payment.amount,
                            date: nextDate,
                            daysUntil: daysUntil,
                            category: payment.category
                        });
                    }
                }
            });

            // Отсортировать по дате
            upcomingPayments.sort((a, b) => a.date - b.date);

            if (upcomingPayments.length === 0) {
                remindersList.innerHTML = '<p style="text-align: center; color: #666;">Предстоящих платежей нет</p>';
                return;
            }

            remindersList.innerHTML = upcomingPayments.map(payment => {
                const formattedDate = payment.date.toLocaleDateString('ru-RU');
                const daysText = payment.daysUntil === 0 ? 'Сегодня' :
                                payment.daysUntil === 1 ? 'Завтра' :
                                `Через ${payment.daysUntil} дн.`;

                return `
                    <div class="reminder-item ${payment.daysUntil === 0 ? 'upcoming' : ''}">
                        <div class="reminder-info">
                            <div class="reminder-title">${payment.description}</div>
                            <div class="reminder-details">
                                <span>${formattedDate}</span>
                                <span class="reminder-amount">${payment.amount} TJS</span>
                                <span>${payment.category}</span>
                            </div>
                        </div>
                        <div class="reminder-days">${daysText}</div>
                    </div>
                `;
            }).join('');
        }

        // Получить следующую дату платежа
        getNextPaymentDate(payment) {
            const today = new Date();
            const startDate = new Date(payment.startDate);

            if (startDate > today) {
                return startDate;
            }

            let nextDate = payment.lastProcessed ?
                new Date(payment.lastProcessed) : startDate;

            while (nextDate <= today) {
                nextDate = this.addFrequency(nextDate, payment.frequency);
            }

            return nextDate;
        }

        // Добавить частоту к дате
        addFrequency(date, frequency) {
            const newDate = new Date(date);

            switch(frequency) {
                case 'daily':
                    newDate.setDate(newDate.getDate() + 1);
                    break;
                case 'weekly':
                    newDate.setDate(newDate.getDate() + 7);
                    break;
                case 'monthly':
                    newDate.setMonth(newDate.getMonth() + 1);
                    break;
                case 'yearly':
                    newDate.setFullYear(newDate.getFullYear() + 1);
                    break;
            }

            return newDate;
        }

    initSearch() {
        const searchInput = document.getElementById('searchInput');
        const clearSearchBtn = document.getElementById('clearSearch');

        if (!searchInput || !clearSearchBtn) {
            console.error('Search elements not found');
            return;
        }

        // Обработчик ввода с дебаунсом
        let searchTimeout;
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                this.searchTransactions(e.target.value);
            }, 300);
        });

        // Обработчик очистки поиска
        clearSearchBtn.addEventListener('click', () => {
            this.clearSearch();
        });

        // Обработчик клавиши Escape
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.clearSearch();
                searchInput.blur();
            }
        });
    }

    searchTransactions(searchTerm) {
        this.currentSearch = searchTerm.toLowerCase().trim();
        const clearSearchBtn = document.getElementById('clearSearch');

        if (this.currentSearch) {
            clearSearchBtn.style.display = 'flex';
        } else {
            clearSearchBtn.style.display = 'none';
        }

        this.renderTransactions();
        this.updateStats();
    }

    clearSearch() {
        document.getElementById('searchInput').value = '';
        this.currentSearch = '';
        document.getElementById('clearSearch').style.display = 'none';
        this.renderTransactions();
        this.updateStats();
    }

    checkBudgetAlerts() {
        this.budgets.forEach(budget => {
            const spent = this.getSpentForCategory(budget.category);
            const percentage = (spent / budget.amount) * 100;

            if (percentage < 80) {
                budget.warningShown = false;
                budget.overBudgetShown = false;
            }

            if (percentage >= 80 && percentage < 100 && !budget.warningShown) {
                this.showBudgetAlert(budget.category, percentage, 'warning');
                budget.warningShown = true;
                this.saveBudgets();
            } else if (percentage >= 100 && !budget.overBudgetShown) {
                this.showBudgetAlert(budget.category, percentage, 'danger');
                budget.overBudgetShown = true;
                this.saveBudgets();
            }
        });
    }

    showBudgetAlert(category, percentage, type) {
        const messages = {
            warning: `⚠️ Внимание! Бюджет "${category}" использован на ${percentage.toFixed(1)}%`,
            danger: `🚨 Превышение! Бюджет "${category}" превышен на ${(percentage - 100).toFixed(1)}%`
        };

        window.authManager.showMessage(messages[type], type);
    }

    addTransaction(type) {
        const formId = type === 'income' ? 'incomeForm' : 'expenseForm';
        let description = document.getElementById(`${type}Description`).value.trim();
        const amount = parseFloat(document.getElementById(`${type}Amount`).value);
        let category = document.getElementById(`${type}Category`).value;
        const date = document.getElementById(`${type}Date`).value;

        try {
            if (!description || !amount || !date) {
                throw new Error('Пожалуйста, заполните все поля');
            }

            if (category === 'другое' || !category) {
                const suggestedCategory = this.suggestCategory(description);
                if (suggestedCategory !== 'другое') {
                    category = suggestedCategory;
                    document.getElementById(`${type}Category`).value = category;
                    window.authManager.showMessage(`Категория автоматически определена: ${suggestedCategory}`, 'info');
                }
            }

            const transaction = {
                id: Date.now(),
                type: type,
                description: description,
                amount: amount,
                category: category,
                date: date,
                createdAt: new Date().toISOString()
            };

            this.validateTransaction(transaction);

            this.transactions.unshift(transaction);
            this.saveUserData();
            this.renderTransactions();
            this.updateStats();
            this.resetForm(formId);

            if (type === 'expense') {
                setTimeout(() => this.checkBudgetAlerts(), 100);
            }

            window.authManager.showMessage(
                type === 'income' ? '✅ Доход добавлен!' : '✅ Расход добавлен!',
                'success'
            );

        } catch (error) {
            console.error('Transaction validation error:', error);
            window.authManager.showMessage(`Ошибка: ${error.message}`, 'error');
        }
    }

    deleteTransaction(id) {
        try {
            this.transactions = this.transactions.filter(transaction => transaction.id !== id);
            this.saveUserData();
            this.renderTransactions();
            this.updateStats();
            this.checkBudgetAlerts();
            window.authManager.showMessage('Операция удалена', 'info');
        } catch (error) {
            console.error('Delete transaction error:', error);
            window.authManager.showMessage('Ошибка при удалении операции', 'error');
        }
    }

    clearAllTransactions() {
        if (confirm('Вы уверены, что хотите удалить все операции?')) {
            this.transactions = [];
            this.saveUserData();
            this.renderTransactions();
            this.updateStats();
            window.authManager.showMessage('Все операции очищены', 'info');
        }
    }

    resetForm(formId) {
        document.getElementById(formId).reset();
        const today = new Date().toISOString().split('T')[0];
        if (formId === 'incomeForm') {
            document.getElementById('incomeDate').value = today;
        } else {
            document.getElementById('expenseDate').value = today;
        }
    }

    getFilteredTransactions() {
        const typeFilter = document.getElementById('filterType').value;
        const categoryFilter = document.getElementById('filterCategory').value;
        const dateFilter = document.getElementById('filterDate').value;
        const customDate = document.getElementById('filterCustomDate').value;

        let filtered = [...this.transactions]; // Создаем копию массива

        // Сначала применяем поиск по описанию
        if (this.currentSearch) {
            filtered = filtered.filter(transaction =>
                transaction.description.toLowerCase().includes(this.currentSearch)
            );
        }

        // Затем применяем остальные фильтры
        if (typeFilter !== 'all') {
            filtered = filtered.filter(transaction => transaction.type === typeFilter);
        }

        if (categoryFilter !== 'all') {
            filtered = filtered.filter(transaction => transaction.category === categoryFilter);
        }

        if (dateFilter !== 'all') {
            const now = new Date();
            filtered = filtered.filter(transaction => {
                const transactionDate = new Date(transaction.date);
                switch (dateFilter) {
                    case 'today':
                        return this.isSameDay(transactionDate, now);
                    case 'yesterday':
                        const yesterday = new Date(now);
                        yesterday.setDate(yesterday.getDate() - 1);
                        return this.isSameDay(transactionDate, yesterday);
                    case 'week':
                        const startOfWeek = new Date(now);
                        startOfWeek.setDate(now.getDate() - now.getDay());
                        startOfWeek.setHours(0, 0, 0, 0);
                        return transactionDate >= startOfWeek;
                    case 'month':
                        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
                        return transactionDate >= startOfMonth;
                    case 'year':
                        const startOfYear = new Date(now.getFullYear(), 0, 1);
                        return transactionDate >= startOfYear;
                    case 'custom':
                        if (customDate) {
                            return transaction.date === customDate;
                        }
                        return true;
                    default:
                        return true;
                }
            });
        }

        return filtered;
    }

    isSameDay(date1, date2) {
        return date1.getFullYear() === date2.getFullYear() &&
            date1.getMonth() === date2.getMonth() &&
            date1.getDate() === date2.getDate();
    }

    renderTransactions() {
        const container = document.getElementById('transactionsContainer');
        const filteredTransactions = this.getFilteredTransactions();

        if (filteredTransactions.length === 0) {
            const searchMessage = this.currentSearch ?
                `Операции по запросу "${this.currentSearch}" не найдены` :
                'Операций пока нет';
            container.innerHTML = `<p class="no-transactions">${searchMessage}</p>`;
            return;
        }

        container.innerHTML = filteredTransactions.map(transaction => {
            let description = this.escapeHtml(transaction.description);

            if (this.currentSearch) {
                const regex = new RegExp(`(${this.escapeRegex(this.currentSearch)})`, 'gi');
                description = description.replace(regex, '<mark class="search-highlight">$1</mark>');
            }

            return `
                <div class="transaction-item ${transaction.type}">
                    <div class="transaction-info">
                        <div class="transaction-description">${description}</div>
                        <div class="transaction-meta">
                            <span class="transaction-category" data-category="${transaction.category}">
                                ${transaction.category}
                            </span>
                            <span class="transaction-date">${this.formatDate(transaction.date)}</span>
                            <span class="transaction-type">${transaction.type === 'income' ? '💰 Доход' : '💸 Расход'}</span>
                        </div>
                    </div>
                    <div class="transaction-amount ${transaction.type}">
                        ${transaction.type === 'income' ? '+' : '-'}${transaction.amount.toFixed(2)} TJS
                    </div>
                    <button class="delete-btn" onclick="window.financeTracker.deleteTransaction(${transaction.id})">
                        Удалить
                    </button>
                </div>
            `;
        }).join('');
    }

    updateStats() {
        const filteredTransactions = this.getFilteredTransactions();

        const totalIncome = filteredTransactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);

        const totalExpense = filteredTransactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);

        const totalBalance = totalIncome - totalExpense;

        document.getElementById('totalIncome').textContent = `${totalIncome.toFixed(2)} TJS`;
        document.getElementById('totalExpense').textContent = `${totalExpense.toFixed(2)} TJS`;
        document.getElementById('totalBalance').textContent = `${totalBalance.toFixed(2)} TJS`;

        const totalElement = document.getElementById('totalBalance');
        if (totalBalance > 0) {
            totalElement.style.color = '#059669';
        } else if (totalBalance < 0) {
            totalElement.style.color = '#dc2626';
        } else {
            totalElement.style.color = '#1a1a1a';
        }
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('ru-RU');
    }

    escapeHtml(unsafe) {
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    escapeRegex(string) {
        return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    suggestCategory(description) {
        const desc = description.toLowerCase();

        const categoryKeywords = {
            'еда': ['магазин', 'супермаркет', 'продукты', 'еда', 'обед', 'ужин', 'завтрак', 'кафе', 'ресторан', 'кофе', 'еда', 'продуктовый'],
            'транспорт': ['такси', 'метро', 'автобус', 'транспорт', 'бензин', 'заправка', 'парковка', 'проезд', 'транспорт'],
            'развлечения': ['кино', 'театр', 'концерт', 'развлечения', 'игра', 'хобби', 'отдых', 'отпуск', 'путешествие'],
            'покупки': ['одежда', 'обувь', 'техника', 'покупка', 'магазин', 'интернет', 'онлайн', 'заказ'],
            'здоровье': ['аптека', 'врач', 'больница', 'лекарство', 'здоровье', 'спорт', 'тренажер', 'фитнес'],
            'зарплата': ['зарплата', 'аванс', 'оклад', 'доход'],
            'фриланс': ['фриланс', 'проект', 'заказ', 'услуга'],
            'инвестиции': ['инвестиция', 'акции', 'дивиденды', 'вклад'],
            'подарок': ['подарок', 'сюрприз', 'поздравление']
        };

        for (const [category, keywords] of Object.entries(categoryKeywords)) {
            if (keywords.some(keyword => desc.includes(keyword))) {
                return category;
            }
        }

        return 'другое';
    }

    attachEventListeners() {
        document.getElementById('incomeForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTransaction('income');
        });

        document.getElementById('expenseForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTransaction('expense');
        });

        document.getElementById('addTemplateForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTemplate();
        });

        document.getElementById('addRecurringForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addRecurringPayment();
        });

        document.getElementById('filterType').addEventListener('change', () => {
            this.renderTransactions();
            this.updateStats();
        });

        document.getElementById('filterCategory').addEventListener('change', () => {
            this.renderTransactions();
            this.updateStats();
        });

        document.getElementById('filterDate').addEventListener('change', (e) => {
            if (e.target.value === 'custom') {
                document.getElementById('customDateFilter').style.display = 'flex';
            } else {
                document.getElementById('customDateFilter').style.display = 'none';
            }
            this.renderTransactions();
            this.updateStats();
        });

        document.getElementById('filterCustomDate').addEventListener('change', () => {
            this.renderTransactions();
            this.updateStats();
        });

        document.getElementById('clearAll').addEventListener('click', () => {
            if (confirm('Вы уверены, что хотите удалить все операции?')) {
                this.clearAllTransactions();
            }
        });
        // Обработчик для вкладки анализа
        const analysisTabBtn = document.querySelector('.tab-btn[data-tab="analysis"]');
        if (analysisTabBtn) {
            analysisTabBtn.addEventListener('click', () => {
                this.updateWeekdayAnalysis();
                this.updateExpenseCategoriesCheckboxes();
                this.checkUpcomingPayments();
            });
        }
    }

    addTemplate() {
        const description = document.getElementById('templateDescription').value.trim();
        const amount = parseFloat(document.getElementById('templateAmount').value);
        const type = document.getElementById('templateType').value;
        const category = document.getElementById('templateCategory').value;

        if (!description || !amount) {
            window.authManager.showMessage('Заполните описание и сумму', 'error');
            return;
        }

        const template = {
            id: Date.now(),
            description,
            amount,
            type,
            category,
            createdAt: new Date().toISOString()
        };

        this.templates.unshift(template);
        this.saveTemplates();
        this.updateTemplates();
        document.getElementById('addTemplateForm').reset();
        window.authManager.showMessage('Шаблон добавлен', 'success');
    }

    useTemplate(templateId) {
        const template = this.templates.find(t => t.id === templateId);
        if (!template) return;

        if (template.type === 'income') {
            document.getElementById('incomeDescription').value = template.description;
            document.getElementById('incomeAmount').value = template.amount;
            document.getElementById('incomeCategory').value = template.category;
            document.querySelector('.tab-btn[data-tab="income"]').click();
        } else {
            document.getElementById('expenseDescription').value = template.description;
            document.getElementById('expenseAmount').value = template.amount;
            document.getElementById('expenseCategory').value = template.category;
            document.querySelector('.tab-btn[data-tab="expense"]').click();
        }

        window.authManager.showMessage('Шаблон применен', 'success');
    }

    deleteTemplate(templateId) {
        if (confirm('Удалить этот шаблон?')) {
            this.templates = this.templates.filter(t => t.id !== templateId);
            this.saveTemplates();
            this.updateTemplates();
            window.authManager.showMessage('Шаблон удален', 'info');
        }
    }

    updateTemplates() {
        const templatesGrid = document.getElementById('templatesGrid');
        if (!templatesGrid) return;

        templatesGrid.innerHTML = '';

        if (this.templates.length === 0) {
            templatesGrid.innerHTML = '<p style="text-align: center; color: #666; grid-column: 1/-1;">Шаблонов пока нет</p>';
            return;
        }

        this.templates.forEach(template => {
            const templateElement = document.createElement('div');
            templateElement.className = 'template-item';
            templateElement.innerHTML = `
                <div class="template-info">
                    <h5>${this.escapeHtml(template.description)}</h5>
                    <div class="template-meta">${template.category} • ${template.type === 'income' ? 'Доход' : 'Расход'}</div>
                </div>
                <div class="template-actions">
                    <div class="template-amount ${template.type}">${template.amount} TJS</div>
                    <button class="template-use-btn" onclick="window.financeTracker.useTemplate(${template.id})">Исп.</button>
                    <button class="template-delete-btn" onclick="window.financeTracker.deleteTemplate(${template.id})">✕</button>
                </div>
            `;
            templatesGrid.appendChild(templateElement);
        });
    }

    addRecurringPayment() {
        const description = document.getElementById('recurringDescription').value.trim();
        const amount = parseFloat(document.getElementById('recurringAmount').value);
        const type = document.getElementById('recurringType').value;
        const category = document.getElementById('recurringCategory').value;
        const frequency = document.getElementById('recurringFrequency').value;
        const startDate = document.getElementById('recurringStartDate').value;

        if (!description || !amount || !startDate) {
            window.authManager.showMessage('Заполните все поля', 'error');
            return;
        }

        const recurringPayment = {
            id: Date.now(),
            description,
            amount,
            type,
            category,
            frequency,
            startDate,
            lastProcessed: null,
            createdAt: new Date().toISOString()
        };

        this.recurringPayments.unshift(recurringPayment);
        this.saveRecurringPayments();
        this.updateRecurringPayments();
        document.getElementById('addRecurringForm').reset();
        document.getElementById('recurringStartDate').value = new Date().toISOString().split('T')[0];
        window.authManager.showMessage('Повторяющийся платеж добавлен', 'success');
    }

    deleteRecurringPayment(paymentId) {
        if (confirm('Удалить этот повторяющийся платеж?')) {
            this.recurringPayments = this.recurringPayments.filter(p => p.id !== paymentId);
            this.saveRecurringPayments();
            this.updateRecurringPayments();
            window.authManager.showMessage('Повторяющийся платеж удален', 'info');
        }
    }

    updateRecurringPayments() {
        const recurringList = document.getElementById('recurringList');
        if (!recurringList) return;

        recurringList.innerHTML = '';

        if (this.recurringPayments.length === 0) {
            recurringList.innerHTML = '<p style="text-align: center; color: #666;">Повторяющихся платежей пока нет</p>';
            return;
        }

        this.recurringPayments.forEach(payment => {
            const frequencyText = {
                daily: 'Ежедневно',
                weekly: 'Еженедельно',
                monthly: 'Ежемесячно',
                yearly: 'Ежегодно'
            }[payment.frequency];

            const paymentElement = document.createElement('div');
            paymentElement.className = 'recurring-item';
            paymentElement.innerHTML = `
                <div class="recurring-info">
                    <h5>${this.escapeHtml(payment.description)}</h5>
                    <div class="recurring-meta">
                        ${payment.category} • ${payment.type === 'income' ? 'Доход' : 'Расход'} •
                        <span class="recurring-frequency">${frequencyText}</span>
                    </div>
                </div>
                <div class="recurring-actions">
                    <div class="template-amount ${payment.type}">${payment.amount} TJS</div>
                    <button class="recurring-delete-btn" onclick="window.financeTracker.deleteRecurringPayment(${payment.id})">✕</button>
                </div>
            `;
            recurringList.appendChild(paymentElement);
        });
    }

    processRecurringPayments() {
        const today = new Date().toISOString().split('T')[0];

        this.recurringPayments.forEach(payment => {
            const shouldProcess = this.shouldProcessPayment(payment, today);
            if (shouldProcess) {
                this.createTransactionFromRecurring(payment, today);
                payment.lastProcessed = today;
            }
        });

        this.saveRecurringPayments();
        this.saveUserData();
    }

    shouldProcessPayment(payment, today) {
        if (payment.lastProcessed === today) return false;

        const startDate = new Date(payment.startDate);
        const currentDate = new Date(today);
        const lastProcessed = payment.lastProcessed ? new Date(payment.lastProcessed) : null;

        if (currentDate < startDate) return false;

        switch (payment.frequency) {
            case 'daily':
                return !lastProcessed || this.getDaysDifference(lastProcessed, currentDate) >= 1;
            case 'weekly':
                return !lastProcessed || this.getDaysDifference(lastProcessed, currentDate) >= 7;
            case 'monthly':
                return !lastProcessed || this.getMonthsDifference(lastProcessed, currentDate) >= 1;
            case 'yearly':
                return !lastProcessed || this.getYearsDifference(lastProcessed, currentDate) >= 1;
            default:
                return false;
        }
    }

    getDaysDifference(date1, date2) {
        return Math.floor((date2 - date1) / (1000 * 60 * 60 * 24));
    }

    getMonthsDifference(date1, date2) {
        return (date2.getFullYear() - date1.getFullYear()) * 12 + (date2.getMonth() - date1.getMonth());
    }

    getYearsDifference(date1, date2) {
        return date2.getFullYear() - date1.getFullYear();
    }

    createTransactionFromRecurring(payment, date) {
        const transaction = {
            id: Date.now(),
            type: payment.type,
            description: `${payment.description} (авто)`,
            amount: payment.amount,
            category: payment.category,
            date: date,
            createdAt: new Date().toISOString(),
            recurringId: payment.id
        };

        this.transactions.unshift(transaction);
        this.renderTransactions();
        this.updateStats();
        window.authManager.showMessage(`Создана операция: ${payment.description}`, 'success');
    }

    getSpentForCategory(category) {
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        return this.transactions
            .filter(t => t.type === 'expense' &&
                t.category === category &&
                new Date(t.date).getMonth() === currentMonth &&
                new Date(t.date).getFullYear() === currentYear)
            .reduce((sum, t) => sum + t.amount, 0);
    }

    initTabs() {
        const tabBtns = document.querySelectorAll('.tab-btn');
        const tabPanes = document.querySelectorAll('.tab-pane');

        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const tabName = btn.getAttribute('data-tab');
                tabBtns.forEach(b => b.classList.remove('active'));
                tabPanes.forEach(p => p.classList.remove('active'));
                btn.classList.add('active');
                document.getElementById(`${tabName}Tab`).classList.add('active');

                if (tabName === 'templates') {
                    this.updateTemplates();
                } else if (tabName === 'recurring') {
                    this.updateRecurringPayments();
                }
            });
        });
    }

        // В класс FinanceTracker добавить метод:
updateRemindersBadge() {
    const badge = document.getElementById('remindersBadge');
    if (!badge) return;

    const today = new Date();
    let upcomingCount = 0;

    this.recurringPayments.forEach(payment => {
        const nextDate = this.getNextPaymentDate(payment);
        if (nextDate) {
            const daysUntil = Math.floor((nextDate - today) / (1000 * 60 * 60 * 24));
            if (daysUntil >= 0 && daysUntil <= 3) { // Ближайшие 3 дня
                upcomingCount++;
            }
        }
    });

    if (upcomingCount > 0) {
        badge.textContent = upcomingCount > 9 ? '9+' : upcomingCount.toString();
        badge.style.display = 'inline-block';
    } else {
        badge.style.display = 'none';
    }
}

// Вызывать этот метод при добавлении/удалении повторяющихся платежей
// и при инициализации

    initAnalytics() {
        this.initAnalyticsTabs();
        this.initExport();
        this.initComparison();
        this.initBudgets();

        // Убрана обработка кнопки аналитики (она теперь только в меню)
    }

    initAnalyticsTabs() {
        const tabs = document.querySelectorAll('.analytics-tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const tabName = tab.getAttribute('data-tab');
                tabs.forEach(t => t.classList.remove('active'));
                document.querySelectorAll('.analytics-tab-content').forEach(c => c.classList.remove('active'));
                tab.classList.add('active');
                document.getElementById(`${tabName}Tab`).classList.add('active');

                if (tabName === 'charts') {
                    this.updateCharts();
                } else if (tabName === 'comparison') {
                    this.updateComparison();
                } else if (tabName === 'budgets') {
                    this.updateBudgets();
                }
            });
        });
    }

    showAnalytics() {
        this.updateCharts();
        this.updateExportPreview();
        this.updateBudgets();
    }

    hideAnalytics() {
    // Чистим графики при скрытии аналитики для экономии памяти
    if (this.categoryChart) {
        this.categoryChart.destroy();
        this.categoryChart = null;
    }
    if (this.trendChart) {
        this.trendChart.destroy();
        this.trendChart = null;
    }
    if (this.monthlyChart) {
        this.monthlyChart.destroy();
        this.monthlyChart = null;
    }
    if (this.weekdayChart) {
        this.weekdayChart.destroy();
        this.weekdayChart = null;
    }
}

    initCharts() {
        // Инициализация будет происходить при первом обновлении графиков
    }

    updateCharts() {
        this.updateCategoryChart();
        this.updateTrendChart();
        this.updateMonthlyChart();
    }

    updateCategoryChart() {
        const ctx = document.getElementById('categoryChart');
        if (!ctx) return;

        if (this.categoryChart) {
            this.categoryChart.destroy();
        }

        const expensesByCategory = this.getExpensesByCategory();
        const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3'];

        this.categoryChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(expensesByCategory),
                datasets: [{
                    data: Object.values(expensesByCategory),
                    backgroundColor: colors,
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { position: 'bottom' }
                }
            }
        });
    }

    updateTrendChart() {
        const ctx = document.getElementById('trendChart');
        if (!ctx) return;

        if (this.trendChart) {
            this.trendChart.destroy();
        }

        const { incomeData, expenseData, labels } = this.getTrendData();

        this.trendChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Доходы',
                        data: incomeData,
                        borderColor: '#059669',
                        backgroundColor: 'rgba(5, 150, 105, 0.1)',
                        tension: 0.4,
                        fill: true
                    },
                    {
                        label: 'Расходы',
                        data: expenseData,
                        borderColor: '#dc2626',
                        backgroundColor: 'rgba(220, 38, 38, 0.1)',
                        tension: 0.4,
                        fill: true
                    }
                ]
            },
            options: {
                responsive: true,
                plugins: { legend: { position: 'top' } },
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });
    }

    updateMonthlyChart() {
        const ctx = document.getElementById('monthlyChart');
        if (!ctx) return;

        if (this.monthlyChart) {
            this.monthlyChart.destroy();
        }

        const monthlyData = this.getMonthlyData();

        this.monthlyChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: monthlyData.labels,
                datasets: [
                    {
                        label: 'Доходы',
                        data: monthlyData.income,
                        backgroundColor: 'rgba(5, 150, 105, 0.8)'
                    },
                    {
                        label: 'Расходы',
                        data: monthlyData.expense,
                        backgroundColor: 'rgba(220, 38, 38, 0.8)'
                    }
                ]
            },
            options: {
                responsive: true,
                plugins: { legend: { position: 'top' } },
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });
    }

    getExpensesByCategory() {
        const expenses = this.transactions.filter(t => t.type === 'expense');
        const categories = {};
        expenses.forEach(transaction => {
            categories[transaction.category] = (categories[transaction.category] || 0) + transaction.amount;
        });
        return categories;
    }

    getTrendData() {
        const days = 30;
        const incomeData = new Array(days).fill(0);
        const expenseData = new Array(days).fill(0);
        const labels = [];

        const today = new Date();
        for (let i = days - 1; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            labels.push(date.getDate() + '.' + (date.getMonth() + 1));

            const dateStr = date.toISOString().split('T')[0];
            this.transactions.filter(t => t.date === dateStr).forEach(transaction => {
                if (transaction.type === 'income') {
                    incomeData[days - 1 - i] += transaction.amount;
                } else {
                    expenseData[days - 1 - i] += transaction.amount;
                }
            });
        }

        return { incomeData, expenseData, labels };
    }

    getMonthlyData() {
        const monthlyIncome = new Array(12).fill(0);
        const monthlyExpense = new Array(12).fill(0);
        const labels = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];

        this.transactions.forEach(transaction => {
            const date = new Date(transaction.date);
            const month = date.getMonth();
            if (transaction.type === 'income') {
                monthlyIncome[month] += transaction.amount;
            } else {
                monthlyExpense[month] += transaction.amount;
            }
        });

        return { income: monthlyIncome, expense: monthlyExpense, labels };
    }

    initExport() {
        document.getElementById('exportCSV').addEventListener('click', () => {
            this.exportToCSV();
        });

        document.getElementById('exportExcel').addEventListener('click', () => {
            this.exportToExcel();
        });

        document.getElementById('printReport').addEventListener('click', () => {
            this.printReport();
        });
    }

    updateExportPreview() {
        const preview = document.getElementById('dataPreview');
        if (!preview) return;

        const recentTransactions = this.transactions.slice(0, 10);
        let html = '<table style="width: 100%; border-collapse: collapse;">';
        html += '<tr style="background: #f5f5f5;"><th>Дата</th><th>Описание</th><th>Категория</th><th>Сумма</th><th>Тип</th></tr>';

        recentTransactions.forEach(transaction => {
            html += `
                <tr style="border-bottom: 1px solid #e0e0e0;">
                    <td style="padding: 8px;">${this.formatDate(transaction.date)}</td>
                    <td style="padding: 8px;">${transaction.description}</td>
                    <td style="padding: 8px;">${transaction.category}</td>
                    <td style="padding: 8px; color: ${transaction.type === 'income' ? '#059669' : '#dc2626'}">
                        ${transaction.amount.toFixed(2)} TJS
                    </td>
                    <td style="padding: 8px;">${transaction.type === 'income' ? 'Доход' : 'Расход'}</td>
                </tr>
            `;
        });

        html += '</table>';
        preview.innerHTML = html;
    }

    exportToCSV() {
        let csv = 'Дата,Описание,Категория,Сумма,Тип\n';
        this.transactions.forEach(transaction => {
            csv += `"${this.formatDate(transaction.date)}","${transaction.description}","${transaction.category}",${transaction.amount},"${transaction.type}"\n`;
        });

        this.downloadFile(csv, 'financial_data.csv', 'text/csv');
        window.authManager.showMessage('Данные экспортированы в CSV', 'success');
    }

    exportToExcel() {
        let html = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Финансовый отчет</title>
                <style>
                    body { font-family: Arial; margin: 20px; }
                    table { border-collapse: collapse; width: 100%; }
                    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                    th { background-color: #f2f2f2; }
                </style>
            </head>
            <body>
                <h1>Финансовый отчет</h1>
                <table>
                    <tr><th>Дата</th><th>Описание</th><th>Категория</th><th>Сумма (TJS)</th><th>Тип</th></tr>
        `;

        this.transactions.forEach(transaction => {
            html += `
                <tr>
                    <td>${this.formatDate(transaction.date)}</td>
                    <td>${transaction.description}</td>
                    <td>${transaction.category}</td>
                    <td>${transaction.amount.toFixed(2)}</td>
                    <td>${transaction.type === 'income' ? 'Доход' : 'Расход'}</td>
                </tr>
            `;
        });

        html += '</table></body></html>';
        this.downloadFile(html, 'financial_report.html', 'text/html');
        window.authManager.showMessage('Отчет экспортирован в HTML', 'success');
    }

    printReport() {
        const printWindow = window.open('', '_blank');

        // Получаем данные ДО записи в окно
        const totalIncome = this.getTotalIncome();
        const totalExpense = this.getTotalExpense();
        const totalBalance = totalIncome - totalExpense;

        let transactionsHTML = '';
        this.transactions.forEach(transaction => {
            transactionsHTML += `
                <tr>
                    <td>${this.formatDate(transaction.date)}</td>
                    <td>${transaction.description}</td>
                    <td>${transaction.category}</td>
                    <td>${transaction.amount.toFixed(2)}</td>
                    <td>${transaction.type === 'income' ? 'Доход' : 'Расход'}</td>
                </tr>
            `;
        });

        const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Печать отчета</title>
                <style>
                    body { font-family: Arial; margin: 20px; }
                    h1 { color: #333; }
                    .stats { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; margin: 20px 0; }
                    .stat { background: #f5f5f5; padding: 15px; border-radius: 8px; text-align: center; }
                    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
                    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                    th { background-color: #f2f2f2; }
                </style>
            </head>
            <body>
                <h1>Финансовый отчет</h1>
                <div class="stats">
                    <div class="stat"><strong>Доходы:</strong><br>${totalIncome.toFixed(2)} TJS</div>
                    <div class="stat"><strong>Расходы:</strong><br>${totalExpense.toFixed(2)} TJS</div>
                    <div class="stat"><strong>Итог:</strong><br>${totalBalance.toFixed(2)} TJS</div>
            </div>
            <table>
                <tr><th>Дата</th><th>Описание</th><th>Категория</th><th>Сумма</th><th>Тип</th></tr>
                ${transactionsHTML}
            </table>
        </body>
        </html>
    `;

        printWindow.document.write(htmlContent);
        printWindow.document.close();
        printWindow.print();
    }

    downloadFile(content, filename, type) {
        const blob = new Blob([content], { type });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
        URL.revokeObjectURL(url);
    }

    getTotalIncome() {
        return this.transactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);
    }

    getTotalExpense() {
        return this.transactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);
    }

    initComparison() {
        const compareBtn = document.getElementById('comparePeriods');
        if (compareBtn) {
            compareBtn.addEventListener('click', () => {
                this.updateComparison();
            });
        }
    }

    initBudgets() {
        const addBudgetBtn = document.getElementById('addBudget');
        if (addBudgetBtn) {
            addBudgetBtn.addEventListener('click', () => {
                this.showAddBudgetModal();
            });
        }
        this.updateBudgets();
    }

    updateBudgets() {
        const budgetsList = document.getElementById('budgetsList');
        const progressContainer = document.getElementById('budgetProgress');

        if (!budgetsList || !progressContainer) return;

        budgetsList.innerHTML = '';
        progressContainer.innerHTML = '';

        if (this.budgets.length === 0) {
            budgetsList.innerHTML = '<p style="text-align: center; color: #666;">Бюджеты не настроены</p>';
            progressContainer.innerHTML = '<p style="text-align: center; color: #666;">Добавьте бюджеты для отслеживания</p>';
            return;
        }

        this.budgets.forEach((budget, index) => {
            const spent = this.getSpentForCategory(budget.category);
            const percentage = (spent / budget.amount) * 100;

            const budgetElement = document.createElement('div');
            budgetElement.className = 'budget-item';
            budgetElement.innerHTML = `
                <div class="budget-info">
                    <h4>${budget.category}</h4>
                    <div class="budget-amount">Лимит: ${budget.amount} TJS | Потрачено: ${spent.toFixed(2)} TJS</div>
                </div>
                <button class="delete-btn" onclick="window.financeTracker.deleteBudget(${index})">Удалить</button>
            `;
            budgetsList.appendChild(budgetElement);

            const progressElement = document.createElement('div');
            progressElement.className = 'progress-bar';
            progressElement.innerHTML = `
                <div class="progress-label">
                    <span>${budget.category}</span>
                    <span>${spent.toFixed(2)} / ${budget.amount} TJS (${Math.min(percentage, 100).toFixed(1)}%)</span>
                </div>
                <div class="progress-track">
                    <div class="progress-fill ${percentage < 80 ? 'good' : percentage < 100 ? 'warning' : 'danger'}"
                         style="width: ${Math.min(percentage, 100)}%"></div>
                </div>
            `;
            progressContainer.appendChild(progressElement);
        });
    }

    showAddBudgetModal() {
        const categories = ['еда', 'транспорт', 'развлечения', 'покупки', 'здоровье', 'другое'];
        const usedCategories = this.budgets.map(b => b.category);
        const availableCategories = categories.filter(cat => !usedCategories.includes(cat));

        if (availableCategories.length === 0) {
            window.authManager.showMessage('Все категории уже имеют бюджет', 'info');
            return;
        }

        const category = prompt('Выберите категорию для бюджета:\n' + availableCategories.join(', '));
        if (!category || !availableCategories.includes(category)) {
            return;
        }

        const amount = parseFloat(prompt('Введите лимит бюджета (TJS):'));
        if (!amount || amount <= 0) {
            return;
        }

        this.budgets.push({
            category: category,
            amount: amount,
            createdAt: new Date().toISOString()
        });

        this.saveBudgets();
        this.updateBudgets();
        window.authManager.showMessage('Бюджет добавлен', 'success');
    }

    deleteBudget(index) {
        if (confirm('Удалить этот бюджет?')) {
            this.budgets.splice(index, 1);
            this.saveBudgets();
            this.updateBudgets();
            window.authManager.showMessage('Бюджет удален', 'info');
        }
    }

    updateComparison() {
        window.authManager.showMessage('Функция сравнения в разработке', 'info');
    }

    destroy() {
    // Уничтожаем все графики
    if (this.categoryChart) {
        this.categoryChart.destroy();
        this.categoryChart = null;
    }
    if (this.trendChart) {
        this.trendChart.destroy();
        this.trendChart = null;
    }
    if (this.monthlyChart) {
        this.monthlyChart.destroy();
        this.monthlyChart = null;
    }
    if (this.weekdayChart) {
        this.weekdayChart.destroy();
        this.weekdayChart = null;
    }
    if (this.comparisonChart) {
        this.comparisonChart.destroy();
        this.comparisonChart = null;
    }
}
}

class BackupManager {
    constructor(tracker) {
        this.tracker = tracker;
        this.backupHistory = this.loadBackupHistory();
    }

    exportData() {
        const data = {
            transactions: this.tracker.transactions,
            templates: this.tracker.templates,
            budgets: this.tracker.budgets,
            recurringPayments: this.tracker.recurringPayments,
            exportDate: new Date().toISOString(),
            version: '1.1',
            user: this.tracker.username,
            totalRecords: {
                transactions: this.tracker.transactions.length,
                templates: this.tracker.templates.length,
                budgets: this.tracker.budgets.length,
                recurring: this.tracker.recurringPayments.length
            }
        };

        return JSON.stringify(data, null, 2);
    }

    importData(jsonData) {
        try {
            const data = JSON.parse(jsonData);

            if (!this.validateImportData(data)) {
                throw new Error('Некорректный формат файла или версия не поддерживается');
            }

            this.createBackup('pre_import');

            const totalRecords = (data.transactions?.length || 0) +
                (data.templates?.length || 0) +
                (data.budgets?.length || 0) +
                (data.recurringPayments?.length || 0);

            if (totalRecords > 50) {
                const confirmed = confirm(
                    `Будет импортировано ${totalRecords} записей. Продолжить?`
                );
                if (!confirmed) return false;
            }

            if (data.transactions) {
                this.tracker.transactions = data.transactions.filter(t =>
                    this.tracker.validateStoredTransaction(t)
                );
            }

            if (data.templates) {
                this.tracker.templates = data.templates.filter(t =>
                    this.tracker.validateStoredTemplate(t)
                );
            }

            if (data.budgets) {
                this.tracker.budgets = data.budgets.filter(b =>
                    this.tracker.validateStoredBudget(b)
                );
            }

            if (data.recurringPayments) {
                this.tracker.recurringPayments = data.recurringPayments.filter(p =>
                    this.tracker.validateStoredRecurringPayment(p)
                );
            }

            this.tracker.saveUserData();
            this.tracker.saveTemplates();
            this.tracker.saveBudgets();
            this.tracker.saveRecurringPayments();

            this.tracker.renderTransactions();
            this.tracker.updateStats();
            this.tracker.updateTemplates();
            this.tracker.updateRecurringPayments();
            this.tracker.checkBudgetAlerts();

            this.saveToBackupHistory('import', totalRecords);

            return true;

        } catch (error) {
            console.error('Import error:', error);
            this.restoreBackup();
            return false;
        }
    }

    validateImportData(data) {
        if (!data || typeof data !== 'object') return false;
        if (data.version !== '1.1') return false;
        if (!data.exportDate) return false;

        const hasData = data.transactions || data.templates || data.budgets || data.recurringPayments;
        return hasData;
    }

    createBackup(reason = 'manual') {
        const backup = {
            transactions: [...this.tracker.transactions],
            templates: [...this.tracker.templates],
            budgets: [...this.tracker.budgets],
            recurringPayments: [...this.tracker.recurringPayments],
            backupDate: new Date().toISOString(),
            reason: reason,
            user: this.tracker.username
        };

        localStorage.setItem(`backup_${this.tracker.username}`, JSON.stringify(backup));
        this.saveToBackupHistory('backup', null, reason);
    }

    restoreBackup() {
        try {
            const backupData = localStorage.getItem(`backup_${this.tracker.username}`);
            if (!backupData) {
                throw new Error('Резервная копия не найдена');
            }

            const backup = JSON.parse(backupData);

            if (!this.validateImportData(backup)) {
                throw new Error('Некорректная резервная копия');
            }

            this.tracker.transactions = backup.transactions || [];
            this.tracker.templates = backup.templates || [];
            this.tracker.budgets = backup.budgets || [];
            this.tracker.recurringPayments = backup.recurringPayments || [];

            this.tracker.saveUserData();
            this.tracker.saveTemplates();
            this.tracker.saveBudgets();
            this.tracker.saveRecurringPayments();

            this.tracker.renderTransactions();
            this.tracker.updateStats();
            this.tracker.updateTemplates();
            this.tracker.updateRecurringPayments();

            this.saveToBackupHistory('restore', null, 'system_restore');

            return true;

        } catch (error) {
            console.error('Restore error:', error);
            return false;
        }
    }

    downloadBackup() {
        try {
            const data = this.exportData();
            const blob = new Blob([data], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');

            const timestamp = new Date().toISOString().split('T')[0];
            link.href = url;
            link.download = `finance_backup_${this.tracker.username}_${timestamp}.json`;
            link.click();

            URL.revokeObjectURL(url);
            this.saveToBackupHistory('download', null, 'manual');

            return true;
        } catch (error) {
            console.error('Download backup error:', error);
            return false;
        }
    }

    autoBackup() {
        const lastBackup = localStorage.getItem(`last_auto_backup_${this.tracker.username}`);
        const today = new Date().toISOString().split('T')[0];

        if (lastBackup !== today) {
            this.createBackup('auto_daily');
            localStorage.setItem(`last_auto_backup_${this.tracker.username}`, today);
        }
    }

    loadBackupHistory() {
        return JSON.parse(localStorage.getItem(`backup_history_${this.tracker.username}`)) || [];
    }

    saveToBackupHistory(action, recordsCount = null, reason = 'manual') {
        const historyItem = {
            action: action,
            timestamp: new Date().toISOString(),
            recordsCount: recordsCount,
            reason: reason,
            user: this.tracker.username
        };

        this.backupHistory.unshift(historyItem);
        this.backupHistory = this.backupHistory.slice(0, 50);

        localStorage.setItem(
            `backup_history_${this.tracker.username}`,
            JSON.stringify(this.backupHistory)
        );
    }

    setupBackupUI() {
        const exportTab = document.getElementById('exportTab');
        if (!exportTab) return;

        const oldBackupSection = exportTab.querySelector('.backup-section');
            if (oldBackupSection) {
                oldBackupSection.remove();
            }

        const backupSection = document.createElement('div');
        backupSection.className = 'backup-section';
        backupSection.innerHTML = `
            <div class="section-header">
                <h3>💾 Управление резервными копиями</h3>
                <p>Защитите свои данные от потери</p>
            </div>

            <div class="export-options">
                <div class="export-card">
                    <h4>📥 Создать бэкап</h4>
                    <p>Скачайте полную резервную копию всех данных</p>
                    <button id="downloadBackup" class="export-btn">Скачать бэкап</button>
                    <button id="createBackup" class="export-btn secondary">Создать локальную копию</button>
                </div>

                <div class="export-card">
                    <h4>📤 Восстановление</h4>
                    <p>Восстановите данные из файла</p>
                    <div class="file-input-group">
                        <input type="file" id="restoreFile" accept=".json" class="file-input">
                        <label for="restoreFile" class="file-label">Выберите файл</label>
                    </div>
                    <button id="restoreBackup" class="export-btn">Восстановить из файла</button>
                    <button id="restoreLocalBackup" class="export-btn secondary">Восстановить локальную копию</button>
                </div>

                <div class="export-card">
                    <h4>🔄 Автоматическое резервное копирование</h4>
                    <p>Автоматически создавать резервные копии</p>
                    <label class="switch">
                        <input type="checkbox" id="autoBackupToggle">
                        <span class="slider"></span>
                    </label>
                    <div id="backupStatus" class="backup-status"></div>
                </div>
            </div>

            <div class="backup-history">
                <h4>История операций</h4>
                <div id="backupHistoryList" class="history-list"></div>
            </div>
        `;

        const existingExport = exportTab.querySelector('.export-options');
        if (existingExport) {
            existingExport.parentNode.insertBefore(backupSection, existingExport.nextSibling);
        } else {
            exportTab.appendChild(backupSection);
        }

        this.initBackupEventListeners();
        this.updateBackupHistoryList();
        this.updateBackupStatus();
    }

    initBackupEventListeners() {
        document.getElementById('downloadBackup').addEventListener('click', () => {
            const success = this.downloadBackup();
            if (success) {
                window.authManager.showMessage('Резервная копия успешно скачана', 'success');
            } else {
                window.authManager.showMessage('Ошибка при создании резервной копии', 'error');
            }
        });

        document.getElementById('createBackup').addEventListener('click', () => {
            this.createBackup('manual');
            window.authManager.showMessage('Локальная резервная копия создана', 'success');
            this.updateBackupStatus();
        });

        document.getElementById('restoreBackup').addEventListener('click', () => {
            const fileInput = document.getElementById('restoreFile');
            const file = fileInput.files[0];

            if (!file) {
                window.authManager.showMessage('Выберите файл для восстановления', 'error');
                return;
            }

            const reader = new FileReader();
            reader.onload = (e) => {
                const success = this.importData(e.target.result);
                if (success) {
                    window.authManager.showMessage('Данные успешно восстановлены', 'success');
                    fileInput.value = '';
                    this.updateBackupHistoryList();
                } else {
                    window.authManager.showMessage('Ошибка при восстановлении данных', 'error');
                }
            };
            reader.onerror = () => {
                window.authManager.showMessage('Ошибка чтения файла', 'error');
            };
            reader.readAsText(file);
        });

        document.getElementById('restoreLocalBackup').addEventListener('click', () => {
            const confirmed = confirm(
                'Восстановить данные из последней локальной резервной копии? Текущие данные будут заменены.'
            );
            if (confirmed) {
                const success = this.restoreBackup();
                if (success) {
                    window.authManager.showMessage('Данные восстановлены из резервной копии', 'success');
                    this.updateBackupHistoryList();
                } else {
                    window.authManager.showMessage('Ошибка при восстановлении', 'error');
                }
            }
        });

        document.getElementById('autoBackupToggle').addEventListener('change', (e) => {
            localStorage.setItem(`auto_backup_${this.tracker.username}`, e.target.checked);
            this.updateBackupStatus();

            if (e.target.checked) {
                this.autoBackup();
                window.authManager.showMessage('Автоматическое резервное копирование включено', 'success');
            } else {
                window.authManager.showMessage('Автоматическое резервное копирование выключено', 'info');
            }
        });
    }

    updateBackupHistoryList() {
        const historyList = document.getElementById('backupHistoryList');
        if (!historyList) return;

        if (this.backupHistory.length === 0) {
            historyList.innerHTML = '<p class="no-history">История операций пуста</p>';
            return;
        }

        historyList.innerHTML = this.backupHistory.map(item => `
            <div class="history-item">
                <div class="history-icon">${this.getHistoryIcon(item.action)}</div>
                <div class="history-info">
                    <div class="history-action">${this.getActionText(item.action)}</div>
                    <div class="history-date">${new Date(item.timestamp).toLocaleString('ru-RU')}</div>
                    ${item.recordsCount ? `<div class="history-records">Записей: ${item.recordsCount}</div>` : ''}
                </div>
                <div class="history-reason">${item.reason}</div>
            </div>
        `).join('');
    }

    updateBackupStatus() {
        const statusElement = document.getElementById('backupStatus');
        const toggleElement = document.getElementById('autoBackupToggle');

        if (!statusElement || !toggleElement) return;

        const lastBackup = localStorage.getItem(`last_auto_backup_${this.tracker.username}`);
        const autoBackupEnabled = localStorage.getItem(`auto_backup_${this.tracker.username}`) === 'true';

        toggleElement.checked = autoBackupEnabled;

        let statusText = '';
        if (lastBackup) {
            statusText = `Последняя резервная копия: ${lastBackup}`;
        } else {
            statusText = 'Резервные копии не создавались';
        }

        statusElement.textContent = statusText;
    }

    getHistoryIcon(action) {
        const icons = {
            'backup': '💾',
            'restore': '🔄',
            'download': '📥',
            'import': '📤'
        };
        return icons[action] || '📝';
    }

    getActionText(action) {
        const texts = {
            'backup': 'Создание резервной копии',
            'restore': 'Восстановление данных',
            'download': 'Скачивание бэкапа',
            'import': 'Импорт данных'
        };
        return texts[action] || action;
    }
}

class NavigationManager {
    constructor() {
        this.initNavigation();
    }

    initNavigation() {
        // Выпадающее меню пользователя
        const userDropdown = document.querySelector('.user-dropdown');
        if (userDropdown) {
            const userTrigger = userDropdown.querySelector('.user-trigger');
            if (userTrigger) {
                userTrigger.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    userDropdown.classList.toggle('active');
                });
            }

            // Закрытие меню при клике вне его
            document.addEventListener('click', (e) => {
                if (!userDropdown.contains(e.target)) {
                    userDropdown.classList.remove('active');
                }
            });

            // Обработка выхода
            const logoutBtn = document.getElementById('logoutBtn');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    if (window.authManager) {
                        window.authManager.logout();
                    }
                });
            }
        }

        // Навигация по разделам
        document.querySelectorAll('.nav-link, .footer-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.getAttribute('data-section');
                this.showSection(section);
            });
        });

        // Кнопки "Назад"
        document.getElementById('backToMainFromContacts')?.addEventListener('click', () => {
            this.showSection('main');
        });

        document.getElementById('backToMain')?.addEventListener('click', () => {
            this.showSection('main');
        });

        // Обработка формы обратной связи
        document.getElementById('feedbackForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            if (window.authManager) {
                window.authManager.showMessage('Сообщение отправлено! Мы свяжемся с вами в ближайшее время.', 'success');
            }
            e.target.reset();
        });
    }

    showSection(section) {
        // Скрываем все отдельные секции
        document.querySelectorAll('.analytics-section, .contacts-section').forEach(sec => {
            sec.style.display = 'none';
        });

        // Скрываем блок контактов в главной форме
        const mainContacts = document.getElementById('mainContacts');
        if (mainContacts) {
            mainContacts.style.display = 'none';
        }

        // Показываем/скрываем основное приложение
        const appScreen = document.getElementById('appScreen');
        const mainContent = document.querySelector('.main-content');

        if (appScreen) {
            appScreen.style.display = 'block';
        }

        if (mainContent) {
            mainContent.style.display = 'grid';
        }

        // Убираем активный класс со всех ссылок
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });

        // Показываем нужную секцию и активируем ссылку
        switch (section) {
            case 'analytics':
                const analyticsSection = document.getElementById('analyticsSection');
                if (analyticsSection) {
                    analyticsSection.style.display = 'block';
                    if (appScreen) appScreen.style.display = 'none';
                }
                document.querySelector('.nav-link[data-section="analytics"]')?.classList.add('active');
                if (window.financeTracker) {
                    window.financeTracker.showAnalytics();
                }
                break;

            case 'contacts':
                if (mainContacts) {
                    mainContacts.style.display = 'block';
                    if (mainContent) {
                        mainContent.style.display = 'none';
                    }
                    mainContacts.scrollIntoView({
                        behavior: 'smooth'
                    });
                }
                document.querySelector('.nav-link[data-section="contacts"]')?.classList.add('active');
                break;

            case 'main':
            default:
                if (window.financeTracker) {
                    window.financeTracker.hideAnalytics();
                }
                document.querySelector('.nav-link[data-section="main"]')?.classList.add('active');
                break;
        }
    }
}

// Инициализация при загрузке
// Инициализация при загрузке
let isInitialized = false;

function initializeApp() {
    if (isInitialized) {
        console.log('Приложение уже инициализировано, пропускаем повторную инициализацию');
        return;
    }

    console.log('Инициализация приложения...');
    isInitialized = true;

    // Проверяем, не создан ли уже authManager
    if (!window.authManager) {
        window.authManager = new AuthManager();
    } else {
        console.log('AuthManager уже существует');
    }

    if (!window.navigationManager) {
        window.navigationManager = new NavigationManager();
    }

    // Автобэкап
    setInterval(() => {
        if (window.financeTracker && window.backupManager) {
            const autoBackupEnabled = localStorage.getItem(`auto_backup_${window.financeTracker.username}`) === 'true';
            if (autoBackupEnabled) {
                window.backupManager.autoBackup();
            }
        }
    }, 30 * 60 * 1000); // Каждые 30 минут

    console.log('Приложение инициализировано');
}

// Запускаем инициализацию при полной загрузке DOM
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}

// Глобальные обработчики ошибок
window.addEventListener('error', function(e) {
    console.error('Global error:', e.error);
    if (window.authManager) {
        window.authManager.showMessage('Произошла непредвиденная ошибка', 'error');
    }
});

window.addEventListener('unhandledrejection', function(e) {
    console.error('Unhandled promise rejection:', e.reason);
    if (window.authManager) {
        window.authManager.showMessage('Ошибка в работе приложения', 'error');
    }
});

class ShareManager {
    constructor(tracker) {
        this.tracker = tracker;
        this.sharedData = JSON.parse(localStorage.getItem('sharedFinanceData')) || {};
    }

    // Создать публичную ссылку на отчет
    createPublicReport(reportType = 'summary', period = 'month') {
        const reportId = this.generateReportId();
        const reportData = {
            id: reportId,
            username: this.tracker.username,
            type: reportType,
            period: period,
            data: this.prepareReportData(reportType, period),
            createdAt: new Date().toISOString(),
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 дней
            views: 0,
            isPublic: true
        };

        this.sharedData[reportId] = reportData;
        localStorage.setItem('sharedFinanceData', JSON.stringify(this.sharedData));

        // Генерируем ссылку
        const shareUrl = `${window.location.origin}${window.location.pathname}?report=${reportId}`;

        return {
            url: shareUrl,
            id: reportId,
            expires: reportData.expiresAt
        };
    }

    prepareReportData(reportType, period) {
        switch(reportType) {
            case 'summary':
                return {
                    totalIncome: this.tracker.getTotalIncome(),
                    totalExpense: this.tracker.getTotalExpense(),
                    balance: this.tracker.getTotalIncome() - this.tracker.getTotalExpense(),
                    transactionsCount: this.tracker.transactions.length
                };
            case 'expenses':
                return this.tracker.getExpensesByCategory();
            case 'monthly':
                return this.tracker.getMonthlyData();
            default:
                return {};
        }
    }

    generateReportId() {
        return 'report_' + Math.random().toString(36).substr(2, 9);
    }

    // Показать публичный отчет по ID
    showPublicReport(reportId) {
        const report = this.sharedData[reportId];
        if (!report) {
            return null;
        }

        // Увеличиваем счетчик просмотров
        report.views += 1;
        report.lastViewed = new Date().toISOString();
        localStorage.setItem('sharedFinanceData', JSON.stringify(this.sharedData));

        return report;
    }

    // Получить все публичные отчеты пользователя
    getUserPublicReports() {
        return Object.values(this.sharedData).filter(
            report => report.username === this.tracker.username
        );
    }

    // Удалить публичный отчет
    deletePublicReport(reportId) {
        if (confirm('Удалить эту публичную ссылку?')) {
            delete this.sharedData[reportId];
            localStorage.setItem('sharedFinanceData', JSON.stringify(this.sharedData));
            return true;
        }
        return false;
    }

    // Копировать ссылку в буфер обмена
    copyToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            window.authManager.showMessage('Ссылка скопирована в буфер обмена!', 'success');
        }).catch(err => {
            console.error('Failed to copy: ', err);
            window.authManager.showMessage('Ошибка при копировании', 'error');
        });
    }
}

// Функция для показа публичного отчета
function showPublicReport(reportId) {
    // Создаем модальное окно с публичным отчетом
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: white;
        z-index: 10000;
        overflow-y: auto;
        padding: 20px;
    `;

    // Здесь будет загрузка и отображение отчета
    // Для простоты покажем сообщение
    modal.innerHTML = `
        <div style="max-width: 800px; margin: 0 auto;">
            <h1>Публичный отчет</h1>
            <p>Загрузка отчета ${reportId}...</p>
            <button onclick="this.parentElement.parentElement.remove()"
                    style="padding: 10px 20px; background: #667eea; color: white; border: none; border-radius: 6px; cursor: pointer;">
                Закрыть
            </button>
        </div>
    `;

    document.body.appendChild(modal);
}

// Ежедневная проверка напоминаний
function checkDailyReminders() {
    if (window.financeTracker) {
        window.financeTracker.checkUpcomingPayments();

        // Показать уведомление о платежах на сегодня
        const today = new Date().toISOString().split('T')[0];
        const todayPayments = window.financeTracker.recurringPayments.filter(payment => {
            const nextDate = window.financeTracker.getNextPaymentDate(payment);
            return nextDate && nextDate.toISOString().split('T')[0] === today;
        });

        if (todayPayments.length > 0 && window.authManager) {
            const totalAmount = todayPayments.reduce((sum, p) => sum + p.amount, 0);
            window.authManager.showMessage(
                `Сегодня ${todayPayments.length} платежей на сумму ${totalAmount.toFixed(2)} TJS`,
                'info'
            );
        }
    }
}

// Запускать проверку раз в день
setInterval(checkDailyReminders, 24 * 60 * 60 * 1000);

// Проверить при загрузке
setTimeout(checkDailyReminders, 5000);

// Инициализация при загрузке - ТОЛЬКО ОДИН РАЗ
let appInitialized = false;

function initializeApp() {
    if (appInitialized) {
        console.log('Приложение уже инициализировано');
        return;
    }

    appInitialized = true;
    console.log('Инициализация приложения...');

    // Создаем AuthManager только если он еще не создан
    if (!window.authManager) {
        window.authManager = new AuthManager();
    }

    // Создаем NavigationManager
    if (!window.navigationManager) {
        window.navigationManager = new NavigationManager();
    }

    // Проверяем параметр report в URL
    const urlParams = new URLSearchParams(window.location.search);
    const reportId = urlParams.get('report');

    if (reportId) {
        showPublicReport(reportId);
    }

    console.log('Приложение успешно инициализировано');
}

// Запускаем инициализацию
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp, { once: true });
} else {
    initializeApp();
}

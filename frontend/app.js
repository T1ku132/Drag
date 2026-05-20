async function registerUser(event) {
    event.preventDefault();

    const full_name = document.getElementById("full_name").value;
    const email = document.getElementById("email").value;
    const login = document.getElementById("login").value;
    const password = document.getElementById("password").value;

    try{
        const response = await fetch(`/api/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ full_name, email, login, password })
        });

        const data = await response.json();
    
        document.getElementById("message").textContent = data.message || data.error || "Ошибка регистрации";
    
        if (response.ok){
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1000);
        }
    } catch (error) {
        console.error('Ошибка подключения к серверу: ', error);
        document.getElementById('message').textContent = 'Сервер недоступен';
    }
}

async function loginUser(event) {
    event.preventDefault();

    const login = document.getElementById("login").value;
    const password = document.getElementById("password").value;

    try{
        const response = await fetch(`/api/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ login, password })
        });

        const data = await response.json();
    
        if (response.ok){
            localStorage.setItem("user", JSON.stringify(data.user));
            document.getElementById("message").textContent = `Добро пожаловать, ${data.user.full_name}`;
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        } else {
            document.getElementById('message').textContent = data.error || 'Ошибка входа';
        }
    } catch (error) {
        console.error('Ошибка подключения к серверу: ', error);
        document.getElementById('message').textContent = 'Сервер недоступен';
    }    
}


function loadUserInfo() {
    const user = JSON.parse(localStorage.getItem("user"));
    const userInfoDiv = document.getElementById("user-info");
    
    if (user && userInfoDiv) {
        userInfoDiv.innerHTML = `
            <div class="user-card">
                <h3>Добро пожаловать, ${user.full_name}!</h3>
                <p><strong>Логин:</strong> ${user.login}</p>
                <p><strong>Email:</strong> ${user.email}</p>
                <p><strong>Роль:</strong> ${user.role === 'librarian' ? 'Библиотекарь' : 'Читатель'}</p>
                <button class="logout-btn" onclick="logout()">Выйти</button>
            </div>
        `;
    } else if (userInfoDiv) {
        userInfoDiv.innerHTML = `
            <p>Вы не авторизованы</p>
            <a href="login.html" class="login-link">Войти</a>
        `;
    }
}

function logout() {
    localStorage.removeItem("user");
    window.location.reload();
}


async function loadBooks() {
    const booksList = document.getElementById("books-list");
    if (!booksList) return;

    try {
        const response = await fetch("/api/books");
        const books = await response.json();

        if (books.length === 0) {
            booksList.innerHTML = "<p>Книг пока нет</p>";
            return;
        }

    
        booksList.innerHTML = books.map(book => `
            <div class="book-card">
                <h3>${book.title}</h3>
                <p><strong>Автор:</strong> ${book.author || "Неизвестен"}</p>
                <p><strong>Год:</strong> ${book.published_year || "Не указан"}</p>
                <p>${book.description || "Нет описания"}</p>
            </div>
        `).join("");
    } catch (error) {
        console.error("Ошибка загрузки книг:", error);
        booksList.innerHTML = "<p>Ошибка загрузки</p>";
    }
}


async function loadLoans() {
    const loansList = document.getElementById("loans-list");
    if (!loansList) return;

    try {
        const response = await fetch("/api/loans");
        const loans = await response.json();

        if (loans.length === 0) {
            loansList.innerHTML = "<p>Активных выдач нет</p>";
            return;
        }

        loansList.innerHTML = loans.map(loan => `
            <div class="book-card">
                <h3>${loan.book_title}</h3>
                <p><strong>Читатель:</strong> ${loan.reader_name}</p>
                <p><strong>Выдал:</strong> ${loan.librarian_name}</p>
                <p><strong>Выдана:</strong> ${new Date(loan.loan_date).toLocaleDateString()}</p>
                <p><strong>Вернуть до:</strong> ${new Date(loan.due_date).toLocaleDateString()}</p>
                <p><strong>Статус:</strong> ${loan.status === 'active' ? '🟢 Активна' : loan.status === 'returned' ? '✅ Возвращена' : '🔴 Просрочена'}</p>
            </div>
        `).join("");
    } catch (error) {
        console.error("Ошибка загрузки выдач:", error);
        loansList.innerHTML = "<p>Ошибка загрузки</p>";
    }
}
async function loadUsers() {
    const usersList = document.getElementById("users-list");
    if (!usersList) return;

    try {
        const response = await fetch("/api/users");
        const users = await response.json();

        if (users.length === 0) {
            usersList.innerHTML = "<p>Пользователей пока нет</p>";
            return;
        }

        usersList.innerHTML = users.map(user => `
            <div class="book-card">
                <p><strong>ФИО:</strong> ${user["ФИО"]}</p>
                <p><strong>Email:</strong> ${user["Почта"]}</p>
                <p><strong>Логин:</strong> ${user["Логин"]}</p>
                <p><strong>Роль:</strong> ${user["Роль"] === 'librarian' ? 'Библиотекарь' : 'Читатель'}</p>
                <p><strong>Дата регистрации:</strong> ${user["Дата регистрации"]}</p>
                <hr>
            </div>
        `).join("");
    } catch (error) {
        console.error("Ошибка загрузки пользователей:", error);
        usersList.innerHTML = "<p>Ошибка загрузки списка пользователей</p>";
    }
}


document.addEventListener("DOMContentLoaded", () => {
    loadUserInfo();
    loadBooks();
    loadLoans();
    loadUsers();
});
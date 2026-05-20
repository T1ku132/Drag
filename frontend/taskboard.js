// ==================== МОДЕЛЬ ДАННЫХ ====================
let tasks = [];
let currentEditId = null;

// Элементы DOM
const taskTitleInput = document.getElementById('taskTitle');
const taskDescInput = document.getElementById('taskDesc');
const addBtn = document.getElementById('addTaskBtn');
const statusFilter = document.getElementById('statusFilter');
const searchInput = document.getElementById('searchInput');
const sortBy = document.getElementById('sortBy');
const resetFiltersBtn = document.getElementById('resetFiltersBtn');
const totalTasksSpan = document.getElementById('totalTasksCount');
const notificationArea = document.getElementById('notificationArea');

const columns = ['queue', 'inprogress', 'review', 'done'];
const columnNames = {
    queue: 'Ожидает',
    inprogress: 'В работе',
    review: 'На проверке',
    done: 'Завершено'
};

// Вспомогательные функции уведомлений
function showNotification(message, isError = false) {
    notificationArea.textContent = message;
    notificationArea.style.backgroundColor = isError ? '#ffe6e6' : '#e6f7e6';
    notificationArea.style.borderLeftColor = isError ? '#e74c3c' : '#27ae60';
    setTimeout(() => {
        if (notificationArea.textContent === message) {
            notificationArea.textContent = '✨ Готово к работе';
            notificationArea.style.backgroundColor = '#f9f9f9';
            notificationArea.style.borderLeftColor = '#27ae60';
        }
    }, 3000);
}

// Сохранение в localStorage
function saveTasks() {
    localStorage.setItem('taskboard_tasks', JSON.stringify(tasks));
}

// Загрузка из localStorage + демо-данные
function loadTasks() {
    const stored = localStorage.getItem('taskboard_tasks');
    if (stored) {
        tasks = JSON.parse(stored);
    } else {
        // Демо-задачи
        tasks = [
            { id: Date.now() + 1, title: 'Изучить Drag-and-Drop', description: 'Реализовать перетаскивание карточек', status: 'queue', createdAt: Date.now() - 86400000 },
            { id: Date.now() + 2, title: 'Сделать макет доски', description: 'Адаптивный дизайн, 4 колонки', status: 'inprogress', createdAt: Date.now() - 43200000 },
            { id: Date.now() + 3, title: 'Написать логику фильтрации', description: 'Фильтр по статусу и поиск', status: 'review', createdAt: Date.now() - 21600000 },
            { id: Date.now() + 4, title: 'Сохранить задачи в localStorage', description: 'Автосохранение', status: 'done', createdAt: Date.now() - 7200000 },
            { id: Date.now() + 5, title: 'Сдать проект', description: 'Подготовить финальную версию', status: 'queue', createdAt: Date.now() }
        ];
        saveTasks();
    }
    updateCountersAndRender();
}

// Счётчики задач (общий + по колонкам)
function updateCounters() {
    totalTasksSpan.textContent = tasks.length;
    columns.forEach(col => {
        const count = tasks.filter(t => t.status === col).length;
        const countSpan = document.getElementById(`${col}Count`);
        if (countSpan) countSpan.textContent = count;
    });
}

// Фильтрация и сортировка
function filterAndSortTasks() {
    let filtered = [...tasks];
    const filterValue = statusFilter.value;
    const searchTerm = searchInput.value.toLowerCase().trim();
    const sortValue = sortBy.value;

    if (filterValue !== 'all') {
        filtered = filtered.filter(t => t.status === filterValue);
    }
    if (searchTerm) {
        filtered = filtered.filter(t => t.title.toLowerCase().includes(searchTerm));
    }

    // Сортировка
    switch (sortValue) {
        case 'date_desc':
            filtered.sort((a, b) => b.createdAt - a.createdAt);
            break;
        case 'date_asc':
            filtered.sort((a, b) => a.createdAt - b.createdAt);
            break;
        case 'title_asc':
            filtered.sort((a, b) => a.title.localeCompare(b.title));
            break;
        case 'title_desc':
            filtered.sort((a, b) => b.title.localeCompare(a.title));
            break;
        default: break;
    }
    return filtered;
}

// Рендеринг доски с учётом фильтрации
function renderTasks() {
    const filteredTasks = filterAndSortTasks();

    // Очищаем все контейнеры
    columns.forEach(col => {
        const container = document.getElementById(`${col}Tasks`);
        if (container) container.innerHTML = '';
    });

    // Распределяем отфильтрованные задачи по колонкам
    filteredTasks.forEach(task => {
        const columnId = `${task.status}Tasks`;
        const container = document.getElementById(columnId);
        if (!container) return;

        const taskCard = document.createElement('div');
        taskCard.className = 'task-card';
        taskCard.setAttribute('data-id', task.id);
        taskCard.setAttribute('draggable', 'true');

       
        taskCard.innerHTML = `
            <div class="task-title">${escapeHtml(task.title)}</div>
            <div class="task-desc">${escapeHtml(task.description) || '—'}</div>
            <div class="task-actions">
                <button class="edit-task-btn" data-id="${task.id}">✏️ Ред.</button>
                <button class="delete-task-btn" data-id="${task.id}">🗑️ Удалить</button>
            </div>
            <div class="task-date">${new Date(task.createdAt).toLocaleDateString()}</div>
        `;

        container.appendChild(taskCard);
    });

   
    attachDragEventsToCards();
    attachButtonEvents();
    updateCounters();
}


function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}


function attachButtonEvents() {
    document.querySelectorAll('.edit-task-btn').forEach(btn => {
        btn.removeEventListener('click', handleEditClick);
        btn.addEventListener('click', handleEditClick);
    });
    document.querySelectorAll('.delete-task-btn').forEach(btn => {
        btn.removeEventListener('click', handleDeleteClick);
        btn.addEventListener('click', handleDeleteClick);
    });
}

function handleEditClick(e) {
    e.stopPropagation();
    const taskId = parseInt(e.currentTarget.getAttribute('data-id'));
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        currentEditId = taskId;
        document.getElementById('editTitle').value = task.title;
        document.getElementById('editDesc').value = task.description || '';
        document.getElementById('editModal').style.display = 'flex';
    }
}

function handleDeleteClick(e) {
    e.stopPropagation();
    const taskId = parseInt(e.currentTarget.getAttribute('data-id'));
    if (confirm('Удалить задачу?')) {
        tasks = tasks.filter(t => t.id !== taskId);
        saveTasks();
        renderTasks();
        showNotification(`🗑️ Задача удалена`);
    }
}

// Drag-and-drop для карточек
function attachDragEventsToCards() {
    const cards = document.querySelectorAll('.task-card');
    cards.forEach(card => {
        card.setAttribute('draggable', 'true');
        card.removeEventListener('dragstart', dragStartHandler);
        card.removeEventListener('dragend', dragEndHandler);
        card.addEventListener('dragstart', dragStartHandler);
        card.addEventListener('dragend', dragEndHandler);
    });
}

let draggingTaskId = null;

function dragStartHandler(e) {
    const card = e.target.closest('.task-card');
    if (!card) {
        e.preventDefault();
        return false;
    }
    draggingTaskId = parseInt(card.getAttribute('data-id'));
    e.dataTransfer.setData('text/plain', draggingTaskId);
    e.dataTransfer.effectAllowed = 'move';
    card.classList.add('dragging');
    
    e.target.style.opacity = '0.5';
}

function dragEndHandler(e) {
    const card = e.target.closest('.task-card');
    if (card) {
        card.classList.remove('dragging');
        e.target.style.opacity = '';
    }
    draggingTaskId = null;
   
    document.querySelectorAll('.column').forEach(col => {
        col.classList.remove('drag-over');
    });
}


function setupDropZones() {
    const columnsElements = document.querySelectorAll('.column');
    columnsElements.forEach(col => {
        col.removeEventListener('dragover', dragOverHandler);
        col.removeEventListener('dragenter', dragEnterHandler);
        col.removeEventListener('dragleave', dragLeaveHandler);
        col.removeEventListener('drop', dropHandler);
        
        col.addEventListener('dragover', dragOverHandler);
        col.addEventListener('dragenter', dragEnterHandler);
        col.addEventListener('dragleave', dragLeaveHandler);
        col.addEventListener('drop', dropHandler);
    });
}

function dragOverHandler(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
}

function dragEnterHandler(e) {
    e.preventDefault();
    const col = e.currentTarget.closest('.column');
    if (col && draggingTaskId !== null) {
        col.classList.add('drag-over');
    }
}

function dragLeaveHandler(e) {
    const col = e.currentTarget.closest('.column');
    if (col) {
        col.classList.remove('drag-over');
    }
}

function dropHandler(e) {
    e.preventDefault();
    const targetColumn = e.currentTarget.closest('.column');
    if (!targetColumn) return;
    targetColumn.classList.remove('drag-over');
    
    const newStatus = targetColumn.getAttribute('data-status');
    if (!newStatus || draggingTaskId === null) return;
    
    const taskIndex = tasks.findIndex(t => t.id === draggingTaskId);
    if (taskIndex !== -1 && tasks[taskIndex].status !== newStatus) {
        tasks[taskIndex].status = newStatus;
        saveTasks();
        renderTasks();
        showNotification(`📌 Задача "${tasks[taskIndex].title}" перемещена в "${columnNames[newStatus]}"`);
    }
    draggingTaskId = null;
}


function addTask() {
    const title = taskTitleInput.value.trim();
    if (!title) {
        showNotification('❌ Введите название задачи!', true);
        return;
    }
    const description = taskDescInput.value.trim();
    const newTask = {
        id: Date.now(),
        title: title,
        description: description,
        status: 'queue', 
        createdAt: Date.now()
    };
    tasks.push(newTask);
    saveTasks();
    renderTasks();
    taskTitleInput.value = '';
    taskDescInput.value = '';
    showNotification(`✅ Задача "${title}" добавлена!`);
}


function saveEdit() {
    const newTitle = document.getElementById('editTitle').value.trim();
    if (!newTitle) {
        showNotification('Название не может быть пустым', true);
        return;
    }
    const newDesc = document.getElementById('editDesc').value.trim();
    const task = tasks.find(t => t.id === currentEditId);
    if (task) {
        task.title = newTitle;
        task.description = newDesc;
        saveTasks();
        renderTasks();
        showNotification(`✏️ Задача обновлена`);
    }
    closeModal();
}

function closeModal() {
    document.getElementById('editModal').style.display = 'none';
    currentEditId = null;
}

function resetFilters() {
    statusFilter.value = 'all';
    searchInput.value = '';
    sortBy.value = 'date_desc';
    renderTasks();
    showNotification('Фильтры сброшены');
}

function updateCountersAndRender() {
    renderTasks();
}


function init() {
    loadTasks();
    setupDropZones();
    
    addBtn.addEventListener('click', addTask);
    resetFiltersBtn.addEventListener('click', resetFilters);
    statusFilter.addEventListener('change', () => renderTasks());
    searchInput.addEventListener('input', () => renderTasks());
    sortBy.addEventListener('change', () => renderTasks());
    
  
    const modal = document.getElementById('editModal');
    const closeSpan = document.querySelector('.close-modal');
    closeSpan.addEventListener('click', closeModal);
    window.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
    document.getElementById('saveEditBtn').addEventListener('click', saveEdit);
}


document.addEventListener('DOMContentLoaded', init);
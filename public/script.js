const form = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
const authSection = document.getElementById('auth-section');
const todoSection = document.getElementById('todo-section');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const loginError = document.getElementById('login-error');
const registerError = document.getElementById('register-error');
const userEmail = document.getElementById('user-email');
const logoutBtn = document.getElementById('logout-btn');

loginForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    loginError.textContent = '';
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    try
    {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
    });
    const data = await response.json();
    if (!response.ok) {
        loginError.textContent = data.error || 'Login failed';
        return;
    }
    loginForm.reset();
    userEmail.textContent = data.email;
    authSection.hidden = true;
    todoSection.hidden = false;
    loadTodos();
} catch (error) {
        console.error('Login error:', error);
        loginError.textContent = 'Network error. Please try again.';
    }
});
registerForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    registerError.textContent = '';
    const email = document.getElementById('register-email').value.trim();
    const password = document.getElementById('register-password').value;
    try {
        const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (!response.ok) {
        registerError.textContent = data.error || 'Registration failed';
        return;
    }
    const loginResponse = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    });
    if (loginResponse.ok) {
        const user = await loginResponse.json();
        registerForm.reset();
        userEmail.textContent = user.email;
        authSection.hidden = true;
        todoSection.hidden = false;
        loadTodos();
    } else {
        registerError.textContent = 'Account created. Please log in.';
    }
} catch (error) {
        console.error('Register error:', error);
        registerError.textContent = 'Network error. Please try again.';
    }
});
logoutBtn.addEventListener('click', async function() {
    try 
    {
        await fetch('/api/auth/logout',{method: 'POST'});
    }catch (error) {
        console.error('Logout error:', error);
    }
    todoSection.hidden=true;
    authSection.hidden=false;
    userEmail.textContent='';
    taskList.innerHTML='';
});

function renderTodo(todo) {
    const listItem = document.createElement('li');
    listItem.dataset.id = todo.id;
    if (todo.done) {
        listItem.classList.add('completed');
    }
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = todo.done;
    checkbox.addEventListener('change', async function () {
        const newDone = checkbox.checked;
        try {
            const response = await fetch(`/api/todos/${todo.id}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ done: newDone })
            });
            if (response.status === 401) {
                todoSection.hidden = true;
                authSection.hidden = false;
                taskList.innerHTML = '';
                return;
            }
            if (!response.ok) {
                throw new Error(`Failed to update todo: ${response.status}`);
            }
            const updatedTodo = await response.json();
            listItem.classList.toggle('completed', updatedTodo.done);
        } catch (error) {
            console.error('Error updating todo:', error);
            checkbox.checked = !newDone; 
        }
    });
    const span = document.createElement('span');
    span.textContent = todo.text;
    const deleteButton = document.createElement('button');
    deleteButton.textContent = 'Delete';
    deleteButton.type = 'button';
    deleteButton.addEventListener('click', async function () {
        try {
            const response = await fetch(`/api/todos/${todo.id}`, {
                method: 'DELETE'
            });
            if (response.status === 401) {
                todoSection.hidden = true;
                authSection.hidden = false;
                taskList.innerHTML = '';
                return;
            }
            if (!response.ok) {
                throw new Error(`Failed to delete todo: ${response.status}`);
            }
            listItem.remove();
        } catch (error) {
            console.error('Error deleting todo:', error);
        }
    });
    listItem.appendChild(checkbox);
    listItem.appendChild(span);
    listItem.appendChild(deleteButton);
    taskList.appendChild(listItem);
}
async function loadTodos() {
    try {
        const response = await fetch('/api/todos');
        if (response.status === 401) {
            todoSection.hidden = true;
            authSection.hidden = false;
            taskList.innerHTML = '';
            return;
        }
        if (!response.ok) {
            throw new Error(`Failed to load todos: ${response.status}`);
        }
        const todos = await response.json();
        taskList.innerHTML = '';
        todos.forEach(renderTodo);
    } catch (error) {
        console.error('Error loading todos:', error);
    }
}
form.addEventListener('submit', async function (event) {
    event.preventDefault();
    const taskText = taskInput.value.trim();
    if (taskText === '') {
        return;
    }
    try {
        const response = await fetch('/api/todos', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ text: taskText })
        });
        if (response.status === 401) {
            todoSection.hidden = true;
            authSection.hidden = false;
            taskList.innerHTML = '';
            return;
        }
        if (!response.ok) {
            throw new Error(`Failed to add todo: ${response.status}`);
        }
        const newTodo = await response.json();
        renderTodo(newTodo);
        taskInput.value = '';
    } catch (error) {
        console.error('Error adding todo:', error);
    }
});
fetch('/api/auth/me').then (async function(response)
{
    if(response.ok)
    {
        const user=await response.json();
        userEmail.textContent=user.email;
        authSection.hidden=true;
        todoSection.hidden=false;
        loadTodos();
    }
    else{
        authSection.hidden=false;
        todoSection.hidden=true;
        }
});
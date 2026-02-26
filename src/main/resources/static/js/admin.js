// Check admin access on load
document.addEventListener('DOMContentLoaded', () => {
    const user = getUser();
    if (!user || user.role !== 'ADMIN') {
        window.location.href = 'index.html';
        return;
    }

    updateLanguageUI();
    translatePage();
    // checkAuth(); // Not needed if we only want sidebar, but if we want top nav items:
    // For now, admin.html has empty navLinks. 
    // We should probably populate it or just leave it minimalist.
    // Display user info in sidebar
    if (user) {
        document.querySelector('.user-mini-profile .mini-avatar').textContent = (user.firstName || 'A').charAt(0);
        document.querySelector('.user-mini-profile div:nth-child(2) div:first-child').textContent = `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Administrator';
        document.querySelector('.user-mini-profile div:nth-child(2) div:last-child').textContent = user.email || '';
    }

    loadDashboard();
});

// Navigation logic
function showSection(sectionId) {
    // Update menu active state
    document.querySelectorAll('.admin-menu-item').forEach(item => {
        item.classList.remove('active');
    });
    document.getElementById(`menu-${sectionId}`).classList.add('active');

    // Show/hide sections
    ['dashboard', 'users', 'vacancies'].forEach(id => {
        document.getElementById(`section-${id}`).style.display = id === sectionId ? 'block' : 'none';
    });

    // Update Title
    const titles = {
        'dashboard': 'admin.dashboard_title',
        'users': 'admin.users_title',
        'vacancies': 'admin.vacancies_title'
    };
    const titleKey = titles[sectionId];
    if (titleKey) {
        document.getElementById('pageTitle').setAttribute('data-i18n', titleKey);
        document.getElementById('pageTitle').textContent = t(titleKey);
    }

    // Load data based on section
    if (sectionId === 'dashboard') loadDashboard();
    if (sectionId === 'users') loadUsers();
    if (sectionId === 'vacancies') loadVacancies();
}

// Load Dashboard Stats
async function loadDashboard() {
    try {
        const response = await fetch(`${API_URL}/admin/stats`, {
            headers: { 'Authorization': `Bearer ${getToken()}` }
        });
        const stats = await response.json();

        document.getElementById('stat-total-users').textContent = stats.totalUsers;
        document.getElementById('stat-students').textContent = stats.totalStudents;
        document.getElementById('stat-employers').textContent = stats.totalEmployers;
        document.getElementById('stat-vacancies').textContent = stats.totalVacancies;
        document.getElementById('stat-applications').textContent = stats.totalApplications;
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Load Users
async function loadUsers() {
    try {
        const response = await fetch(`${API_URL}/admin/users`, {
            headers: { 'Authorization': `Bearer ${getToken()}` }
        });
        const users = await response.json();
        const tbody = document.getElementById('users-table-body');

        tbody.innerHTML = users.map(user => `
            <tr>
                <td>#${user.id}</td>
                <td>
                    <div style="font-weight: 600; color: var(--text-dark);">${user.email}</div>
                    <div style="font-size: 0.8rem; color: var(--text-light);">${user.firstName || ''} ${user.lastName || ''}</div>
                </td>
                <td><span class="status-badge role-badge">${user.role}</span></td>
                <td>
                    <span class="status-badge ${user.isActive ? 'status-active' : 'status-inactive'}">
                        ${user.isActive ? t('admin.status_active') : t('admin.status_banned')}
                    </span>
                </td>
                <td>
                    <button class="action-btn ${user.isActive ? 'btn-danger-outline' : 'btn-success-outline'}" 
                            onclick="toggleBan(${user.id})">
                        ${user.isActive ? t('admin.btn_ban') : t('admin.btn_unban')}
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading users:', error);
    }
}

// Toggle User Ban
async function toggleBan(userId) {
    if (!confirm(t('admin.confirm_action'))) return;

    try {
        const response = await fetch(`${API_URL}/admin/users/${userId}/toggle-ban`, {
            method: 'PUT',
            headers: { 'Authorization': `Bearer ${getToken()}` }
        });

        if (response.ok) {
            loadUsers(); // Reload list
        } else {
            alert('Error updating user status');
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

// Load Vacancies
async function loadVacancies() {
    try {
        const response = await fetch(`${API_URL}/admin/vacancies`, {
            headers: { 'Authorization': `Bearer ${getToken()}` }
        });
        const vacancies = await response.json();
        const tbody = document.getElementById('vacancies-table-body');

        tbody.innerHTML = vacancies.map(vacancy => {
            let statusBadge = '';
            if (vacancy.status === 'PENDING') statusBadge = '<span class="status-badge" style="background:#fef3c7; color:#b45309">' + t('admin.status_pending') + '</span>';
            else if (vacancy.status === 'APPROVED') statusBadge = '<span class="status-badge status-active">' + t('admin.status_approved') + '</span>';
            else if (vacancy.status === 'REJECTED') statusBadge = '<span class="status-badge status-inactive">' + t('admin.status_rejected') + '</span>';
            else statusBadge = '<span class="status-badge">' + vacancy.status + '</span>';

            let actions = '';
            if (vacancy.status === 'PENDING') {
                actions = `
                    <button class="action-btn btn-success-outline" onclick="approveVacancy(${vacancy.id})" style="margin-right:0.5rem">${t('admin.btn_approve')}</button>
                    <button class="action-btn btn-danger-outline" onclick="rejectVacancy(${vacancy.id})">${t('admin.btn_reject')}</button>
                `;
            } else {
                actions = `
                    <button class="action-btn btn-danger-outline" onclick="deleteVacancy(${vacancy.id})">${t('admin.btn_delete')}</button>
                `;
            }

            const lang = localStorage.getItem('language') || 'ru';
            const localeMap = { 'kk': 'kk-KZ', 'ru': 'ru-RU', 'en': 'en-US' };

            return `
            <tr>
                <td>#${vacancy.id}</td>
                <td>
                    <div style="font-weight: 600; color: var(--text-dark);">${vacancy.titleRu || 'No Title'}</div>
                    <div style="font-size: 0.8rem; color: var(--text-light);">📍 ${vacancy.location}</div>
                </td>
                <td><span style="font-family: monospace; background: #f1f5f9; padding: 2px 6px; border-radius: 4px;">ID: ${vacancy.employerId}</span></td>
                <td>${statusBadge}</td>
                <td><span class="status-badge ${vacancy.isActive ? 'status-active' : 'status-inactive'}">${vacancy.isActive ? t('admin.status_active') : t('admin.status_banned')}</span></td>
                <td>${new Date(vacancy.createdAt).toLocaleDateString(localeMap[lang])}</td>
                <td>
                   <div style="display:flex;">${actions}</div>
                </td>
            </tr>
        `}).join('');
    } catch (error) {
        console.error('Error loading vacancies:', error);
    }
}

async function approveVacancy(id) {
    if (!confirm(t('admin.confirm_approve'))) return;
    try {
        await fetch(`${API_URL}/admin/vacancies/${id}/approve`, {
            method: 'PUT',
            headers: { 'Authorization': `Bearer ${getToken()}` }
        });
        loadVacancies();
    } catch (e) { console.error(e); }
}

async function rejectVacancy(id) {
    if (!confirm(t('admin.confirm_reject'))) return;
    try {
        await fetch(`${API_URL}/admin/vacancies/${id}/reject`, {
            method: 'PUT',
            headers: { 'Authorization': `Bearer ${getToken()}` }
        });
        loadVacancies();
    } catch (e) { console.error(e); }
}

// Delete Vacancy
async function deleteVacancy(vacancyId) {
    if (!confirm(t('admin.confirm_delete'))) return;

    try {
        const response = await fetch(`${API_URL}/admin/vacancies/${vacancyId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${getToken()}` }
        });

        if (response.ok) {
            loadVacancies(); // Reload list
        } else {
            alert('Error deleting vacancy');
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

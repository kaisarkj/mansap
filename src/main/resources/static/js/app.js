// API Base URL
const API_URL = 'http://localhost:8080/api';

// Utility Functions
function getToken() {
    return localStorage.getItem('token');
}

function setToken(token) {
    localStorage.setItem('token', token);
}

function removeToken() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
}

function getUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
}

function getCurrentLanguage() {
    return localStorage.getItem('language') || 'ru';
}

function setLanguage(lang) {
    localStorage.setItem('language', lang);
    updateLanguageUI();
    translatePage();
}

function changeLanguage(lang) {
    setLanguage(lang);
    translatePage();
    console.log(`Language changed to: ${lang}`);
}

function updateLanguageUI() {
    const currentLang = getCurrentLanguage();
    document.querySelectorAll('.lang-link').forEach(link => {
        if (link.id === `lang-${currentLang}`) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

// i18n helper function
function t(key) {
    const lang = getCurrentLanguage();
    if (!translations[lang] || !translations[lang][key]) {
        // Fallback to Russian if translation missing
        return (translations['ru'] && translations['ru'][key]) || key;
    }
    return translations[lang][key];
}

function translatePage() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        const translated = t(key);

        if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
            if (el.placeholder) el.placeholder = translated;
            if (el.type === 'button' || el.type === 'submit') el.value = translated;
        } else {
            el.innerHTML = translated;
        }
    });
}

function setUser(user) {
    localStorage.setItem('user', JSON.stringify(user));
}

function isAuthenticated() {
    return !!getToken();
}

function showError(elementId, message) {
    const el = document.getElementById(elementId);
    if (el) {
        el.textContent = message;
        el.style.display = 'block';
        setTimeout(() => {
            el.style.display = 'none';
        }, 5000);
    }
}

function showSuccess(elementId, message) {
    const el = document.getElementById(elementId);
    if (el) {
        el.textContent = message;
        el.style.display = 'block';
        setTimeout(() => {
            el.style.display = 'none';
        }, 3000);
    }
}

// Auth Functions
async function handleRegister(e) {
    e.preventDefault();

    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    if (password !== confirmPassword) {
        showError('errorMessage', t('app.passwords_dont_match'));
        return;
    }

    // Password complexity check: min 6 chars and at least one uppercase letter
    const passwordRegex = /^(?=.*[A-Z]).{6,}$/;
    if (!passwordRegex.test(password)) {
        showError('errorMessage', t('app.password_complexity_error'));
        return;
    }

    const data = {
        email: document.getElementById('email').value,
        password: password,
        role: document.getElementById('role').value,
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        phone: document.getElementById('phone').value,
        languagePreference: getCurrentLanguage()
    };

    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (response.ok) {
            setToken(result.token);
            setUser(result);
            showSuccess('successMessage', t('app.register_success'));
            setTimeout(() => {
                window.location.href = '/profile.html';
            }, 1500);
        } else {
            showError('errorMessage', result.message || t('app.register_error'));
        }
    } catch (error) {
        showError('errorMessage', t('app.server_error'));
        console.error('Register error:', error);
    }
}

async function handleLogin(e) {
    e.preventDefault();

    const data = {
        email: document.getElementById('email').value,
        password: document.getElementById('password').value
    };

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (response.ok) {
            setToken(result.token);
            setUser(result);
            showSuccess('successMessage', t('app.login_success'));
            setTimeout(() => {
                window.location.href = '/profile.html';
            }, 1000);
        } else {
            // If it's a 401, it's likely wrong password/email
            const errorMsg = response.status === 401 ? t('app.login_error') : (result.message || t('app.login_error'));
            showError('errorMessage', errorMsg);
        }
    } catch (error) {
        showError('errorMessage', t('app.server_error'));
        console.error('Login error:', error);
    }
}

function logout() {
    removeToken();
    window.location.href = '/index.html';
}

function checkAuth() {
    const loginLink = document.getElementById('loginLink');
    const registerLink = document.getElementById('registerLink');
    const profileLink = document.getElementById('profileLink');
    const logoutLink = document.getElementById('logoutLink');
    const myVacanciesLink = document.getElementById('myVacanciesLink');
    const myApplicationsLink = document.getElementById('myApplicationsLink');

    if (isAuthenticated()) {
        if (loginLink) loginLink.style.display = 'none';
        if (registerLink) registerLink.style.display = 'none';
        if (profileLink) profileLink.style.display = 'block';
        if (logoutLink) logoutLink.style.display = 'block';

        // Show "My Vacancies" link only for employers
        const user = getUser();
        if (myVacanciesLink && user && user.role === 'EMPLOYER') {
            myVacanciesLink.style.display = 'block';
        }

        // Show "My Applications" link for students and graduates
        if (myApplicationsLink && user && (user.role === 'STUDENT' || user.role === 'GRADUATE')) {
            myApplicationsLink.style.display = 'block';
        }

        // Show "Admin Panel" link only for admins
        // Show "Admin Panel" link only for admins
        if (user && user.role === 'ADMIN') {
            const navContainer = document.getElementById('navLinks') || document.querySelector('.nav-menu');
            if (navContainer && !document.getElementById('adminLink')) {
                const adminLink = document.createElement('a');
                adminLink.href = 'admin.html';
                adminLink.id = 'adminLink';
                adminLink.className = 'nav-item'; // Add class if needed for styling
                adminLink.innerHTML = t('nav.admin');

                // Insert before logout link if possible, or append
                const logoutLink = document.getElementById('logoutLink');
                if (logoutLink && logoutLink.parentNode === navContainer) {
                    navContainer.insertBefore(adminLink, logoutLink);
                } else {
                    navContainer.appendChild(adminLink);
                }
            }
        }

        // Hide home page CTA and registration button if authenticated
        const ctaSection = document.getElementById('ctaSection');
        if (ctaSection) ctaSection.style.display = 'none';
    }

    // Update language UI and translate page on every page load
    updateLanguageUI();
    translatePage();
}

// Global initialization for all pages
document.addEventListener('DOMContentLoaded', () => {
    // Basic initialization that should happen on every page
    updateLanguageUI();
    translatePage();
    checkAuth();
});

// Vacancies Functions
async function loadVacancies() {
    const loadingSpinner = document.getElementById('loadingSpinner');
    const vacanciesList = document.getElementById('vacanciesList');
    const noVacancies = document.getElementById('noVacancies');

    try {
        const response = await fetch(`${API_URL}/vacancies`);
        const vacancies = await response.json();

        loadingSpinner.style.display = 'none';

        if (vacancies.length === 0) {
            noVacancies.style.display = 'block';
        } else {
            vacancies.forEach(vacancy => {
                vacanciesList.innerHTML += createVacancyCard(vacancy);
            });
        }

        const totalVacancies = document.getElementById('totalVacancies');
        if (totalVacancies) {
            totalVacancies.textContent = vacancies.length;
        }
    } catch (error) {
        console.error('Error loading vacancies:', error);
        loadingSpinner.style.display = 'none';
        noVacancies.style.display = 'block';
    }
}

async function searchVacancies() {
    const searchInput = document.getElementById('searchInput').value;
    const location = document.getElementById('filterLocation').value;
    const type = document.getElementById('filterType').value;
    const minSalary = document.getElementById('filterMinSalary').value;
    const maxSalary = document.getElementById('filterMaxSalary').value;

    const vacanciesList = document.getElementById('vacanciesList');
    const noVacancies = document.getElementById('noVacancies');
    const loadingSpinner = document.getElementById('loadingSpinner');

    loadingSpinner.style.display = 'block';
    vacanciesList.innerHTML = '';
    noVacancies.style.display = 'none';

    try {
        let url = `${API_URL}/vacancies/search?keyword=${encodeURIComponent(searchInput)}`;
        if (location) url += `&location=${encodeURIComponent(location)}`;
        if (type && type !== 'ALL') url += `&type=${type}`;
        if (minSalary) url += `&minSalary=${minSalary}`;
        if (maxSalary) url += `&maxSalary=${maxSalary}`;

        const response = await fetch(url);
        const data = await response.json();
        const vacancies = data.content || data;

        loadingSpinner.style.display = 'none';

        if (!vacancies || vacancies.length === 0) {
            noVacancies.style.display = 'block';
        } else {
            vacancies.forEach(vacancy => {
                vacanciesList.innerHTML += createVacancyCard(vacancy);
            });
        }
    } catch (error) {
        console.error('Error searching vacancies:', error);
        loadingSpinner.style.display = 'none';
        noVacancies.style.display = 'block';
    }
}

function clearFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('filterLocation').value = '';
    document.getElementById('filterType').value = 'ALL';
    document.getElementById('filterMinSalary').value = '';
    document.getElementById('filterMaxSalary').value = '';
    searchVacancies();
}

let currentVacancy = null;

function createVacancyCard(vacancy) {
    const skillsHtml = vacancy.requiredSkills ?
        vacancy.requiredSkills.map(skill => `<span class="skill-tag">${skill}</span>`).join('') : '';

    const salaryHtml = vacancy.salaryMin || vacancy.salaryMax ? `
        <div class="vacancy-salary">
            ${vacancy.salaryMin ? vacancy.salaryMin.toLocaleString() : '0'} 
            ${vacancy.salaryMax ? '- ' + vacancy.salaryMax.toLocaleString() : ''} 
            ${vacancy.currency || 'KZT'}
        </div>
    ` : `<div class="vacancy-salary">${t('common.salary_not_specified') || 'По договоренности'}</div>`;

    return `
        <div class="vacancy-card" onclick="openVacancyModal(${vacancy.id})">
            <div class="vacancy-header">
                <div>
                    <h3 class="vacancy-title">${vacancy['title' + getCurrentLanguage().charAt(0).toUpperCase() + getCurrentLanguage().slice(1)] || vacancy.titleRu}</h3>
                    <div class="vacancy-company" 
                         onclick="event.stopPropagation(); openCompanyProfileModal(${vacancy.employerId})" 
                         style="cursor: pointer; color: var(--primary); text-decoration: none; transition: all 0.2s;"
                         onmouseover="this.style.textDecoration='underline'; this.style.opacity='0.8';"
                         onmouseout="this.style.textDecoration='none'; this.style.opacity='1';">
                        ${vacancy.employer ? vacancy.employer.companyName : t('app.company_placeholder')}
                    </div>
                </div>
                <span class="vacancy-type">${t('filter.type_' + vacancy.type.toLowerCase()) || vacancy.type}</span>
            </div>
            <div class="vacancy-details">
                <div class="vacancy-detail">${vacancy.location || t('common.location_not_specified')}</div>
                <div class="vacancy-detail">${new Date(vacancy.createdAt).toLocaleDateString(getCurrentLanguage() === 'kk' ? 'kk-KZ' : (getCurrentLanguage() === 'ru' ? 'ru-RU' : 'en-US'))}</div>
            </div>
            <div class="vacancy-skills">
                ${skillsHtml}
            </div>
            <div class="vacancy-footer">
                ${salaryHtml}
            </div>
        </div>
    `;
}

async function openVacancyModal(vacancyId) {
    try {
        const response = await fetch(`${API_URL}/vacancies/${vacancyId}`);
        currentVacancy = await response.json();

        const modal = document.getElementById('vacancyModal');
        const modalDetails = document.getElementById('modalVacancyDetails');
        const applicationForm = document.getElementById('applicationForm');

        const skills = currentVacancy.requiredSkills && Array.isArray(currentVacancy.requiredSkills)
            ? currentVacancy.requiredSkills.map(s => `<span class="skill-tag">${s.trim()}</span>`).join('')
            : '';

        const salary = currentVacancy.salaryMin && currentVacancy.salaryMax
            ? `${currentVacancy.salaryMin.toLocaleString()} - ${currentVacancy.salaryMax.toLocaleString()} ${currentVacancy.currency || 'KZT'}`
            : t('common.salary_not_specified');

        modalDetails.innerHTML = `
            <h2>${currentVacancy['title' + getCurrentLanguage().charAt(0).toUpperCase() + getCurrentLanguage().slice(1)] || currentVacancy.titleRu}</h2>
            <p style="color: var(--primary); margin-bottom: 1rem; cursor: pointer; display: inline-block; font-weight: 600;" 
               onclick="openCompanyProfileModal(${currentVacancy.employerId})"
               onmouseover="this.style.textDecoration='underline'" 
               onmouseout="this.style.textDecoration='none'">
                ${currentVacancy.employer?.companyName || t('app.company_placeholder')}
            </p>
            
            <div class="modal-info-grid">
                <div>
                    <strong>${t('vacancy.label_type')}:</strong> ${getVacancyType(currentVacancy.type)}
                </div>
                <div>
                    <strong>${t('vacancy.label_location')}:</strong> ${currentVacancy.location}
                </div>
                <div>
                    <strong>${t('vacancy.label_experience')}:</strong> ${currentVacancy.experienceYears || 0} ${t('vacancy.label_years')}
                </div>
                <div>
                    <strong>${t('vacancy.label_salary')}:</strong> ${salary}
                </div>
            </div>
            
            <h3 style="margin-top: 2rem;">${t('vacancy.label_description')}</h3>
            <p>${currentVacancy['description' + getCurrentLanguage().charAt(0).toUpperCase() + getCurrentLanguage().slice(1)] || currentVacancy.descriptionRu}</p>
            
            <h3 style="margin-top: 2rem;">${t('vacancy.label_skills')}</h3>
            <div class="vacancy-skills">${skills}</div>
        `;

        // Check if user has already applied
        if (isAuthenticated() && getUser().role !== 'EMPLOYER') {
            const existingApplication = await checkExistingApplication(vacancyId);

            if (existingApplication) {
                const statusColors = {
                    'PENDING': '#FFA500',
                    'REVIEWED': '#2196F3',
                    'ACCEPTED': '#4CAF50',
                    'REJECTED': '#F44336'
                };

                const statusTexts = {
                    'PENDING': t('status.pending') || 'Ожидание',
                    'REVIEWED': t('status.reviewed') || 'Просмотрено',
                    'ACCEPTED': t('status.accepted') || 'Принято',
                    'REJECTED': t('status.rejected') || 'Отказ'
                };

                const statusColor = statusColors[existingApplication.status] || '#666';
                const statusText = statusTexts[existingApplication.status] || existingApplication.status;

                applicationForm.innerHTML = `
                    <div style="background: #f5f5f5; padding: 1.5rem; border-radius: 8px; margin-top: 2rem; text-align: center;">
                        <h3 style="margin: 0 0 1rem 0;">${t('vacancy.already_applied_title')}</h3>
                        <span style="background: ${statusColor}; color: white; padding: 0.75rem 1.5rem; border-radius: 25px; font-size: 1rem; display: inline-block;">
                            ${t('status.' + existingApplication.status.toLowerCase())}
                        </span>
                        <p style="color: var(--text-light); margin-top: 1rem; font-size: 0.9rem;">
                            ${t('vacancy.already_applied_date_prefix')}: ${new Date(existingApplication.appliedAt).toLocaleDateString(getCurrentLanguage() === 'kk' ? 'kk-KZ' : (getCurrentLanguage() === 'ru' ? 'ru-RU' : 'en-US'))}
                        </p>
                    </div>
                `;
                applicationForm.style.display = 'block';
            } else {
                applicationForm.innerHTML = `
                    <h3 style="margin-top: 2rem;">${t('vacancies.apply_title')}</h3>
                    <textarea id="coverLetter" placeholder="${t('vacancies.cover_letter_placeholder')}" style="width: 100%; min-height: 100px; padding: 0.75rem; border: 1px solid var(--border); border-radius: 8px; margin: 1rem 0; font-family: inherit;"></textarea>
                    <button class="btn-primary" onclick="submitApplication()" style="width: 100%;">${t('vacancies.submit_application')}</button>
                `;
                applicationForm.style.display = 'block';
            }
        } else {
            applicationForm.style.display = 'none';
        }

        modal.style.display = 'flex';
    } catch (error) {
        console.error('Error loading vacancy details:', error);
        alert(t('vacancy.details_load_error'));
    }
}

// Check if user has already applied to this vacancy
async function checkExistingApplication(vacancyId) {
    try {
        const response = await fetch(`${API_URL}/applications/my`, {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });

        if (!response.ok) {
            return null;
        }

        const applications = await response.json();
        return applications.find(app => app.vacancyId === vacancyId);
    } catch (error) {
        console.error('Error checking existing application:', error);
        return null;
    }
}

function closeVacancyModal() {
    const modal = document.getElementById('vacancyModal');
    modal.style.display = 'none';
    currentVacancyId = null;
}

window.onclick = function (event) {
    const modal = document.getElementById('vacancyModal');
    if (event.target == modal) {
        closeVacancyModal();
    }
}

async function submitApplication() {
    if (!currentVacancy) return;

    const coverLetterElement = document.getElementById('coverLetter');
    const coverLetter = coverLetterElement ? coverLetterElement.value : '';

    try {
        const response = await fetch(`${API_URL}/applications`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getToken()}`
            },
            body: JSON.stringify({
                vacancyId: currentVacancy.id,
                coverLetter: coverLetter
            })
        });

        if (response.ok) {
            alert(t('vacancy.apply_success'));
            // Reload the modal to show the application status
            const vacancyId = currentVacancy.id;
            closeVacancyModal();
            setTimeout(() => {
                openVacancyModal(vacancyId);
            }, 500);
        } else {
            const error = await response.json();
            alert(error.message || t('vacancy.apply_error'));
        }
    } catch (error) {
        console.error('Error submitting application:', error);
        alert(t('app.server_error'));
    }
}

function getVacancyType(type) {
    return t('filter.type_' + type.toLowerCase()) || type;
}

async function fetchVacanciesCount() {
    try {
        const response = await fetch(`${API_URL}/vacancies`);
        const vacancies = await response.json();
        const countElement = document.getElementById('vacanciesCount');
        if (countElement) {
            countElement.textContent = vacancies.length;
        }
    } catch (error) {
        console.error('Error fetching vacancies count:', error);
    }
}

// Edit Profile Modal Functions
async function openEditProfileModal() {
    const modal = document.getElementById('editProfileModal');

    // Get current user data from the page
    const firstName = document.getElementById('userName')?.textContent?.split(' ')[0] || '';
    const lastName = document.getElementById('userName')?.textContent?.split(' ')[1] || '';
    const email = document.getElementById('userEmail')?.textContent || '';
    const phone = document.getElementById('userPhone')?.textContent || '';

    // Populate form
    document.getElementById('editFirstName').value = firstName;
    document.getElementById('editLastName').value = lastName;
    document.getElementById('editEmail').value = email;
    document.getElementById('editPhone').value = phone;
    document.getElementById('editAvatarFile').value = '';

    // Get and display current avatar
    try {
        const response = await fetch(`${API_URL}/users/profile`, {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });

        if (response.ok) {
            const profile = await response.json();
            const preview = document.getElementById('editAvatarPreview');
            if (profile.avatarUrl) {
                preview.innerHTML = `<img src="${profile.avatarUrl}" style="width: 100%; height: 100%; object-fit: cover;">`;
                const removeBtn = document.getElementById('removeAvatarBtn');
                if (removeBtn) removeBtn.style.display = 'flex';
            } else {
                preview.innerHTML = '👤';
                const removeBtn = document.getElementById('removeAvatarBtn');
                if (removeBtn) removeBtn.style.display = 'none';
            }
            document.getElementById('removeAvatarFlag').value = 'false';
        }
    } catch (error) {
        console.error('Error loading avatar:', error);
        document.getElementById('editAvatarPreview').innerHTML = '👤';
    }

    modal.style.display = 'flex';
}

function closeEditProfileModal() {
    const modal = document.getElementById('editProfileModal');
    modal.style.display = 'none';
}

// Password Modal Functions
function openPasswordModal() {
    document.getElementById('passwordModal').style.display = 'flex';
    document.getElementById('passwordForm').reset();
}

function closePasswordModal() {
    document.getElementById('passwordModal').style.display = 'none';
}

async function handlePasswordChangeSubmit(event) {
    event.preventDefault();

    const oldPassword = document.getElementById('oldPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmNewPassword = document.getElementById('confirmNewPassword').value;

    if (newPassword !== confirmNewPassword) {
        alert(t('profile.password_match_error'));
        return;
    }

    if (newPassword.length < 6) {
        alert(t('profile.password_length_error'));
        return;
    }

    try {
        const response = await fetch(`${API_URL}/users/password`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getToken()}`
            },
            body: JSON.stringify({
                oldPassword: oldPassword,
                newPassword: newPassword
            })
        });

        if (response.ok) {
            alert(t('profile.password_success'));
            closePasswordModal();
        } else {
            const error = await response.json();
            alert(t('profile.password_error') + ': ' + (error.message || ''));
        }
    } catch (error) {
        console.error('Error changing password:', error);
        alert(t('app.server_error'));
    }
}

async function handleEditProfileSubmit(event) {
    event.preventDefault();

    const updates = {
        firstName: document.getElementById('editFirstName').value,
        lastName: document.getElementById('editLastName').value,
        email: document.getElementById('editEmail').value,
        phone: document.getElementById('editPhone').value
    };

    // Handle avatar removal
    const removeAvatarFlag = document.getElementById('removeAvatarFlag');
    if (removeAvatarFlag && removeAvatarFlag.value === 'true') {
        updates.avatarUrl = null;
    }

    // Handle avatar file upload
    const avatarFile = document.getElementById('editAvatarFile').files[0];
    if (avatarFile) {
        try {
            const formData = new FormData();
            formData.append('file', avatarFile);

            const uploadResponse = await fetch(`${API_URL}/upload/avatar`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${getToken()}`
                },
                body: formData
            });

            if (!uploadResponse.ok) {
                const error = await uploadResponse.json();
                throw new Error(error.error || 'Failed to upload avatar');
            }

            const uploadResult = await uploadResponse.json();
            updates.avatarUrl = uploadResult.url;
        } catch (error) {
            console.error('Error uploading avatar:', error);
            alert(t('profile.update_error') + ': ' + error.message);
            return;
        }
    }

    try {
        const response = await fetch(`${API_URL}/users/profile`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getToken()}`
            },
            body: JSON.stringify(updates)
        });

        if (!response.ok) {
            throw new Error('Failed to update profile');
        }

        // Refresh user data in localStorage
        const userResponse = await fetch(`${API_URL}/users/profile`, {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });

        if (userResponse.ok) {
            const updatedUser = await userResponse.json();
            setUser(updatedUser);
        }

        alert(t('profile.update_success'));
        closeEditProfileModal();

        // Reload profile to show updated data
        loadProfile();
    } catch (error) {
        console.error('Error updating profile:', error);
        alert(t('profile.update_error'));
    }
}

// Update avatar preview when file is selected
document.addEventListener('DOMContentLoaded', () => {
    const avatarInput = document.getElementById('editAvatarFile');
    if (avatarInput) {
        avatarInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            const preview = document.getElementById('editAvatarPreview');

            if (file) {
                // Validate file size
                if (file.size > 5 * 1024 * 1024) {
                    alert(t('profile.avatar_size_error'));
                    e.target.value = '';
                    preview.innerHTML = '👤';
                    return;
                }

                // Validate file type
                const validTypes = ['image/jpeg', 'image/png', 'image/gif'];
                if (!validTypes.includes(file.type)) {
                    alert(t('profile.avatar_type_error'));
                    e.target.value = '';
                    preview.innerHTML = '👤';
                    return;
                }

                // Show preview
                const reader = new FileReader();
                reader.onload = (event) => {
                    preview.innerHTML = `<img src="${event.target.result}" style="width: 100%; height: 100%; object-fit: cover;">`;
                };
                reader.readAsDataURL(file);
            } else {
                preview.innerHTML = '👤';
            }
        });
    }
});


// Company Profile Functions
async function openCompanyProfileModal(employerId) {
    if (!employerId) {
        alert(t('company.info_unavailable'));
        return;
    }

    try {
        const response = await fetch(`${API_URL}/users/employer/${employerId}`);

        if (!response.ok) {
            throw new Error(t('company.load_error'));
        }

        const company = await response.json();

        const modal = document.getElementById('companyProfileModal');
        const modalContent = document.getElementById('companyProfileContent');

        const verifiedBadge = company.isVerified
            ? `<span style="background: linear-gradient(135deg, #4CAF50, #45a049); color: white; padding: 0.4rem 1rem; border-radius: 20px; font-size: 0.85rem; margin-left: 0.75rem; box-shadow: 0 2px 8px rgba(76, 175, 80, 0.3); display: inline-flex; align-items: center; gap: 0.3rem;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>${t('company.verified')}</span>`
            : '';

        modalContent.innerHTML = `
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 2rem; margin: -1.5rem -1.5rem 2rem -1.5rem; border-radius: 12px 12px 0 0; color: white; box-shadow: 0 4px 20px rgba(0,0,0,0.1);">
                <h2 style="margin: 0; font-size: 2rem; font-weight: 700; color: white; display: flex; align-items: center; flex-wrap: wrap;">
                    ${company.companyName || t('app.company_placeholder')}
                    ${verifiedBadge}
                </h2>
                ${company.industry ? `
                    <div style="margin-top: 1rem; display: flex; align-items: center; gap: 0.5rem; font-size: 1.1rem; opacity: 0.95;">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
                        </svg>
                        <span>${company.industry}</span>
                    </div>
                ` : ''}
            </div>
            
            ${company.companyDescription ? `
                <div style="margin-bottom: 2rem; padding: 1.5rem; background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%); border-radius: 12px; border-left: 4px solid #667eea;">
                    <h3 style="margin: 0 0 1rem 0; color: #2d3748; font-size: 1.2rem; font-weight: 600; display: flex; align-items: center; gap: 0.5rem;">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                            <polyline points="14 2 14 8 20 8"></polyline>
                            <line x1="16" y1="13" x2="8" y2="13"></line>
                            <line x1="16" y1="17" x2="8" y2="17"></line>
                            <polyline points="10 9 9 9 8 9"></polyline>
                        </svg>
                        О компании
                    </h3>
                    <p style="color: #4a5568; line-height: 1.8; margin: 0; font-size: 1rem;">${company.companyDescription}</p>
                </div>
            ` : ''}
            
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1.25rem; margin-top: 1.5rem;">
                ${company.companySize ? `
                    <div style="padding: 1.5rem; background: white; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.08); border: 1px solid #e2e8f0; transition: transform 0.2s, box-shadow 0.2s;" onmouseover="this.style.transform='translateY(-4px)'; this.style.boxShadow='0 4px 20px rgba(0,0,0,0.12)';" onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 2px 12px rgba(0,0,0,0.08)';">
                        <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.75rem;">
                            <div style="background: linear-gradient(135deg, #667eea, #764ba2); padding: 0.6rem; border-radius: 10px; display: flex; align-items: center; justify-content: center;">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                                    <circle cx="9" cy="7" r="4"></circle>
                                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                                    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                                </svg>
                            </div>
                            <strong style="color: #2d3748; font-size: 0.9rem; text-transform: uppercase; letter-spacing: 0.5px;">${t('company.size_label')}</strong>
                        </div>
                        <p style="margin: 0; color: #4a5568; font-size: 1.1rem; font-weight: 500; padding-left: 3rem;">${company.companySize}</p>
                    </div>
                ` : ''}
                
                ${company.address ? `
                    <div style="padding: 1.5rem; background: white; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.08); border: 1px solid #e2e8f0; transition: transform 0.2s, box-shadow 0.2s;" onmouseover="this.style.transform='translateY(-4px)'; this.style.boxShadow='0 4px 20px rgba(0,0,0,0.12)';" onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 2px 12px rgba(0,0,0,0.08)';">
                        <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.75rem;">
                            <div style="background: linear-gradient(135deg, #f093fb, #f5576c); padding: 0.6rem; border-radius: 10px; display: flex; align-items: center; justify-content: center;">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                                    <circle cx="12" cy="10" r="3"></circle>
                                </svg>
                            </div>
                            <strong style="color: #2d3748; font-size: 0.9rem; text-transform: uppercase; letter-spacing: 0.5px;">${t('company.address_label')}</strong>
                        </div>
                        <p style="margin: 0; color: #4a5568; font-size: 1rem; padding-left: 3rem;">${company.address}</p>
                    </div>
                ` : ''}

                ${company.phoneNumber ? `
                    <div style="padding: 1.5rem; background: white; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.08); border: 1px solid #e2e8f0; transition: transform 0.2s, box-shadow 0.2s;" onmouseover="this.style.transform='translateY(-4px)'; this.style.boxShadow='0 4px 20px rgba(0,0,0,0.12)';" onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 2px 12px rgba(0,0,0,0.08)';">
                        <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.75rem;">
                            <div style="background: linear-gradient(135deg, #4facfe, #00f2fe); padding: 0.6rem; border-radius: 10px; display: flex; align-items: center; justify-content: center;">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                                </svg>
                            </div>
                            <strong style="color: #2d3748; font-size: 0.9rem; text-transform: uppercase; letter-spacing: 0.5px;">${t('profile.company_phone')}</strong>
                        </div>
                        <p style="margin: 0; color: #4a5568; font-size: 1.1rem; font-weight: 500; padding-left: 3rem;">${company.phoneNumber}</p>
                    </div>
                ` : ''}
                
                ${company.website ? `
                    <div style="padding: 1.5rem; background: white; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.08); border: 1px solid #e2e8f0; transition: transform 0.2s, box-shadow 0.2s;" onmouseover="this.style.transform='translateY(-4px)'; this.style.boxShadow='0 4px 20px rgba(0,0,0,0.12)';" onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 2px 12px rgba(0,0,0,0.08)';">
                        <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.75rem;">
                            <div style="background: linear-gradient(135deg, #4facfe, #00f2fe); padding: 0.6rem; border-radius: 10px; display: flex; align-items: center; justify-content: center;">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <circle cx="12" cy="12" r="10"></circle>
                                    <line x1="2" y1="12" x2="22" y2="12"></line>
                                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
                                </svg>
                            </div>
                            <strong style="color: #2d3748; font-size: 0.9rem; text-transform: uppercase; letter-spacing: 0.5px;">${t('company.website_label')}</strong>
                        </div>
                        <p style="margin: 0; padding-left: 3rem; word-break: break-all; overflow-wrap: break-word;">
                            <a href="${company.website.startsWith('http') ? company.website : 'https://' + company.website}" 
                               target="_blank" 
                               style="color: #667eea; text-decoration: none; font-weight: 500; font-size: 1rem; display: inline-flex; align-items: center; gap: 0.4rem; transition: color 0.2s; word-break: break-all;"
                               onmouseover="this.style.color='#764ba2';"
                               onmouseout="this.style.color='#667eea';">
                                ${company.website}
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink: 0;">
                                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                                    <polyline points="15 3 21 3 21 9"></polyline>
                                    <line x1="10" y1="14" x2="21" y2="3"></line>
                                </svg>
                            </a>
                        </p>
                    </div>
                ` : ''}
            </div>
        `;

        modal.style.display = 'flex';
    } catch (error) {
        console.error('Error loading company profile:', error);
        alert(t('company.load_error'));
    }
}

function closeCompanyProfileModal() {
    const modal = document.getElementById('companyProfileModal');
    modal.style.display = 'none';
}

// Student Profile Functions
async function openStudentProfileModal(studentId) {
    if (!studentId) {
        alert(t('student.info_unavailable'));
        return;
    }

    try {
        const response = await fetch(`${API_URL}/users/student/${studentId}`);

        if (!response.ok) {
            throw new Error(t('student.load_error'));
        }

        const student = await response.json();

        const modal = document.getElementById('studentProfileModal');
        const modalContent = document.getElementById('studentProfileContent');

        const fullName = `${student.firstName || ''} ${student.lastName || ''}`.trim() || t('profile.role_student');
        const skills = student.skills && Array.isArray(student.skills)
            ? student.skills.map(s => `<span style="background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 0.4rem 0.8rem; border-radius: 16px; font-size: 0.85rem; display: inline-block; margin: 0.25rem;">${s}</span>`).join('')
            : '';

        modalContent.innerHTML = `
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 2rem; margin: -1.5rem -1.5rem 2rem -1.5rem; border-radius: 12px 12px 0 0; color: white; box-shadow: 0 4px 20px rgba(0,0,0,0.1);">
                <div style="display: flex; align-items: center; gap: 1.5rem;">
                    <div style="width: 80px; height: 80px; border-radius: 50%; background: rgba(255,255,255,0.2); display: flex; align-items: center; justify-content: center; font-size: 2.5rem; overflow: hidden; border: 3px solid rgba(255,255,255,0.3);">
                        ${student.avatarUrl
                ? `<img src="${student.avatarUrl}" style="width: 100%; height: 100%; object-fit: cover;">`
                : '👤'}
                    </div>
                    <div style="flex: 1;">
                        <h2 style="margin: 0; font-size: 2rem; font-weight: 700; color: white;">
                            ${fullName}
                        </h2>
                        <div style="margin-top: 0.25rem; font-size: 1.1rem; opacity: 0.9; font-weight: 500;">
                            ${student.role === 'GRADUATE' ? t('profile.role_graduate') : t('profile.role_student')}
                        </div>
                        ${student.specialization ? `
                            <div style="margin-top: 0.5rem; display: flex; align-items: center; gap: 0.5rem; font-size: 1.1rem; opacity: 0.95;">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M22 10v6M2 10l10-5 10 5-10 5z"></path>
                                    <path d="M6 12v5c3 3 9 3 12 0v-5"></path>
                                </svg>
                                <span>${student.specialization}</span>
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
            
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1.25rem; margin-bottom: 2rem;">
                ${student.email ? `
                    <div style="padding: 1.5rem; background: white; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.08); border: 1px solid #e2e8f0;">
                        <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.75rem;">
                            <div style="background: linear-gradient(135deg, #4facfe, #00f2fe); padding: 0.6rem; border-radius: 10px;">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                                    <polyline points="22,6 12,13 2,6"></polyline>
                                </svg>
                            </div>
                            <strong style="color: #2d3748; font-size: 0.9rem; text-transform: uppercase; letter-spacing: 0.5px;">Email</strong>
                        </div>
                        <p style="margin: 0; color: #4a5568; font-size: 1rem; padding-left: 3rem; word-break: break-all;">${student.email}</p>
                    </div>
                ` : ''}
                
                ${student.phone ? `
                    <div style="padding: 1.5rem; background: white; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.08); border: 1px solid #e2e8f0;">
                        <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.75rem;">
                            <div style="background: linear-gradient(135deg, #f093fb, #f5576c); padding: 0.6rem; border-radius: 10px;">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                                </svg>
                            </div>
                            <strong style="color: #2d3748; font-size: 0.9rem; text-transform: uppercase; letter-spacing: 0.5px;">${t('profile.phone')}</strong>
                        </div>
                        <p style="margin: 0; color: #4a5568; font-size: 1rem; padding-left: 3rem;">${student.phone}</p>
                    </div>
                ` : ''}
            </div>
            
            ${student.bio ? `
                <div style="margin-bottom: 2rem; padding: 1.5rem; background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%); border-radius: 12px; border-left: 4px solid #667eea;">
                    <h3 style="margin: 0 0 1rem 0; color: #2d3748; font-size: 1.2rem; font-weight: 600; display: flex; align-items: center; gap: 0.5rem;">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                            <circle cx="12" cy="7" r="4"></circle>
                        </svg>
                        ${t('student.label_bio')}
                    </h3>
                    <p style="color: #4a5568; line-height: 1.8; margin: 0; font-size: 1rem;">${student.bio}</p>
                </div>
            ` : ''}
            
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1.25rem; margin-bottom: 2rem;">
                ${student.university ? `
                    <div style="padding: 1.5rem; background: white; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.08); border: 1px solid #e2e8f0;">
                        <strong style="color: #2d3748; font-size: 0.9rem; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 0.5rem;">🎓 ${t('student.label_university')}</strong>
                        <p style="margin: 0; color: #4a5568; font-size: 1rem;">${student.university}</p>
                    </div>
                ` : ''}
                
                ${student.faculty ? `
                    <div style="padding: 1.5rem; background: white; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.08); border: 1px solid #e2e8f0;">
                        <strong style="color: #2d3748; font-size: 0.9rem; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 0.5rem;">📚 ${t('student.label_faculty')}</strong>
                        <p style="margin: 0; color: #4a5568; font-size: 1rem;">${student.faculty}</p>
                    </div>
                ` : ''}
                
                ${student.course ? `
                    <div style="padding: 1.5rem; background: white; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.08); border: 1px solid #e2e8f0;">
                        <strong style="color: #2d3748; font-size: 0.9rem; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 0.5rem;">📖 ${t('student.label_course')}</strong>
                        <p style="margin: 0; color: #4a5568; font-size: 1rem;">${student.course}</p>
                    </div>
                ` : ''}
                
                ${student.graduationYear ? `
                    <div style="padding: 1.5rem; background: white; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.08); border: 1px solid #e2e8f0;">
                        <strong style="color: #2d3748; font-size: 0.9rem; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 0.5rem;">🎯 ${t('student.label_grad_year')}</strong>
                        <p style="margin: 0; color: #4a5568; font-size: 1rem;">${student.graduationYear}</p>
                    </div>
                ` : ''}
                
                ${student.gpa ? `
                    <div style="padding: 1.5rem; background: white; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.08); border: 1px solid #e2e8f0;">
                        <strong style="color: #2d3748; font-size: 0.9rem; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 0.5rem;">⭐ ${t('student.label_gpa')}</strong>
                        <p style="margin: 0; color: #4a5568; font-size: 1rem;">${student.gpa}</p>
                    </div>
                ` : ''}
            </div>
            
            ${skills ? `
                <div style="margin-bottom: 2rem;">
                    <h3 style="margin: 0 0 1rem 0; color: #2d3748; font-size: 1.2rem; font-weight: 600;">💼 ${t('student.label_skills')}</h3>
                    <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
                        ${skills}
                    </div>
                </div>
            ` : ''}
            
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1.25rem;">
                ${student.linkedinUrl ? `
                    <a href="${student.linkedinUrl}" target="_blank" style="padding: 1.5rem; background: white; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.08); border: 1px solid #e2e8f0; text-decoration: none; transition: transform 0.2s;" onmouseover="this.style.transform='translateY(-4px)'" onmouseout="this.style.transform='translateY(0)'">
                        <strong style="color: #0077b5; font-size: 0.9rem; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 0.5rem;">🔗 LinkedIn</strong>
                        <p style="margin: 0; color: #4a5568; font-size: 0.9rem; word-break: break-all;">Открыть профиль →</p>
                    </a>
                ` : ''}
                
                ${student.githubUrl ? `
                    <a href="${student.githubUrl}" target="_blank" style="padding: 1.5rem; background: white; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.08); border: 1px solid #e2e8f0; text-decoration: none; transition: transform 0.2s;" onmouseover="this.style.transform='translateY(-4px)'" onmouseout="this.style.transform='translateY(0)'">
                        <strong style="color: #333; font-size: 0.9rem; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 0.5rem;">💻 GitHub</strong>
                        <p style="margin: 0; color: #4a5568; font-size: 0.9rem; word-break: break-all;">Открыть профиль →</p>
                    </a>
                ` : ''}
                
                ${student.portfolioUrl ? `
                    <a href="${student.portfolioUrl}" target="_blank" style="padding: 1.5rem; background: white; border-radius: 12px; box-shadow: 0 2px 12px rgba(0,0,0,0.08); border: 1px solid #e2e8f0; text-decoration: none; transition: transform 0.2s;" onmouseover="this.style.transform='translateY(-4px)'" onmouseout="this.style.transform='translateY(0)'">
                        <strong style="color: #667eea; font-size: 0.9rem; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 0.5rem;">🌐 Портфолио</strong>
                        <p style="margin: 0; color: #4a5568; font-size: 0.9rem; word-break: break-all;">Открыть сайт →</p>
                    </a>
                ` : ''}
                
                ${student.cvFileUrl ? `
                    <a href="${student.cvFileUrl}" target="_blank" style="padding: 1.5rem; background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 12px; box-shadow: 0 2px 12px rgba(102, 126, 234, 0.3); text-decoration: none; transition: transform 0.2s; color: white;" onmouseover="this.style.transform='translateY(-4px)'" onmouseout="this.style.transform='translateY(0)'">
                        <strong style="font-size: 0.9rem; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 0.5rem;">📄 Резюме (CV)</strong>
                        <p style="margin: 0; font-size: 0.9rem;">Скачать →</p>
                    </a>
                ` : ''}
            </div>
        `;

        modal.style.display = 'flex';
    } catch (error) {
        console.error('Error loading student profile:', error);
        alert(t('student.load_error'));
    }
}

function closeStudentProfileModal() {
    const modal = document.getElementById('studentProfileModal');
    modal.style.display = 'none';
}

// Profile Functions
async function loadProfile() {
    const loadingProfile = document.getElementById('loadingProfile');
    const profileContent = document.getElementById('profileContent');

    try {
        const response = await fetch(`${API_URL}/users/profile`, {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });

        if (!response.ok) {
            throw new Error(t('profile.load_error'));
        }

        const profile = await response.json();

        // Sync profile data with localStorage user object
        const user = getUser();
        if (user) {
            user.firstName = profile.firstName;
            user.lastName = profile.lastName;
            user.email = profile.email;
            user.phone = profile.phone;
            user.avatarUrl = profile.avatarUrl;
            setUser(user);
        }

        document.getElementById('userName').textContent = `${profile.firstName} ${profile.lastName}`;
        document.getElementById('userEmail').textContent = profile.email;
        document.getElementById('userPhone').textContent = profile.phone || t('profile.label_not_specified');
        const roles = {
            'STUDENT': t('profile.role_student'),
            'GRADUATE': t('profile.role_graduate'),
            'EMPLOYER': t('profile.role_employer')
        };
        document.getElementById('userRole').textContent = roles[profile.role] || profile.role;

        // Display avatar if available
        const avatarElement = document.getElementById('userAvatar');
        if (profile.avatarUrl) {
            avatarElement.innerHTML = `<img src="${profile.avatarUrl}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">`;
        } else {
            avatarElement.textContent = '👤';
        }

        if (user.role === 'STUDENT' || user.role === 'GRADUATE') {
            document.getElementById('studentProfile').style.display = 'block';
            loadStudentProfile(profile);
        } else if (user.role === 'EMPLOYER') {
            document.getElementById('employerProfile').style.display = 'block';
            loadEmployerProfile(profile);
        } else if (user.role === 'ADMIN') {
            // Admin doesn't have a specific profile form yet, just show basic info
        }

        loadingProfile.style.display = 'none';
        profileContent.style.display = 'block';
    } catch (error) {
        console.error('Error loading profile:', error);
        loadingProfile.innerHTML = `<p>${t('profile.load_error')}</p>`;
    }
}

function loadStudentProfile(profile) {
    // Extract student profile data from nested object
    const studentData = profile.studentProfile || {};

    // Always set values, even if empty
    document.getElementById('university').value = studentData.university || '';
    document.getElementById('faculty').value = studentData.faculty || '';
    document.getElementById('specialization').value = studentData.specialization || '';
    document.getElementById('course').value = studentData.course || '';
    document.getElementById('graduationYear').value = studentData.graduationYear || '';
    document.getElementById('gpa').value = studentData.gpa || '';

    // Convert skills array to comma-separated string
    if (studentData.skills && Array.isArray(studentData.skills)) {
        document.getElementById('skills').value = studentData.skills.join(', ');
    } else {
        document.getElementById('skills').value = studentData.skills || '';
    }

    document.getElementById('bio').value = studentData.bio || '';
    document.getElementById('linkedinUrl').value = studentData.linkedinUrl || '';
    document.getElementById('githubUrl').value = studentData.githubUrl || '';

    // Load student's applications
    loadMyApplications();
}

function loadEmployerProfile(profile) {
    // Extract employer profile data from nested object
    const employerData = profile.employerProfile || {};

    // Always set values, even if empty
    document.getElementById('companyName').value = employerData.companyName || '';
    document.getElementById('companyDescription').value = employerData.companyDescription || '';
    document.getElementById('industry').value = employerData.industry || '';
    document.getElementById('companySize').value = employerData.companySize || '';
    document.getElementById('website').value = employerData.website || '';
    document.getElementById('address').value = employerData.address || '';
    document.getElementById('companyPhone').value = employerData.phoneNumber || '';

    // Load employer's vacancies
    loadEmployerVacancies();
}

// Load student's applications
async function loadMyApplications() {
    const container = document.getElementById('myApplications');

    try {
        const response = await fetch(`${API_URL}/applications/my`, {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to load applications');
        }

        const applications = await response.json();

        if (applications.length === 0) {
            container.innerHTML = `<p style="color: var(--text-light);">${t('my_applications.empty')}</p>`;
            return;
        }

        container.innerHTML = applications.map(app => createApplicationCard(app)).join('');
    } catch (error) {
        console.error('Error loading applications:', error);
        container.innerHTML = `<p style="color: var(--error);">${t('my_applications.error')}</p>`;
    }
}

// Create application card for student view
function createApplicationCard(application) {
    const statusColors = {
        'PENDING': '#FFA500',
        'REVIEWED': '#2196F3',
        'ACCEPTED': '#4CAF50',
        'REJECTED': '#F44336'
    };

    const statusTexts = {
        'PENDING': '⏳ Ожидание',
        'REVIEWED': '👀 Просмотрено',
        'ACCEPTED': '✅ Принято',
        'REJECTED': '❌ Отказ'
    };

    const statusColor = statusColors[application.status] || '#666';
    const statusText = statusTexts[application.status] || application.status;

    return `
        <div class="application-card" style="border: 1px solid var(--border); border-radius: 8px; padding: 1.5rem; margin-bottom: 1rem; background: white;">
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
                <div style="flex: 1;">
                    <h4 style="margin: 0 0 0.5rem 0;">${application.vacancyTitle}</h4>
                    <p style="color: var(--primary); margin: 0; cursor: pointer; font-weight: 500;" 
                       onclick="openCompanyProfileModal(${application.employerId})"
                       onmouseover="this.style.textDecoration='underline'" 
                       onmouseout="this.style.textDecoration='none'">
                        🏢 ${application.companyName || t('app.company_placeholder')}
                    </p>
                </div>
                <span style="background: ${statusColor}; color: white; padding: 0.5rem 1rem; border-radius: 20px; font-size: 0.85rem; white-space: nowrap;">
                    ${statusText}
                </span>
            </div>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0.5rem 0;">📅 Подано: ${new Date(application.appliedAt).toLocaleDateString('ru-RU')}</p>
            ${application.coverLetter ? `<p style="color: var(--text-secondary); font-size: 0.9rem; margin-top: 1rem;"><strong>Сопроводительное письмо:</strong><br>${application.coverLetter}</p>` : ''}
            ${application.employerMessage ? `
                <div style="background: #f8f9fa; border-left: 4px solid ${statusColor}; padding: 1rem; margin-top: 1rem; border-radius: 4px;">
                    <p style="margin: 0; font-weight: 600; color: var(--text-secondary);">💬 Сообщение от работодателя:</p>
                    <p style="margin: 0.5rem 0 0 0; color: var(--text-secondary);">${application.employerMessage}</p>
                </div>
            ` : ''}
            ${application.status === 'ACCEPTED' && application.interviewTime ? `
                <div style="background: #e8f5e9; border-left: 4px solid #4CAF50; padding: 1rem; margin-top: 1rem; border-radius: 4px;">
                    <p style="margin: 0; font-weight: 600; color: #2e7d32;">📅 Собеседование назначено:</p>
                    <p style="margin: 0.5rem 0 0 0; color: #2e7d32; font-size: 1.1rem; font-weight: 600;">${new Date(application.interviewTime).toLocaleString('ru-RU', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    })}</p>
                </div>
            ` : ''}
        </div>
    `;
}

// Load employer's vacancies with application counts
async function loadEmployerVacancies() {
    const container = document.getElementById('myVacancies');

    try {
        const response = await fetch(`${API_URL}/vacancies/my`, {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to load vacancies');
        }

        const data = await response.json();
        // Handle paginated response - backend returns Page object with 'content' field
        const vacancies = data.content || data;

        if (!vacancies || vacancies.length === 0) {
            container.innerHTML = `<p style="color: var(--text-light);">${t('my_vacancies.empty')}</p>`;
            return;
        }

        container.innerHTML = vacancies.map(vacancy => createEmployerVacancyCard(vacancy)).join('');
    } catch (error) {
        console.error('Error loading vacancies:', error);
        container.innerHTML = `<p style="color: var(--error);">${t('my_vacancies.error')}</p>`;
    }
}

// Load vacancies for my-vacancies.html page
async function loadMyVacancies() {
    const loadingDiv = document.getElementById('loadingVacancies');
    const contentDiv = document.getElementById('vacanciesContent');
    const listDiv = document.getElementById('myVacanciesList');
    const emptyState = document.getElementById('emptyState');

    try {
        const response = await fetch(`${API_URL}/vacancies/my`, {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to load vacancies');
        }

        const data = await response.json();
        const vacancies = data.content || data;

        loadingDiv.style.display = 'none';
        contentDiv.style.display = 'block';

        if (!vacancies || vacancies.length === 0) {
            emptyState.style.display = 'block';
            listDiv.style.display = 'none';
        } else {
            emptyState.style.display = 'none';
            listDiv.style.display = 'block';
            listDiv.innerHTML = vacancies.map(vacancy => createEmployerVacancyCard(vacancy)).join('');
        }
    } catch (error) {
        console.error('Error loading vacancies:', error);
        loadingDiv.innerHTML = `<p style="color: var(--error);">${t('my_vacancies.error')}</p>`;
    }
}


// Create vacancy card for employer view
function createEmployerVacancyCard(vacancy) {
    const title = vacancy.titleRu || vacancy.titleEn || vacancy.titleKk || 'Без названия';
    const safeTitle = title.replace(/"/g, '&quot;').replace(/'/g, '&#39;');

    let statusLabel = '';
    let statusColor = '';
    let statusIcon = '';

    if (vacancy.status === 'PENDING') {
        statusLabel = t('vacancy.status.pending');
        statusColor = '#FFA500'; // Orange
        statusIcon = '⏳';
    } else if (vacancy.status === 'REJECTED') {
        statusLabel = t('vacancy.status.rejected');
        statusColor = '#F44336'; // Red
        statusIcon = '❌';
    } else {
        // APPROVED or legacy
        if (vacancy.isActive) {
            statusLabel = t('vacancy.status.active');
            statusColor = '#4CAF50'; // Green
            statusIcon = '✅';
        } else {
            statusLabel = t('vacancy.status.inactive');
            statusColor = '#999'; // Grey
            statusIcon = '⏸️';
        }
    }

    return `
        <div class="vacancy-card" style="border: 1px solid var(--border); border-radius: 8px; padding: 1.5rem; margin-bottom: 1rem; background: white;">
            <div style="display: flex; justify-content: space-between; align-items: start;">
                <div style="flex: 1;">
                    <h4 style="margin: 0 0 0.5rem 0;">${title}</h4>
                    <p style="color: var(--text-light); margin: 0.5rem 0;">📍 ${vacancy.location || t('common.location_not_specified')} • 💼 ${getVacancyType(vacancy.type)}</p>
                    <p style="color: var(--text-light); font-size: 0.9rem; margin: 0.5rem 0;">📅 ${t('my_vacancies.label_created')}: ${new Date(vacancy.createdAt).toLocaleDateString(getCurrentLanguage() === 'kk' ? 'kk-KZ' : (getCurrentLanguage() === 'ru' ? 'ru-RU' : 'en-US'))}</p>
                </div>
                <div style="text-align: right;">
                    <span style="background: ${statusColor}; color: white; padding: 0.5rem 1rem; border-radius: 20px; font-size: 0.85rem; display: inline-block; margin-bottom: 0.5rem;">
                        ${statusIcon} ${statusLabel}
                    </span>
                </div>
            </div>
            <div style="display: flex; gap: 1rem; margin-top: 1rem;">
                <button class="btn-primary" style="flex: 1;" onclick="viewVacancyApplications(${vacancy.id}, '${safeTitle}')" data-vacancy-id="${vacancy.id}">👥 ${t('my_vacancies.view_apps')}</button>
                ${(vacancy.status === 'APPROVED' && vacancy.isActive) ?
            `<button class="btn-outline" style="color: #F44336; border-color: #F44336;" onclick="deactivateVacancy(${vacancy.id})">🗑️ ${t('my_vacancies.deactivate')}</button>` :
            (vacancy.status === 'APPROVED' && !vacancy.isActive) ?
                `<button class="btn-outline" style="color: #4CAF50; border-color: #4CAF50;" onclick="activateVacancy(${vacancy.id})">✨ ${t('my_vacancies.activate')}</button>` : ''
        }
            </div>
        </div>
    `;
}

// Helper function to decode HTML entities
function decodeHtmlEntities(text) {
    const textarea = document.createElement('textarea');
    textarea.innerHTML = text;
    return textarea.value;
}

// View applications for a specific vacancy
async function viewVacancyApplications(vacancyId, vacancyTitle) {
    const modal = document.getElementById('vacancyModal');
    const modalDetails = document.getElementById('modalVacancyDetails');

    // Decode HTML entities in title
    const decodedTitle = decodeHtmlEntities(vacancyTitle);

    modalDetails.innerHTML = `<div class="loading"><div class="spinner"></div><p>${t('my_applications.loading')}</p></div>`;
    modal.style.display = 'flex';

    try {
        const response = await fetch(`${API_URL}/applications/vacancy/${vacancyId}`, {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to load applications');
        }

        const applications = await response.json();

        if (applications.length === 0) {
            modalDetails.innerHTML = `
                <h2>${decodedTitle}</h2>
                <p style="color: var(--text-light); margin-top: 2rem;">${t('my_vacancies.no_apps')}</p>
            `;
            return;
        }

        modalDetails.innerHTML = `
            <h2>${decodedTitle}</h2>
            <p style="color: var(--text-light); margin-bottom: 2rem;">${t('my_vacancies.total_prefix')}: ${applications.length}</p>
            <div style="max-height: 500px; overflow-y: auto;">
                ${applications.map(app => createEmployerApplicationCard(app)).join('')}
            </div>
        `;
    } catch (error) {
        console.error('Error loading applications:', error);
        modalDetails.innerHTML = `<p style="color: var(--error);">${t('my_applications.error')}</p>`;
    }
}

// Create application card for employer view
function createEmployerApplicationCard(application) {
    const statusColors = {
        'PENDING': '#FFA500',
        'REVIEWED': '#2196F3',
        'ACCEPTED': '#4CAF50',
        'REJECTED': '#F44336'
    };

    const statusTexts = {
        'PENDING': '⏳ Ожидание',
        'REVIEWED': '👀 Просмотрено',
        'ACCEPTED': '✅ Принято',
        'REJECTED': '❌ Отказ'
    };

    const statusColor = statusColors[application.status] || '#666';
    const statusText = statusTexts[application.status] || application.status;

    return `
        <div class="application-card" style="border: 1px solid var(--border); border-radius: 8px; padding: 1.5rem; margin-bottom: 1rem; background: white;">
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
                <div>
                    <h4 style="margin: 0 0 0.5rem 0; cursor: pointer; color: var(--primary); text-decoration: underline;" onclick="event.stopPropagation(); openStudentProfileModal(${application.studentId})">${application.studentName}</h4>
                    <p style="color: var(--text-light); margin: 0;">📧 ${application.studentEmail}</p>
                    ${application.studentPhone ? `<p style="color: var(--text-light); margin: 0.25rem 0;">📱 ${application.studentPhone}</p>` : ''}
                </div>
                <span style="background: ${statusColor}; color: white; padding: 0.5rem 1rem; border-radius: 20px; font-size: 0.85rem; white-space: nowrap;">
                    ${t('status.' + application.status.toLowerCase())}
                </span>
            </div>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0.5rem 0;">📅 ${t('vacancy.already_applied_date_prefix')}: ${new Date(application.appliedAt).toLocaleDateString(getCurrentLanguage() === 'kk' ? 'kk-KZ' : (getCurrentLanguage() === 'ru' ? 'ru-RU' : 'en-US'))}</p>
            ${application.coverLetter ? `<p style="color: var(--text-secondary); font-size: 0.9rem; margin-top: 1rem;"><strong>${t('vacancies.cover_letter_placeholder')}:</strong><br>${application.coverLetter}</p>` : ''}
            ${application.status === 'PENDING' || application.status === 'REVIEWED' ? `
                <div style="display: flex; gap: 1rem; margin-top: 1rem;">
                    <button class="btn-primary" style="background: #4CAF50; flex: 1;" onclick="openAcceptModal(${application.id}, ${application.vacancyId}, '${application.studentName.replace(/'/g, "\\'")}')">✅ ${t('common.accept')}</button>
                    <button class="btn-outline" style="color: #F44336; border-color: #F44336; flex: 1;" onclick="openRejectModal(${application.id}, ${application.vacancyId}, '${application.studentName.replace(/'/g, "\\'")}')">❌ ${t('common.reject')}</button>
                </div>
            ` : ''}
        </div>
    `;
}

// Variables to store current application being processed
let currentApplicationId = null;
let currentVacancyId = null;

// Open accept modal
function openAcceptModal(applicationId, vacancyId, studentName) {
    currentApplicationId = applicationId;
    currentVacancyId = vacancyId;

    // Set default message
    document.getElementById('acceptMessage').value = t('my_vacancies.accept_msg_default').replace('{name}', studentName);
    document.getElementById('interviewTime').value = '';

    document.getElementById('acceptModal').style.display = 'flex';
}

// Close accept modal
function closeAcceptModal() {
    document.getElementById('acceptModal').style.display = 'none';
    currentApplicationId = null;
    currentVacancyId = null;
}

// Open reject modal
function openRejectModal(applicationId, vacancyId, studentName) {
    currentApplicationId = applicationId;
    currentVacancyId = vacancyId;

    // Set default message
    document.getElementById('rejectMessage').value = t('my_vacancies.reject_msg_default').replace('{name}', studentName);

    document.getElementById('rejectModal').style.display = 'flex';
}

// Close reject modal
function closeRejectModal() {
    document.getElementById('rejectModal').style.display = 'none';
    currentApplicationId = null;
    currentVacancyId = null;
}

// Submit accept application
async function submitAcceptApplication(e) {
    e.preventDefault();

    const employerMessage = document.getElementById('acceptMessage').value;
    const interviewTime = document.getElementById('interviewTime').value;

    if (!employerMessage || !interviewTime) {
        alert(t('my_vacancies.fill_all_fields'));
        return;
    }

    try {
        const response = await fetch(`${API_URL}/applications/${currentApplicationId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getToken()}`
            },
            body: JSON.stringify({
                status: 'ACCEPTED',
                employerMessage: employerMessage,
                interviewTime: interviewTime
            })
        });

        if (!response.ok) {
            throw new Error('Failed to update status');
        }

        // Close modal
        document.getElementById('acceptModal').style.display = 'none';
        currentApplicationId = null;

        // Get the modal title and reload applications
        const modalTitle = document.querySelector('#modalVacancyDetails h2').textContent;
        alert(t('my_vacancies.accept_success'));
        viewVacancyApplications(currentVacancyId, modalTitle);
    } catch (error) {
        console.error('Error accepting application:', error);
        alert(t('profile.update_error'));
    }
}

// Submit reject application
async function submitRejectApplication(e) {
    e.preventDefault();

    const employerMessage = document.getElementById('rejectMessage').value;

    try {
        const response = await fetch(`${API_URL}/applications/${currentApplicationId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getToken()}`
            },
            body: JSON.stringify({
                status: 'REJECTED',
                employerMessage: employerMessage || null
            })
        });

        if (!response.ok) {
            throw new Error('Failed to update status');
        }

        // Close modal
        document.getElementById('rejectModal').style.display = 'none';
        currentApplicationId = null;

        // Get the modal title and reload applications
        const modalTitle = document.querySelector('#modalVacancyDetails h2').textContent;
        alert(t('my_vacancies.reject_success'));
        viewVacancyApplications(currentVacancyId, modalTitle);
    } catch (error) {
        console.error('Error rejecting application:', error);
        alert(t('profile.update_error'));
    }
}

// Deactivate vacancy
async function deactivateVacancy(vacancyId) {
    if (!confirm(t('my_vacancies.deactivate_confirm'))) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/vacancies/${vacancyId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to deactivate vacancy');
        }

        alert(t('my_vacancies.deactivate_success'));

        // Reload employer vacancies
        loadMyVacancies();
    } catch (error) {
        console.error('Error deactivating vacancy:', error);
        alert(t('profile.update_error'));
    }
}

// Activate vacancy
async function activateVacancy(vacancyId) {
    if (!confirm(t('my_vacancies.activate_confirm'))) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/vacancies/${vacancyId}/activate`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });

        if (!response.ok) {
            throw new Error('Failed to activate vacancy');
        }

        alert(t('my_vacancies.activate_success'));

        // Reload employer vacancies
        loadMyVacancies();
    } catch (error) {
        console.error('Error activating vacancy:', error);
        alert(t('profile.update_error'));
    }
}

// Handle student profile update
async function handleUpdateStudentProfile(e) {
    e.preventDefault();

    // Parse skills from comma-separated string to array
    const skillsInput = document.getElementById('skills').value;
    const skillsArray = skillsInput ? skillsInput.split(',').map(s => s.trim()).filter(s => s.length > 0) : [];

    const profileData = {
        university: document.getElementById('university').value,
        faculty: document.getElementById('faculty').value,
        specialization: document.getElementById('specialization').value,
        course: parseInt(document.getElementById('course').value) || null,
        graduationYear: parseInt(document.getElementById('graduationYear').value) || null,
        gpa: parseFloat(document.getElementById('gpa').value) || null,
        skills: skillsArray,
        bio: document.getElementById('bio').value,
        linkedinUrl: document.getElementById('linkedinUrl').value,
        githubUrl: document.getElementById('githubUrl').value
    };

    try {
        const response = await fetch(`${API_URL}/users/student-profile`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getToken()}`
            },
            body: JSON.stringify(profileData)
        });

        if (response.ok) {
            alert(t('profile.update_success'));

            // Update user data in localStorage
            const userResponse = await fetch(`${API_URL}/users/profile`, {
                headers: { 'Authorization': `Bearer ${getToken()}` }
            });
            if (userResponse.ok) {
                const updatedUser = await userResponse.json();
                setUser(updatedUser);
            }

            // Reload profile to show updated data
            loadProfile();
        } else {
            const error = await response.json();
            alert(error.message || t('profile.update_error'));
        }
    } catch (error) {
        console.error('Error updating student profile:', error);
        alert(t('app.server_error'));
    }
}

// Handle employer profile update
async function handleUpdateEmployerProfile(e) {
    e.preventDefault();

    const profileData = {
        companyName: document.getElementById('companyName').value,
        companyDescription: document.getElementById('companyDescription').value,
        industry: document.getElementById('industry').value,
        companySize: document.getElementById('companySize').value,
        website: document.getElementById('website').value,
        address: document.getElementById('address').value,
        phoneNumber: document.getElementById('companyPhone').value
    };

    try {
        const response = await fetch(`${API_URL}/users/employer-profile`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getToken()}`
            },
            body: JSON.stringify(profileData)
        });

        if (response.ok) {
            alert(t('profile.update_success'));

            // Update user data in localStorage
            const userResponse = await fetch(`${API_URL}/users/profile`, {
                headers: { 'Authorization': `Bearer ${getToken()}` }
            });
            if (userResponse.ok) {
                const updatedUser = await userResponse.json();
                setUser(updatedUser);
            }

            // Reload profile to show updated data
            loadProfile();
        } else {
            const error = await response.json();
            alert(error.message || t('profile.update_error'));
        }
    } catch (error) {
        console.error('Error updating employer profile:', error);
        alert(t('app.server_error'));
    }
}

// Load student applications for my-applications.html page
async function loadMyApplications() {
    const loadingDiv = document.getElementById('loadingApplications');
    const contentDiv = document.getElementById('applicationsContent');
    const listDiv = document.getElementById('myApplicationsList');
    const emptyState = document.getElementById('emptyState');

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

        loadingDiv.style.display = 'none';
        contentDiv.style.display = 'block';

        if (!applications || applications.length === 0) {
            emptyState.style.display = 'block';
            listDiv.style.display = 'none';
        } else {
            emptyState.style.display = 'none';
            listDiv.style.display = 'block';
            listDiv.innerHTML = applications.map(app => createStudentApplicationCard(app)).join('');
        }
    } catch (error) {
        console.error('Error loading applications:', error);
        loadingDiv.style.display = 'none';
        contentDiv.style.display = 'block';
        listDiv.innerHTML = `<p style="color: var(--error);">${t('common.error') || 'Ошибка загрузки заявок'}</p>`;
    }
}

// Create application card for student view
function createStudentApplicationCard(application) {
    const statusColors = {
        'PENDING': '#FFA500',
        'REVIEWED': '#2196F3',
        'ACCEPTED': '#4CAF50',
        'REJECTED': '#F44336'
    };

    const statusTexts = {
        'PENDING': t('status.pending') || '⏳ Ожидание',
        'REVIEWED': t('status.reviewed') || '👀 Просмотрено',
        'ACCEPTED': t('status.accepted') || '✅ Принято',
        'REJECTED': t('status.rejected') || '❌ Отказ'
    };

    const statusColor = statusColors[application.status] || '#666';
    const statusText = statusTexts[application.status] || application.status;

    // Show cancel button only for PENDING applications
    const cancelButton = application.status === 'PENDING' ? `
        <button class="btn-outline" style="color: #F44336; border-color: #F44336; flex: 1;" onclick="cancelApplication(${application.id})">
            ❌ ${t('my_applications.cancel') || 'Отменить заявку'}
        </button>
    ` : '';

    return `
        <div class="application-card" style="border: 1px solid var(--border); border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem; background: white; box-shadow: 0 4px 15px rgba(0,0,0,0.05);">
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
                <div style="flex: 1;">
                    <h3 style="margin: 0 0 0.5rem 0; color: var(--text-dark); font-size: 1.25rem;">
                        ${application.vacancyTitle}
                    </h3>
                    <p style="color: var(--text-light); margin: 0; font-size: 0.95rem;">
                        🏢 ${application.companyName}
                    </p>
                </div>
                <span style="background: ${statusColor}; color: white; padding: 0.5rem 1rem; border-radius: 20px; font-size: 0.85rem; white-space: nowrap; font-weight: 600;">
                    ${statusText}
                </span>
            </div>
            
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0.5rem 0;">
                ${t('common.applied_on') || '📅 Подано:'} ${new Date(application.appliedAt).toLocaleDateString(getCurrentLanguage() === 'kk' ? 'kk-KZ' : (getCurrentLanguage() === 'en' ? 'en-US' : 'ru-RU'), { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
            
            ${application.coverLetter ? `
                <div style="margin-top: 1rem; padding: 1rem; background: #F8F9FA; border-left: 4px solid var(--border); border-radius: 0 8px 8px 0;">
                    <p style="color: var(--text-secondary); font-size: 0.9rem; margin: 0;">
                        <strong>${t('common.cover_letter_label') || 'Сопроводительное письмо:'}</strong><br>
                        ${application.coverLetter}
                    </p>
                </div>
            ` : ''}

            ${application.employerMessage ? `
                <div style="background: rgba(99, 102, 241, 0.05); border-left: 4px solid var(--primary-color); padding: 1rem; margin-top: 1rem; border-radius: 0 8px 8px 0;">
                    <p style="margin: 0; font-weight: 600; color: var(--text-dark); display: flex; align-items: center; gap: 0.5rem;">
                        <span>💬</span> ${t('common.employer_message_label') || 'Сообщение от работодателя:'}
                    </p>
                    <p style="margin: 0.5rem 0 0 0; color: var(--text-secondary); line-height: 1.5;">${application.employerMessage}</p>
                </div>
            ` : ''}

            ${application.status === 'ACCEPTED' && application.interviewTime ? `
                <div style="background: #e8f5e9; border-left: 4px solid #4CAF50; padding: 1rem; margin-top: 1rem; border-radius: 0 8px 8px 0;">
                    <p style="margin: 0; font-weight: 600; color: #2e7d32; display: flex; align-items: center; gap: 0.5rem;">
                        <span>📅</span> ${t('common.interview_scheduled_label') || 'Собеседование назначено:'}
                    </p>
                    <p style="margin: 0.5rem 0 0 0; color: #2e7d32; font-size: 1.1rem; font-weight: 700;">
                        ${new Date(application.interviewTime).toLocaleString(getCurrentLanguage() === 'kk' ? 'kk-KZ' : (getCurrentLanguage() === 'en' ? 'en-US' : 'ru-RU'), {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    })}
                    </p>
                </div>
            ` : ''}
            
            <div style="display: flex; gap: 1rem; margin-top: 1.5rem;">
                <button class="btn-primary" onclick="window.location.href='/vacancies.html'" style="flex: 1;">
                    👁️ ${t('my_applications.view_vacancies_btn') || 'Посмотреть вакансии'}
                </button>
                ${cancelButton}
            </div>
        </div>
    `;
}

// Cancel application
async function cancelApplication(applicationId) {
    if (!confirm(t('my_applications.alert_cancel_confirm') || 'Вы уверены, что хотите отменить эту заявку?')) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/applications/${applicationId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });

        if (response.ok) {
            alert(t('my_applications.alert_cancel_success') || '✅ Заявка успешно отменена');
            loadMyApplications(); // Reload applications
        } else {
            throw new Error('Failed to cancel application');
        }
    } catch (error) {
        console.error('Error canceling application:', error);
        alert(t('my_applications.alert_cancel_error') || 'Ошибка при отмене заявки');
    }
}

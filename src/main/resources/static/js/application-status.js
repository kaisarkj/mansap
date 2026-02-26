// Mark application as pending (return to pending status)
async function markAsPending(applicationId, vacancyId) {
    if (!confirm(t('common.confirm_pending') || 'Вернуть заявку в статус "Ожидание"?')) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/applications/${applicationId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getToken()}`
            },
            body: JSON.stringify({ status: 'PENDING' })
        });

        if (response.ok) {
            alert(t('common.alert_pending_success') || 'Заявка возвращена в ожидание');
            // Reload applications
            const modalTitle = document.querySelector('#modalVacancyDetails h2')?.textContent || '';
            viewVacancyApplications(vacancyId, modalTitle);
        } else {
            throw new Error('Failed to update status');
        }
    } catch (error) {
        console.error('Error updating application:', error);
        alert(t('common.alert_error_update') || 'Ошибка при обновлении заявки');
    }
}

// Enhanced application card creator with status change buttons
function createEmployerApplicationCardEnhanced(application) {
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

    const statusColor = statusColors[application.status] || '#666';
    const statusText = statusTexts[application.status] || application.status;

    // Determine which buttons to show based on current status
    let actionButtons = '';
    if (application.status === 'ACCEPTED') {
        actionButtons = `
            <div style="display: flex; gap: 1rem; margin-top: 1rem;">
                <button class="btn-outline" style="color: #F44336; border-color: #F44336; flex: 1;" onclick="openRejectModal(${application.id}, ${application.vacancyId}, '${application.studentName.replace(/'/g, "\\'")}')" title="${t('my_vacancies.reject_btn') || 'Отклонить'}">${t('my_vacancies.reject_btn') || '❌ Отклонить'}</button>
                <button class="btn-outline" style="flex: 1;" onclick="markAsPending(${application.id}, ${application.vacancyId})" title="${t('status.pending') || 'Вернуть в ожидание'}">${t('status.pending') || '⏳ Вернуть в ожидание'}</button>
            </div>
        `;
    } else if (application.status === 'REJECTED') {
        actionButtons = `
            <div style="display: flex; gap: 1rem; margin-top: 1rem;">
                <button class="btn-primary" style="background: #4CAF50; flex: 1;" onclick="openAcceptModal(${application.id}, ${application.vacancyId}, '${application.studentName.replace(/'/g, "\\'")}')" title="${t('my_vacancies.responses') || 'Принять'}">${t('my_vacancies.responses') || '✅ Принять'}</button>
                <button class="btn-outline" style="flex: 1;" onclick="markAsPending(${application.id}, ${application.vacancyId})" title="${t('status.pending') || 'Вернуть в ожидание'}">${t('status.pending') || '⏳ Вернуть в ожидание'}</button>
            </div>
        `;
    } else {
        actionButtons = `
            <div style="display: flex; gap: 1rem; margin-top: 1rem;">
                <button class="btn-primary" style="background: #4CAF50; flex: 1;" onclick="openAcceptModal(${application.id}, ${application.vacancyId}, '${application.studentName.replace(/'/g, "\\'")}')" title="${t('my_vacancies.responses') || 'Принять'}">${t('my_vacancies.responses') || '✅ Принять'}</button>
                <button class="btn-outline" style="color: #F44336; border-color: #F44336; flex: 1;" onclick="openRejectModal(${application.id}, ${application.vacancyId}, '${application.studentName.replace(/'/g, "\\'")}')" title="${t('my_vacancies.reject_btn') || 'Отклонить'}">${t('my_vacancies.reject_btn') || '❌ Отклонить'}</button>
            </div>
        `;
    }

    return `
        <div class="application-card" style="border: 1px solid var(--border); border-radius: 8px; padding: 1.5rem; margin-bottom: 1rem; background: white;">
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
                <div>
                    <h4 style="margin: 0 0 0.5rem 0; cursor: pointer; color: var(--primary); text-decoration: underline;" onclick="event.stopPropagation(); openStudentProfileModal(${application.studentId})">${application.studentName}</h4>
                    <p style="color: var(--text-light); margin: 0;">📧 ${application.studentEmail}</p>
                    ${application.studentPhone ? `<p style="color: var(--text-light); margin: 0.25rem 0;">📱 ${application.studentPhone}</p>` : ''}
                </div>
                <span style="background: ${statusColor}; color: white; padding: 0.5rem 1rem; border-radius: 20px; font-size: 0.85rem; white-space: nowrap;">
                    ${statusText}
                </span>
            </div>
            <p style="color: var(--text-light); font-size: 0.9rem; margin: 0.5rem 0;">${t('common.applied_on') || '📅 Подано:'} ${new Date(application.appliedAt).toLocaleDateString(getCurrentLanguage() === 'kk' ? 'kk-KZ' : (getCurrentLanguage() === 'en' ? 'en-US' : 'ru-RU'))}</p>
            ${application.coverLetter ? `<p style="color: var(--text-secondary); font-size: 0.9rem; margin-top: 1rem;"><strong>${t('common.cover_letter_label') || 'Сопроводительное письмо:'}</strong><br>${application.coverLetter}</p>` : ''}
            ${actionButtons}
        </div>
    `;
}

// Override the original function
if (typeof createEmployerApplicationCard !== 'undefined') {
    createEmployerApplicationCard = createEmployerApplicationCardEnhanced;
}

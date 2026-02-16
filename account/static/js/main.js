// ===== Main Application JS for Account/Appointment Views =====

document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Initialize Application
function initializeApp() {
    setupAlerts();
    setupFormValidation();
    setupTimeSlotSelector();
    setupLiveQueueRefresh();
}

// ===== Alert Functionality =====
function setupAlerts() {
    const alerts = document.querySelectorAll('.alert');
    alerts.forEach(alert => {
        // Auto-dismiss alerts after 5 seconds
        setTimeout(() => {
            const bsAlert = new bootstrap.Alert(alert);
            bsAlert.close();
        }, 5000);
    });
}

// ===== Form Validation =====
function setupFormValidation() {
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            if (!form.checkValidity()) {
                e.preventDefault();
                e.stopPropagation();
                showWarning('Please fill in all required fields');
            }
            form.classList.add('was-validated');
        });
    });
}

// ===== Time Slot Selector =====
function setupTimeSlotSelector() {
    const selects = document.querySelectorAll('select[name="time"]');
    selects.forEach(select => {
        select.addEventListener('change', function() {
            const selectedSlot = this.value;
            console.log('Selected time slot:', selectedSlot);
            // Visual feedback
            this.classList.add('selected-slot');
        });
    });
}

// ===== Show Notification Messages =====
function showWarning(message) {
    const alertDiv = document.createElement('div');
    alertDiv.className = 'alert alert-warning alert-dismissible fade show';
    alertDiv.setAttribute('role', 'alert');
    alertDiv.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    const container = document.querySelector('.container');
    container.insertBefore(alertDiv, container.firstChild);
    
    // Auto-dismiss after 5 seconds
    setTimeout(() => {
        const bsAlert = new bootstrap.Alert(alertDiv);
        bsAlert.close();
    }, 5000);
}

function showSuccess(message) {
    const alertDiv = document.createElement('div');
    alertDiv.className = 'alert alert-success alert-dismissible fade show';
    alertDiv.setAttribute('role', 'alert');
    alertDiv.innerHTML = `
        ✓ ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    const container = document.querySelector('.container');
    container.insertBefore(alertDiv, container.firstChild);
    
    // Auto-dismiss after 4 seconds
    setTimeout(() => {
        const bsAlert = new bootstrap.Alert(alertDiv);
        bsAlert.close();
    }, 4000);
}

// ===== Live Queue Auto-Refresh =====
function setupLiveQueueRefresh() {
    const queueContainer = document.querySelector('[data-queue-container]');
    if (!queueContainer) return;
    
    // Refresh queue every 30 seconds
    setInterval(refreshQueue, 30000);
    
    // Add refresh button
    const refreshBtn = document.querySelector('[data-refresh-queue]');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', refreshQueue);
    }
}

function refreshQueue() {
    const slot = new URLSearchParams(window.location.search).get('slot');
    const currentUrl = window.location.pathname;
    
    fetch(currentUrl + (slot ? `?slot=${slot}` : ''))
        .then(response => response.text())
        .then(html => {
            const parser = new DOMParser();
            const newDoc = parser.parseFromString(html, 'text/html');
            const newQueue = newDoc.querySelector('[data-queue-container]');
            const oldQueue = document.querySelector('[data-queue-container]');
            
            if (newQueue && oldQueue) {
                oldQueue.innerHTML = newQueue.innerHTML;
                animateQueueUpdate();
            }
        })
        .catch(error => console.log('Queue refresh error:', error));
}

function animateQueueUpdate() {
    const items = document.querySelectorAll('.queue-item');
    items.forEach((item, index) => {
        item.style.animation = 'none';
        setTimeout(() => {
            item.style.animation = 'slideIn 0.3s ease forwards';
        }, index * 50);
    });
}

// ===== Table Utilities =====
function highlightRow(element) {
    const row = element.closest('tr');
    if (row) {
        row.style.backgroundColor = '#fff3cd';
        setTimeout(() => {
            row.style.backgroundColor = '';
        }, 2000);
    }
}

// ===== Confirm Dialog for Actions =====
function confirmAction(actionName) {
    return confirm(`Are you sure you want to ${actionName}?`);
}

// ===== Loading State Handler =====
function setLoadingState(button, isLoading = true) {
    if (isLoading) {
        button.disabled = true;
        button.innerHTML = '<span class="loading"></span> Processing...';
    } else {
        button.disabled = false;
        button.innerHTML = button.getAttribute('data-original-text') || 'Submit';
    }
}

// ===== Copy to Clipboard =====
function copyToClipboard(text, element) {
    navigator.clipboard.writeText(text).then(() => {
        const originalText = element.textContent;
        element.textContent = 'Copied!';
        setTimeout(() => {
            element.textContent = originalText;
        }, 2000);
    });
}

// ===== Date and Time Formatting =====
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

function formatTime(timeString) {
    // If it's already in readable format, return as is
    if (timeString.includes(':') && timeString.includes('AM' || 'PM')) {
        return timeString;
    }
    
    const [hours, minutes] = timeString.split(':');
    const date = new Date();
    date.setHours(parseInt(hours), parseInt(minutes));
    
    return date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
    });
}

// ===== Utility: Add Status Badge Color =====
function getStatusBadgeClass(status) {
    const statusMap = {
        'Pending': 'bg-warning',
        'Approved': 'bg-primary',
        'Completed': 'bg-success'
    };
    return statusMap[status] || 'bg-secondary';
}

// Export for use in other files
window.AppUtils = {
    showSuccess,
    showWarning,
    refreshQueue,
    confirmAction,
    setLoadingState,
    copyToClipboard,
    formatDate,
    formatTime,
    getStatusBadgeClass,
    highlightRow
};

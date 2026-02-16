// ===== Admin Dashboard JavaScript =====

document.addEventListener('DOMContentLoaded', function() {
    initializeDashboard();
});

// Initialize Dashboard
function initializeDashboard() {
    setupTableInteractivity();
    setupActionButtons();
    setupTableSorting();
    setupTableFiltering();
    setupRefreshTimer();
    setupTooltips();
}

// ===== Table Interactivity =====
function setupTableInteractivity() {
    const table = document.querySelector('.table');
    if (!table) return;
    
    const rows = table.querySelectorAll('tbody tr');
    rows.forEach(row => {
        row.addEventListener('mouseover', function() {
            this.style.transform = 'scale(1.01)';
        });
        row.addEventListener('mouseout', function() {
            this.style.transform = 'scale(1)';
        });
    });
}

// ===== Action Button Handlers =====
function setupActionButtons() {
    const actionButtons = document.querySelectorAll('.btn-success, .btn-dark');
    actionButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            // Store original button state
            const originalText = this.innerHTML;
            const originalClass = this.className;
            
            // Show loading state
            this.disabled = true;
            this.innerHTML = '<span class="loading"></span> Processing...';
            
            // The form will naturally submit, page will refresh
            // This is just for visual feedback
        });
    });
}

// ===== Table Sorting =====
function setupTableSorting() {
    const headers = document.querySelectorAll('table th');
    headers.forEach((header, columnIndex) => {
        header.style.cursor = 'pointer';
        header.title = 'Click to sort';
        
        header.addEventListener('click', function() {
            const table = this.closest('table');
            const isAscending = this.classList.contains('sort-asc');
            
            // Remove sort indicators from all headers
            headers.forEach(h => {
                h.classList.remove('sort-asc', 'sort-desc');
            });
            
            // Add appropriate sort indicator
            if (isAscending) {
                this.classList.add('sort-desc');
            } else {
                this.classList.add('sort-asc');
            }
            
            sortTableByColumn(table, columnIndex, !isAscending);
        });
    });
}

// Sort table by column
function sortTableByColumn(table, columnIndex, ascending = true) {
    const tbody = table.querySelector('tbody');
    const rows = Array.from(tbody.querySelectorAll('tr'));
    
    rows.sort((a, b) => {
        const aValue = a.cells[columnIndex].textContent.trim();
        const bValue = b.cells[columnIndex].textContent.trim();
        
        // Try numeric comparison first
        const aNum = parseFloat(aValue);
        const bNum = parseFloat(bValue);
        
        if (!isNaN(aNum) && !isNaN(bNum)) {
            return ascending ? aNum - bNum : bNum - aNum;
        }
        
        // Fall back to string comparison
        return ascending 
            ? aValue.localeCompare(bValue)
            : bValue.localeCompare(aValue);
    });
    
    rows.forEach(row => tbody.appendChild(row));
    animateTableSort();
}

// ===== Table Filtering =====
function setupTableFiltering() {
    // Create filter controls
    const filterContainer = createFilterControls();
    const table = document.querySelector('.table');
    if (table && table.parentElement) {
        table.parentElement.insertBefore(filterContainer, table);
    }
}

function createFilterControls() {
    const container = document.createElement('div');
    container.className = 'filter-controls mb-3';
    container.innerHTML = `
        <div class="row g-2">
            <div class="col-md-4">
                <input 
                    type="text" 
                    class="form-control form-control-sm" 
                    placeholder="Filter by username..." 
                    id="userFilter"
                >
            </div>
            <div class="col-md-4">
                <select class="form-select form-select-sm" id="statusFilter">
                    <option value="">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Completed">Completed</option>
                </select>
            </div>
            <div class="col-md-4">
                <button class="btn btn-sm btn-outline-secondary" onclick="resetFilters()">
                    Reset Filters
                </button>
            </div>
        </div>
    `;
    
    // Add event listeners
    const userFilter = container.querySelector('#userFilter');
    const statusFilter = container.querySelector('#statusFilter');
    
    userFilter.addEventListener('input', applyFilters);
    statusFilter.addEventListener('change', applyFilters);
    
    return container;
}

function applyFilters() {
    const userFilter = document.getElementById('userFilter')?.value.toLowerCase() || '';
    const statusFilter = document.getElementById('statusFilter')?.value || '';
    
    const rows = document.querySelectorAll('table tbody tr');
    let visibleCount = 0;
    
    rows.forEach(row => {
        const username = row.cells[0].textContent.toLowerCase();
        const status = row.cells[4].textContent.trim();
        
        const matchesUser = username.includes(userFilter);
        const matchesStatus = !statusFilter || status === statusFilter;
        
        if (matchesUser && matchesStatus) {
            row.style.display = '';
            visibleCount++;
        } else {
            row.style.display = 'none';
        }
    });
    
    // Show message if no results
    updateNoResultsMessage(visibleCount);
}

function resetFilters() {
    const userFilter = document.getElementById('userFilter');
    const statusFilter = document.getElementById('statusFilter');
    
    if (userFilter) userFilter.value = '';
    if (statusFilter) statusFilter.value = '';
    
    const rows = document.querySelectorAll('table tbody tr');
    rows.forEach(row => row.style.display = '');
    
    updateNoResultsMessage(rows.length);
}

function updateNoResultsMessage(visibleCount) {
    let noResultsMsg = document.querySelector('.no-results-message');
    
    if (visibleCount === 0) {
        if (!noResultsMsg) {
            noResultsMsg = document.createElement('tr');
            noResultsMsg.className = 'no-results-message';
            noResultsMsg.innerHTML = `
                <td colspan="6" class="text-center py-4 text-muted">
                    No appointments found matching your filters
                </td>
            `;
            document.querySelector('table tbody').appendChild(noResultsMsg);
        }
    } else if (noResultsMsg) {
        noResultsMsg.remove();
    }
}

// ===== Refresh Timer =====
function setupRefreshTimer() {
    const refreshBtn = document.querySelector('[data-refresh-dashboard]');
    
    if (refreshBtn) {
        refreshBtn.addEventListener('click', refreshDashboard);
    }
    
    // Auto-refresh every 60 seconds
    setInterval(refreshDashboard, 60000);
}

function refreshDashboard() {
    // Add loading indicator
    const indicator = document.querySelector('.refresh-indicator');
    if (indicator) {
        indicator.innerHTML = '<span class="loading"></span> Refreshing...';
    }
    
    // Reload the page
    location.reload();
}

// ===== Tooltips Setup =====
function setupTooltips() {
    // Bootstrap tooltips (if you're using Bootstrap)
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
}

// ===== Animation Functions =====
function animateTableSort() {
    const rows = document.querySelectorAll('table tbody tr');
    rows.forEach((row, index) => {
        row.style.animation = 'none';
        setTimeout(() => {
            row.style.animation = `slideIn 0.2s ease forwards`;
            row.style.animationDelay = `${index * 30}ms`;
        }, 10);
    });
}

// ===== Export Utilities =====
function exportTableToCSV(filename = 'appointments.csv') {
    const table = document.querySelector('table');
    let csv = [];
    
    // Get headers
    const headers = Array.from(table.querySelectorAll('thead th'))
        .map(h => h.textContent.trim());
    csv.push(headers.join(','));
    
    // Get rows
    const rows = table.querySelectorAll('tbody tr');
    rows.forEach(row => {
        const cells = Array.from(row.querySelectorAll('td'))
            .map(cell => `"${cell.textContent.trim()}"`);
        csv.push(cells.join(','));
    });
    
    // Download
    const csvContent = csv.join('\n');
    downloadFile(csvContent, filename, 'text/csv');
}

function downloadFile(content, filename, type) {
    const blob = new Blob([content], { type });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
}

// ===== Status Statistics =====
function getStatusStats() {
    const rows = document.querySelectorAll('table tbody tr:not(.no-results-message)');
    const stats = {
        total: rows.length,
        pending: 0,
        approved: 0,
        completed: 0
    };
    
    rows.forEach(row => {
        const status = row.cells[4].textContent.trim();
        if (status === 'Pending') stats.pending++;
        else if (status === 'Approved') stats.approved++;
        else if (status === 'Completed') stats.completed++;
    });
    
    return stats;
}

// ===== Bulk Actions =====
function setupBulkActions() {
    const checkboxes = document.querySelectorAll('input[type="checkbox"][name="appointment_ids"]');
    const bulkActionContainer = document.querySelector('[data-bulk-actions]');
    
    if (checkboxes.length > 0 && bulkActionContainer) {
        checkboxes.forEach(checkbox => {
            checkbox.addEventListener('change', function() {
                const checkedCount = document.querySelectorAll('input[name="appointment_ids"]:checked').length;
                if (checkedCount > 0) {
                    bulkActionContainer.style.display = 'flex';
                } else {
                    bulkActionContainer.style.display = 'none';
                }
            });
        });
    }
}

// ===== Print Report =====
function printDashboard() {
    window.print();
}

// Export functions globally
window.DashboardUtils = {
    sortTableByColumn,
    applyFilters,
    resetFilters,
    refreshDashboard,
    exportTableToCSV,
    getStatusStats,
    setupBulkActions,
    printDashboard
};

// Add CSS animations dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            opacity: 0;
            transform: translateX(-20px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    .sort-asc::after {
        content: ' ↑';
        color: #007bff;
    }
    
    .sort-desc::after {
        content: ' ↓';
        color: #007bff;
    }
    
    .filter-controls {
        background: white;
        padding: 1rem;
        border-radius: 0.5rem;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
`;
document.head.appendChild(style);

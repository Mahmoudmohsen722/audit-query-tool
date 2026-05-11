// ===== CONFIGURATION =====
// Change this to your backend API URL
const API_BASE_URL = 'http://192.168.0.53:5000';  // For local development
// const API_BASE_URL = 'https://your-deployed-backend.herokuapp.com';  // For production

// ===== GLOBAL VARIABLES =====
let allData = [];
let currentHeaders = [];
let filteredData = [];
let sortColumn = null;
let sortDirection = 'DESC';
let currentQueryType = null;
let currentPayload = null;  // Store payload for re-sorting

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    checkDatabaseConnection();
    setupEventListeners();
    setDateDefaults();
});

function setupEventListeners() {
    // Search input
    document.getElementById('searchInput').addEventListener('keyup', filterResults);
    
    // Date checkboxes
    document.getElementById('fromDateCheck').addEventListener('change', toggleDateInput);
    document.getElementById('toDateCheck').addEventListener('change', toggleDateInput);
}

function setDateDefaults() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('fromDateInput').value = today;
    document.getElementById('toDateInput').value = today;
}

// ===== DATABASE CONNECTION CHECK =====
async function checkDatabaseConnection() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/health`);
        const data = await response.json();
        updateConnectionStatus(data.database === 'connected');
    } catch (error) {
        updateConnectionStatus(false);
    }
}

function updateConnectionStatus(connected) {
    const status = document.getElementById('connectionStatus');
    if (connected) {
        status.textContent = '● Connected';
        status.classList.add('connected');
        status.classList.remove('disconnected');
    } else {
        status.textContent = '● Disconnected';
        status.classList.add('disconnected');
        status.classList.remove('connected');
    }
}

// ===== QUERY FUNCTIONS =====
async function queryByCIC() {
    const cic = document.getElementById('cicInput').value.trim();
    if (!cic) {
        alert('Please enter CIC');
        return;
    }
    
    const payload = {
        cic: cic,
        limit: document.getElementById('limitInput').value,
        from_date: getFromDateTime(),
        to_date: getToDateTime(),
        sort_column: sortColumn || 'A_PUT_TMSTMP',
        sort_order: sortDirection
    };
    
    await executeQuery('/api/query/cic', payload, 'cic');
}

async function queryByFlowIds() {
    const flowIds = document.getElementById('flowIdsInput').value.trim();
    if (!flowIds) {
        alert('Please enter Flow IDs');
        return;
    }
    
    const payload = {
        flow_ids: flowIds,
        limit: document.getElementById('limitInput').value,
        from_date: getFromDateTime(),
        to_date: getToDateTime(),
        sort_column: sortColumn || 'A_PUT_TMSTMP',
        sort_order: sortDirection
    };
    
    await executeQuery('/api/query/flow_ids', payload, 'flow_ids');
}

async function queryByRequestId() {
    const requestId = document.getElementById('requestIdInput').value.trim();
    if (!requestId) {
        alert('Please enter Request ID');
        return;
    }
    
    const payload = {
        request_id: requestId,
        limit: document.getElementById('limitInput').value,
        from_date: getFromDateTime(),
        to_date: getToDateTime(),
        sort_column: sortColumn || 'MD_CREATION_TMSTMP',
        sort_order: sortDirection
    };
    
    await executeQuery('/api/query/request_id', payload, 'request_id');
}

async function executeQuery(endpoint, payload, queryType) {
    showLoading(true);
    updateLoadingStatus('Connecting to database...');
    
    try {
        updateLoadingStatus('Executing query...');
        
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload)
        });
        
        updateLoadingStatus('Fetching results...');
        
        if (!response.ok) {
            throw new Error(`API Error: ${response.statusText}`);
        }
        
        const result = await response.json();
        
        if (result.success) {
            allData = result.data;
            currentHeaders = result.headers;
            currentQueryType = queryType;
            currentPayload = {...payload};  // Store payload for re-sorting
            
            updateLoadingStatus(`Processing ${allData.length} rows...`);
            
            displayResults();
            updateStats(result.stats);
            updateStatus(`Query executed successfully. ${result.stats.total} rows returned.`);
        } else {
            alert(`Error: ${result.error || 'Unknown error'}`);
            updateStatus('Query failed');
        }
    } catch (error) {
        console.error('Query error:', error);
        alert(`Error: ${error.message}`);
        updateStatus('Query failed');
    } finally {
        showLoading(false);
    }
}

// ===== DISPLAY RESULTS =====
function displayResults() {
    const tableHead = document.getElementById('tableHead');
    const tableBody = document.getElementById('tableBody');
    const noDataMsg = document.getElementById('noDataMessage');
    
    if (!allData || allData.length === 0) {
        tableHead.innerHTML = '';
        tableBody.innerHTML = '';
        noDataMsg.style.display = 'block';
        return;
    }
    
    noDataMsg.style.display = 'none';
    
    // Create header with clickable columns
    tableHead.innerHTML = currentHeaders.map((header, idx) => {
        const isActive = sortColumn === header;
        let indicator = '';
        if (isActive) {
            if (sortDirection === 'ASC') {
                indicator = ' <span class="sort-indicator">▲</span>';
            } else {
                indicator = ' <span class="sort-indicator">▼</span>';
            }
        }
        const activeClass = isActive ? 'sort-active' : '';
        return `
            <th class="sortable ${activeClass}" onclick="toggleSort('${header}')" title="Click to sort">
                ${header}${indicator}
            </th>
        `;
    }).join('');
    
    // Apply filters (no client-side sort, data already sorted by backend)
    filterResults();
}

function displayFilteredData(dataToDisplay) {
    const tableBody = document.getElementById('tableBody');
    
    if (!dataToDisplay || dataToDisplay.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="' + currentHeaders.length + '" style="text-align:center;padding:30px;color:#999;">No matching results</td></tr>';
        return;
    }
    
    tableBody.innerHTML = dataToDisplay.map((row, rowIdx) => {
        const rowClass = getRowClass(row);
        return `
            <tr class="${rowClass}">
                ${row.map((cell, cellIdx) => `<td>${escapeHtml(cell || '')}</td>`).join('')}
            </tr>
        `;
    }).join('');
}

function getRowClass(row) {
    if (currentQueryType === 'request_id') {
        return '';
    }
    
    // CIC and Flow IDs queries have status code at index 7 and 8 respectively
    const statusIdx = currentQueryType === 'cic' ? 7 : 8;
    const statusCode = row[statusIdx];
    
    if (statusCode === 'I000000') return 'success';
    if (statusCode === 'E999999') return 'error';
    if (statusCode && statusCode.startsWith('E')) return 'warning';
    
    return '';
}

// ===== SEARCH AND FILTER =====
function filterResults() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    
    if (!allData || allData.length === 0) {
        return;
    }
    
    if (!searchTerm) {
        filteredData = [...allData];
    } else {
        filteredData = allData.filter(row =>
            row.some(cell => (cell || '').toString().toLowerCase().includes(searchTerm))
        );
    }
    
    // No client-side sorting - data already sorted by backend
    displayFilteredData(filteredData);
    updateResultCount();
}

function toggleSort(columnName) {
    // Toggle sort direction if clicking same column
    if (sortColumn === columnName) {
        sortDirection = sortDirection === 'ASC' ? 'DESC' : 'ASC';
    } else {
        // New column - default to ASC
        sortColumn = columnName;
        sortDirection = 'ASC';
    }
    
    // Find the column index
    const columnIndex = currentHeaders.indexOf(columnName);
    if (columnIndex === -1) return;
    
    // Detect if this is a date/time column by column name
    const isDateColumn = /DATE|TIME|TMSTMP|TIMESTAMP|CREATION|MODIFIED|_DT|_TM/.test(columnName.toUpperCase());
    
    // Client-side sort of already-loaded data
    allData.sort((a, b) => {
        const aVal = a[columnIndex];
        const bVal = b[columnIndex];
        
        // Handle null/undefined
        if (aVal === null || aVal === undefined) return sortDirection === 'ASC' ? 1 : -1;
        if (bVal === null || bVal === undefined) return sortDirection === 'ASC' ? -1 : 1;
        
        // Try date comparison for date/time columns
        if (isDateColumn) {
            const aDate = new Date(String(aVal).trim());
            const bDate = new Date(String(bVal).trim());
            
            // If both are valid dates, compare them
            if (!isNaN(aDate.getTime()) && !isNaN(bDate.getTime())) {
                const result = aDate.getTime() - bDate.getTime();
                return sortDirection === 'ASC' ? result : -result;
            }
        }
        
        // Try numeric comparison
        const aNum = parseFloat(aVal);
        const bNum = parseFloat(bVal);
        
        if (!isNaN(aNum) && !isNaN(bNum)) {
            // Numeric sort
            return sortDirection === 'ASC' ? aNum - bNum : bNum - aNum;
        }
        
        // String sort (fallback)
        const aStr = String(aVal).toLowerCase();
        const bStr = String(bVal).toLowerCase();
        return sortDirection === 'ASC' 
            ? aStr.localeCompare(bStr)
            : bStr.localeCompare(aStr);
    });
    
    // Re-display with new sort (instant, no network call)
    displayResults();
}

// ===== EXPORT TO CSV =====
function exportToCSV() {
    if (!allData || allData.length === 0) {
        alert('No data to export');
        return;
    }
    
    const dataToExport = filteredData.length > 0 ? filteredData : allData;
    
    // Create CSV content
    let csv = currentHeaders.map(h => `"${h}"`).join(',') + '\n';
    csv += dataToExport.map(row =>
        row.map(cell => `"${(cell || '').toString().replace(/"/g, '""')}"`).join(',')
    ).join('\n');
    
    // Download
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `audit-query-${new Date().getTime()}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// ===== UTILITY FUNCTIONS =====
function getFromDateTime() {
    if (!document.getElementById('fromDateCheck').checked) {
        return null;
    }
    const date = document.getElementById('fromDateInput').value;
    const time = document.getElementById('fromTimeInput').value;
    return `${date} ${time}`;
}

function getToDateTime() {
    if (!document.getElementById('toDateCheck').checked) {
        return null;
    }
    const date = document.getElementById('toDateInput').value;
    const time = document.getElementById('toTimeInput').value;
    return `${date} ${time}`;
}

function toggleDateInput() {
    // Enable/disable date inputs based on checkbox
}

function clearDates() {
    document.getElementById('fromDateCheck').checked = false;
    document.getElementById('toDateCheck').checked = false;
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('fromDateInput').value = today;
    document.getElementById('toDateInput').value = today;
    document.getElementById('fromTimeInput').value = '00:00:00';
    document.getElementById('toTimeInput').value = '23:59:59';
}

function clearResults() {
    allData = [];
    filteredData = [];
    currentHeaders = [];
    document.getElementById('tableHead').innerHTML = '';
    document.getElementById('tableBody').innerHTML = '';
    document.getElementById('noDataMessage').style.display = 'block';
    document.getElementById('statsText').textContent = 'Total: 0 | ✓ 0 | ✗ 0 | ⚠ 0';
    updateStatus('Results cleared');
}

function clearSearch() {
    document.getElementById('searchInput').value = '';
    filterResults();
}

function updateStats(stats) {
    const text = `Total: ${stats.total} | ✓ ${stats.success} | ✗ ${stats.error} | ⚠ ${stats.warning}`;
    document.getElementById('statsText').textContent = text;
}

function updateResultCount() {
    const text = `Total: ${allData.length} | Showing: ${filteredData.length}`;
    document.getElementById('statsText').textContent = text;
}

function updateStatus(message) {
    document.getElementById('statusText').textContent = `Status: ${message}`;
}

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// ===== LOADING INDICATOR =====
function showLoading(show) {
    document.getElementById('loadingOverlay').style.display = show ? 'flex' : 'none';
}

function updateLoadingStatus(message) {
    document.getElementById('loadingStatus').textContent = message;
}

// ===== HELP MODAL =====
function showHelp() {
    document.getElementById('helpModal').style.display = 'block';
}

function closeHelp() {
    document.getElementById('helpModal').style.display = 'none';
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('helpModal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
}

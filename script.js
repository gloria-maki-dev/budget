// ============================================
// Bucks2Bar - Income & Expense Tracker
// ============================================

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 
                'July', 'August', 'September', 'October', 'November', 'December'];

let monthlyData = {};
let chartInstance = null;

// Initialize data structure
function initializeData() {
  MONTHS.forEach(month => {
    monthlyData[month] = {
      income: 0,
      expense: 0
    };
  });
}

// Generate month input rows
function generateMonthInputRows() {
  const container = document.getElementById('monthsContainer');
  
  MONTHS.forEach((month, index) => {
    const row = document.createElement('div');
    row.className = 'row month-row align-items-center';
    
    row.innerHTML = `
      <div class="col-md-2">
        <label class="month-label">${month}</label>
      </div>
      <div class="col-md-5">
        <div class="position-relative">
          <span class="currency-prefix">$</span>
          <input 
            type="number" 
            class="form-control input-with-currency income-input" 
            data-month="${month}"
            placeholder="0.00"
            step="0.01"
            min="0"
            aria-label="${month} Income"
          >
        </div>
      </div>
      <div class="col-md-5">
        <div class="position-relative">
          <span class="currency-prefix">$</span>
          <input 
            type="number" 
            class="form-control input-with-currency expense-input" 
            data-month="${month}"
            placeholder="0.00"
            step="0.01"
            min="0"
            aria-label="${month} Expenses"
          >
        </div>
      </div>
    `;
    
    container.appendChild(row);
  });
}

// Get all labels (compatibility with original function name)
function getALlLabels() {
  return document.querySelectorAll('.month-label');
}

// Update data from inputs
function updateDataFromInputs() {
  MONTHS.forEach(month => {
    const incomeInput = document.querySelector(`.income-input[data-month="${month}"]`);
    const expenseInput = document.querySelector(`.expense-input[data-month="${month}"]`);
    
    monthlyData[month].income = parseFloat(incomeInput.value) || 0;
    monthlyData[month].expense = parseFloat(expenseInput.value) || 0;
  });
}

// Initialize Chart.js
function initializeChart() {
  const ctx = document.getElementById('incomeExpenseChart').getContext('2d');
  
  const incomeData = MONTHS.map(month => monthlyData[month].income);
  const expenseData = MONTHS.map(month => monthlyData[month].expense);
  
  chartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: MONTHS.map(m => m.substring(0, 3)), // Shortened month names
      datasets: [
        {
          label: 'Income',
          data: incomeData,
          backgroundColor: 'rgba(40, 167, 69, 0.7)',
          borderColor: 'rgba(40, 167, 69, 1)',
          borderWidth: 1.5,
          borderRadius: 6
        },
        {
          label: 'Expenses',
          data: expenseData,
          backgroundColor: 'rgba(220, 53, 69, 0.7)',
          borderColor: 'rgba(220, 53, 69, 1)',
          borderWidth: 1.5,
          borderRadius: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      interaction: {
        mode: 'index',
        intersect: false
      },
      plugins: {
        legend: {
          display: true,
          position: 'top',
          labels: {
            font: { size: 14, weight: 'bold' },
            padding: 15,
            usePointStyle: true
          }
        },
        tooltip: {
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          padding: 12,
          titleFont: { size: 14, weight: 'bold' },
          bodyFont: { size: 13 },
          callbacks: {
            label: function(context) {
              return context.dataset.label + ': $' + context.parsed.y.toFixed(2);
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          max: undefined,
          min: 0,
          ticks: {
            callback: function(value) {
              return '$' + value.toFixed(0);
            },
            font: { size: 12 },
            stepSize: undefined
          },
          title: {
            display: true,
            text: 'Amount (USD)'
          }
        },
        x: {
          ticks: {
            font: { size: 12 }
          }
        }
      }
    }
  });
}

// Update chart with new data
function updateChart() {
  updateDataFromInputs();
  
  if (chartInstance) {
    const incomeData = MONTHS.map(month => monthlyData[month].income);
    const expenseData = MONTHS.map(month => monthlyData[month].expense);
    
    chartInstance.data.datasets[0].data = incomeData;
    chartInstance.data.datasets[1].data = expenseData;
    chartInstance.update();
  }
}

// Export to CSV
function exportToCSV() {
  updateDataFromInputs();
  
  const headers = ['Month', 'Income (USD)', 'Expenses (USD)'];
  const rows = MONTHS.map(month => [
    month,
    monthlyData[month].income.toFixed(2),
    monthlyData[month].expense.toFixed(2)
  ]);
  
  const csv = [headers, ...rows]
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n');
  
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  const now = new Date();
  const timestamp = now.toISOString().split('T')[0];
  
  link.setAttribute('href', url);
  link.setAttribute('download', `bucks2bar_${timestamp}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Clear all inputs and chart
function clearAllData() {
  const confirmClear = confirm('Are you sure you want to clear all data?');
  
  if (confirmClear) {
    MONTHS.forEach(month => {
      const incomeInput = document.querySelector(`.income-input[data-month="${month}"]`);
      const expenseInput = document.querySelector(`.expense-input[data-month="${month}"]`);
      
      incomeInput.value = '';
      expenseInput.value = '';
    });
    
    updateChart();
  }
}

// Add event listeners to inputs
function attachInputListeners() {
  document.querySelectorAll('.income-input, .expense-input').forEach(input => {
    input.addEventListener('change', updateChart);
    input.addEventListener('keyup', updateChart);
  });
}

// Attach action button listeners
function attachButtonListeners() {
  document.getElementById('clearBtn').addEventListener('click', clearAllData);
  document.getElementById('exportBtn').addEventListener('click', exportToCSV);
}

// Initialize on page load
window.onload = function() {
  // Initialize data structure
  initializeData();
  
  // Generate month input rows
  generateMonthInputRows();
  
  // Attach input listeners
  attachInputListeners();
  
  // Attach button listeners
  attachButtonListeners();
  
  // Initialize chart on first load
  initializeChart();
  
  // Re-initialize chart when Chart tab is shown
  document.getElementById('chart-tab').addEventListener('click', function() {
    setTimeout(() => {
      if (chartInstance) {
        chartInstance.resize();
      }
    }, 100);
  });
};
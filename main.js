// UPI Fraud Detection System - Main JavaScript
class FraudDetectionSystem {
    constructor() {
        this.transactions = [];
        this.alerts = [];
        this.isRealTimeActive = false;
        this.updateInterval = null;
        
        // Initialize the system
        this.init();
    }

    init() {
        this.generateInitialTransactions();
        this.setupEventListeners();
        this.startRealTimeUpdates();
        this.initializeCharts();
    }

    // Generate realistic UPI transaction data
    generateTransaction() {
        const names = ['Rahul Sharma', 'Priya Patel', 'Amit Kumar', 'Neha Singh', 'Vikram Joshi', 'Anita Reddy', 'Suresh Gupta', 'Pooja Mehta'];
        const merchants = ['Amazon', 'Flipkart', 'Zomato', 'Swiggy', 'Paytm', 'PhonePe', 'Google Pay', 'Netflix', 'Spotify', 'Uber'];
        const locations = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad', 'Pune', 'Ahmedabad'];
        
        const transaction = {
            id: 'UPI' + Math.random().toString(36).substr(2, 9).toUpperCase(),
            name: names[Math.floor(Math.random() * names.length)],
            merchant: merchants[Math.floor(Math.random() * merchants.length)],
            amount: Math.floor(Math.random() * 50000) + 100,
            location: locations[Math.floor(Math.random() * locations.length)],
            timestamp: new Date(),
            device: this.generateDeviceInfo(),
            riskScore: Math.floor(Math.random() * 100),
            status: 'processing'
        };

        // Calculate realistic risk score based on various factors
        transaction.riskScore = this.calculateRiskScore(transaction);
        transaction.status = this.determineStatus(transaction.riskScore);
        
        return transaction;
    }

    generateDeviceInfo() {
        const devices = ['iPhone 14', 'Samsung Galaxy S23', 'OnePlus 11', 'Xiaomi 13', 'Realme GT', 'Vivo V27'];
        const browsers = ['Chrome', 'Safari', 'Firefox', 'Edge'];
        return {
            device: devices[Math.floor(Math.random() * devices.length)],
            browser: browsers[Math.floor(Math.random() * browsers.length)],
            ip: this.generateIPAddress()
        };
    }

    generateIPAddress() {
        return Math.floor(Math.random() * 256) + '.' +
               Math.floor(Math.random() * 256) + '.' +
               Math.floor(Math.random() * 256) + '.' +
               Math.floor(Math.random() * 256);
    }

    calculateRiskScore(transaction) {
        let score = 0;
        
        // Amount-based risk
        if (transaction.amount > 25000) score += 25;
        else if (transaction.amount > 10000) score += 15;
        else if (transaction.amount > 5000) score += 10;
        
        // Time-based risk (late night transactions)
        const hour = transaction.timestamp.getHours();
        if (hour >= 23 || hour <= 4) score += 20;
        else if (hour >= 22 || hour <= 6) score += 10;
        
        // Location-based risk (random factor)
        if (Math.random() < 0.1) score += 15;
        
        // Device-based risk
        if (Math.random() < 0.05) score += 20;
        
        // Add some randomness
        score += Math.floor(Math.random() * 20);
        
        return Math.min(score, 100);
    }

    determineStatus(riskScore) {
        if (riskScore >= 70) return 'blocked';
        if (riskScore >= 40) return 'suspicious';
        return 'approved';
    }

    generateInitialTransactions() {
        for (let i = 0; i < 20; i++) {
            const transaction = this.generateTransaction();
            transaction.timestamp = new Date(Date.now() - Math.random() * 3600000);
            this.transactions.push(transaction);
        }
        this.transactions.sort((a, b) => b.timestamp - a.timestamp);
    }

    // Real-time updates
    startRealTimeUpdates() {
        this.isRealTimeActive = true;
        this.updateInterval = setInterval(() => {
            if (this.isRealTimeActive) {
                this.addNewTransaction();
                this.updateDashboard();
            }
        }, 3000);
    }

    stopRealTimeUpdates() {
        this.isRealTimeActive = false;
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
        }
    }

    addNewTransaction() {
        const newTransaction = this.generateTransaction();
        this.transactions.unshift(newTransaction);
        
        // Keep only last 50 transactions for performance
        if (this.transactions.length > 50) {
            this.transactions = this.transactions.slice(0, 50);
        }
        
        // Add to alerts if suspicious or blocked
        if (newTransaction.status !== 'approved') {
            this.alerts.unshift({
                id: newTransaction.id,
                type: newTransaction.status,
                message: `${newTransaction.name} - ${newTransaction.merchant} - ₹${newTransaction.amount}`,
                timestamp: newTransaction.timestamp,
                riskScore: newTransaction.riskScore
            });
            
            if (this.alerts.length > 10) {
                this.alerts = this.alerts.slice(0, 10);
            }
        }
    }

    // Dashboard updates
    updateDashboard() {
        this.updateTransactionList();
        this.updateStatistics();
        this.updateAlerts();
        this.updateCharts();
    }

    updateTransactionList() {
        const container = document.getElementById('transaction-list');
        if (!container) return;
        
        container.innerHTML = '';
        
        this.transactions.slice(0, 15).forEach(transaction => {
            const row = this.createTransactionRow(transaction);
            container.appendChild(row);
        });
    }

    createTransactionRow(transaction) {
        const row = document.createElement('div');
        row.className = `transaction-row p-4 border-l-4 ${this.getStatusBorderColor(transaction.status)} bg-gray-800 hover:bg-gray-700 transition-colors duration-200`;
        
        const timeAgo = this.getTimeAgo(transaction.timestamp);
        
        row.innerHTML = `
            <div class="flex justify-between items-start mb-2">
                <div class="flex items-center space-x-3">
                    <div class="w-3 h-3 rounded-full ${this.getStatusColor(transaction.status)}"></div>
                    <span class="font-medium text-white">${transaction.name}</span>
                </div>
                <span class="text-sm text-gray-400">${timeAgo}</span>
            </div>
            <div class="flex justify-between items-center text-sm">
                <div>
                    <span class="text-gray-300">${transaction.merchant}</span>
                    <span class="text-gray-500 ml-2">• ${transaction.location}</span>
                </div>
                <div class="text-right">
                    <span class="font-semibold text-white">₹${transaction.amount.toLocaleString()}</span>
                    <div class="flex items-center mt-1">
                        <span class="text-xs ${this.getRiskColor(transaction.riskScore)}">Risk: ${transaction.riskScore}%</span>
                    </div>
                </div>
            </div>
        `;
        
        row.addEventListener('click', () => this.showTransactionDetails(transaction));
        
        return row;
    }

    getStatusBorderColor(status) {
        switch (status) {
            case 'approved': return 'border-green-500';
            case 'suspicious': return 'border-yellow-500';
            case 'blocked': return 'border-red-500';
            default: return 'border-gray-500';
        }
    }

    getStatusColor(status) {
        switch (status) {
            case 'approved': return 'bg-green-500';
            case 'suspicious': return 'bg-yellow-500';
            case 'blocked': return 'bg-red-500';
            default: return 'bg-gray-500';
        }
    }

    getRiskColor(score) {
        if (score >= 70) return 'text-red-400';
        if (score >= 40) return 'text-yellow-400';
        return 'text-green-400';
    }

    getTimeAgo(timestamp) {
        const now = new Date();
        const diff = now - timestamp;
        const minutes = Math.floor(diff / 60000);
        
        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${minutes}m ago`;
        
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours}h ago`;
        
        const days = Math.floor(hours / 24);
        return `${days}d ago`;
    }

    updateStatistics() {
        const totalTransactions = this.transactions.length;
        const approvedCount = this.transactions.filter(t => t.status === 'approved').length;
        const suspiciousCount = this.transactions.filter(t => t.status === 'suspicious').length;
        const blockedCount = this.transactions.filter(t => t.status === 'blocked').length;
        
        const avgRiskScore = Math.round(
            this.transactions.reduce((sum, t) => sum + t.riskScore, 0) / totalTransactions
        );
        
        this.updateStatElement('total-transactions', totalTransactions);
        this.updateStatElement('approved-count', approvedCount);
        this.updateStatElement('suspicious-count', suspiciousCount);
        this.updateStatElement('blocked-count', blockedCount);
        this.updateStatElement('avg-risk-score', avgRiskScore + '%');
        
        // Update progress bars
        this.updateProgressBar('approved-progress', (approvedCount / totalTransactions) * 100);
        this.updateProgressBar('suspicious-progress', (suspiciousCount / totalTransactions) * 100);
        this.updateProgressBar('blocked-progress', (blockedCount / totalTransactions) * 100);
    }

    updateStatElement(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
            
            // Add animation effect
            element.classList.add('animate-pulse');
            setTimeout(() => element.classList.remove('animate-pulse'), 1000);
        }
    }

    updateProgressBar(id, percentage) {
        const bar = document.getElementById(id);
        if (bar) {
            bar.style.width = percentage + '%';
        }
    }

    updateAlerts() {
        const container = document.getElementById('alerts-list');
        if (!container) return;
        
        container.innerHTML = '';
        
        if (this.alerts.length === 0) {
            container.innerHTML = '<div class="text-gray-500 text-center py-4">No recent alerts</div>';
            return;
        }
        
        this.alerts.forEach(alert => {
            const alertElement = this.createAlertElement(alert);
            container.appendChild(alertElement);
        });
    }

    createAlertElement(alert) {
        const element = document.createElement('div');
        element.className = `alert-item p-3 mb-2 rounded-lg ${this.getAlertBackgroundColor(alert.type)} border-l-4 ${this.getAlertBorderColor(alert.type)}`;
        
        const timeAgo = this.getTimeAgo(alert.timestamp);
        
        element.innerHTML = `
            <div class="flex justify-between items-start">
                <div class="flex-1">
                    <div class="font-medium text-white text-sm">${alert.type.toUpperCase()}</div>
                    <div class="text-gray-300 text-xs mt-1">${alert.message}</div>
                    <div class="text-gray-500 text-xs mt-1">Risk Score: ${alert.riskScore}%</div>
                </div>
                <div class="text-xs text-gray-400 ml-2">${timeAgo}</div>
            </div>
        `;
        
        return element;
    }

    getAlertBackgroundColor(type) {
        switch (type) {
            case 'suspicious': return 'bg-yellow-900 bg-opacity-50';
            case 'blocked': return 'bg-red-900 bg-opacity-50';
            default: return 'bg-gray-800';
        }
    }

    getAlertBorderColor(type) {
        switch (type) {
            case 'suspicious': return 'border-yellow-500';
            case 'blocked': return 'border-red-500';
            default: return 'border-gray-500';
        }
    }

    // Transaction analysis
    analyzeTransaction(formData) {
        const mockTransaction = {
            name: formData.get('name'),
            merchant: formData.get('merchant'),
            amount: parseInt(formData.get('amount')),
            location: formData.get('location'),
            timestamp: new Date(),
            device: { device: formData.get('device'), browser: 'Chrome', ip: this.generateIPAddress() },
            riskScore: 0,
            status: 'processing'
        };
        
        mockTransaction.riskScore = this.calculateRiskScore(mockTransaction);
        mockTransaction.status = this.determineStatus(mockTransaction.riskScore);
        
        return mockTransaction;
    }

    showTransactionDetails(transaction) {
        const modal = document.getElementById('transaction-modal');
        if (!modal) return;
        
        const content = document.getElementById('modal-content');
        content.innerHTML = `
            <div class="space-y-4">
                <div class="flex justify-between items-center">
                    <h3 class="text-lg font-semibold text-white">Transaction Details</h3>
                    <button onclick="fraudSystem.closeModal()" class="text-gray-400 hover:text-white">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                        </svg>
                    </button>
                </div>
                
                <div class="grid grid-cols-2 gap-4 text-sm">
                    <div>
                        <span class="text-gray-400">Transaction ID:</span>
                        <div class="text-white font-mono">${transaction.id}</div>
                    </div>
                    <div>
                        <span class="text-gray-400">Status:</span>
                        <div class="flex items-center">
                            <div class="w-2 h-2 rounded-full ${this.getStatusColor(transaction.status)} mr-2"></div>
                            <span class="text-white capitalize">${transaction.status}</span>
                        </div>
                    </div>
                    <div>
                        <span class="text-gray-400">Name:</span>
                        <div class="text-white">${transaction.name}</div>
                    </div>
                    <div>
                        <span class="text-gray-400">Amount:</span>
                        <div class="text-white font-semibold">₹${transaction.amount.toLocaleString()}</div>
                    </div>
                    <div>
                        <span class="text-gray-400">Merchant:</span>
                        <div class="text-white">${transaction.merchant}</div>
                    </div>
                    <div>
                        <span class="text-gray-400">Location:</span>
                        <div class="text-white">${transaction.location}</div>
                    </div>
                    <div>
                        <span class="text-gray-400">Device:</span>
                        <div class="text-white">${transaction.device.device}</div>
                    </div>
                    <div>
                        <span class="text-gray-400">Risk Score:</span>
                        <div class="text-white ${this.getRiskColor(transaction.riskScore)}">${transaction.riskScore}%</div>
                    </div>
                </div>
                
                <div class="mt-6">
                    <h4 class="text-white font-medium mb-2">Risk Analysis</h4>
                    <div class="bg-gray-700 rounded-lg p-4">
                        <div class="text-sm text-gray-300">
                            ${this.generateRiskAnalysis(transaction)}
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        modal.classList.remove('hidden');
    }

    generateRiskAnalysis(transaction) {
        const factors = [];
        
        if (transaction.amount > 25000) factors.push('High transaction amount detected');
        if (transaction.riskScore > 70) factors.push('Multiple risk indicators present');
        if (Math.random() < 0.3) factors.push('Unusual location pattern');
        if (Math.random() < 0.2) factors.push('Device fingerprint mismatch');
        
        if (factors.length === 0) {
            return 'Transaction appears normal based on user behavior patterns and historical data.';
        }
        
        return factors.join('. ') + '.';
    }

    closeModal() {
        const modal = document.getElementById('transaction-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
    }

    // Chart initialization and updates
    initializeCharts() {
        this.initRiskDistributionChart();
        this.initTransactionTrendChart();
        this.initFraudTypeChart();
    }

    initRiskDistributionChart() {
        const chartDom = document.getElementById('risk-distribution-chart');
        if (!chartDom) return;
        
        const myChart = echarts.init(chartDom);
        
        const option = {
            backgroundColor: 'transparent',
            title: {
                text: 'Risk Score Distribution',
                textStyle: { color: '#ffffff', fontSize: 16 }
            },
            tooltip: {
                trigger: 'item',
                backgroundColor: '#374151',
                borderColor: '#4b5563',
                textStyle: { color: '#ffffff' }
            },
            series: [{
                type: 'pie',
                radius: '70%',
                data: [
                    { value: 60, name: 'Low Risk (0-30%)', itemStyle: { color: '#68d391' } },
                    { value: 25, name: 'Medium Risk (30-70%)', itemStyle: { color: '#f6ad55' } },
                    { value: 15, name: 'High Risk (70-100%)', itemStyle: { color: '#fc8181' } }
                ],
                label: {
                    color: '#ffffff',
                    fontSize: 12
                }
            }]
        };
        
        myChart.setOption(option);
        this.riskChart = myChart;
    }

    initTransactionTrendChart() {
        const chartDom = document.getElementById('transaction-trend-chart');
        if (!chartDom) return;
        
        const myChart = echarts.init(chartDom);
        
        // Generate time series data
        const hours = [];
        const approvedData = [];
        const suspiciousData = [];
        const blockedData = [];
        
        for (let i = 23; i >= 0; i--) {
            const time = new Date(Date.now() - i * 3600000);
            hours.push(time.getHours() + ':00');
            approvedData.push(Math.floor(Math.random() * 50) + 20);
            suspiciousData.push(Math.floor(Math.random() * 10) + 2);
            blockedData.push(Math.floor(Math.random() * 5) + 1);
        }
        
        const option = {
            backgroundColor: 'transparent',
            title: {
                text: 'Transaction Trends (24h)',
                textStyle: { color: '#ffffff', fontSize: 16 }
            },
            tooltip: {
                trigger: 'axis',
                backgroundColor: '#374151',
                borderColor: '#4b5563',
                textStyle: { color: '#ffffff' }
            },
            legend: {
                data: ['Approved', 'Suspicious', 'Blocked'],
                textStyle: { color: '#ffffff' }
            },
            xAxis: {
                type: 'category',
                data: hours,
                axisLine: { lineStyle: { color: '#4b5563' } },
                axisLabel: { color: '#9ca3af' }
            },
            yAxis: {
                type: 'value',
                axisLine: { lineStyle: { color: '#4b5563' } },
                axisLabel: { color: '#9ca3af' },
                splitLine: { lineStyle: { color: '#374151' } }
            },
            series: [
                {
                    name: 'Approved',
                    type: 'line',
                    data: approvedData,
                    itemStyle: { color: '#68d391' },
                    areaStyle: { color: 'rgba(104, 211, 145, 0.1)' }
                },
                {
                    name: 'Suspicious',
                    type: 'line',
                    data: suspiciousData,
                    itemStyle: { color: '#f6ad55' },
                    areaStyle: { color: 'rgba(246, 173, 85, 0.1)' }
                },
                {
                    name: 'Blocked',
                    type: 'line',
                    data: blockedData,
                    itemStyle: { color: '#fc8181' },
                    areaStyle: { color: 'rgba(252, 129, 129, 0.1)' }
                }
            ]
        };
        
        myChart.setOption(option);
        this.trendChart = myChart;
    }

    initFraudTypeChart() {
        const chartDom = document.getElementById('fraud-type-chart');
        if (!chartDom) return;
        
        const myChart = echarts.init(chartDom);
        
        const option = {
            backgroundColor: 'transparent',
            title: {
                text: 'Fraud Types',
                textStyle: { color: '#ffffff', fontSize: 16 }
            },
            tooltip: {
                trigger: 'axis',
                backgroundColor: '#374151',
                borderColor: '#4b5563',
                textStyle: { color: '#ffffff' }
            },
            xAxis: {
                type: 'category',
                data: ['Phishing', 'QR Scam', 'SIM Swap', 'Malware', 'Social Engineering', 'Account Takeover'],
                axisLine: { lineStyle: { color: '#4b5563' } },
                axisLabel: { 
                    color: '#9ca3af',
                    rotate: 45,
                    fontSize: 10
                }
            },
            yAxis: {
                type: 'value',
                axisLine: { lineStyle: { color: '#4b5563' } },
                axisLabel: { color: '#9ca3af' },
                splitLine: { lineStyle: { color: '#374151' } }
            },
            series: [{
                type: 'bar',
                data: [45, 32, 28, 24, 38, 19],
                itemStyle: {
                    color: function(params) {
                        const colors = ['#fc8181', '#f6ad55', '#68d391', '#4fd1c7', '#63b3ed', '#b794f6'];
                        return colors[params.dataIndex];
                    }
                }
            }]
        };
        
        myChart.setOption(option);
        this.fraudChart = myChart;
    }

    updateCharts() {
        // Update chart data with new transactions
        if (this.riskChart) {
            // Update risk distribution based on current transactions
            const approvedCount = this.transactions.filter(t => t.status === 'approved').length;
            const suspiciousCount = this.transactions.filter(t => t.status === 'suspicious').length;
            const blockedCount = this.transactions.filter(t => t.status === 'blocked').length;
            
            this.riskChart.setOption({
                series: [{
                    data: [
                        { value: approvedCount, name: 'Low Risk (Approved)' },
                        { value: suspiciousCount, name: 'Medium Risk (Suspicious)' },
                        { value: blockedCount, name: 'High Risk (Blocked)' }
                    ]
                }]
            });
        }
    }

    // Event listeners
    setupEventListeners() {
        // Transaction analysis form
        const form = document.getElementById('transaction-form');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleTransactionAnalysis(new FormData(form));
            });
        }
        
        // Modal close
        const modal = document.getElementById('transaction-modal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal();
                }
            });
        }
        
        // Real-time toggle
        const toggle = document.getElementById('realtime-toggle');
        if (toggle) {
            toggle.addEventListener('change', (e) => {
                if (e.target.checked) {
                    this.startRealTimeUpdates();
                } else {
                    this.stopRealTimeUpdates();
                }
            });
        }
    }

    handleTransactionAnalysis(formData) {
        const result = this.analyzeTransaction(formData);
        this.displayAnalysisResult(result);
    }

    displayAnalysisResult(transaction) {
        const container = document.getElementById('analysis-result');
        if (!container) return;
        
        container.innerHTML = `
            <div class="bg-gray-800 rounded-lg p-6 mt-4">
                <h3 class="text-lg font-semibold text-white mb-4">Analysis Result</h3>
                <div class="grid grid-cols-2 gap-4 text-sm">
                    <div>
                        <span class="text-gray-400">Status:</span>
                        <div class="flex items-center mt-1">
                            <div class="w-3 h-3 rounded-full ${this.getStatusColor(transaction.status)} mr-2"></div>
                            <span class="text-white capitalize font-medium">${transaction.status}</span>
                        </div>
                    </div>
                    <div>
                        <span class="text-gray-400">Risk Score:</span>
                        <div class="text-white font-semibold mt-1 ${this.getRiskColor(transaction.riskScore)}">${transaction.riskScore}%</div>
                    </div>
                    <div>
                        <span class="text-gray-400">Amount:</span>
                        <div class="text-white font-semibold mt-1">₹${transaction.amount.toLocaleString()}</div>
                    </div>
                    <div>
                        <span class="text-gray-400">Analysis Time:</span>
                        <div class="text-white mt-1">${transaction.timestamp.toLocaleTimeString()}</div>
                    </div>
                </div>
                
                <div class="mt-4">
                    <span class="text-gray-400 text-sm">Risk Breakdown:</span>
                    <div class="mt-2">
                        <div class="flex justify-between text-xs mb-1">
                            <span class="text-gray-300">Risk Level</span>
                            <span class="text-white">${transaction.riskScore}%</span>
                        </div>
                        <div class="w-full bg-gray-700 rounded-full h-2">
                            <div class="h-2 rounded-full ${this.getRiskProgressColor(transaction.riskScore)}" style="width: ${transaction.riskScore}%"></div>
                        </div>
                    </div>
                </div>
                
                <div class="mt-6 flex space-x-3">
                    ${transaction.status === 'blocked' ? 
                        '<button class="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded text-sm">Block Transaction</button>' : 
                        '<button class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm">Approve Transaction</button>'
                    }
                    <button class="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded text-sm">Investigate Further</button>
                </div>
            </div>
        `;
        
        container.scrollIntoView({ behavior: 'smooth' });
    }

    getRiskProgressColor(score) {
        if (score >= 70) return 'bg-red-500';
        if (score >= 40) return 'bg-yellow-500';
        return 'bg-green-500';
    }
}

// Initialize the system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.fraudSystem = new FraudDetectionSystem();
});

// Utility functions
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 p-4 rounded-lg text-white z-50 ${
        type === 'success' ? 'bg-green-600' : 
        type === 'warning' ? 'bg-yellow-600' : 
        type === 'error' ? 'bg-red-600' : 'bg-blue-600'
    }`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FraudDetectionSystem;
}
// BANK-INSPIRED UI FRAMEWORK - JavaScript
// Modern, Interactive, Professional

class BankUI {
    constructor() {
        this.initializeComponents();
        this.setupEventListeners();
        this.setupAnimations();
        this.initializeProgressBars();
        this.setupFormValidation();
        this.initializeTooltips();
    }

    initializeComponents() {
        this.addRippleEffects();
        this.setupLoadingStates();
        this.initializeModals();
        this.setupNotifications();
    }

    setupEventListeners() {
        document.addEventListener('DOMContentLoaded', () => {
            this.initializeDataTables();
            this.setupSearchFunctionality();
            this.initializeCharts();
        });

        // Form submissions with loading states
        document.querySelectorAll('form').forEach(form => {
            form.addEventListener('submit', this.handleFormSubmission.bind(this));
        });

        // Button click handlers
        document.querySelectorAll('.bank-btn').forEach(button => {
            button.addEventListener('click', this.handleButtonClick.bind(this));
        });
    }

    addRippleEffects() {
        document.querySelectorAll('.bank-btn, .bank-card').forEach(element => {
            element.addEventListener('click', function(e) {
                const ripple = document.createElement('span');
                const rect = element.getBoundingClientRect();
                const size = Math.max(rect.width, rect.height);
                const x = e.clientX - rect.left - size / 2;
                const y = e.clientY - rect.top - size / 2;
                
                ripple.style.cssText = `
                    position: absolute;
                    width: ${size}px;
                    height: ${size}px;
                    left: ${x}px;
                    top: ${y}px;
                    background: rgba(255, 255, 255, 0.6);
                    border-radius: 50%;
                    pointer-events: none;
                    animation: ripple 0.6s ease-out;
                    z-index: 1000;
                `;
                
                element.style.position = 'relative';
                element.style.overflow = 'hidden';
                element.appendChild(ripple);
                
                setTimeout(() => ripple.remove(), 600);
            });
        });

        // Add ripple animation CSS
        const style = document.createElement('style');
        style.textContent = `
            @keyframes ripple {
                to {
                    transform: scale(4);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }

    setupLoadingStates() {
        window.showLoading = (message = 'Processing...') => {
            const loading = document.createElement('div');
            loading.id = 'bank-loading-overlay';
            loading.innerHTML = `
                <div class="bank-loading-content">
                    <div class="bank-spinner"></div>
                    <div class="bank-loading-message">${message}</div>
                </div>
            `;
            loading.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.7);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 10000;
                backdrop-filter: blur(4px);
            `;
            
            const content = loading.querySelector('.bank-loading-content');
            content.style.cssText = `
                background: white;
                padding: 2rem;
                border-radius: 12px;
                box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
                text-align: center;
                max-width: 300px;
                margin: 1rem;
            `;

            const spinner = loading.querySelector('.bank-spinner');
            spinner.style.cssText = `
                width: 40px;
                height: 40px;
                border: 3px solid #e0e0e0;
                border-top-color: #00a8e6;
                border-radius: 50%;
                animation: spin 1s linear infinite;
                margin: 0 auto 1rem auto;
            `;

            document.body.appendChild(loading);
        };

        window.hideLoading = () => {
            const loading = document.getElementById('bank-loading-overlay');
            if (loading) {
                loading.style.opacity = '0';
                setTimeout(() => loading.remove(), 300);
            }
        };
    }

    setupNotifications() {
        window.showNotification = (message, type = 'info', duration = 5000) => {
            const notification = document.createElement('div');
            notification.className = `bank-notification bank-notification-${type}`;
            notification.innerHTML = `
                <div class="bank-notification-content">
                    <div class="bank-notification-icon">
                        ${this.getNotificationIcon(type)}
                    </div>
                    <div class="bank-notification-message">${message}</div>
                    <button class="bank-notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
                </div>
                <div class="bank-notification-progress"></div>
            `;
            
            notification.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                max-width: 400px;
                background: white;
                border-radius: 8px;
                box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
                border-left: 4px solid;
                z-index: 9999;
                transform: translateX(100%);
                transition: transform 0.3s ease-in-out;
                margin-bottom: 10px;
            `;

            // Set border color based on type
            const colors = {
                success: '#00c851',
                warning: '#ff8f00',
                danger: '#c62828',
                info: '#1976d2'
            };
            notification.style.borderLeftColor = colors[type] || colors.info;

            const content = notification.querySelector('.bank-notification-content');
            content.style.cssText = `
                display: flex;
                align-items: center;
                padding: 1rem;
                gap: 0.75rem;
            `;

            const progress = notification.querySelector('.bank-notification-progress');
            progress.style.cssText = `
                height: 3px;
                background: ${colors[type] || colors.info};
                animation: notificationProgress ${duration}ms linear;
            `;

            document.body.appendChild(notification);
            
            // Trigger slide-in animation
            setTimeout(() => notification.style.transform = 'translateX(0)', 10);
            
            // Auto-remove after duration
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.style.transform = 'translateX(100%)';
                    setTimeout(() => notification.remove(), 300);
                }
            }, duration);
        };

        // Add notification styles
        const style = document.createElement('style');
        style.textContent = `
            @keyframes notificationProgress {
                from { width: 100%; }
                to { width: 0%; }
            }
            
            .bank-notification-close {
                background: none;
                border: none;
                font-size: 1.5rem;
                cursor: pointer;
                color: #757575;
                padding: 0;
                width: 24px;
                height: 24px;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 50%;
                transition: background 0.2s ease;
            }
            
            .bank-notification-close:hover {
                background: #f5f5f5;
            }
        `;
        document.head.appendChild(style);
    }

    getNotificationIcon(type) {
        const icons = {
            success: '✓',
            warning: '⚠',
            danger: '✕',
            info: 'i'
        };
        return `<span style="
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 24px;
            height: 24px;
            border-radius: 50%;
            color: white;
            font-weight: bold;
            font-size: 14px;
            background: ${type === 'success' ? '#00c851' : 
                       type === 'warning' ? '#ff8f00' :
                       type === 'danger' ? '#c62828' : '#1976d2'};
        ">${icons[type] || icons.info}</span>`;
    }

    handleFormSubmission(e) {
        const form = e.target;
        const submitBtn = form.querySelector('button[type="submit"], input[type="submit"]');
        
        if (submitBtn && !submitBtn.disabled) {
            const originalText = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.innerHTML = `
                <span class="bank-spinner" style="width: 16px; height: 16px; margin-right: 8px;"></span>
                Processing...
            `;
            
            // Re-enable after 3 seconds if form hasn't been submitted
            setTimeout(() => {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalText;
                }
            }, 3000);
        }
    }

    handleButtonClick(e) {
        const button = e.target.closest('.bank-btn');
        if (button && button.dataset.confirm) {
            e.preventDefault();
            this.showConfirmModal(button.dataset.confirm, () => {
                if (button.href) {
                    window.location.href = button.href;
                } else if (button.onclick) {
                    button.onclick();
                } else if (button.form) {
                    button.form.submit();
                }
            });
        }
    }

    showConfirmModal(message, onConfirm) {
        const modal = document.createElement('div');
        modal.className = 'bank-modal-overlay';
        modal.innerHTML = `
            <div class="bank-modal">
                <div class="bank-modal-header">
                    <h3>Confirm Action</h3>
                </div>
                <div class="bank-modal-body">
                    <p>${message}</p>
                </div>
                <div class="bank-modal-footer">
                    <button class="bank-btn bank-btn-secondary" onclick="this.closest('.bank-modal-overlay').remove()">
                        Cancel
                    </button>
                    <button class="bank-btn bank-btn-danger" id="confirm-action">
                        Confirm
                    </button>
                </div>
            </div>
        `;

        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.7);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
        `;

        const modalContent = modal.querySelector('.bank-modal');
        modalContent.style.cssText = `
            background: white;
            border-radius: 12px;
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
            max-width: 500px;
            margin: 1rem;
            animation: modalSlideIn 0.3s ease-out;
        `;

        document.body.appendChild(modal);

        modal.querySelector('#confirm-action').onclick = () => {
            modal.remove();
            onConfirm();
        };

        modal.onclick = (e) => {
            if (e.target === modal) modal.remove();
        };
    }

    setupAnimations() {
        // Intersection Observer for fade-in animations
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, { threshold: 0.1 });

        // Apply to cards and forms
        document.querySelectorAll('.bank-card, .bank-form, .bank-stat-card').forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(20px)';
            el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            observer.observe(el);
        });

        // Add modal animation CSS
        const style = document.createElement('style');
        style.textContent = `
            @keyframes modalSlideIn {
                from {
                    opacity: 0;
                    transform: translateY(-20px) scale(0.95);
                }
                to {
                    opacity: 1;
                    transform: translateY(0) scale(1);
                }
            }
        `;
        document.head.appendChild(style);
    }

    initializeProgressBars() {
        document.querySelectorAll('.bank-progress-bar').forEach(bar => {
            const value = bar.dataset.value || 0;
            bar.style.width = '0%';
            setTimeout(() => {
                bar.style.width = value + '%';
            }, 500);
        });
    }

    setupFormValidation() {
        document.querySelectorAll('.bank-input').forEach(input => {
            input.addEventListener('blur', this.validateField.bind(this));
            input.addEventListener('input', this.clearFieldError.bind(this));
        });
    }

    validateField(e) {
        const field = e.target;
        const value = field.value.trim();
        const type = field.type;
        let isValid = true;
        let errorMessage = '';

        // Remove existing error
        this.clearFieldError({ target: field });

        // Validation rules
        if (field.required && !value) {
            isValid = false;
            errorMessage = 'This field is required';
        } else if (type === 'email' && value && !this.isValidEmail(value)) {
            isValid = false;
            errorMessage = 'Please enter a valid email address';
        } else if (field.minLength && value.length < field.minLength) {
            isValid = false;
            errorMessage = `Minimum length is ${field.minLength} characters`;
        }

        if (!isValid) {
            this.showFieldError(field, errorMessage);
        }

        return isValid;
    }

    clearFieldError(e) {
        const field = e.target;
        const errorElement = field.parentNode.querySelector('.bank-field-error');
        if (errorElement) {
            errorElement.remove();
        }
        field.classList.remove('bank-input-error');
    }

    showFieldError(field, message) {
        field.classList.add('bank-input-error');
        
        const error = document.createElement('div');
        error.className = 'bank-field-error';
        error.textContent = message;
        error.style.cssText = `
            color: #c62828;
            font-size: 0.8rem;
            margin-top: 0.5rem;
        `;
        
        field.parentNode.appendChild(error);
        
        // Add error input styles if not already present
        if (!document.querySelector('#bank-validation-styles')) {
            const style = document.createElement('style');
            style.id = 'bank-validation-styles';
            style.textContent = `
                .bank-input-error {
                    border-color: #c62828 !important;
                    box-shadow: 0 0 0 3px rgba(198, 40, 40, 0.1) !important;
                }
            `;
            document.head.appendChild(style);
        }
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    initializeTooltips() {
        document.querySelectorAll('[data-tooltip]').forEach(element => {
            element.addEventListener('mouseenter', this.showTooltip.bind(this));
            element.addEventListener('mouseleave', this.hideTooltip.bind(this));
        });
    }

    showTooltip(e) {
        const element = e.target;
        const text = element.dataset.tooltip;
        
        const tooltip = document.createElement('div');
        tooltip.className = 'bank-tooltip';
        tooltip.textContent = text;
        tooltip.style.cssText = `
            position: absolute;
            background: #333;
            color: white;
            padding: 0.5rem;
            border-radius: 4px;
            font-size: 0.8rem;
            z-index: 1000;
            pointer-events: none;
            opacity: 0;
            transition: opacity 0.3s ease;
        `;
        
        document.body.appendChild(tooltip);
        
        const rect = element.getBoundingClientRect();
        tooltip.style.top = (rect.top - tooltip.offsetHeight - 8) + 'px';
        tooltip.style.left = (rect.left + rect.width / 2 - tooltip.offsetWidth / 2) + 'px';
        
        setTimeout(() => tooltip.style.opacity = '1', 10);
        
        element._tooltip = tooltip;
    }

    hideTooltip(e) {
        const tooltip = e.target._tooltip;
        if (tooltip) {
            tooltip.style.opacity = '0';
            setTimeout(() => tooltip.remove(), 300);
            delete e.target._tooltip;
        }
    }

    initializeDataTables() {
        document.querySelectorAll('.bank-table').forEach(table => {
            const headers = table.querySelectorAll('th');
            headers.forEach((header, index) => {
                if (header.dataset.sortable !== 'false') {
                    header.style.cursor = 'pointer';
                    header.addEventListener('click', () => this.sortTable(table, index));
                }
            });
        });
    }

    sortTable(table, columnIndex) {
        const tbody = table.querySelector('tbody') || table;
        const rows = Array.from(tbody.querySelectorAll('tr')).filter(row => 
            !row.querySelector('th') // Exclude header rows
        );
        
        const isAscending = !table.dataset.sortAscending || table.dataset.sortAscending === 'false';
        
        rows.sort((a, b) => {
            const aText = a.cells[columnIndex]?.textContent.trim() || '';
            const bText = b.cells[columnIndex]?.textContent.trim() || '';
            
            // Try numeric comparison first
            const aNum = parseFloat(aText);
            const bNum = parseFloat(bText);
            
            if (!isNaN(aNum) && !isNaN(bNum)) {
                return isAscending ? aNum - bNum : bNum - aNum;
            }
            
            // String comparison
            return isAscending ? aText.localeCompare(bText) : bText.localeCompare(aText);
        });
        
        // Re-append sorted rows
        rows.forEach(row => tbody.appendChild(row));
        
        // Update sort state
        table.dataset.sortAscending = isAscending;
    }

    setupSearchFunctionality() {
        const searchInputs = document.querySelectorAll('[data-search-target]');
        searchInputs.forEach(input => {
            input.addEventListener('input', this.handleSearch.bind(this));
        });
    }

    handleSearch(e) {
        const input = e.target;
        const targetSelector = input.dataset.searchTarget;
        const targets = document.querySelectorAll(targetSelector);
        const query = input.value.toLowerCase();
        
        targets.forEach(target => {
            const text = target.textContent.toLowerCase();
            const isVisible = text.includes(query);
            target.style.display = isVisible ? '' : 'none';
        });
    }
}

// Enhanced Exploit Dashboard functionality
class ExploitDashboard {
    constructor() {
        this.setupExploitHandlers();
        this.initializeRealTimeUpdates();
        this.setupProgressTracking();
    }

    setupExploitHandlers() {
        document.querySelectorAll('[data-exploit]').forEach(button => {
            button.addEventListener('click', this.runExploit.bind(this));
        });

        const runAllBtn = document.getElementById('run-all-exploits');
        if (runAllBtn) {
            runAllBtn.addEventListener('click', this.runAllExploits.bind(this));
        }
    }

    async runExploit(e) {
        const button = e.target.closest('[data-exploit]');
        const exploitName = button.dataset.exploit;
        
        button.disabled = true;
        button.innerHTML = `
            <span class="bank-spinner" style="width: 16px; height: 16px; margin-right: 8px;"></span>
            Running ${exploitName}...
        `;

        try {
            const response = await fetch('/api/run_exploit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ exploit: exploitName })
            });

            const result = await response.json();
            
            if (response.ok) {
                showNotification(`${exploitName} started successfully`, 'success');
                this.startProgressTracking(exploitName);
            } else {
                showNotification(result.error || 'Failed to start exploit', 'danger');
            }
        } catch (error) {
            showNotification('Network error occurred', 'danger');
        } finally {
            setTimeout(() => {
                button.disabled = false;
                button.innerHTML = button.dataset.originalText || 'Run Exploit';
            }, 2000);
        }
    }

    async runAllExploits() {
        showLoading('Running comprehensive security tests...');
        
        try {
            const response = await fetch('/api/run_all_exploits', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });

            const result = await response.json();
            
            if (response.ok) {
                showNotification('All exploits started successfully', 'success');
                this.startProgressTracking('all_exploits');
            } else {
                showNotification(result.error || 'Failed to start exploits', 'danger');
            }
        } catch (error) {
            showNotification('Network error occurred', 'danger');
        } finally {
            hideLoading();
        }
    }

    startProgressTracking(exploitName) {
        const progressContainer = document.querySelector(`[data-progress="${exploitName}"]`);
        if (progressContainer) {
            const progressBar = progressContainer.querySelector('.bank-progress-bar');
            let progress = 0;
            
            const interval = setInterval(() => {
                progress += Math.random() * 15;
                if (progress > 90) progress = 90;
                progressBar.style.width = progress + '%';
                
                if (progress >= 90) {
                    clearInterval(interval);
                    setTimeout(() => {
                        progressBar.style.width = '100%';
                        setTimeout(() => {
                            progressContainer.style.opacity = '0';
                            setTimeout(() => {
                                if (progressContainer.parentNode) {
                                    progressContainer.remove();
                                }
                            }, 500);
                        }, 1000);
                    }, 1000);
                }
            }, 200);
        }
    }

    initializeRealTimeUpdates() {
        // Poll for new results every 5 seconds
        setInterval(this.checkForUpdates.bind(this), 5000);
    }

    async checkForUpdates() {
        // In a real implementation, this would fetch the latest results
        // For now, we'll just update the timestamp
        const lastUpdated = document.querySelector('.last-updated');
        if (lastUpdated) {
            lastUpdated.textContent = `Last updated: ${new Date().toLocaleTimeString()}`;
        }
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.bankUI = new BankUI();
    
    // Initialize exploit dashboard if present
    if (document.querySelector('[data-exploit]')) {
        window.exploitDashboard = new ExploitDashboard();
    }
});

// Utility functions
window.formatCurrency = (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency
    }).format(amount);
};

window.formatDate = (date, options = {}) => {
    const defaultOptions = {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return new Date(date).toLocaleDateString('en-US', { ...defaultOptions, ...options });
};

window.copyToClipboard = async (text) => {
    try {
        await navigator.clipboard.writeText(text);
        showNotification('Copied to clipboard', 'success');
    } catch (err) {
        showNotification('Failed to copy to clipboard', 'danger');
    }
};
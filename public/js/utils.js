// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';

// API Helper Functions
const API = {
    // Authentication
    async login(loginId, password) {
        return this.post('/auth/login', { loginId, password });
    },

    async changePassword(currentPassword, newPassword, confirmPassword) {
        return this.post('/auth/change-password', {
            currentPassword,
            newPassword,
            confirmPassword
        });
    },

    async forgotPassword(email) {
        return this.post('/auth/forgot-password', { email });
    },

    async verifyOTP(email, otp) {
        return this.post('/auth/verify-otp', { email, otp });
    },

    async resetPassword(email, otp, password, confirmPassword) {
        return this.post('/auth/reset-password', {
            email,
            otp,
            password,
            confirmPassword
        });
    },

    async getMe() {
        return this.get('/auth/me');
    },

    async logout() {
        return this.post('/auth/logout');
    },

    // Employee Management
    async createEmployee(employeeData) {
        return this.post('/employees', employeeData);
    },

    async getAllEmployees(params = {}) {
        const queryParams = new URLSearchParams(params).toString();
        return this.get(`/employees${queryParams ? '?' + queryParams : ''}`);
    },

    async getEmployee(id) {
        return this.get(`/employees/${id}`);
    },

    async updateEmployee(id, data) {
        return this.put(`/employees/${id}`, data);
    },

    async deactivateEmployee(id) {
        return this.delete(`/employees/${id}`);
    },

    async resetEmployeePassword(id) {
        return this.post(`/employees/${id}/reset-password`);
    },

    // Generic HTTP methods
    async get(endpoint) {
        return this.request(endpoint, 'GET');
    },

    async post(endpoint, data) {
        return this.request(endpoint, 'POST', data);
    },

    async put(endpoint, data) {
        return this.request(endpoint, 'PUT', data);
    },

    async delete(endpoint) {
        return this.request(endpoint, 'DELETE');
    },

    async request(endpoint, method = 'GET', data = null) {
        const token = localStorage.getItem('token');

        const options = {
            method,
            headers: {
                'Content-Type': 'application/json',
            },
        };

        if (token) {
            options.headers['Authorization'] = `Bearer ${token}`;
        }

        if (data) {
            options.body = JSON.stringify(data);
        }

        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
            const result = await response.json();

            if (!response.ok) {
                throw result;
            }

            return result;
        } catch (error) {
            throw error;
        }
    }
};

// Utility Functions
const Utils = {
    // Show loading overlay
    showLoading() {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.classList.add('show');
        }
    },

    // Hide loading overlay
    hideLoading() {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.classList.remove('show');
        }
    },

    // Show alert
    showAlert(message, type = 'error', container = null) {
        const alertContainer = container || document.getElementById('alertContainer');
        if (!alertContainer) return;

        const iconMap = {
            success: '✓',
            error: '✕',
            warning: '⚠',
            info: 'ℹ'
        };

        const alert = document.createElement('div');
        alert.className = `alert alert-${type}`;
        alert.innerHTML = `
      <span class="alert-icon">${iconMap[type]}</span>
      <div class="alert-content">
        <div class="alert-message">${message}</div>
      </div>
    `;

        alertContainer.innerHTML = '';
        alertContainer.appendChild(alert);

        // Auto-hide after 5 seconds
        setTimeout(() => {
            alert.remove();
        }, 5000);
    },

    // Show field error
    showFieldError(fieldId, message) {
        const input = document.getElementById(fieldId);
        const errorElement = document.getElementById(`${fieldId}Error`);

        if (input) {
            input.classList.add('error');
        }

        if (errorElement) {
            errorElement.textContent = message;
            errorElement.classList.add('show');
        }
    },

    // Clear field error
    clearFieldError(fieldId) {
        const input = document.getElementById(fieldId);
        const errorElement = document.getElementById(`${fieldId}Error`);

        if (input) {
            input.classList.remove('error');
        }

        if (errorElement) {
            errorElement.classList.remove('show');
        }
    },

    // Clear all errors
    clearAllErrors() {
        document.querySelectorAll('.form-input').forEach(input => {
            input.classList.remove('error');
        });

        document.querySelectorAll('.form-error').forEach(error => {
            error.classList.remove('show');
        });

        const alertContainer = document.getElementById('alertContainer');
        if (alertContainer) {
            alertContainer.innerHTML = '';
        }
    },

    // Validate email
    validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    },

    // Validate phone number
    validatePhone(phone) {
        const re = /^[0-9]{10}$/;
        return re.test(phone);
    },

    // Validate password strength
    validatePasswordStrength(password) {
        const requirements = {
            minLength: password.length >= 8,
            hasUppercase: /[A-Z]/.test(password),
            hasLowercase: /[a-z]/.test(password),
            hasNumber: /[0-9]/.test(password),
            hasSpecial: /[@#$%&*!]/.test(password)
        };

        const validCount = Object.values(requirements).filter(Boolean).length;

        let strength = 'weak';
        if (validCount === 5) strength = 'strong';
        else if (validCount >= 3) strength = 'medium';

        return { requirements, strength, validCount };
    },

    // Update password strength meter
    updatePasswordStrength(password, fillElementId, textElementId) {
        const fillElement = document.getElementById(fillElementId);
        const textElement = document.getElementById(textElementId);

        if (!fillElement || !textElement) return;

        const { strength } = this.validatePasswordStrength(password);

        // Remove all classes
        fillElement.className = 'password-strength-fill';
        textElement.className = 'password-strength-text';

        if (password) {
            fillElement.classList.add(strength);
            textElement.classList.add(strength);
            textElement.textContent = strength.charAt(0).toUpperCase() + strength.slice(1);
        } else {
            textElement.textContent = '';
        }
    },

    // Format date
    formatDate(date) {
        return new Date(date).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    },

    // Get user from localStorage
    getUser() {
        const userStr = localStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    },

    // Save user to localStorage
    saveUser(user) {
        localStorage.setItem('user', JSON.stringify(user));
    },

    // Get token
    getToken() {
        return localStorage.getItem('token');
    },

    // Save token
    saveToken(token) {
        localStorage.setItem('token', token);
    },

    // Clear auth data
    clearAuth() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    },

    // Check if user is authenticated
    isAuthenticated() {
        return !!this.getToken();
    },

    // Redirect to login if not authenticated
    requireAuth() {
        if (!this.isAuthenticated()) {
            window.location.href = '/';
            return false;
        }
        return true;
    },

    // Redirect to dashboard if authenticated
    redirectIfAuthenticated() {
        if (this.isAuthenticated()) {
            window.location.href = '/dashboard';
            return true;
        }
        return false;
    },

    // Get initials from name
    getInitials(name) {
        return name
            .split(' ')
            .map(n => n[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();
    }
};

// Password toggle functionality
function setupPasswordToggle() {
    document.querySelectorAll('.password-toggle').forEach(toggle => {
        toggle.addEventListener('click', function () {
            const input = this.previousElementSibling;
            const type = input.type === 'password' ? 'text' : 'password';
            input.type = type;
            this.textContent = type === 'password' ? '👁' : '👁‍🗨';
        });
    });
}

// Initialize password toggles when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    setupPasswordToggle();
});

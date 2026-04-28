class PasswordGenerator {
    constructor() {
        this.passwordHistory = [];
        this.maxHistory = 10;
        
        this.initElements();
        this.initEventListeners();
        this.generatePassword();
        this.loadHistory();
    }

    initElements() {
        // Password display
        this.passwordOutput = document.getElementById('passwordOutput');
        this.copyBtn = document.getElementById('copyBtn');
        this.refreshBtn = document.getElementById('refreshBtn');
        this.copyNotification = document.getElementById('copyNotification');
        
        // Strength meter
        this.strengthBar = document.getElementById('strengthBar');
        this.strengthText = document.getElementById('strengthText');
        this.strengthRequirements = document.getElementById('strengthRequirements');
        
        // Configuration
        this.lengthSlider = document.getElementById('lengthSlider');
        this.lengthValue = document.getElementById('lengthValue');
        this.uppercaseCheck = document.getElementById('uppercase');
        this.lowercaseCheck = document.getElementById('lowercase');
        this.numbersCheck = document.getElementById('numbers');
        this.symbolsCheck = document.getElementById('symbols');
        
        // Advanced options
        this.avoidSimilarCheck = document.getElementById('avoidSimilar');
        this.noDuplicatesCheck = document.getElementById('noDuplicates');
        this.beginWithLetterCheck = document.getElementById('beginWithLetter');
        this.bracketsOnlyCheck = document.getElementById('bracketsOnly');
        
        // Buttons
        this.generateBtn = document.getElementById('generateBtn');
        this.clearHistoryBtn = document.getElementById('clearHistoryBtn');
        
        // History
        this.historyList = document.getElementById('historyList');
        this.historyCount = document.getElementById('historyCount');
        
        // Info
        this.entropyValue = document.getElementById('entropy');
        this.crackTimeValue = document.getElementById('crackTime');
        this.uniqueCharsValue = document.getElementById('uniqueChars');
        
        // Quick length buttons
        this.quickBtns = document.querySelectorAll('.quick-btn');
    }

    initEventListeners() {
        // Generate password
        this.generateBtn.addEventListener('click', () => this.generatePassword());
        this.refreshBtn.addEventListener('click', () => this.generatePassword());
        
        // Copy password
        this.copyBtn.addEventListener('click', () => this.copyPassword());
        
        // Length slider
        this.lengthSlider.addEventListener('input', () => {
            this.lengthValue.textContent = this.lengthSlider.value;
            this.updateQuickButtons();
            this.generatePassword();
        });
        
        // Quick length buttons
        this.quickBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const length = parseInt(btn.dataset.length);
                this.lengthSlider.value = length;
                this.lengthValue.textContent = length;
                this.updateQuickButtons();
                this.generatePassword();
            });
        });
        
        // Character type checkboxes
        [this.uppercaseCheck, this.lowercaseCheck, this.numbersCheck, this.symbolsCheck].forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                this.validateCharacterTypes();
                this.generatePassword();
            });
        });
        
        // Advanced options
        [this.avoidSimilarCheck, this.noDuplicatesCheck, this.beginWithLetterCheck, this.bracketsOnlyCheck].forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                if (checkbox === this.bracketsOnlyCheck && checkbox.checked) {
                    this.symbolsCheck.checked = true;
                }
                this.generatePassword();
            });
        });
        
        // History
        this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());
        
        // Keyboard shortcut
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'g') {
                e.preventDefault();
                this.generatePassword();
            }
            if (e.ctrlKey && e.key === 'c' && document.activeElement === this.passwordOutput) {
                e.preventDefault();
                this.copyPassword();
            }
        });
    }

    validateCharacterTypes() {
        const anyChecked = this.uppercaseCheck.checked || 
                          this.lowercaseCheck.checked || 
                          this.numbersCheck.checked || 
                          this.symbolsCheck.checked;
        
        if (!anyChecked) {
            this.lowercaseCheck.checked = true;
        }
    }

    updateQuickButtons() {
        const currentLength = parseInt(this.lengthSlider.value);
        this.quickBtns.forEach(btn => {
            const btnLength = parseInt(btn.dataset.length);
            if (btnLength === currentLength) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    generatePassword() {
        const length = parseInt(this.lengthSlider.value);
        
        // Character sets
        let uppercase = 'ABCDEFGHIJKLMNPQRSTUVWXYZ';
        let lowercase = 'abcdefghijkmnopqrstuvwxyz';
        let numbers = '23456789';
        let symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';
        
        // Apply avoid similar characters
        if (this.avoidSimilarCheck.checked) {
            uppercase = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
            lowercase = 'abcdefghijkmnopqrstuvwxyz';
            numbers = '23456789';
            symbols = symbols.replace(/[il1Lo0O]/g, '');
        }
        
        // Apply brackets only
        if (this.bracketsOnlyCheck.checked) {
            symbols = '()[]{}<>';
        }
        
        // Build character pool
        let charPool = '';
        let requiredChars = [];
        
        if (this.uppercaseCheck.checked) {
            charPool += uppercase;
            requiredChars.push(uppercase[Math.floor(Math.random() * uppercase.length)]);
        }
        
        if (this.lowercaseCheck.checked) {
            charPool += lowercase;
            requiredChars.push(lowercase[Math.floor(Math.random() * lowercase.length)]);
        }
        
        if (this.numbersCheck.checked) {
            charPool += numbers;
            requiredChars.push(numbers[Math.floor(Math.random() * numbers.length)]);
        }
        
        if (this.symbolsCheck.checked) {
            charPool += symbols;
            requiredChars.push(symbols[Math.floor(Math.random() * symbols.length)]);
        }
        
        // Generate password
        let password = '';
        let remainingLength = length - requiredChars.length;
        
        // Add required characters
        password += requiredChars.join('');
        
        // Fisher-Yates shuffle for required characters
        password = this.shuffleString(password);
        
        // Generate remaining characters
        if (this.noDuplicatesCheck.checked) {
            // Remove used characters from pool
            const usedChars = new Set(password.split(''));
            charPool = charPool.split('').filter(char => !usedChars.has(char)).join('');
            
            if (charPool.length < remainingLength) {
                remainingLength = charPool.length;
            }
        }
        
        // Add random characters
        for (let i = 0; i < remainingLength; i++) {
            const randomIndex = Math.floor(Math.random() * charPool.length);
            password += charPool[randomIndex];
            
            if (this.noDuplicatesCheck.checked) {
                charPool = charPool.slice(0, randomIndex) + charPool.slice(randomIndex + 1);
            }
        }
        
        // Shuffle entire password
        let finalPassword = this.shuffleString(password);
        
        // Begin with letter if option is checked
        if (this.beginWithLetterCheck.checked) {
            finalPassword = this.ensureBeginsWithLetter(finalPassword, uppercase + lowercase);
        }
        
        // Update display
        this.updatePasswordDisplay(finalPassword);
        
        // Update strength meter
        this.updateStrengthMeter(finalPassword);
        
        // Update info
        this.updatePasswordInfo(finalPassword);
        
        // Add to history
        this.addToHistory(finalPassword);
        
        return finalPassword;
    }

    shuffleString(str) {
        const arr = str.split('');
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr.join('');
    }

    ensureBeginsWithLetter(password, letters) {
        if (!/[a-zA-Z]/.test(password[0])) {
            const letterIndex = password.search(/[a-zA-Z]/);
            if (letterIndex !== -1) {
                const arr = password.split('');
                [arr[0], arr[letterIndex]] = [arr[letterIndex], arr[0]];
                return arr.join('');
            }
        }
        return password;
    }

    updatePasswordDisplay(password) {
        this.passwordOutput.value = password;
        
        // Animate
        this.passwordOutput.style.transform = 'scale(1.02)';
        setTimeout(() => {
            this.passwordOutput.style.transform = 'scale(1)';
        }, 150);
    }

    copyPassword() {
        const password = this.passwordOutput.value;
        if (!password) return;
        
        navigator.clipboard.writeText(password).then(() => {
            this.showCopyNotification();
            
            // Visual feedback
            this.copyBtn.style.color = '#10b981';
            this.copyBtn.style.borderColor = '#10b981';
            setTimeout(() => {
                this.copyBtn.style.color = '';
                this.copyBtn.style.borderColor = '';
            }, 1000);
        });
    }

    showCopyNotification() {
        this.copyNotification.classList.add('show');
        setTimeout(() => {
            this.copyNotification.classList.remove('show');
        }, 2000);
    }

    updateStrengthMeter(password) {
        let score = 0;
        const requirements = this.strengthRequirements.querySelectorAll('.requirement');
        
        // Length check
        const lengthReq = requirements[0];
        if (password.length >= 12) {
            lengthReq.classList.add('met');
            score++;
        } else {
            lengthReq.classList.remove('met');
        }
        
        // Uppercase check
        const upperReq = requirements[1];
        if (/[A-Z]/.test(password)) {
            upperReq.classList.add('met');
            score++;
        } else {
            upperReq.classList.remove('met');
        }
        
        // Lowercase check
        const lowerReq = requirements[2];
        if (/[a-z]/.test(password)) {
            lowerReq.classList.add('met');
            score++;
        } else {
            lowerReq.classList.remove('met');
        }
        
        // Numbers check
        const numbersReq = requirements[3];
        if (/\d/.test(password)) {
            numbersReq.classList.add('met');
            score++;
        } else {
            numbersReq.classList.remove('met');
        }
        
        // Symbols check
        const symbolsReq = requirements[4];
        if (/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password)) {
            symbolsReq.classList.add('met');
            score++;
        } else {
            symbolsReq.classList.remove('met');
        }
        
        // Update strength bar and text
        this.strengthBar.className = 'strength-bar';
        this.strengthText.className = 'strength-text';
        
        if (password.length === 0) {
            this.strengthText.textContent = 'No Password';
        } else if (score <= 2 || password.length < 8) {
            this.strengthBar.classList.add('very-weak');
            this.strengthText.classList.add('very-weak');
            this.strengthText.textContent = 'Very Weak';
        } else if (score <= 3) {
            this.strengthBar.classList.add('weak');
            this.strengthText.classList.add('weak');
            this.strengthText.textContent = 'Weak';
        } else if (score <= 4) {
            this.strengthBar.classList.add('fair');
            this.strengthText.classList.add('fair');
            this.strengthText.textContent = 'Fair';
        } else if (score === 5 && password.length < 16) {
            this.strengthBar.classList.add('good');
            this.strengthText.classList.add('good');
            this.strengthText.textContent = 'Good';
        } else {
            this.strengthBar.classList.add('strong');
            this.strengthText.classList.add('strong');
            this.strengthText.textContent = 'Strong';
        }
    }

    updatePasswordInfo(password) {
        // Calculate entropy
        let poolSize = 0;
        if (/[a-z]/.test(password)) poolSize += 26;
        if (/[A-Z]/.test(password)) poolSize += 26;
        if (/\d/.test(password)) poolSize += 10;
        if (/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password)) poolSize += 32;
        
        const entropy = Math.floor(password.length * Math.log2(poolSize || 1));
        this.entropyValue.textContent = entropy;
        
        // Estimate crack time (very simplified)
        const guessesPerSecond = 1000000000000; // 1 trillion guesses per second
        const combinations = Math.pow(poolSize || 1, password.length);
        const seconds = combinations / guessesPerSecond;
        
        this.crackTimeValue.textContent = this.formatTime(seconds);
        
        // Unique characters
        const uniqueChars = new Set(password.split('')).size;
        this.uniqueCharsValue.textContent = uniqueChars;
    }

    formatTime(seconds) {
        if (seconds < 60) return '< 1 min';
        if (seconds < 3600) return `${Math.floor(seconds / 60)} min`;
        if (seconds < 86400) return `${Math.floor(seconds / 3600)} hrs`;
        if (seconds < 31536000) return `${Math.floor(seconds / 86400)} days`;
        if (seconds < 31536000000) return `${Math.floor(seconds / 31536000)} yrs`;
        return 'Millennia';
    }

    addToHistory(password) {
        // Add to beginning
        this.passwordHistory.unshift({
            password: password,
            timestamp: new Date().toISOString()
        });
        
        // Limit history
        if (this.passwordHistory.length > this.maxHistory) {
            this.passwordHistory.pop();
        }
        
        // Update display
        this.updateHistoryDisplay();
        this.saveHistory();
    }

    updateHistoryDisplay() {
        this.historyCount.textContent = this.passwordHistory.length;
        
        if (this.passwordHistory.length === 0) {
            this.historyList.innerHTML = `
                <div class="history-empty">
                    <i class="ri-time-line"></i>
                    <span>No passwords generated yet</span>
                </div>
            `;
            return;
        }
        
        this.historyList.innerHTML = this.passwordHistory.map((item, index) => `
            <div class="history-item">
                <span class="history-password">${this.maskPassword(item.password)}</span>
                <div class="history-actions">
                    <button class="history-copy-btn" data-index="${index}" title="Copy">
                        <i class="ri-file-copy-line"></i>
                    </button>
                    <button class="history-delete-btn" data-index="${index}" title="Delete">
                        <i class="ri-close-line"></i>
                    </button>
                </div>
            </div>
        `).join('');
        
        // Add event listeners to history buttons
        document.querySelectorAll('.history-copy-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.currentTarget.dataset.index);
                navigator.clipboard.writeText(this.passwordHistory[index].password);
                this.showCopyNotification();
            });
        });
        
        document.querySelectorAll('.history-delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.currentTarget.dataset.index);
                this.passwordHistory.splice(index, 1);
                this.updateHistoryDisplay();
                this.saveHistory();
            });
        });
    }

    maskPassword(password) {
        return password.slice(0, 4) + '•'.repeat(Math.max(0, password.length - 4));
    }

    clearHistory() {
        this.passwordHistory = [];
        this.updateHistoryDisplay();
        this.saveHistory();
        
        // Visual feedback
        this.clearHistoryBtn.style.borderColor = '#ef4444';
        setTimeout(() => {
            this.clearHistoryBtn.style.borderColor = '';
        }, 500);
    }

    saveHistory() {
        try {
            localStorage.setItem('passwordHistory', JSON.stringify(this.passwordHistory));
        } catch (e) {
            console.warn('Failed to save history to localStorage');
        }
    }

    loadHistory() {
        try {
            const saved = localStorage.getItem('passwordHistory');
            if (saved) {
                this.passwordHistory = JSON.parse(saved);
                this.updateHistoryDisplay();
            }
        } catch (e) {
            console.warn('Failed to load history from localStorage');
        }
    }
}

// Initialize password generator
document.addEventListener('DOMContentLoaded', () => {
    new PasswordGenerator();
});
// --- DATABASE INITIALIZATION & UTILITIES ---
const DB_NAME = 'earningAppDB';

function getAppDB() {
    let db = localStorage.getItem(DB_NAME);
    if (!db) {
        // Seed the database with initial data if it doesn't exist
        const initialData = {
            users: [
                { id: 1, name: "Rakib", phone: "+8801765432109", password: "123", balance: 500, plan: "Plan 1", totalDeposit: 500, totalWithdraw: 0, lastClaimed: null, purchasedPlans: [1] },
                { id: 2, name: "Nusrat", phone: "+8801555555555", password: "123", balance: 3000, plan: "Plan 3", totalDeposit: 3000, totalWithdraw: 300, lastClaimed: '2025-10-25', purchasedPlans: [3] }
            ],
            deposits: [
                { id: 1, userPhone: "+8801765432109", amount: 500, method: "Bkash", status: "Pending", date: new Date().toISOString(), trxId: "ABC12345" },
                { id: 2, userPhone: "+8801555555555", amount: 3000, method: "USDT", status: "Approved", date: new Date().toISOString(), trxId: "XYZ67890" }
            ],
            withdraws: [
                { id: 1, userPhone: "+8801555555555", amount: 300, method: "USDT", status: "Approved", date: new Date().toISOString(), wallet: "TQx...XXX" }
            ],
            plans: [
                { id: 1, name: "Plan 1", price: 500, reward: 25, validity: 60 },
                { id: 2, name: "Plan 2", price: 1000, reward: 50, validity: 60 },
                { id: 3, name: "Plan 3", price: 2000, reward: 100, validity: 60 },
                { id: 4, name: "Plan 4", price: 3000, reward: 150, validity: 60 },
                { id: 5, name: "Plan 5", price: 5000, reward: 250, validity: 60 }
            ],
            settings: {
                paymentMethods: {
                    bkash: "01700000000 (Personal)",
                    nagad: "01800000000 (Send Money)",
                    usdt: "TQxY...YourAddress...XXY (TRC20)",
                    btc: "bc1q...YourAddress...xyz (Bitcoin)"
                },
                announcement: "Welcome! Special 10% bonus on all USDT deposits this weekend!"
            }
        };
        localStorage.setItem(DB_NAME, JSON.stringify(initialData));
        return initialData;
    }
    return JSON.parse(db);
}

function saveAppDB(db) {
    localStorage.setItem(DB_NAME, JSON.stringify(db));
}

// --- NOTIFICATION SYSTEM ---
function showNotification(message, type = 'success') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    // Add styles if not already added
    if (!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                background: white;
                padding: 15px 20px;
                border-radius: 8px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                z-index: 10000;
                border-left: 4px solid #7b2cbf;
                animation: slideInRight 0.3s ease;
                max-width: 300px;
            }
            .notification.success {
                border-left-color: #40916c;
            }
            .notification.error {
                border-left-color: #e63946;
            }
            .notification.warning {
                border-left-color: #fca311;
            }
            .notification-content {
                display: flex;
                align-items: center;
                gap: 10px;
            }
            .notification i {
                font-size: 1.2rem;
            }
            .notification.success i { color: #40916c; }
            .notification.error i { color: #e63946; }
            .notification.warning i { color: #fca311; }
            @keyframes slideInRight {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(notification);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// --- AUTHENTICATION ---
function checkUserAuth() {
    const loggedInUserPhone = localStorage.getItem('loggedInUserPhone');
    const onAuthPage = window.location.pathname.includes('login.html') || window.location.pathname.includes('register.html');

    if (!loggedInUserPhone && !onAuthPage) {
        window.location.href = 'login.html';
    } else if (loggedInUserPhone && onAuthPage) {
        window.location.href = 'index.html';
    }
}

function getCurrentUser() {
    const loggedInUserPhone = localStorage.getItem('loggedInUserPhone');
    if (!loggedInUserPhone) return null;

    const db = getAppDB();
    return db.users.find(user => user.phone === loggedInUserPhone);
}

function handleRegister(event) {
    event.preventDefault();
    const name = document.getElementById('name').value;
    const phone = document.getElementById('phone').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirm-password').value;

    if (password !== confirmPassword) {
        showNotification("Passwords do not match!", "error");
        return;
    }

    const db = getAppDB();
    const userExists = db.users.find(user => user.phone === phone);

    if (userExists) {
        showNotification("A user with this phone number already exists!", "error");
        return;
    }

    const newUser = {
        id: db.users.length + 1,
        name: name,
        phone: phone,
        password: password,
        balance: 0,
        plan: "None",
        totalDeposit: 0,
        totalWithdraw: 0,
        lastClaimed: null,
        purchasedPlans: []
    };

    db.users.push(newUser);
    saveAppDB(db);

    showNotification("Registration successful! Please log in.", "success");
    setTimeout(() => {
        window.location.href = 'login.html';
    }, 2000);
}

function handleLogin(event) {
    event.preventDefault();
    const phone = document.getElementById('phone').value;
    const password = document.getElementById('password').value;

    const db = getAppDB();
    const user = db.users.find(user => user.phone === phone);

    if (!user) {
        showNotification("No user found with this phone number.", "error");
        return;
    }

    if (user.password !== password) {
        showNotification("Incorrect password.", "error");
        return;
    }

    localStorage.setItem('loggedInUserPhone', user.phone);
    showNotification("Login successful!", "success");
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1500);
}

function handleLogout() {
    localStorage.removeItem('loggedInUserPhone');
    window.location.href = 'login.html';
}

// --- PAGE-SPECIFIC LOGIC ---

// Home Page (index.html)
function loadHomePage() {
    const user = getCurrentUser();
    if (!user) return;

    document.getElementById('welcome-name').textContent = `Welcome, ${user.name}!`;
    document.getElementById('user-balance').textContent = `৳${user.balance.toFixed(2)}`;

    // Load announcement
    const db = getAppDB();
    document.getElementById('announcement-text').textContent = db.settings.announcement;

    // Logout button on home
    const logoutBtnHome = document.getElementById('logout-btn-home');
    if (logoutBtnHome) {
        logoutBtnHome.addEventListener('click', (e) => {
            e.preventDefault();
            handleLogout();
        });
    }
}

// Deposit Page (deposit.html)
function loadDepositPage() {
    // Load payment methods
    const db = getAppDB();
    const methods = db.settings.paymentMethods;
    const listEl = document.getElementById('payment-methods-list');
    listEl.innerHTML = '';

    for (const [key, value] of Object.entries(methods)) {
        listEl.innerHTML += `
            <div class="method">
                <h4>${key}</h4>
                <p>${value}</p>
            </div>
        `;
    }

    // Handle form submission
    document.getElementById('deposit-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const user = getCurrentUser();
        const amount = parseFloat(document.getElementById('deposit-amount').value);
        const method = document.getElementById('deposit-method').value;
        const trxId = document.getElementById('transaction-id').value;

        if (amount <= 0 || !method || !trxId) {
            showNotification("Please fill in all fields correctly.", "error");
            return;
        }

        const db = getAppDB();
        const newDeposit = {
            id: db.deposits.length + 1,
            userPhone: user.phone,
            amount: amount,
            method: method,
            status: "Pending",
            date: new Date().toISOString(),
            trxId: trxId
        };

        db.deposits.push(newDeposit);
        saveAppDB(db);

        showNotification("Deposit request submitted! Please wait for approval.", "success");
        setTimeout(() => {
            window.location.href = 'transactions.html';
        }, 2000);
    });
}

// Withdraw Page (withdraw.html)
function loadWithdrawPage() {
    const user = getCurrentUser();
    if (!user) return;

    document.getElementById('current-balance').textContent = `৳${user.balance.toFixed(2)}`;

    // Handle form submission
    document.getElementById('withdraw-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const amount = parseFloat(document.getElementById('withdraw-amount').value);
        const method = document.getElementById('withdraw-method').value;
        const wallet = document.getElementById('wallet-number').value;

        if (amount <= 0 || !method || !wallet) {
            showNotification("Please fill in all fields correctly.", "error");
            return;
        }

        const currentUser = getCurrentUser();
        if (amount > currentUser.balance) {
            showNotification("Insufficient balance for this withdrawal.", "error");
            return;
        }

        const db = getAppDB();
        const newWithdraw = {
            id: db.withdraws.length + 1,
            userPhone: currentUser.phone,
            amount: amount,
            method: method,
            status: "Pending",
            date: new Date().toISOString(),
            wallet: wallet
        };

        db.withdraws.push(newWithdraw);
        saveAppDB(db);

        showNotification("Withdrawal request submitted! Please wait for approval.", "success");
        setTimeout(() => {
            window.location.href = 'transactions.html';
        }, 2000);
    });
}

// Packages Page (packages.html)
function loadPackagesPage() {
    const db = getAppDB();
    const user = getCurrentUser();
    const listEl = document.getElementById('package-list');
    listEl.innerHTML = '';

    db.plans.forEach(plan => {
        const isPurchased = user.purchasedPlans && user.purchasedPlans.includes(plan.id);
        const canBuy = !isPurchased && user.balance >= plan.price;
        
        listEl.innerHTML += `
            <div class="package-card ${isPurchased ? 'purchased' : ''}">
                <h3>${plan.name}</h3>
                <div class="price">৳${plan.price}</div>
                <ul class="details">
                    <li><i class="fas fa-check-circle"></i> Daily Reward: ৳${plan.reward}</li>
                    <li><i class="fas fa-check-circle"></i> Validity: ${plan.validity} Days</li>
                    ${isPurchased ? '<li><i class="fas fa-check-circle"></i> Already Purchased</li>' : ''}
                </ul>
                <button class="btn btn-accent btn-full" 
                    onclick="buyPackage(${plan.id})"
                    ${!canBuy ? 'disabled' : ''}>
                    ${isPurchased ? 'Already Purchased' : (user.balance < plan.price ? 'Insufficient Balance' : 'Buy Now')}
                </button>
            </div>
        `;
    });
}

function buyPackage(planId) {
    const db = getAppDB();
    const plan = db.plans.find(p => p.id === planId);
    const user = getCurrentUser();
    
    if (!plan || !user) {
        showNotification("Error: Plan or user not found.", "error");
        return;
    }

    // Find user in the main DB array to modify
    let userFromDB = db.users.find(u => u.phone === user.phone);

    // Check if already purchased
    if (userFromDB.purchasedPlans && userFromDB.purchasedPlans.includes(planId)) {
        showNotification("You have already purchased this plan!", "error");
        return;
    }

    if (userFromDB.balance < plan.price) {
        showNotification("Insufficient balance. Please deposit first.", "error");
        return;
    }

    if (!confirm(`Are you sure you want to buy ${plan.name} for ৳${plan.price}?`)) {
        return;
    }

    // Deduct balance and update plan
    userFromDB.balance -= plan.price;
    userFromDB.plan = plan.name;
    
    // Initialize purchasedPlans array if it doesn't exist
    if (!userFromDB.purchasedPlans) {
        userFromDB.purchasedPlans = [];
    }
    
    // Add to purchased plans
    userFromDB.purchasedPlans.push(planId);
    
    saveAppDB(db);

    showNotification(`Successfully purchased ${plan.name}!`, "success");
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 2000);
}

// Tasks Page (tasks.html)
function loadTasksPage() {
    const user = getCurrentUser();
    const db = getAppDB();
    const plan = db.plans.find(p => p.name === user.plan);
    const claimBtn = document.getElementById('claim-task-btn');
    const msgEl = document.getElementById('task-message');

    if (!plan) {
        document.getElementById('task-plan-name').textContent = "No Active Plan";
        document.getElementById('task-plan-reward').textContent = "৳0.00";
        claimBtn.textContent = "Buy a Plan to Start";
        claimBtn.disabled = true;
        claimBtn.onclick = () => { window.location.href = 'packages.html'; };
        return;
    }

    document.getElementById('task-plan-name').textContent = plan.name;
    document.getElementById('task-plan-reward').textContent = `৳${plan.reward.toFixed(2)}`;

    // Check if already claimed today
    const today = new Date().toDateString();
    if (user.lastClaimed === today) {
        claimBtn.textContent = "Claimed for Today";
        claimBtn.disabled = true;
        msgEl.textContent = "You have already claimed your reward today. Come back tomorrow!";
        msgEl.className = 'task-message success';
    } else {
        claimBtn.disabled = false;
        claimBtn.addEventListener('click', claimTaskReward);
    }
}

function claimTaskReward() {
    const db = getAppDB();
    const user = getCurrentUser();
    const plan = db.plans.find(p => p.name === user.plan);
    
    if (!plan) {
        showNotification("You do not have an active plan.", "error");
        return;
    }

    // Find user in DB to update
    let userFromDB = db.users.find(u => u.phone === user.phone);
    const today = new Date().toDateString();

    if (userFromDB.lastClaimed === today) {
        showNotification("You have already claimed your reward today.", "error");
        return;
    }

    // Add reward and update claim date
    userFromDB.balance += plan.reward;
    userFromDB.lastClaimed = today;
    
    saveAppDB(db);

    // Update UI
    document.getElementById('claim-task-btn').textContent = "Claimed for Today";
    document.getElementById('claim-task-btn').disabled = true;
    const msgEl = document.getElementById('task-message');
    msgEl.textContent = `Success! ৳${plan.reward.toFixed(2)} has been added to your balance.`;
    msgEl.className = 'task-message success';
    
    showNotification(`Reward of ৳${plan.reward.toFixed(2)} claimed!`, "success");
}

// Profile Page (profile.html)
function loadProfilePage() {
    const user = getCurrentUser();
    if (!user) return;

    document.getElementById('profile-name').textContent = user.name;
    document.getElementById('profile-phone').textContent = user.phone;
    document.getElementById('profile-balance').textContent = `৳${user.balance.toFixed(2)}`;
    document.getElementById('profile-plan').textContent = user.plan || "None";
    document.getElementById('profile-total-deposit').textContent = `৳${user.totalDeposit.toFixed(2)}`;
    document.getElementById('profile-total-withdraw').textContent = `৳${user.totalWithdraw.toFixed(2)}`;

    document.getElementById('logout-btn').addEventListener('click', handleLogout);
}

// Transactions Page (transactions.html)
function loadTransactionsPage() {
    const user = getCurrentUser();
    const db = getAppDB();
    
    const depositListEl = document.getElementById('deposit-history-list');
    const withdrawListEl = document.getElementById('withdraw-history-list');

    depositListEl.innerHTML = '';
    withdrawListEl.innerHTML = '';

    const userDeposits = db.deposits.filter(d => d.userPhone === user.phone).reverse();
    const userWithdraws = db.withdraws.filter(w => w.userPhone === user.phone).reverse();

    if (userDeposits.length === 0) {
        depositListEl.innerHTML = '<p class="card">No deposit history.</p>';
    } else {
        userDeposits.forEach(d => {
            depositListEl.innerHTML += `
                <div class="transaction-item type-deposit">
                    <div class="info">
                        ${d.method}
                        <span>${new Date(d.date).toLocaleString()}</span>
                    </div>
                    <div class="amount-status">
                        <div class="amount">+ ৳${d.amount.toFixed(2)}</div>
                        <div class="status status-${d.status.toLowerCase()}">${d.status}</div>
                    </div>
                </div>
            `;
        });
    }

    if (userWithdraws.length === 0) {
        withdrawListEl.innerHTML = '<p class="card">No withdrawal history.</p>';
    } else {
        userWithdraws.forEach(w => {
            withdrawListEl.innerHTML += `
                <div class="transaction-item type-withdraw">
                    <div class="info">
                        ${w.method}
                        <span>${new Date(w.date).toLocaleString()}</span>
                    </div>
                    <div class="amount-status">
                        <div class="amount">- ৳${w.amount.toFixed(2)}</div>
                        <div class="status status-${w.status.toLowerCase()}">${w.status}</div>
                    </div>
                </div>
            `;
        });
    }
}

// --- BACK BUTTON FIX ---
function initializeBackButtons() {
    // Fix for all back buttons
    const backButtons = document.querySelectorAll('.back-btn');
    backButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            window.history.back();
        });
    });
}

// --- ROUTER & INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    // Check auth on all pages
    checkUserAuth();

    // Initialize back buttons
    initializeBackButtons();

    const path = window.location.pathname;

    if (path.includes('register.html')) {
        document.getElementById('register-form').addEventListener('submit', handleRegister);
    } 
    else if (path.includes('login.html')) {
        document.getElementById('login-form').addEventListener('submit', handleLogin);
    }
    else if (path.includes('index.html') || path === '/user-app/' || path === '/') {
        loadHomePage();
    }
    else if (path.includes('deposit.html')) {
        loadDepositPage();
    }
    else if (path.includes('withdraw.html')) {
        loadWithdrawPage();
    }
    else if (path.includes('packages.html')) {
        loadPackagesPage();
    }
    else if (path.includes('tasks.html')) {
        loadTasksPage();
    }
    else if (path.includes('profile.html')) {
        loadProfilePage();
    }
    else if (path.includes('transactions.html')) {
        loadTransactionsPage();
    }
    // help.html requires no JS setup
});
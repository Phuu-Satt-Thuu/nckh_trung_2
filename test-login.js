// Mock localStorage
let store = {};
const localStorage = {
    getItem: (key) => store[key] || null,
    setItem: (key, val) => store[key] = val
};

function simulate(regUser, regPass, loginUser, loginPass) {
    // Register
    let usersDB = JSON.parse(localStorage.getItem('eduUsersDB') || '{}');
    let userKey = regUser;
    if (!usersDB[userKey]) {
        usersDB[userKey] = {
            username: userKey,
            password: regPass,
            email: 'test@ex.com'
        };
        localStorage.setItem('eduUsersDB', JSON.stringify(usersDB));
        console.log("Registered: " + regUser);
    } else {
        console.log("Register failed, exists: " + regUser);
    }

    // Login
    let identifier = loginUser;
    let password = loginPass;
    let db = JSON.parse(localStorage.getItem('eduUsersDB') || '{}');

    let userRecord = null;
    let recordKey = null;
    for (let key in db) {
        const u = db[key];
        if (key === identifier || (u.username && u.username === identifier) || (u.email && u.email === identifier)) {
            userRecord = u;
            recordKey = key;
            break;
        }
    }

    if (userRecord && userRecord.password === password) {
        console.log("Login SUCCESS for: " + loginUser);
    } else {
        console.log("Login FAILED for: " + loginUser);
    }
}

simulate("Admin", "adminPass", "Admin", "adminPass");
simulate("Admin", "adminPass", "admin", "adminPass");

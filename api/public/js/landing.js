var cfg = document.getElementById('landing-config');
var siteKey = cfg.dataset.sitekey;
var autoOpenLogin = cfg.dataset.autoopenlogin === 'true';

function openLoginModal() {
    document.getElementById('loginModalOverlay').style.display = 'flex';
}

document.getElementById('openLoginModal').addEventListener('click', openLoginModal);
document.getElementById('alreadyHaveAccount').addEventListener('click', function (e) {
    e.preventDefault();
    openLoginModal();
});
document.getElementById('closeLoginModal').addEventListener('click', function () {
    document.getElementById('loginModalOverlay').style.display = 'none';
});
document.getElementById('loginModalOverlay').addEventListener('click', function (e) {
    if (e.target === this) this.style.display = 'none';
});

if (autoOpenLogin) {
    document.getElementById('loginModalOverlay').style.display = 'flex';
}

var pendingForm = null;
var pendingResponseField = null;
var turnstileRendered = false;

function showRobotCheck(formEl, hiddenField) {
    pendingForm = formEl;
    pendingResponseField = hiddenField;
    document.getElementById('robotCheckOverlay').style.display = 'flex';

    if (!turnstileRendered) {
        turnstile.render('#turnstileWidget', {
            sitekey: siteKey,
            theme: 'light',
            callback: function (token) {
                pendingResponseField.value = token;
                document.getElementById('robotCheckOverlay').style.display = 'none';
                pendingForm.submit();
            },
            'error-callback': function () {
                document.getElementById('robotCheckOverlay').style.display = 'none';
                turnstileRendered = false;
            }
        });
        turnstileRendered = true;
    } else {
        turnstile.reset('#turnstileWidget');
    }
}

const signup = document.getElementById('signupForm');
const login = document.getElementById('loginForm');
const confirmation = document.getElementById('signup-ask');

function verifyForm(form, id) {
    if (!window.turnstile) {
        window.alert('The security check is still loading. Please try again in a moment.');
        return;
    }
    showRobotCheck(form, document.getElementById(id));
}

signup.addEventListener('submit', event => {
    event.preventDefault();
    if (!confirmation) return;
    confirmation.returnValue = '';
    confirmation.showModal();
});
confirmation?.addEventListener('close', () => {
    if (confirmation.returnValue === 'agree') verifyForm(signup, 'signupCaptchaResponse');
    else signup.elements.signupUsername.focus();
});
login.addEventListener('submit', event => {
    event.preventDefault();
    verifyForm(login, 'loginCaptchaResponse');
});

for (const field of [signup.elements.signupPassword, login.elements.loginPassword]) {
    const wrap = document.createElement('div');
    wrap.className = 'password-wrap';
    field.before(wrap);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'reveal bi bi-eye';
    button.setAttribute('aria-label', 'Show password');
    button.addEventListener('click', () => {
        const show = field.type === 'password';
        field.type = show ? 'text' : 'password';
        button.className = show ? 'reveal bi bi-eye-slash' : 'reveal bi bi-eye';
        button.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });
    wrap.append(field, button);
}

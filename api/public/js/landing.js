var cfg = document.getElementById('landing-config');
var siteKey = cfg.dataset.sitekey;
var autoOpenLogin = cfg.dataset.autoopenlogin === 'true';


    (() => {
        const key = 'rikorl.notice.v1';
        try { if (localStorage.getItem(key) === 'accepted') return; } catch {}
        const dialog = document.getElementById('notice');
        const accept = document.getElementById('notice-ok');
        const checks = Array.from(dialog.querySelectorAll('input'));
        function update() {
            accept.disabled = !checks.every(box => box.checked);
            accept.setAttribute('aria-disabled', String(accept.disabled));
        }
        dialog.addEventListener('cancel', event => event.preventDefault());
        dialog.addEventListener('change', update);
        accept.addEventListener('click', () => {
            update();
            if (accept.disabled) return;
            try { localStorage.setItem(key, 'accepted'); } catch {}
            dialog.close();
        });
        update();
        dialog.showModal();
    })();

const overlay = document.getElementById('loginModalOverlay');
const checkOverlay = document.getElementById('robotCheckOverlay');
const notice = document.getElementById('notice');
const openButton = document.getElementById('openLoginModal');
const signupFormElement = document.getElementById('signupForm');

function openLoginModal(event) {
    event?.preventDefault();
    if (notice.open) {
        notice.addEventListener('close', () => openLoginModal(), {once:true});
        return;
    }
    overlay.style.display = 'flex';
    signupFormElement.inert = true;
    overlay.querySelector('[name=loginUsername]').focus();
}
function closeLoginModal() {
    overlay.style.display = 'none';
    signupFormElement.inert = false;
    openButton.focus();
}
openButton.addEventListener('click', openLoginModal);
document.getElementById('alreadyHaveAccount').addEventListener('click', openLoginModal);
document.getElementById('closeLoginModal').addEventListener('click', closeLoginModal);
overlay.addEventListener('click', e => {if (e.target === overlay) closeLoginModal()});
if (autoOpenLogin) openLoginModal();

let widget = null;
function cancelCheck() {
    if (widget !== null) window.turnstile.remove(widget);
    widget = null;
    checkOverlay.style.display = 'none';
    overlay.inert = false;
    signupFormElement.inert = overlay.style.display === 'flex';
}
document.getElementById('cancelCheck')?.addEventListener('click', cancelCheck);
document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (checkOverlay.style.display === 'flex') cancelCheck();
    else if (overlay.style.display === 'flex') closeLoginModal();
});
function showRobotCheck(form, field) {
    if (checkOverlay.style.display === 'flex') return;
    checkOverlay.style.display = 'flex';
    overlay.inert = true;
    signupFormElement.inert = true;
    try {
        widget = turnstile.render('#turnstileWidget', {
            sitekey: siteKey,
            theme: 'dark',
            callback(token) {
                if (widget === null) return;
                field.value = token;
                form.submit();
            },
            'error-callback': cancelCheck,
            'expired-callback': cancelCheck,
            'timeout-callback': cancelCheck
        });
    } catch {
        cancelCheck();
        window.alert('Could not load the security check. Please try again.');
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

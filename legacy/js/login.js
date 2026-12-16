(function () {
  'use strict';

  var form = document.getElementById('login-form');
  var button = document.getElementById('login-button');
  var message = document.getElementById('auth-message');
  var auth = window.SupabaseAuth;
  var config = window.SUPABASE_CONFIG;

  function showMessage(text, kind) {
    message.textContent = text;
    message.dataset.kind = kind;
    message.hidden = false;
  }

  if (!auth || !config || !config.url || !config.anonKey) {
    showMessage('Sign-in could not load. Reload the page and try again.', 'error');
    return;
  }

  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    message.hidden = true;
    if (!form.reportValidity()) return;

    var selectedRole = form.querySelector('input[name="role"]:checked');
    if (!selectedRole) {
      showMessage('Choose Administrator or Maintenance before signing in.', 'error');
      return;
    }

    button.disabled = true;
    button.textContent = 'Signing in…';
    try {
      var result = await auth.signIn(
        document.getElementById('username').value,
        document.getElementById('password').value
      );
      if (result.profile.role !== selectedRole.value) {
        try {
          await auth.signOut();
        } catch (signOutError) {
          console.error('Could not revoke the mismatched session:', signOutError);
        }
        showMessage('This account is not assigned to the selected role. Choose its correct workspace or contact an administrator.', 'error');
        return;
      }
      window.location.assign(auth.dashboardFor(result.profile.role));
    } catch {
      showMessage('Sign-in failed. Check your project username and password, then try again.', 'error');
    } finally {
      button.disabled = false;
      button.textContent = 'Sign in';
    }
  });

  form.querySelectorAll('[disabled]').forEach(function (control) {
    control.disabled = false;
  });
  message.hidden = true;

  auth.getCurrentProfile().then(function (current) {
    if (current && (current.profile.role === 'admin' || current.profile.role === 'maintenance')) {
      window.location.replace(auth.dashboardFor(current.profile.role));
    }
  }).catch(function () {
    showMessage('Could not check your existing session. Try signing in again.', 'error');
  });
}());

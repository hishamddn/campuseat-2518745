const MESSAGES = {
    'auth/invalid-credential' : 'Wrong email or password.',
    'auth/invalid-email' : 'The email address is not valid.',
    'auth/weak-password' : 'Password must be at least 6 characters.',
    'auth/too-many-request' : 'Too many attempts. Wait a minute and try again.',
    'auth/popup-closed-by-user' : 'Google sign-in was cancelled.',
    'auth/popup-blocked' : 'Your browser blocked the Google pop-up. Allow pop-ups for localhost.',
    'auth/network-request-failed' : 'No connection. Check your internet and try again.',
    'auth/email-already-in-use' : 'An account with this email already exist. Log in instead',
}

export function authErrorMessage(error) {
    return MESSAGES[error.code] ?? 'Something went wrong. Please try again.'
}

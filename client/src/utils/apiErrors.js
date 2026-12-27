const errorMessages = {
  REQUIRED_FIELDS: 'Please fill in all required fields.',
  INVALID_EMAIL: 'Please enter a valid email address.',
  PASSWORD_TOO_LONG: 'Password must not exceed 72 bytes.',
  INVALID_LOGIN_DATA: 'Please enter your email and password.',
  INVALID_CREDENTIALS: 'Incorrect email or password.',
  EMAIL_ALREADY_EXISTS: 'This email is already registered.',
  USER_BLOCKED: 'Your account has been blocked.',
  AUTH_REQUIRED: 'Please sign in to continue.',
  SESSION_INVALID: 'Your session is no longer valid.',
  INVALID_USER_IDS: 'Please select at least one user.',
  INVALID_VERIFICATION_TOKEN: 'Verification link is invalid or expired.',
  INTERNAL_SERVER_ERROR: 'Something went wrong. Please try again.',
  UNTRUSTED_ORIGIN: 'Request origin is not allowed.'
}

export function getErrorMessage(error) {
    if (!error.response) {
        return 'Unable to connect to the server. Please try again.'
    }

    const code = error.response.data?.code

    return errorMessages[code] || 'An unexpected error occurred. Please try again.'
}
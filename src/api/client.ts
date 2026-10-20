import axios from 'axios';
import i18n from '../i18n';
import { signsOut } from './errorMessage';

const SIGNED_OUT_KEY = 'supermarket_signed_out';

const client = axios.create({ baseURL: '/api' });

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // The API answers errors in this language
  config.headers['Accept-Language'] = i18n.language;
  return config;
});

client.interceptors.response.use(
  (res) => res,
  (err) => {
    // A wrong password on the login form also answers 401: that one must stay on screen, not reload the page
    if (signsOut(err)) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      try {
        sessionStorage.setItem(SIGNED_OUT_KEY, '1');
      } catch {
        // storage unavailable: the login page just opens without the notice
      }
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

/** True once after the session ended on its own, so the login page can tell the user why they are there. */
export function takeSignedOutNotice(): boolean {
  try {
    const signedOut = sessionStorage.getItem(SIGNED_OUT_KEY) === '1';
    sessionStorage.removeItem(SIGNED_OUT_KEY);
    return signedOut;
  } catch {
    return false;
  }
}

export default client;

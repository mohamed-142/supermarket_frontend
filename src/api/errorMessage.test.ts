import { describe, expect, it } from 'vitest';
import { errorMessage, signsOut } from './errorMessage';
import enCommon from '../i18n/locales/en/common.json';
import arCommon from '../i18n/locales/ar/common.json';
import enPos from '../i18n/locales/en/pos.json';
import arPos from '../i18n/locales/ar/pos.json';
import enAuth from '../i18n/locales/en/auth.json';
import arAuth from '../i18n/locales/ar/auth.json';
import enDeliveries from '../i18n/locales/en/deliveries.json';
import arDeliveries from '../i18n/locales/ar/deliveries.json';

const t = (key: string) => `<${key}>`;

/** Every failure becomes a message that says what went wrong and what to do, in the screen's language. */
describe('errorMessage', () => {
  it("shows the server's message, which already says what to do", () => {
    const err = { isAxiosError: true, response: { status: 400, data: { message: 'Not enough stock of Rice. Lower the quantity' } } };

    expect(errorMessage(err, t)).toBe('Not enough stock of Rice. Lower the quantity');
  });

  it('explains that the server cannot be reached when no answer came back', () => {
    expect(errorMessage({ isAxiosError: true, code: 'ERR_NETWORK' }, t)).toBe('<errors.network>');
  });

  it('explains a timeout', () => {
    expect(errorMessage({ isAxiosError: true, code: 'ECONNABORTED' }, t)).toBe('<errors.timeout>');
  });

  it('explains that the server is not responding when it fails without a message', () => {
    expect(errorMessage({ isAxiosError: true, response: { status: 502, data: '' } }, t)).toBe('<errors.server>');
  });

  it('falls back to a general message for anything else', () => {
    expect(errorMessage(new Error('boom'), t)).toBe('<errors.unknown>');
  });
});

describe('signsOut', () => {
  it('signs out when the session is no longer valid', () => {
    expect(signsOut({ response: { status: 401 }, config: { url: '/products' } })).toBe(true);
  });

  it('keeps the login screen in place on a wrong password, so its message can be read', () => {
    expect(signsOut({ response: { status: 401 }, config: { url: '/auth/login' } })).toBe(false);
  });

  it('does not sign out when the user is signed in but not allowed', () => {
    expect(signsOut({ response: { status: 403 }, config: { url: '/categories' } })).toBe(false);
  });
});

/** The screens' own error texts follow the same rule as the server's: "<what went wrong>. <what to do>". */
describe('screen error texts', () => {
  const texts: Record<string, string> = {
    'en errors.network': enCommon.errors.network,
    'ar errors.network': arCommon.errors.network,
    'en errors.timeout': enCommon.errors.timeout,
    'ar errors.timeout': arCommon.errors.timeout,
    'en errors.server': enCommon.errors.server,
    'ar errors.server': arCommon.errors.server,
    'en errors.unknown': enCommon.errors.unknown,
    'ar errors.unknown': arCommon.errors.unknown,
    'en signedOut': enAuth.signedOut,
    'ar signedOut': arAuth.signedOut,
    'en pos.productInactive': enPos.productInactive,
    'ar pos.productInactive': arPos.productInactive,
    'en pos.insufficientStock': enPos.insufficientStock,
    'ar pos.insufficientStock': arPos.insufficientStock,
    'en pos.emptyCartError': enPos.emptyCartError,
    'ar pos.emptyCartError': arPos.emptyCartError,
    'en pos.noSessionError': enPos.noSessionError,
    'ar pos.noSessionError': arPos.noSessionError,
    'en photos.notImage': enCommon.photos.notImage,
    'ar photos.notImage': arCommon.photos.notImage,
    'en photos.tooLarge': enCommon.photos.tooLarge,
    'ar photos.tooLarge': arCommon.photos.tooLarge,
    'en photos.tooMany': enCommon.photos.tooMany,
    'ar photos.tooMany': arCommon.photos.tooMany,
    'en deliveries.noSupplierMatch': enDeliveries.noSupplierMatch,
    'ar deliveries.noSupplierMatch': arDeliveries.noSupplierMatch,
  };

  it.each(Object.entries(texts))('%s says what went wrong and what to do', (_, text) => {
    const [cause, fix] = text.split(/\. /, 2);
    expect(cause).toBeTruthy();
    expect(fix?.trim()).toBeTruthy();
  });
});

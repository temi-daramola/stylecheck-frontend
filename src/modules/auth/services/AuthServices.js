import { post } from '@/adapters/http';
import { API_PATHS } from '@/common/constants';

export const loginRequest = (credentials) => post(API_PATHS.LOGIN, credentials);
// The refresh token is kept in localStorage and sent in the body: the backend is on another site, and browsers
// drop cross-site cookies, which logged users out on every reload.
export const refreshRequest = (refreshToken) => post(API_PATHS.REFRESH, refreshToken ? { refreshToken } : {});
export const logoutRequest = (refreshToken) => post(API_PATHS.LOGOUT, refreshToken ? { refreshToken } : {});
export const forgotPasswordRequest = (data) => post(API_PATHS.FORGOT_PASSWORD, data);
export const resetPasswordRequest = (data) => post(API_PATHS.RESET_PASSWORD, data);

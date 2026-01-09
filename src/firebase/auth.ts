import { getAuth } from 'firebase/auth';
import app from './app';

export const auth = getAuth(app);
export const Auth = auth; // Alias for compatibility

auth.useDeviceLanguage();


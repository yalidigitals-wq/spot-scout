/**
 * Backend base URL.
 *
 * During development this points at the local Express server on the host machine.
 * When running on Android in Expo Go, use your machine's LAN IP instead of
 * `localhost`, or run `npx expo start --tunnel` and set the LAN/tunnel URL here.
 */
const DEV_URL = 'http://10.0.2.2:3000/api/v1'; // Android emulator -> host loopback
const PROD_URL = 'https://spot-scout-api.onrender.com/api/v1';

export const API_BASE_URL = DEV_URL;

export const apiUrl = (path: string): string => `${API_BASE_URL}${path}`;

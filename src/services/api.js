// ============================================================
// API CONFIGURATION — Production Level
// Smart Analytics Frontend
// ============================================================

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// ─── Timeout Constants ───────────────────────────────────────
const TIMEOUTS = {
  DEFAULT:    30000,   // 30s — normal API calls
  AUTH:       15000,   // 15s — login, register, google auth
  UPLOAD:     60000,   // 60s — file uploads
  CONNECTION: 10000,   // 10s — connection timeout
};

const RETRY = {
  ATTEMPTS: 3,         // 3 baar retry karega
  DELAY:    1000,      // 1s delay between retries
  CODES:    [408, 429, 500, 502, 503, 504], // in errors pe retry hoga
};

// ─── Helper: Delay ───────────────────────────────────────────
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// ─── Helper: Timeout Controller ──────────────────────────────
const fetchWithTimeout = (url, options, timeout) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  return fetch(url, { ...options, signal: controller.signal })
    .finally(() => clearTimeout(timer));
};

// ─── Helper: Get Auth Token ──────────────────────────────────
const getToken = () => localStorage.getItem('token') || '';

// ─── Helper: Default Headers ─────────────────────────────────
const getHeaders = (isUpload = false) => {
  const headers = {
    'Authorization': `Bearer ${getToken()}`,
    'Accept':        'application/json',
    'X-App-Version': '1.0.0',
  };
  if (!isUpload) headers['Content-Type'] = 'application/json';
  return headers;
};

// ─── Core Request Function with Retry Logic ──────────────────
const request = async (method, endpoint, body = null, timeout = TIMEOUTS.DEFAULT, attempt = 1) => {
  const url = `${BASE_URL}${endpoint}`;

  const options = {
    method,
    headers: getHeaders(),
    ...(body && { body: JSON.stringify(body) }),
  };

  try {
    const res = await fetchWithTimeout(url, options, timeout);

    // Retry on server errors
    if (!res.ok && RETRY.CODES.includes(res.status) && attempt < RETRY.ATTEMPTS) {
      console.warn(`[API] Retry ${attempt}/${RETRY.ATTEMPTS} — ${method} ${endpoint} (${res.status})`);
      await delay(RETRY.DELAY * attempt);
      return request(method, endpoint, body, timeout, attempt + 1);
    }

    const data = await res.json();

    if (!res.ok) {
      throw {
        status:  res.status,
        message: data?.error || `Request failed with status ${res.status}`,
        data,
      };
    }

    return data;

  } catch (err) {
    // Timeout / Network error — retry
    if ((err.name === 'AbortError' || err.name === 'TypeError') && attempt < RETRY.ATTEMPTS) {
      console.warn(`[API] Retry ${attempt}/${RETRY.ATTEMPTS} — ${method} ${endpoint} (Network/Timeout)`);
      await delay(RETRY.DELAY * attempt);
      return request(method, endpoint, body, timeout, attempt + 1);
    }

    if (err.name === 'AbortError') {
      throw { status: 408, message: 'Request timed out. Please check your connection.' };
    }

    throw err;
  }
};

// ─── File Upload with Timeout ─────────────────────────────────
const upload = async (endpoint, file, attempt = 1) => {
  const url = `${BASE_URL}${endpoint}`;
  const formData = new FormData();
  formData.append('file', file);

  const options = {
    method:  'POST',
    headers: getHeaders(true),
    body:    formData,
  };

  try {
    const res = await fetchWithTimeout(url, options, TIMEOUTS.UPLOAD);

    if (!res.ok && RETRY.CODES.includes(res.status) && attempt < RETRY.ATTEMPTS) {
      await delay(RETRY.DELAY * attempt);
      return upload(endpoint, file, attempt + 1);
    }

    const data = await res.json();
    if (!res.ok) throw { status: res.status, message: data?.error || 'Upload failed' };
    return data;

  } catch (err) {
    if ((err.name === 'AbortError' || err.name === 'TypeError') && attempt < RETRY.ATTEMPTS) {
      await delay(RETRY.DELAY * attempt);
      return upload(endpoint, file, attempt + 1);
    }
    if (err.name === 'AbortError') {
      throw { status: 408, message: 'Upload timed out. Please try again.' };
    }
    throw err;
  }
};

// ─── Public API Object ────────────────────────────────────────
const api = {
  get:    (endpoint)        => request('GET',    endpoint, null,  TIMEOUTS.DEFAULT),
  post:   (endpoint, body)  => request('POST',   endpoint, body,  TIMEOUTS.DEFAULT),
  put:    (endpoint, body)  => request('PUT',    endpoint, body,  TIMEOUTS.DEFAULT),
  delete: (endpoint)        => request('DELETE', endpoint, null,  TIMEOUTS.DEFAULT),
  auth:   (endpoint, body)  => request('POST',   endpoint, body,  TIMEOUTS.AUTH),
  upload: (endpoint, file)  => upload(endpoint, file),
};

export default api;
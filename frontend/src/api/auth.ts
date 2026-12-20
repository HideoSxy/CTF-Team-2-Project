const API_BASE = 'http://localhost:8000/api/v1';

export type UserPublic = {
  id: string;
  username: string;
  email: string;
  role: string;
  created_at: string;
};

export type LoginResponse = {
  access_token: string;
  token_type: string;
  expires_in: number;
};

export async function registerUser(
  username: string,
  email: string,
  password: string
): Promise<UserPublic> {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, email, password }),
  });

  if (!res.ok) {
    // 409 — ник или email заняты
    if (res.status === 409) {
      const err = await res.json().catch(() => ({}));
      throw new Error(
        err.detail || 'Пользователь с таким ником или email уже существует'
      );
    }
    // 422 — ошибки валидации (пароль короткий, ник с плохими символами и т.п.)
    if (res.status === 422) {
      const err = await res.json().catch(() => ({}));
      // FastAPI возвращает массив ошибок в detail, берем первую
      const firstMsg = err.detail?.[0]?.msg || 'Некорректные данные';
      throw new Error(firstMsg);
    }
    throw new Error('Ошибка при регистрации');
  }

  return res.json();
}

export async function loginUser(
  login: string,
  password: string
): Promise<LoginResponse> {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ login, password }),
  });

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error('Неверный логин или пароль');
    }
    if (res.status === 503) {
      throw new Error('Авторизация временно недоступна (не настроен JWT)');
    }
    // 422 — ошибки валидации (например, пустой login)
    if (res.status === 422) {
      const err = await res.json().catch(() => ({}));
      const firstMsg = err.detail?.[0]?.msg || 'Некорректные данные';
      throw new Error(firstMsg);
    }
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Ошибка при входе');
  }

  return res.json();
}

export async function getMe(): Promise<UserPublic> {
  const token = localStorage.getItem('access_token');
  if (!token) {
    throw new Error('Нет токена');
  }

  const res = await fetch(`${API_BASE}/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    if (res.status === 401) {
      localStorage.removeItem('access_token');
      throw new Error('Сессия истекла, войдите снова');
    }
    throw new Error('Не удалось получить данные пользователя');
  }

  return res.json();
}
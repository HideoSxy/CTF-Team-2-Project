import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';
import { User, Lock, Eye, EyeOff } from 'lucide-react';
import { loginUser } from '../../api/auth';
import { useAuth } from '../../auth/AuthContext';

type LoginFormData = {
  login: string;
  password: string;
};

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { login } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>();

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setServerError(null);

    try {
      const tokenData = await loginUser(data.login, data.password);
      await login(tokenData.access_token);
      navigate('/');
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Произошла ошибка');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md p-8 bg-surface border border-line rounded-2xl shadow-xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-fg mb-2">Вход</h1>
        <p className="text-muted text-base">С возвращением!</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {/* Поле логина */}
        <div className="space-y-1.5">
          <label htmlFor="login" className="text-base font-medium text-soft">
            Ник или email
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted">
              <User size={18} />
            </div>
            <input
              id="login"
              type="text"
              {...register('login', { required: 'Введите логин или email' })}
              placeholder="alexus или name@example.com"
              aria-invalid={errors.login ? true : undefined}
              className="w-full pl-10 pr-4 py-3 bg-transparent border border-line-strong rounded-lg text-base text-fg placeholder-muted focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors"
            />
          </div>
          {errors.login && (
            <p role="status" className="text-danger text-base">
              {errors.login.message}
            </p>
          )}
        </div>

        {/* Поле пароля */}
        <div className="space-y-1.5">
          <label htmlFor="password" className="text-base font-medium text-soft">
            Пароль
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted">
              <Lock size={18} />
            </div>
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              {...register('password', { required: 'Введите пароль' })}
              placeholder="Введите пароль"
              aria-invalid={errors.password ? true : undefined}
              className="w-full pl-10 pr-12 py-3 bg-transparent border border-line-strong rounded-lg text-base text-fg placeholder-muted focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-muted hover:text-soft transition-colors"
              aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
              aria-pressed={showPassword}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && (
            <p role="status" className="text-danger text-base">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Ошибка от сервера */}
        {serverError && (
          <div className="text-danger text-base text-center bg-danger/10 p-2 rounded-lg">
            {serverError}
          </div>
        )}

        {/* Кнопка отправки */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3 px-4 bg-accent hover:opacity-90 disabled:opacity-50 text-on-accent text-base font-semibold rounded-lg transition-opacity mt-2"
        >
          {isLoading ? 'Вход...' : 'Войти'}
        </button>
      </form>

      {/* Ссылка на регистрацию */}
      <div className="mt-6 text-center text-base text-muted">
        Нет аккаунта?{' '}
        <Link
          to="/register"
          className="text-accent-ink hover:opacity-80 font-medium transition-opacity"
        >
          Зарегистрироваться
        </Link>
      </div>
    </div>
  );
}
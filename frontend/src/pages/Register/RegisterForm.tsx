import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { User, Mail, Lock, Eye, EyeOff } from 'lucide-react';

type RegisterFormData = {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export function RegisterForm() {
  // Отдельные состояния для видимости каждого пароля
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<RegisterFormData>();

  const onSubmit = (data: RegisterFormData) => {
    setIsLoading(true);
    console.log('Данные регистрации:', data);
    // Имитация запроса
    setTimeout(() => setIsLoading(false), 1000);
  };

  return (
    <div className="w-full max-w-md p-8 bg-surface border border-line rounded-2xl shadow-xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-fg mb-2">Регистрация</h1>
        <p className="text-muted text-base">Создай аккаунт, чтобы решать задания</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {/* Поле: Ник */}
        <div className="space-y-1.5">
          <label htmlFor="username" className="text-base font-medium text-soft">
            Ник
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted">
              <User size={18} />
            </div>
            <input
              id="username"
              type="text"
              {...register('username', { required: 'Введите ник' })}
              placeholder="Придумай ник"
              aria-invalid={errors.username ? true : undefined}
              className="w-full pl-10 pr-4 py-3 bg-transparent border border-line-strong rounded-lg text-base text-fg placeholder-muted focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors"
            />
          </div>
          {errors.username && (
            <p role="status" className="text-danger text-base">
              {errors.username.message}
            </p>
          )}
        </div>

        {/* Поле: Email */}
        <div className="space-y-1.5">
          <label htmlFor="email" className="text-base font-medium text-soft">
            Email
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted">
              <Mail size={18} />
            </div>
            <input
              id="email"
              type="email"
              {...register('email', { 
                required: 'Введите email',
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Некорректный email'
                }
              })}
              placeholder="name@example.com"
              aria-invalid={errors.email ? true : undefined}
              className="w-full pl-10 pr-4 py-3 bg-transparent border border-line-strong rounded-lg text-base text-fg placeholder-muted focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors"
            />
          </div>
          {errors.email && (
            <p role="status" className="text-danger text-base">
              {errors.email.message}
            </p>
          )}
        </div>

        {/* Поле: Пароль */}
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
              {...register('password', { 
                required: 'Введите пароль',
                minLength: { value: 8, message: 'Минимум 8 символов' }
              })}
              placeholder="Минимум 8 символов"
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

        {/* Поле: Повторите пароль */}
        <div className="space-y-1.5">
          <label htmlFor="confirmPassword" className="text-base font-medium text-soft">
            Повторите пароль
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted">
              <Lock size={18} />
            </div>
            <input
              id="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              {...register('confirmPassword', { 
                required: 'Повторите пароль',
                validate: (v) => v === getValues('password') || 'Пароли не совпадают'
              })}
              placeholder="Повторите пароль"
              aria-invalid={errors.confirmPassword ? true : undefined}
              className="w-full pl-10 pr-12 py-3 bg-transparent border border-line-strong rounded-lg text-base text-fg placeholder-muted focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-muted hover:text-soft transition-colors"
              aria-label={showConfirmPassword ? 'Скрыть пароль' : 'Показать пароль'}
              aria-pressed={showConfirmPassword}
            >
              {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.confirmPassword && (
            <p role="status" className="text-danger text-base">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        {/* Кнопка отправки */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3 px-4 bg-accent hover:opacity-90 disabled:opacity-50 text-on-accent text-base font-semibold rounded-lg transition-opacity mt-4"
        >
          {isLoading ? 'Регистрация...' : 'Зарегистрироваться'}
        </button>
      </form>

      {/* Ссылка на вход */}
      <div className="mt-6 text-center text-base text-muted">
        Уже есть аккаунт?{' '}
        <Link to="/login" className="text-accent-ink hover:opacity-80 font-medium transition-opacity">
          Войти
        </Link>
      </div>
    </div>
  );
}
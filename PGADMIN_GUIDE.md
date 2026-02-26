# 🐘 Руководство по работе с pgAdmin 4

## Подключение к PostgreSQL через pgAdmin

### Первый запуск pgAdmin

1. **Откройте pgAdmin 4**
   - Найдите в меню Пуск → pgAdmin 4
   - При первом запуске попросит установить Master Password
   - Установите пароль и запомните его (нужен только для pgAdmin)

2. **Подключение к серверу**
   - В левой панели найдите "Servers"
   - Раскройте → PostgreSQL 15 (или ваша версия)
   - Введите пароль пользователя `postgres` (который установили при установке PostgreSQL)

### Создание базы данных job_portal

#### Способ 1: Через GUI
1. В дереве слева: Servers → PostgreSQL 15 → Databases
2. Правый клик на "Databases" → Create → Database
3. В поле "Database" введите: `job_portal`
4. Нажмите "Save"

#### Способ 2: Через SQL Query Tool
1. Правый клик на PostgreSQL 15 → Query Tool
2. Выполните команду:
```sql
CREATE DATABASE job_portal;
```
3. Нажмите F5 или кнопку ▶️ Execute

### Выполнение SQL скриптов

#### Создание таблиц из schema.sql

1. **Откройте Query Tool**
   - Выберите базу данных `job_portal` в дереве слева
   - Правый клик → Query Tool

2. **Загрузите скрипт**
   - В Query Tool: кнопка "Open File" 📁
   - Выберите файл `src/main/resources/schema.sql`
   - Или скопируйте содержимое файла и вставьте

3. **Выполните скрипт**
   - Нажмите F5 или кнопку ▶️ Execute
   - Подождите завершения (должно показать успешное выполнение)

4. **Проверка созданных таблиц**
   - job_portal → Schemas → public → Tables
   - Должны появиться: users, student_profiles, employer_profiles, vacancies, applications, и др.

### Просмотр данных в таблицах

1. **Через GUI**
   - Раскройте: job_portal → Schemas → public → Tables
   - Правый клик на таблицу (например, "users")
   - View/Edit Data → All Rows
   - Откроется таблица с данными

2. **Через SQL**
   - Откройте Query Tool
   - Выполните:
```sql
-- Просмотр всех пользователей
SELECT * FROM users;

-- Просмотр всех вакансий
SELECT * FROM vacancies;

-- Просмотр заявок
SELECT * FROM applications;

-- Подсчет пользователей по ролям
SELECT role, COUNT(*) as count 
FROM users 
GROUP BY role;
```

### Полезные SQL команды

#### Просмотр структуры таблицы
```sql
-- Информация о таблице users
SELECT column_name, data_type, character_maximum_length
FROM information_schema.columns
WHERE table_name = 'users';
```

#### Очистка данных (для тестирования)
```sql
-- Удалить все заявки
TRUNCATE TABLE applications CASCADE;

-- Удалить всех пользователей (и связанные данные)
TRUNCATE TABLE users CASCADE;

-- Удалить все вакансии
TRUNCATE TABLE vacancies CASCADE;
```

#### Вставка тестовых данных
```sql
-- Вставка тестового пользователя-студента
-- Пароль: password123 (хеш BCrypt)
INSERT INTO users (email, password_hash, role, first_name, last_name, phone, language_preference) 
VALUES (
  'test@student.kz',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
  'STUDENT',
  'Тест',
  'Тестов',
  '+77001234567',
  'ru'
);

-- Получить ID только что созданного пользователя
SELECT id FROM users WHERE email = 'test@student.kz';

-- Вставить профиль студента (замените user_id на полученный ID)
INSERT INTO student_profiles (user_id, university, course) 
VALUES (1, 'Тестовый Университет', 2);
```

### Мониторинг активности приложения

#### Просмотр последних зарегистрированных пользователей
```sql
SELECT id, email, role, first_name, last_name, created_at 
FROM users 
ORDER BY created_at DESC 
LIMIT 10;
```

#### Просмотр активных вакансий
```sql
SELECT 
  v.id,
  v.title_ru,
  e.company_name,
  v.type,
  v.salary_min,
  v.salary_max,
  v.created_at
FROM vacancies v
JOIN employer_profiles e ON v.employer_id = e.id
WHERE v.is_active = true
ORDER BY v.created_at DESC;
```

#### Статистика по заявкам
```sql
SELECT 
  v.title_ru as vacancy,
  COUNT(a.id) as applications_count,
  SUM(CASE WHEN a.status = 'PENDING' THEN 1 ELSE 0 END) as pending,
  SUM(CASE WHEN a.status = 'ACCEPTED' THEN 1 ELSE 0 END) as accepted
FROM vacancies v
LEFT JOIN applications a ON v.id = a.vacancy_id
GROUP BY v.id, v.title_ru
ORDER BY applications_count DESC;
```

### Резервное копирование

#### Создание бэкапа базы данных
1. Правый клик на базе данных `job_portal`
2. Backup...
3. Укажите имя файла и путь
4. Format: Custom
5. Нажмите "Backup"

#### Восстановление из бэкапа
1. Правый клик на базе данных `job_portal`
2. Restore...
3. Выберите файл бэкапа
4. Нажмите "Restore"

### Оптимизация и обслуживание

#### Обновление статистики
```sql
ANALYZE users;
ANALYZE vacancies;
ANALYZE applications;
```

#### Проверка размера таблиц
```sql
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

### Изменение структуры таблиц

#### Добавление нового поля
```sql
-- Пример: добавить поле "рейтинг" в профиль студента
ALTER TABLE student_profiles 
ADD COLUMN rating DECIMAL(3,2);
```

#### Изменение типа поля
```sql
-- Пример: увеличить длину поля phone
ALTER TABLE users 
ALTER COLUMN phone TYPE VARCHAR(30);
```

### Создание пользователя для приложения (рекомендуется для production)

```sql
-- Создать пользователя
CREATE USER jobportal_app WITH PASSWORD 'secure_password_here';

-- Дать права на базу данных
GRANT CONNECT ON DATABASE job_portal TO jobportal_app;

-- Дать права на все таблицы
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO jobportal_app;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO jobportal_app;

-- Для будущих таблиц
ALTER DEFAULT PRIVILEGES IN SCHEMA public 
GRANT ALL ON TABLES TO jobportal_app;
```

Затем в `application.properties`:
```properties
spring.datasource.username=jobportal_app
spring.datasource.password=secure_password_here
```

### Решение проблем

#### Не могу подключиться к PostgreSQL
1. Проверьте что служба запущена:
   - Services → postgresql-x64-15 → Status: Running
2. Проверьте порт в pg_hba.conf
3. Перезапустите PostgreSQL

#### Ошибка "password authentication failed"
1. Убедитесь что используете правильный пароль
2. Проверьте файл pg_hba.conf
3. Попробуйте сбросить пароль через командную строку

#### Таблицы не видны
1. Убедитесь что выбрана правильная база данных
2. Обновите (Refresh) дерево в pgAdmin
3. Проверьте что таблицы в схеме "public"

### Горячие клавиши в pgAdmin

| Команда | Клавиши |
|---------|---------|
| Выполнить запрос | F5 |
| Открыть Query Tool | Alt+Shift+Q |
| Сохранить запрос | Ctrl+S |
| Форматировать SQL | Shift+Ctrl+K |
| Автодополнение | Ctrl+Space |

### Мониторинг в реальном времени

#### Просмотр активных подключений
```sql
SELECT * FROM pg_stat_activity 
WHERE datname = 'job_portal';
```

#### Завершить зависшие запросы
```sql
-- Сначала найдите PID проблемного процесса
SELECT pid, query, state 
FROM pg_stat_activity 
WHERE datname = 'job_portal' AND state = 'active';

-- Затем завершите процесс (замените 1234 на реальный PID)
SELECT pg_terminate_backend(1234);
```

---

## 📊 Полезные представления (Views)

Создайте представления для удобной работы:

```sql
-- Представление: Студенты с полной информацией
CREATE VIEW v_students AS
SELECT 
  u.id as user_id,
  u.email,
  u.first_name,
  u.last_name,
  u.phone,
  sp.university,
  sp.faculty,
  sp.course,
  sp.gpa
FROM users u
JOIN student_profiles sp ON u.id = sp.user_id
WHERE u.role IN ('STUDENT', 'GRADUATE');

-- Представление: Вакансии с информацией о компании
CREATE VIEW v_vacancies AS
SELECT 
  v.id,
  v.title_ru,
  v.type,
  v.location,
  v.salary_min,
  v.salary_max,
  e.company_name,
  e.industry,
  v.is_active,
  v.created_at
FROM vacancies v
JOIN employer_profiles e ON v.employer_id = e.id;

-- Использование:
SELECT * FROM v_students WHERE course = 3;
SELECT * FROM v_vacancies WHERE type = 'INTERNSHIP';
```

---

**Удачной работы с базой данных! 🎉**

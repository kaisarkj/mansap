# ⚡ Шпаргалка команд - Job Portal

## 🚀 Запуск приложения

```bash
# Через Maven Wrapper (рекомендуется)
.\mvnw.cmd spring-boot:run

# Через Maven (если установлен)
mvn spring-boot:run

# Сборка JAR
.\mvnw.cmd clean package
java -jar target/job-portal-1.0.0.jar
```

---

## 🗄️ PostgreSQL команды

### Создание базы данных
```sql
CREATE DATABASE job_portal;
```

### Подключение через psql
```bash
psql -U postgres -d job_portal
```

### Просмотр таблиц
```sql
\dt                          -- Список всех таблиц
SELECT * FROM users;         -- Все пользователи
SELECT * FROM vacancies;     -- Все вакансии
SELECT * FROM applications;  -- Все заявки
```

### Очистка данных (для тестирования)
```sql
TRUNCATE TABLE applications CASCADE;
TRUNCATE TABLE vacancies CASCADE;
TRUNCATE TABLE users CASCADE;
```

---

## 🧪 Быстрые curl команды

### Регистрация студента
```bash
curl -X POST http://localhost:8080/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"student@test.kz\",\"password\":\"test123\",\"role\":\"STUDENT\",\"firstName\":\"Айбек\",\"lastName\":\"Нурланов\",\"phone\":\"+77001234567\"}"
```

### Регистрация работодателя
```bash
curl -X POST http://localhost:8080/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"employer@test.kz\",\"password\":\"test123\",\"role\":\"EMPLOYER\",\"firstName\":\"Сергей\",\"lastName\":\"Ким\",\"phone\":\"+77007654321\"}"
```

### Вход
```bash
curl -X POST http://localhost:8080/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"student@test.kz\",\"password\":\"test123\"}"
```

### Получить список вакансий
```bash
curl http://localhost:8080/api/vacancies/list
```

### Поиск вакансий
```bash
curl "http://localhost:8080/api/vacancies/search?keyword=java"
```

### Получить профиль (с токеном)
```bash
curl http://localhost:8080/api/users/profile ^
  -H "Authorization: Bearer ВАШ_ТОКЕН_ЗДЕСЬ"
```

### Создать вакансию (работодатель)
```bash
curl -X POST http://localhost:8080/api/vacancies ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer ВАШ_ТОКЕН" ^
  -d "{\"titleRu\":\"Java Developer\",\"descriptionRu\":\"Описание\",\"type\":\"INTERNSHIP\",\"location\":\"Алматы\",\"salaryMin\":100000}"
```

### Подать заявку (студент)
```bash
curl -X POST http://localhost:8080/api/applications ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer ВАШ_ТОКЕН" ^
  -d "{\"vacancyId\":1,\"coverLetter\":\"Интересуюсь позицией\"}"
```

---

## 🔍 Проверка работы

### Проверить статус приложения
```bash
curl http://localhost:8080/api/vacancies/list
```

### Проверить PostgreSQL
```bash
# Windows
sc query postgresql-x64-15

# Запустить PostgreSQL
net start postgresql-x64-15
```

### Проверить Java версию
```bash
java -version
```

### Проверить Maven
```bash
.\mvnw.cmd -version
```

---

## 🛠️ Полезные команды Maven

```bash
# Очистить проект
.\mvnw.cmd clean

# Скомпилировать
.\mvnw.cmd compile

# Запустить тесты
.\mvnw.cmd test

# Собрать без тестов
.\mvnw.cmd clean package -DskipTests

# Обновить зависимости
.\mvnw.cmd dependency:resolve
```

---

## 🐘 pgAdmin горячие клавиши

| Действие | Клавиши |
|----------|---------|
| Query Tool | Alt+Shift+Q |
| Выполнить запрос | F5 |
| Сохранить | Ctrl+S |
| Форматировать SQL | Shift+Ctrl+K |
| Автодополнение | Ctrl+Space |

---

## 📊 Полезные SQL запросы

### Статистика пользователей
```sql
SELECT role, COUNT(*) as count 
FROM users 
GROUP BY role;
```

### Активные вакансии
```sql
SELECT v.title_ru, e.company_name, v.created_at 
FROM vacancies v
JOIN employer_profiles e ON v.employer_id = e.id
WHERE v.is_active = true
ORDER BY v.created_at DESC;
```

### Заявки по статусам
```sql
SELECT status, COUNT(*) as count 
FROM applications 
GROUP BY status;
```

### Последние зарегистрированные пользователи
```sql
SELECT email, role, first_name, last_name, created_at 
FROM users 
ORDER BY created_at DESC 
LIMIT 10;
```

---

## 🔧 Изменение конфигурации

### Изменить порт
В `application.properties`:
```properties
server.port=8081
```

### Изменить базу данных
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/новое_имя
spring.datasource.username=новый_пользователь
spring.datasource.password=новый_пароль
```

### Изменить время жизни JWT
```properties
jwt.expiration=86400000  # 24 часа в миллисекундах
```

---

## 🔐 Тестовые данные

### Пароль (BCrypt хеш для "password123")
```
$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy
```

### Роли пользователей
- `STUDENT` - Студент
- `GRADUATE` - Выпускник
- `EMPLOYER` - Работодатель
- `ADMIN` - Администратор

### Типы вакансий
- `INTERNSHIP` - Стажировка
- `PART_TIME` - Частичная занятость
- `FULL_TIME` - Полная занятость
- `REMOTE` - Удаленная работа

### Статусы заявок
- `PENDING` - На рассмотрении
- `REVIEWED` - Просмотрено
- `ACCEPTED` - Принято
- `REJECTED` - Отклонено

---

## 📱 Endpoints по категориям

### Публичные (без токена)
```
GET  /api/vacancies/list
GET  /api/vacancies/{id}
GET  /api/vacancies/search
POST /api/auth/register
POST /api/auth/login
```

### Студент/Выпускник
```
POST /api/applications
GET  /api/applications/my
PUT  /api/users/student-profile
```

### Работодатель
```
POST /api/vacancies
PUT  /api/vacancies/{id}
DELETE /api/vacancies/{id}
GET  /api/applications/vacancy/{id}
PUT  /api/applications/{id}/status
PUT  /api/users/employer-profile
```

### Все авторизованные
```
GET  /api/users/profile
PUT  /api/users/profile
PUT  /api/users/password
PUT  /api/users/language
```

---

## 🌍 Языки

```bash
# Изменить язык на казахский
curl -X PUT http://localhost:8080/api/users/language ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer TOKEN" ^
  -d "{\"language\":\"kk\"}"

# Доступные языки
ru - Русский
kk - Қазақша
en - English
```

---

## 🐛 Решение проблем

### Приложение не запускается
```bash
# Проверить порт
netstat -ano | findstr :8080

# Убить процесс на порту
taskkill /PID <номер_процесса> /F
```

### PostgreSQL не работает
```bash
# Проверить статус
sc query postgresql-x64-15

# Запустить
net start postgresql-x64-15

# Остановить
net stop postgresql-x64-15
```

### Очистить Maven кэш
```bash
rmdir /s /q %USERPROFILE%\.m2\repository
.\mvnw.cmd clean install
```

---

## 📦 Структура ответов API

### Успешная регистрация
```json
{
  "token": "eyJhbGci...",
  "type": "Bearer",
  "id": 1,
  "email": "user@test.kz",
  "role": "STUDENT"
}
```

### Список вакансий
```json
{
  "content": [...],
  "pageable": {...},
  "totalElements": 10,
  "totalPages": 1
}
```

### Ошибка
```json
{
  "status": 400,
  "message": "Email already in use",
  "timestamp": "2025-11-04T18:00:00"
}
```

---

## 🎯 Быстрый тест работоспособности

```bash
# 1. Проверка приложения
curl http://localhost:8080/api/vacancies/list

# 2. Регистрация
curl -X POST http://localhost:8080/api/auth/register -H "Content-Type: application/json" -d "{\"email\":\"test@test.kz\",\"password\":\"test123\",\"role\":\"STUDENT\",\"firstName\":\"Test\",\"lastName\":\"User\"}"

# 3. Вход
curl -X POST http://localhost:8080/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"test@test.kz\",\"password\":\"test123\"}"
```

---

**Сохраните эту шпаргалку для быстрого доступа! 📌**

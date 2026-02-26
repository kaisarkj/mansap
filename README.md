# Job Portal - Веб-портал для поиска практики и работы

## 📋 Описание проекта

Полнофункциональная платформа для связи студентов и выпускников с работодателями. Система включает размещение вакансий, резюме, откликов и управление практикой с поддержкой трех языков: **Русский**, **Казахский**, **Английский**.

## 🚀 Технологический стек

### Backend
- **Framework:** Spring Boot 3.5.7
- **Java Version:** 17
- **Build Tool:** Maven
- **Database:** PostgreSQL 15+
- **ORM:** Spring Data JPA (Hibernate)
- **Security:** Spring Security + JWT
- **Validation:** Jakarta Validation

### Основные зависимости
- Spring Boot Starter Web
- Spring Boot Starter Data JPA
- Spring Boot Starter Security
- PostgreSQL Driver
- JWT (io.jsonwebtoken)
- Lombok

## 📁 Структура проекта

```
kais/
├── src/
│   ├── main/
│   │   ├── java/com/jobportal/
│   │   │   ├── JobPortalApplication.java
│   │   │   ├── config/
│   │   │   │   ├── SecurityConfig.java
│   │   │   │   └── CorsConfig.java
│   │   │   ├── controller/
│   │   │   │   ├── AuthController.java
│   │   │   │   ├── VacancyController.java
│   │   │   │   ├── ApplicationController.java
│   │   │   │   └── UserController.java
│   │   │   ├── dto/
│   │   │   │   ├── LoginRequest.java
│   │   │   │   ├── RegisterRequest.java
│   │   │   │   ├── AuthResponse.java
│   │   │   │   ├── VacancyDTO.java
│   │   │   │   ├── ApplicationDTO.java
│   │   │   │   └── MessageDTO.java
│   │   │   ├── exception/
│   │   │   │   ├── GlobalExceptionHandler.java
│   │   │   │   └── ResourceNotFoundException.java
│   │   │   ├── model/
│   │   │   │   ├── User.java
│   │   │   │   ├── StudentProfile.java
│   │   │   │   ├── EmployerProfile.java
│   │   │   │   ├── Vacancy.java
│   │   │   │   ├── Application.java
│   │   │   │   ├── Internship.java
│   │   │   │   ├── Message.java
│   │   │   │   └── Notification.java
│   │   │   ├── repository/
│   │   │   │   ├── UserRepository.java
│   │   │   │   ├── StudentProfileRepository.java
│   │   │   │   ├── EmployerProfileRepository.java
│   │   │   │   ├── VacancyRepository.java
│   │   │   │   ├── ApplicationRepository.java
│   │   │   │   └── MessageRepository.java
│   │   │   ├── security/
│   │   │   │   ├── JwtTokenProvider.java
│   │   │   │   ├── JwtAuthenticationFilter.java
│   │   │   │   ├── UserPrincipal.java
│   │   │   │   └── CustomUserDetailsService.java
│   │   │   └── service/
│   │   │       ├── AuthService.java
│   │   │       ├── UserService.java
│   │   │       ├── VacancyService.java
│   │   │       └── ApplicationService.java
│   │   └── resources/
│   │       ├── application.properties
│   │       ├── schema.sql
│   │       ├── messages_ru.properties
│   │       ├── messages_kk.properties
│   │       └── messages_en.properties
│   └── test/
├── pom.xml
└── README.md
```

## 🔧 Установка и запуск

### Предварительные требования

1. **JDK 17 или выше** - [Скачать](https://adoptium.net/)
2. **PostgreSQL 15+** - [Скачать](https://www.postgresql.org/download/)
3. **Maven** (встроен в проект через Maven Wrapper)
4. **IDE** - IntelliJ IDEA, Eclipse или VS Code

### Шаг 1: Установка PostgreSQL и создание БД

1. Установите PostgreSQL и pgAdmin
2. Откройте pgAdmin и создайте новую базу данных:
   ```sql
   CREATE DATABASE job_portal;
   ```

### Шаг 2: Настройка базы данных (опционально)

Если хотите создать таблицы вручную, выполните SQL скрипт из `src/main/resources/schema.sql` в pgAdmin:
```sql
-- Файл schema.sql содержит все необходимые таблицы
```

### Шаг 3: Настройка приложения

Отредактируйте `src/main/resources/application.properties`:

```properties
# Измените эти параметры на свои
spring.datasource.url=jdbc:postgresql://localhost:5432/job_portal
spring.datasource.username=postgres
spring.datasource.password=ваш_пароль

# JWT секретный ключ (используйте свой в production!)
jwt.secret=404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970
```

### Шаг 4: Запуск приложения

#### Через Maven Wrapper (рекомендуется):
```bash
# Windows
.\mvnw.cmd spring-boot:run

# Linux/Mac
./mvnw spring-boot:run
```

#### Через Maven (если установлен):
```bash
mvn spring-boot:run
```

#### Через IDE:
1. Откройте проект в IntelliJ IDEA
2. Найдите класс `JobPortalApplication.java`
3. Нажмите зеленую кнопку Run ▶️

### Шаг 5: Проверка

Приложение запустится на `http://localhost:8080/api`

Проверьте доступность:
```bash
curl http://localhost:8080/api/vacancies/list
```

## 📚 API Документация

### Base URL
```
http://localhost:8080/api
```

### Аутентификация

#### 1. Регистрация пользователя
**POST** `/auth/register`

```json
{
  "email": "student@example.com",
  "password": "password123",
  "role": "STUDENT",
  "firstName": "Иван",
  "lastName": "Иванов",
  "phone": "+77001234567",
  "languagePreference": "ru"
}
```

**Роли:**
- `STUDENT` - Студент
- `GRADUATE` - Выпускник
- `EMPLOYER` - Работодатель
- `ADMIN` - Администратор

**Ответ:**
```json
{
  "token": "eyJhbGciOiJIUzUxMiJ9...",
  "type": "Bearer",
  "id": 1,
  "email": "student@example.com",
  "role": "STUDENT",
  "firstName": "Иван",
  "lastName": "Иванов"
}
```

#### 2. Вход в систему
**POST** `/auth/login`

```json
{
  "email": "student@example.com",
  "password": "password123"
}
```

**Ответ:** Аналогичен регистрации

### Вакансии

#### 1. Получить все вакансии (публичный)
**GET** `/vacancies/list?page=0&size=10&sortBy=createdAt&sortDir=DESC`

**Ответ:**
```json
{
  "content": [
    {
      "id": 1,
      "employerId": 1,
      "companyName": "Tech Company",
      "titleRu": "Java разработчик",
      "titleKk": "Java әзірлеуші",
      "titleEn": "Java Developer",
      "descriptionRu": "Ищем Java разработчика...",
      "type": "FULL_TIME",
      "location": "Алматы",
      "salaryMin": 300000,
      "salaryMax": 500000,
      "currency": "KZT",
      "requiredSkills": ["Java", "Spring Boot", "PostgreSQL"],
      "experienceYears": 2,
      "isActive": true,
      "deadline": "2025-12-31",
      "createdAt": "2025-11-04T10:00:00",
      "updatedAt": "2025-11-04T10:00:00"
    }
  ],
  "pageable": {...},
  "totalElements": 50,
  "totalPages": 5
}
```

#### 2. Поиск вакансий (публичный)
**GET** `/vacancies/search?keyword=java&page=0&size=10`

#### 3. Получить вакансию по ID (публичный)
**GET** `/vacancies/{id}`

#### 4. Создать вакансию (только работодатель)
**POST** `/vacancies`
**Headers:** `Authorization: Bearer <token>`

```json
{
  "titleRu": "Стажер-программист",
  "titleKk": "Бағдарламашы тәжірибешісі",
  "titleEn": "Software Intern",
  "descriptionRu": "Ищем стажера для работы над проектами...",
  "descriptionKk": "Жобалар бойынша жұмыс істеу үшін тәжірибеші іздейміз...",
  "descriptionEn": "Looking for an intern to work on projects...",
  "type": "INTERNSHIP",
  "location": "Астана",
  "salaryMin": 100000,
  "salaryMax": 150000,
  "currency": "KZT",
  "requiredSkills": ["Java", "Git"],
  "experienceYears": 0,
  "deadline": "2025-12-31"
}
```

#### 5. Обновить вакансию (только владелец)
**PUT** `/vacancies/{id}`
**Headers:** `Authorization: Bearer <token>`

#### 6. Удалить вакансию (только владелец)
**DELETE** `/vacancies/{id}`
**Headers:** `Authorization: Bearer <token>`

#### 7. Мои вакансии (только работодатель)
**GET** `/vacancies/my?page=0&size=10`
**Headers:** `Authorization: Bearer <token>`

### Отклики на вакансии

#### 1. Подать заявку на вакансию (только студент)
**POST** `/applications`
**Headers:** `Authorization: Bearer <token>`

```json
{
  "vacancyId": 1,
  "coverLetter": "Я заинтересован в этой позиции потому что..."
}
```

#### 2. Мои заявки (только студент)
**GET** `/applications/my`
**Headers:** `Authorization: Bearer <token>`

#### 3. Заявки на вакансию (только работодатель)
**GET** `/applications/vacancy/{vacancyId}`
**Headers:** `Authorization: Bearer <token>`

#### 4. Изменить статус заявки (только работодатель)
**PUT** `/applications/{id}/status`
**Headers:** `Authorization: Bearer <token>`

```json
{
  "status": "ACCEPTED"
}
```

**Статусы:**
- `PENDING` - На рассмотрении
- `REVIEWED` - Просмотрено
- `ACCEPTED` - Принято
- `REJECTED` - Отклонено

### Профиль пользователя

#### 1. Получить свой профиль
**GET** `/users/profile`
**Headers:** `Authorization: Bearer <token>`

#### 2. Обновить профиль
**PUT** `/users/profile`
**Headers:** `Authorization: Bearer <token>`

```json
{
  "firstName": "Новое имя",
  "lastName": "Новая фамилия",
  "phone": "+77001234567"
}
```

#### 3. Изменить пароль
**PUT** `/users/password`
**Headers:** `Authorization: Bearer <token>`

```json
{
  "oldPassword": "старый_пароль",
  "newPassword": "новый_пароль"
}
```

#### 4. Изменить язык
**PUT** `/users/language`
**Headers:** `Authorization: Bearer <token>`

```json
{
  "language": "kk"
}
```

**Языки:** `ru`, `kk`, `en`

#### 5. Обновить профиль студента
**PUT** `/users/student-profile`
**Headers:** `Authorization: Bearer <token>`

```json
{
  "university": "Назарбаев Университет",
  "faculty": "Инженерия",
  "specialization": "Компьютерные науки",
  "course": 3,
  "graduationYear": 2026,
  "gpa": 3.8,
  "skills": ["Java", "Python", "Spring Boot"],
  "bio": "Студент 3 курса...",
  "linkedinUrl": "https://linkedin.com/in/username",
  "githubUrl": "https://github.com/username"
}
```

#### 6. Обновить профиль работодателя
**PUT** `/users/employer-profile`
**Headers:** `Authorization: Bearer <token>`

```json
{
  "companyName": "Tech Solutions KZ",
  "companyDescription": "Мы разрабатываем...",
  "industry": "IT",
  "companySize": "50-100",
  "website": "https://techsolutions.kz",
  "address": "г. Алматы, ул. Абая 1"
}
```

## 🔐 Безопасность

### JWT токены
- Все защищенные endpoints требуют JWT токен
- Токен передается в заголовке: `Authorization: Bearer <token>`
- Время жизни токена: 24 часа (настраивается в application.properties)

### Пароли
- Хешируются с использованием BCrypt
- Минимальная длина: 6 символов

## 🧪 Примеры использования с curl

### Регистрация студента
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "student@test.com",
    "password": "test123",
    "role": "STUDENT",
    "firstName": "Айбек",
    "lastName": "Нурланов",
    "phone": "+77001234567",
    "languagePreference": "ru"
  }'
```

### Вход
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "student@test.com",
    "password": "test123"
  }'
```

### Получение профиля
```bash
curl http://localhost:8080/api/users/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Создание вакансии (работодатель)
```bash
curl -X POST http://localhost:8080/api/vacancies \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "titleRu": "Junior Java Developer",
    "descriptionRu": "Описание вакансии...",
    "type": "INTERNSHIP",
    "location": "Алматы",
    "salaryMin": 150000,
    "salaryMax": 200000,
    "currency": "KZT",
    "requiredSkills": ["Java", "Spring"],
    "experienceYears": 0
  }'
```

## 🐛 Устранение неполадок

### Порт уже используется
```properties
# В application.properties измените порт
server.port=8081
```

### Ошибка подключения к БД
1. Проверьте что PostgreSQL запущен
2. Проверьте имя пользователя и пароль в application.properties
3. Убедитесь что база данных `job_portal` создана

### JWT ошибки
- Убедитесь что jwt.secret содержит минимум 64 символа (256 бит)
- Проверьте что токен передается в заголовке правильно

## 📦 Сборка для production

```bash
# Сборка JAR файла
./mvnw clean package

# Запуск JAR
java -jar target/job-portal-1.0.0.jar
```

## 🌍 Интернационализация

Приложение поддерживает 3 языка:
- **ru** - Русский (по умолчанию)
- **kk** - Қазақша
- **en** - English

Переключение языка:
1. При регистрации указать `languagePreference`
2. Через API endpoint `/users/language`

## 📊 База данных

### Схема БД
- **users** - Пользователи системы
- **student_profiles** - Профили студентов
- **employer_profiles** - Профили работодателей
- **vacancies** - Вакансии
- **applications** - Отклики на вакансии
- **internships** - Активные практики
- **messages** - Сообщения между пользователями
- **notifications** - Уведомления

### Подключение через pgAdmin
1. Откройте pgAdmin
2. Create -> Server
3. Name: Job Portal
4. Host: localhost
5. Port: 5432
6. Database: job_portal
7. Username: postgres
8. Password: ваш_пароль

## 🎯 Основные функции

✅ Регистрация и аутентификация с JWT  
✅ Многоязычность (RU/KK/EN)  
✅ Ролевая система (Студент, Работодатель, Админ)  
✅ Создание и управление вакансиями  
✅ Система откликов на вакансии  
✅ Профили студентов с резюме  
✅ Профили работодателей  
✅ Поиск и фильтрация вакансий  
✅ Пагинация результатов  
✅ Обработка ошибок  
✅ Валидация данных  

## 👥 Авторы

Проект разработан для студентов и выпускников

## 📄 Лицензия

MIT License

## 🤝 Поддержка

Если возникли вопросы:
1. Проверьте документацию выше
2. Проверьте логи приложения
3. Убедитесь что все зависимости установлены

---

**Успешного использования! 🚀**

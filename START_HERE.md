# 🎯 НАЧНИТЕ ОТСЮДА!

## Добро пожаловать в Job Portal!

Это **полнофункциональный веб-портал** для поиска практики и работы для студентов и выпускников.

---

## ⚡ БЫСТРЫЙ СТАРТ (5 минут)

### ШАГ 1: Создайте базу данных

1. Откройте **pgAdmin 4**
2. Подключитесь к PostgreSQL (пароль, который вы установили при установке)
3. Правый клик на **Databases** → **Create** → **Database**
4. Имя: `job_portal`
5. Нажмите **Save**

✅ База данных создана!

### ШАГ 2: Настройте пароль

1. Откройте файл: `src/main/resources/application.properties`
2. Найдите строку:
   ```properties
   spring.datasource.password=postgres
   ```
3. Замените `postgres` на **ВАШ пароль от PostgreSQL**
4. Сохраните файл (Ctrl+S)

✅ Конфигурация готова!

### ШАГ 3: Запустите приложение

#### Вариант А: Через IntelliJ IDEA (РЕКОМЕНДУЕТСЯ)

1. Откройте **IntelliJ IDEA**
2. **File** → **Open** → выберите папку `kais`
3. Подождите 2-5 минут (загрузка зависимостей)
4. Откройте: `src/main/java/com/jobportal/JobPortalApplication.java`
5. Нажмите **зеленую кнопку ▶️ Run**

#### Вариант Б: Через командную строку

```bash
# В папке проекта
.\mvnw.cmd spring-boot:run
```

### ШАГ 4: Проверьте работу

Откройте браузер: **http://localhost:8080/api/vacancies/list**

Если видите JSON `{"content":[],..."totalElements":0}` - **ВСЁ РАБОТАЕТ!** 🎉

---

## 🧪 ПЕРВЫЙ ТЕСТ

### Зарегистрируйте пользователя

**Откройте Postman:**
1. Import → выберите файл `Job_Portal_API.postman_collection.json`
2. Выберите запрос: **Authentication → Register Student**
3. Нажмите **Send**
4. Скопируйте токен из ответа

**ИЛИ через curl:**
```bash
curl -X POST http://localhost:8080/api/auth/register -H "Content-Type: application/json" -d "{\"email\":\"student@test.kz\",\"password\":\"test123\",\"role\":\"STUDENT\",\"firstName\":\"Айбек\",\"lastName\":\"Нурланов\",\"phone\":\"+77001234567\"}"
```

---

## 📚 ЧТО ДАЛЬШЕ?

### 1. Изучите документацию
- **README.md** - Полная документация API
- **QUICK_START.md** - Подробная инструкция для новичков
- **API_EXAMPLES.md** - Примеры всех запросов

### 2. Протестируйте функции
- Регистрация студента и работодателя
- Создание вакансий
- Подача заявок
- Управление профилями

### 3. Посмотрите базу данных
- Откройте **pgAdmin**
- job_portal → Schemas → public → Tables
- Посмотрите созданные таблицы и данные

---

## ✨ ОСНОВНЫЕ ВОЗМОЖНОСТИ

### Для студентов:
- ✅ Регистрация и вход
- ✅ Создание профиля с резюме
- ✅ Поиск вакансий
- ✅ Подача заявок
- ✅ Отслеживание статуса

### Для работодателей:
- ✅ Регистрация компании
- ✅ Создание вакансий на 3 языках
- ✅ Просмотр откликов
- ✅ Управление статусами заявок

### Технологии:
- ✅ Spring Boot 3.5.7 + Java 17
- ✅ PostgreSQL 15+
- ✅ JWT аутентификация
- ✅ Spring Security
- ✅ Поддержка 3 языков (RU/KK/EN)

---

## 🎯 СТРУКТУРА ПРОЕКТА

```
kais/
├── src/main/java/com/jobportal/
│   ├── JobPortalApplication.java  ← Главный файл
│   ├── controller/                ← REST API (4 контроллера)
│   ├── service/                   ← Бизнес-логика (4 сервиса)
│   ├── repository/                ← Доступ к БД (6 репозиториев)
│   ├── model/                     ← Модели БД (8 классов)
│   ├── security/                  ← JWT и Security (4 класса)
│   ├── dto/                       ← Объекты передачи данных (6 классов)
│   ├── config/                    ← Конфигурация (2 класса)
│   └── exception/                 ← Обработка ошибок (2 класса)
│
├── src/main/resources/
│   ├── application.properties     ← НАСТРОЙТЕ ЗДЕСЬ!
│   ├── schema.sql                 ← SQL схема БД
│   ├── messages_ru.properties     ← Русский язык
│   ├── messages_kk.properties     ← Қазақ тілі
│   └── messages_en.properties     ← English
│
├── README.md                      ← ПОЛНАЯ ДОКУМЕНТАЦИЯ
├── QUICK_START.md                 ← Инструкция для новичков
├── API_EXAMPLES.md                ← Примеры запросов
└── Job_Portal_API.postman_collection.json ← Postman
```

---

## 🔑 ОСНОВНЫЕ API ENDPOINTS

### Регистрация и вход (Публичные)
```
POST /api/auth/register  - Регистрация
POST /api/auth/login     - Вход
```

### Вакансии (Частично публичные)
```
GET  /api/vacancies/list        - Список вакансий (публичный)
GET  /api/vacancies/{id}        - Детали вакансии (публичный)
GET  /api/vacancies/search      - Поиск (публичный)
POST /api/vacancies             - Создать (работодатель)
PUT  /api/vacancies/{id}        - Обновить (работодатель)
DELETE /api/vacancies/{id}      - Удалить (работодатель)
```

### Отклики (Требуют авторизации)
```
POST /api/applications           - Подать заявку (студент)
GET  /api/applications/my        - Мои заявки (студент)
GET  /api/applications/vacancy/{id} - Заявки на вакансию (работодатель)
PUT  /api/applications/{id}/status  - Изменить статус (работодатель)
```

### Профиль (Требуют авторизации)
```
GET  /api/users/profile          - Получить профиль
PUT  /api/users/profile          - Обновить профиль
PUT  /api/users/password         - Изменить пароль
PUT  /api/users/language         - Изменить язык
```

---

## ❓ ЧАСТЫЕ ВОПРОСЫ

### Q: Приложение не запускается
**A:** Проверьте:
1. PostgreSQL запущен (Services → postgresql-x64-15)
2. База данных `job_portal` создана
3. Пароль в `application.properties` правильный
4. Порт 8080 свободен

### Q: Ошибка "Cannot connect to database"
**A:** 
1. Убедитесь что PostgreSQL запущен
2. Проверьте пароль в `application.properties`
3. Проверьте что БД `job_portal` создана

### Q: Где посмотреть примеры запросов?
**A:** 
- Файл `API_EXAMPLES.md`
- Postman коллекция `Job_Portal_API.postman_collection.json`

### Q: Как переключить язык?
**A:** 
```bash
PUT /api/users/language
{"language": "kk"}  # ru, kk, en
```

### Q: Где логи приложения?
**A:** В консоли IDE или командной строки

---

## 🚀 СЛЕДУЮЩИЕ ШАГИ

1. ✅ **Запустите приложение** (инструкции выше)
2. ✅ **Протестируйте API** через Postman
3. ✅ **Посмотрите код** - изучите архитектуру
4. ✅ **Создайте Frontend** - React или Angular
5. ✅ **Добавьте функции** - email, файлы, чат

---

## 📞 ПОМОЩЬ

Если что-то не работает:

1. **Читайте логи** - в них будет описание ошибки
2. **Проверьте документацию**:
   - `README.md` - полная документация
   - `QUICK_START.md` - пошаговая инструкция
   - `SETUP_INSTRUCTIONS.md` - решение проблем
3. **Проверьте БД** - через pgAdmin
4. **Перезапустите** - IDE и PostgreSQL

---

## 📊 СТАТИСТИКА ПРОЕКТА

- **32 Java класса** полностью написаны
- **25+ API endpoints** готовы к использованию
- **8 таблиц БД** с полной схемой
- **3 языка** интерфейса (RU/KK/EN)
- **4 роли** пользователей
- **JWT** аутентификация
- **Полная документация** на русском языке

---

## 🎉 ГОТОВО К ИСПОЛЬЗОВАНИЮ!

Проект полностью функционален и готов к запуску.

**Начните с регистрации пользователя через Postman!**

---

### 📖 Дополнительная документация:
- **README.md** - Главная документация
- **QUICK_START.md** - Для новичков
- **API_EXAMPLES.md** - Примеры запросов
- **PGADMIN_GUIDE.md** - Работа с БД
- **PROJECT_SUMMARY.md** - Что создано
- **SETUP_INSTRUCTIONS.md** - Решение проблем

---

**Удачи в разработке! 🚀**

*Job Portal - Connecting Students with Opportunities*

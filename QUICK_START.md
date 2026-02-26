# 🚀 Быстрый старт - Job Portal

## Пошаговая инструкция для начинающих

### Шаг 1: Установка необходимого ПО

#### 1.1 Установка Java (JDK 17)
1. Перейдите на https://adoptium.net/
2. Скачайте **Eclipse Temurin JDK 17** для Windows
3. Запустите установщик
4. Убедитесь, что галочка "Set JAVA_HOME" установлена
5. Завершите установку

**Проверка установки:**
```bash
java -version
```
Должно показать: `openjdk version "17.x.x"`

#### 1.2 Установка PostgreSQL
1. Перейдите на https://www.postgresql.org/download/windows/
2. Скачайте установщик PostgreSQL 15 или выше
3. Запустите установщик
4. **Важно:** Запомните пароль, который вы установите для пользователя `postgres`
5. Порт оставьте по умолчанию: `5432`
6. Установите pgAdmin 4 (будет предложено в процессе установки)

#### 1.3 Установка IDE (IntelliJ IDEA)
1. Перейдите на https://www.jetbrains.com/idea/download/
2. Скачайте **Community Edition** (бесплатная версия)
3. Установите и запустите

### Шаг 2: Создание базы данных

1. **Откройте pgAdmin 4**
2. Введите master пароль (который вы установили при установке)
3. В левой панели раскройте **Servers** → **PostgreSQL 15**
4. Введите пароль пользователя postgres
5. Правый клик на **Databases** → **Create** → **Database**
6. В поле **Database** введите: `job_portal`
7. Нажмите **Save**

✅ База данных создана!

### Шаг 3: Настройка проекта

1. **Откройте проект в IntelliJ IDEA**
   - File → Open → Выберите папку `kais`
   - Подождите, пока IDE загрузит все зависимости (может занять несколько минут)

2. **Настройка подключения к БД**
   - Откройте файл `src/main/resources/application.properties`
   - Найдите строки:
   ```properties
   spring.datasource.username=postgres
   spring.datasource.password=postgres
   ```
   - Измените `postgres` на ваш пароль от PostgreSQL

### Шаг 4: Запуск приложения

#### Способ 1: Через IntelliJ IDEA (Рекомендуется)
1. Найдите файл `JobPortalApplication.java` в `src/main/java/com/jobportal/`
2. Откройте его
3. Нажмите зеленую кнопку **Run** ▶️ возле класса или main метода
4. Подождите 20-30 секунд, пока приложение запустится
5. В консоли должно появиться:
   ```
   ====================================
   Mansap Application Started!
   API Base URL: http://localhost:8080/api
   ====================================
   ```

#### Способ 2: Через командную строку
```bash
# Windows (в папке проекта)
.\mvnw.cmd spring-boot:run
```

### Шаг 5: Проверка работы

1. **Откройте браузер**
2. Перейдите по адресу: http://localhost:8080/api/vacancies/list
3. Если видите JSON с пустым массивом - всё работает! 🎉

```json
{
  "content": [],
  "pageable": {...},
  "totalElements": 0
}
```

### Шаг 6: Тестирование API

#### Установка Postman (Опционально, но рекомендуется)
1. Скачайте Postman: https://www.postman.com/downloads/
2. Установите и запустите

#### Тест 1: Регистрация студента

**Через Postman:**
1. Создайте новый Request
2. Выберите метод **POST**
3. URL: `http://localhost:8080/api/auth/register`
4. Вкладка **Body** → **raw** → выберите **JSON**
5. Вставьте:
```json
{
  "email": "student@test.kz",
  "password": "test123",
  "role": "STUDENT",
  "firstName": "Айбек",
  "lastName": "Нурланов",
  "phone": "+77001234567",
  "languagePreference": "ru"
}
```
6. Нажмите **Send**

**Ожидаемый результат:** Код 200, в ответе будет token

**Через curl (командная строка):**
```bash
curl -X POST http://localhost:8080/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"student@test.kz\",\"password\":\"test123\",\"role\":\"STUDENT\",\"firstName\":\"Айбек\",\"lastName\":\"Нурланов\",\"phone\":\"+77001234567\",\"languagePreference\":\"ru\"}"
```

#### Тест 2: Вход в систему

**URL:** `POST http://localhost:8080/api/auth/login`
**Body:**
```json
{
  "email": "student@test.kz",
  "password": "test123"
}
```

**Ответ:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIiwiaWF0I...",
  "type": "Bearer",
  "id": 1,
  "email": "student@test.kz",
  "role": "STUDENT",
  "firstName": "Айбек",
  "lastName": "Нурланов"
}
```

**⚠️ ВАЖНО:** Скопируйте значение `token` - он понадобится для следующих запросов!

#### Тест 3: Получение профиля (требует авторизации)

**URL:** `GET http://localhost:8080/api/users/profile`
**Headers:** 
- Key: `Authorization`
- Value: `Bearer ВАШ_ТОКЕН_СЮДА`

В Postman:
1. Вкладка **Headers**
2. Добавьте: Key: `Authorization`, Value: `Bearer <вставьте_ваш_токен>`
3. Send

#### Тест 4: Регистрация работодателя

**URL:** `POST http://localhost:8080/api/auth/register`
**Body:**
```json
{
  "email": "employer@test.kz",
  "password": "test123",
  "role": "EMPLOYER",
  "firstName": "Сергей",
  "lastName": "Ким",
  "phone": "+77007654321",
  "languagePreference": "ru"
}
```

#### Тест 5: Создание вакансии (от работодателя)

**URL:** `POST http://localhost:8080/api/vacancies`
**Headers:** `Authorization: Bearer <токен_работодателя>`
**Body:**
```json
{
  "titleRu": "Стажер Java разработчик",
  "titleKk": "Java әзірлеуші тәжірибеші",
  "titleEn": "Java Developer Intern",
  "descriptionRu": "Ищем мотивированного студента для стажировки",
  "descriptionKk": "Тәжірибе өту үшін мотивацияланған студентті іздейміз",
  "descriptionEn": "Looking for a motivated student for an internship",
  "type": "INTERNSHIP",
  "location": "Алматы",
  "salaryMin": 100000,
  "salaryMax": 150000,
  "currency": "KZT",
  "requiredSkills": ["Java", "Spring Boot", "Git"],
  "experienceYears": 0,
  "deadline": "2025-12-31"
}
```

#### Тест 6: Просмотр всех вакансий

**URL:** `GET http://localhost:8080/api/vacancies/list`
**Не требует авторизации**

#### Тест 7: Подать заявку на вакансию (от студента)

**URL:** `POST http://localhost:8080/api/applications`
**Headers:** `Authorization: Bearer <токен_студента>`
**Body:**
```json
{
  "vacancyId": 1,
  "coverLetter": "Здравствуйте! Я заинтересован в этой позиции..."
}
```

### Распространенные проблемы и решения

#### ❌ Ошибка: "Port 8080 already in use"
**Решение:** Измените порт в `application.properties`:
```properties
server.port=8081
```

#### ❌ Ошибка: "Could not connect to database"
**Причины:**
1. PostgreSQL не запущен
   - **Решение:** Откройте Services (services.msc) → найдите postgresql → Start
2. Неверный пароль
   - **Решение:** Проверьте пароль в application.properties
3. База данных не создана
   - **Решение:** Создайте БД `job_portal` через pgAdmin

#### ❌ Ошибка: "Invalid JWT token" / "Token expired"
**Решение:** Получите новый токен через `/api/auth/login`

#### ❌ Приложение не запускается: "JAVA_HOME not set"
**Решение:** 
1. Откройте cmd и выполните:
```bash
setx JAVA_HOME "C:\Program Files\Eclipse Adoptium\jdk-17.x.x-hotspot"
```
2. Перезапустите cmd и IDE

#### ❌ Maven не работает
**Решение:** Используйте встроенный Maven Wrapper:
```bash
.\mvnw.cmd clean install
```

### Полезные команды

#### Остановка приложения
- В IntelliJ: Нажмите красную кнопку Stop
- В консоли: `Ctrl + C`

#### Просмотр логов
Логи выводятся в консоль IDE или командной строки

#### Очистка и пересборка проекта
```bash
.\mvnw.cmd clean install
```

#### Проверка статуса PostgreSQL
```bash
# Windows
sc query postgresql-x64-15
```

### Следующие шаги

1. ✅ Изучите API документацию в `README.md`
2. ✅ Протестируйте все endpoints
3. ✅ Попробуйте создать frontend (React/Angular)
4. ✅ Добавьте собственные функции

### Структура ролей

| Роль | Что может делать |
|------|------------------|
| **STUDENT** | Просматривать вакансии, подавать заявки, управлять своим профилем |
| **GRADUATE** | То же что и студент |
| **EMPLOYER** | Создавать вакансии, просматривать заявки, управлять компанией |
| **ADMIN** | Полный доступ ко всем функциям |

### Языки системы

Переключение через:
```json
PUT /api/users/language
{
  "language": "kk"  // ru, kk, en
}
```

### Поддержка

Если что-то не работает:
1. Проверьте консоль на наличие ошибок
2. Убедитесь что PostgreSQL запущен
3. Проверьте что токен актуален
4. Перечитайте инструкцию

---

## 🎉 Поздравляем! Система работает!

Теперь вы можете:
- ✅ Регистрировать пользователей
- ✅ Создавать вакансии
- ✅ Подавать заявки
- ✅ Управлять профилями

**Удачи в разработке! 🚀**

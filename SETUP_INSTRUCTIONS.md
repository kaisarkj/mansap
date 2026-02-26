# 🔧 Инструкции по настройке и запуску

## Возможные проблемы и решения

### Если Maven не собирает проект

#### Решение 1: Запуск через IDE (РЕКОМЕНДУЕТСЯ)

1. **Откройте IntelliJ IDEA**
2. **File → Open** → выберите папку `kais`
3. Подождите, пока IDE загрузит все зависимости (первый раз может занять 5-10 минут)
4. В дереве проекта найдите: `src/main/java/com/jobportal/JobPortalApplication.java`
5. Откройте файл
6. Нажмите **зеленую кнопку Run** ▶️ возле строки `public class JobPortalApplication`

**Преимущества:**
- IDE автоматически скачает все зависимости
- Не нужно настраивать Maven вручную
- Удобная отладка

#### Решение 2: Обновление Maven Wrapper

Если Maven Wrapper не работает:

```bash
# В папке проекта
mvn wrapper:wrapper -Dmaven=3.9.6
```

Затем:
```bash
.\mvnw.cmd clean install
```

#### Решение 3: Использование системного Maven

Если установлен Maven:

```bash
mvn clean install
mvn spring-boot:run
```

#### Решение 4: Проверка Java версии

```bash
java -version
```

Должно быть Java 17 или выше. Если нет:
1. Установите JDK 17 с https://adoptium.net/
2. Установите JAVA_HOME:

```bash
# Windows PowerShell (от администратора)
[System.Environment]::SetEnvironmentVariable("JAVA_HOME", "C:\Program Files\Eclipse Adoptium\jdk-17.x.x-hotspot", "Machine")
```

3. Перезапустите командную строку и IDE

### Если PostgreSQL не подключается

1. **Проверьте что PostgreSQL запущен:**
   - Откройте Services (`services.msc`)
   - Найдите `postgresql-x64-15` (или вашу версию)
   - Status должен быть "Running"
   - Если нет - нажмите Start

2. **Создайте базу данных:**
   ```sql
   -- В pgAdmin или psql
   CREATE DATABASE job_portal;
   ```

3. **Проверьте настройки в application.properties:**
   ```properties
   spring.datasource.url=jdbc:postgresql://localhost:5432/job_portal
   spring.datasource.username=postgres
   spring.datasource.password=ваш_пароль_здесь
   ```

### Если порт 8080 занят

В `src/main/resources/application.properties`:
```properties
server.port=8081
```

---

## ✅ Что было создано

### Полная структура проекта

```
kais/
├── src/
│   ├── main/
│   │   ├── java/com/jobportal/
│   │   │   ├── JobPortalApplication.java          ← ГЛАВНЫЙ ФАЙЛ
│   │   │   ├── config/
│   │   │   │   ├── SecurityConfig.java           (JWT + Spring Security)
│   │   │   │   └── CorsConfig.java               (CORS настройки)
│   │   │   ├── controller/                       (4 контроллера)
│   │   │   │   ├── AuthController.java           (Регистрация/Вход)
│   │   │   │   ├── VacancyController.java        (CRUD вакансий)
│   │   │   │   ├── ApplicationController.java    (Отклики)
│   │   │   │   └── UserController.java           (Профили)
│   │   │   ├── dto/                              (6 DTO классов)
│   │   │   │   ├── LoginRequest.java
│   │   │   │   ├── RegisterRequest.java
│   │   │   │   ├── AuthResponse.java
│   │   │   │   ├── VacancyDTO.java
│   │   │   │   ├── ApplicationDTO.java
│   │   │   │   └── MessageDTO.java
│   │   │   ├── exception/                        (Обработка ошибок)
│   │   │   │   ├── GlobalExceptionHandler.java
│   │   │   │   └── ResourceNotFoundException.java
│   │   │   ├── model/                            (8 моделей БД)
│   │   │   │   ├── User.java
│   │   │   │   ├── StudentProfile.java
│   │   │   │   ├── EmployerProfile.java
│   │   │   │   ├── Vacancy.java
│   │   │   │   ├── Application.java
│   │   │   │   ├── Internship.java
│   │   │   │   ├── Message.java
│   │   │   │   └── Notification.java
│   │   │   ├── repository/                       (6 репозиториев)
│   │   │   │   ├── UserRepository.java
│   │   │   │   ├── StudentProfileRepository.java
│   │   │   │   ├── EmployerProfileRepository.java
│   │   │   │   ├── VacancyRepository.java
│   │   │   │   ├── ApplicationRepository.java
│   │   │   │   └── MessageRepository.java
│   │   │   ├── security/                         (4 security класса)
│   │   │   │   ├── JwtTokenProvider.java
│   │   │   │   ├── JwtAuthenticationFilter.java
│   │   │   │   ├── UserPrincipal.java
│   │   │   │   └── CustomUserDetailsService.java
│   │   │   └── service/                          (4 сервиса)
│   │   │       ├── AuthService.java
│   │   │       ├── UserService.java
│   │   │       ├── VacancyService.java
│   │   │       └── ApplicationService.java
│   │   └── resources/
│   │       ├── application.properties            (Конфигурация)
│   │       ├── schema.sql                        (SQL схема)
│   │       ├── data.sql                          (Тестовые данные)
│   │       ├── messages_ru.properties            (Русский язык)
│   │       ├── messages_kk.properties            (Казахский язык)
│   │       └── messages_en.properties            (Английский язык)
│   └── test/
├── pom.xml                                        (Maven зависимости)
├── README.md                                      (Полная документация)
├── QUICK_START.md                                 (Быстрый старт)
├── API_EXAMPLES.md                                (Примеры API)
├── PGADMIN_GUIDE.md                               (Работа с PostgreSQL)
├── PROJECT_SUMMARY.md                             (Сводка проекта)
├── SETUP_INSTRUCTIONS.md                          (Этот файл)
└── Job_Portal_API.postman_collection.json         (Postman коллекция)
```

### Статистика
- **32 Java класса**
- **25+ REST API endpoints**
- **8 таблиц базы данных**
- **3 языка интерфейса**
- **4 роли пользователей**

---

## 🚀 Рекомендуемый способ запуска

### Через IntelliJ IDEA (ЛУЧШИЙ ВАРИАНТ)

1. **Установите IntelliJ IDEA Community** (бесплатно)
   - https://www.jetbrains.com/idea/download/

2. **Откройте проект**
   - File → Open → выберите папку `kais`
   - Нажмите "Trust Project"

3. **Подождите загрузки зависимостей**
   - В правом нижнем углу будет индикатор загрузки
   - Первый раз может занять 5-10 минут

4. **Настройте базу данных**
   - Создайте БД `job_portal` в pgAdmin
   - Откройте `src/main/resources/application.properties`
   - Измените пароль PostgreSQL

5. **Запустите приложение**
   - Откройте `JobPortalApplication.java`
   - Нажмите зеленую кнопку Run ▶️

6. **Проверьте запуск**
   - В консоли должно появиться:
   ```
   ====================================
   Job Portal Application Started!
   API Base URL: http://localhost:8080/api
   ====================================
   ```

7. **Тестируйте API**
   - Откройте браузер: http://localhost:8080/api/vacancies/list
   - Или используйте Postman

---

## 📋 Чек-лист перед запуском

- [ ] Java 17+ установлена (`java -version`)
- [ ] PostgreSQL установлен и запущен
- [ ] База данных `job_portal` создана
- [ ] Пароль в `application.properties` правильный
- [ ] IntelliJ IDEA установлена
- [ ] Проект открыт в IDE
- [ ] Все зависимости загружены

---

## 🧪 Быстрый тест после запуска

### Тест 1: Проверка доступности API
```bash
curl http://localhost:8080/api/vacancies/list
```

Ожидаемый результат: `{"content":[],...}`

### Тест 2: Регистрация пользователя

**Через Postman:**
1. Импортируйте `Job_Portal_API.postman_collection.json`
2. Запрос: "Register Student"
3. Send

**Через curl:**
```bash
curl -X POST http://localhost:8080/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"test@test.kz\",\"password\":\"test123\",\"role\":\"STUDENT\",\"firstName\":\"Тест\",\"lastName\":\"Тестов\",\"phone\":\"+77001234567\",\"languagePreference\":\"ru\"}"
```

### Тест 3: Просмотр логов

В консоли IDE должны быть SQL запросы и логи Spring Boot.

---

## 📚 Полезные файлы документации

1. **README.md** - Полная документация проекта
2. **QUICK_START.md** - Пошаговая инструкция для новичков
3. **API_EXAMPLES.md** - Примеры всех API запросов
4. **PGADMIN_GUIDE.md** - Работа с PostgreSQL и pgAdmin
5. **PROJECT_SUMMARY.md** - Что создано, статистика

---

## 🐛 Частые ошибки

### "Cannot resolve symbol Spring..."
**Решение:** IDE еще загружает зависимости. Подождите или:
- File → Invalidate Caches → Invalidate and Restart

### "Port 8080 already in use"
**Решение:** Измените порт в `application.properties`:
```properties
server.port=8081
```

### "Table 'users' doesn't exist"
**Решение:** Hibernate создаст таблицы автоматически при первом запуске.
Если нет, выполните `schema.sql` в pgAdmin.

### Ошибки компиляции в IDE
**Решение:**
1. File → Project Structure → Project SDK → выберите JDK 17
2. File → Settings → Build, Execution, Deployment → Compiler → Java Compiler → Target bytecode version: 17
3. Reload Maven Project (правой кнопкой на pom.xml)

---

## 🎯 Следующие шаги

После успешного запуска:

1. ✅ Протестируйте все API endpoints из Postman
2. ✅ Создайте тестовых пользователей (студент, работодатель)
3. ✅ Создайте вакансию от работодателя
4. ✅ Подайте заявку от студента
5. ✅ Проверьте базу данных в pgAdmin
6. ✅ Попробуйте переключить язык
7. ✅ Изучите код для понимания архитектуры

---

## 💡 Рекомендации

### Для разработки
- Используйте IntelliJ IDEA - она лучше всего работает с Spring Boot
- Включите автосохранение: Settings → Appearance & Behavior → System Settings → Save files automatically
- Используйте Lombok plugin (обычно уже установлен)

### Для тестирования
- Postman - для ручного тестирования API
- pgAdmin - для проверки данных в БД
- Browser DevTools - для отладки запросов

### Для production
- Измените `jwt.secret` на случайный длинный ключ
- Используйте environment variables для паролей
- Настройте HTTPS
- Добавьте rate limiting
- Настройте логирование

---

## 📞 Если ничего не помогает

1. Проверьте логи в консоли IDE - там будет описание ошибки
2. Убедитесь что PostgreSQL точно запущен
3. Попробуйте перезапустить IDE
4. Проверьте что все зависимости скачались (Maven → Reload Project)
5. Удалите папку `target` и пересоберите проект

---

## 🎉 Готово!

Проект полностью функционален и содержит:
- ✅ Полный backend на Spring Boot
- ✅ JWT аутентификацию
- ✅ Ролевую систему
- ✅ Многоязычность (RU/KK/EN)
- ✅ CRUD операции
- ✅ Поиск и фильтрацию
- ✅ Документацию
- ✅ Примеры использования

**Удачи в разработке! 🚀**

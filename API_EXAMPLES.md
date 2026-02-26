# 📘 Примеры использования API

## Сценарии использования

### Сценарий 1: Студент ищет стажировку

#### Шаг 1: Регистрация
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "aibek@student.kz",
    "password": "mypass123",
    "role": "STUDENT",
    "firstName": "Айбек",
    "lastName": "Нурланов",
    "phone": "+77001234567",
    "languagePreference": "kk"
  }'
```

**Ответ:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "type": "Bearer",
  "id": 1,
  "email": "aibek@student.kz",
  "role": "STUDENT"
}
```

Сохраните токен!

#### Шаг 2: Заполнение профиля
```bash
curl -X PUT http://localhost:8080/api/users/student-profile \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "university": "Назарбаев Университет",
    "faculty": "Инженерия",
    "specialization": "Computer Science",
    "course": 3,
    "graduationYear": 2026,
    "gpa": 3.85,
    "skills": ["Java", "Python", "Spring Boot", "React"],
    "bio": "Студент 3 курса, интересуюсь backend разработкой"
  }'
```

#### Шаг 3: Поиск вакансий
```bash
# Все вакансии
curl http://localhost:8080/api/vacancies/list

# Поиск по ключевому слову
curl "http://localhost:8080/api/vacancies/search?keyword=java"

# Конкретная вакансия
curl http://localhost:8080/api/vacancies/1
```

#### Шаг 4: Подача заявки
```bash
curl -X POST http://localhost:8080/api/applications \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "vacancyId": 1,
    "coverLetter": "Здравствуйте! Я студент 3 курса Назарбаев Университета. Имею опыт работы с Java и Spring Boot..."
  }'
```

#### Шаг 5: Отслеживание заявок
```bash
curl http://localhost:8080/api/applications/my \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

### Сценарий 2: Компания публикует вакансию

#### Шаг 1: Регистрация работодателя
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "hr@techcompany.kz",
    "password": "company123",
    "role": "EMPLOYER",
    "firstName": "Асель",
    "lastName": "Жумабекова",
    "phone": "+77007654321",
    "languagePreference": "ru"
  }'
```

#### Шаг 2: Обновление профиля компании
```bash
curl -X PUT http://localhost:8080/api/users/employer-profile \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer EMPLOYER_TOKEN" \
  -d '{
    "companyName": "Tech Solutions KZ",
    "companyDescription": "Ведущая IT компания Казахстана, специализирующаяся на разработке корпоративных решений",
    "industry": "Information Technology",
    "companySize": "50-100",
    "website": "https://techsolutions.kz",
    "address": "г. Алматы, ул. Абая 150, БЦ Нурлы Тау"
  }'
```

#### Шаг 3: Создание вакансии на 3 языках
```bash
curl -X POST http://localhost:8080/api/vacancies \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer EMPLOYER_TOKEN" \
  -d '{
    "titleRu": "Junior Java разработчик (Стажировка)",
    "titleKk": "Junior Java әзірлеуші (Тәжірибе)",
    "titleEn": "Junior Java Developer (Internship)",
    "descriptionRu": "Приглашаем студентов и выпускников для прохождения стажировки в нашей компании. В процессе стажировки вы будете работать над реальными проектами под руководством опытных разработчиков, изучите современные технологии и получите ценный практический опыт.",
    "descriptionKk": "Біздің компанияда тәжірибе өту үшін студенттер мен түлектерді шақырамыз. Тәжірибе барысында сіз тәжірибелі әзірлеушілердің жетекшілігімен нақты жобалар бойынша жұмыс істейсіз, заманауи технологияларды үйренесіз және құнды практикалық тәжірибе аласыз.",
    "descriptionEn": "We invite students and graduates for an internship in our company. During the internship, you will work on real projects under the guidance of experienced developers, learn modern technologies and gain valuable practical experience.",
    "type": "INTERNSHIP",
    "location": "Алматы",
    "salaryMin": 100000,
    "salaryMax": 150000,
    "currency": "KZT",
    "requiredSkills": ["Java", "Spring Boot", "Git", "SQL"],
    "experienceYears": 0,
    "deadline": "2025-12-31"
  }'
```

#### Шаг 4: Просмотр откликов
```bash
curl http://localhost:8080/api/applications/vacancy/1 \
  -H "Authorization: Bearer EMPLOYER_TOKEN"
```

#### Шаг 5: Обновление статуса заявки
```bash
# Принять кандидата
curl -X PUT http://localhost:8080/api/applications/1/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer EMPLOYER_TOKEN" \
  -d '{"status": "ACCEPTED"}'

# Отклонить
curl -X PUT http://localhost:8080/api/applications/2/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer EMPLOYER_TOKEN" \
  -d '{"status": "REJECTED"}'
```

---

### Сценарий 3: Многоязычное использование

#### Переключение языка интерфейса
```bash
# Переключить на казахский
curl -X PUT http://localhost:8080/api/users/language \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"language": "kk"}'

# Переключить на английский
curl -X PUT http://localhost:8080/api/users/language \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"language": "en"}'
```

#### Получение вакансии на разных языках
Вакансия содержит поля на всех трех языках:
```json
{
  "id": 1,
  "titleRu": "Java разработчик",
  "titleKk": "Java әзірлеуші",
  "titleEn": "Java Developer",
  "descriptionRu": "Описание на русском...",
  "descriptionKk": "Қазақша сипаттама...",
  "descriptionEn": "Description in English..."
}
```

Frontend выбирает нужный язык на основе настроек пользователя.

---

## Примеры ошибок и их обработка

### Ошибка: Email уже существует
```json
{
  "status": 400,
  "message": "Email already in use",
  "timestamp": "2025-11-04T18:00:00"
}
```

### Ошибка: Неверные учетные данные
```json
{
  "status": 401,
  "message": "Invalid email or password",
  "timestamp": "2025-11-04T18:00:00"
}
```

### Ошибка: Нет доступа
```json
{
  "status": 400,
  "message": "You don't have permission to update this vacancy",
  "timestamp": "2025-11-04T18:00:00"
}
```

### Ошибка валидации
```json
{
  "status": 400,
  "errors": {
    "email": "Invalid email format",
    "password": "Password must be at least 6 characters"
  },
  "timestamp": "2025-11-04T18:00:00"
}
```

---

## Комплексный пример: Полный цикл

```bash
#!/bin/bash

BASE_URL="http://localhost:8080/api"

echo "=== 1. Регистрация студента ==="
STUDENT_RESPONSE=$(curl -s -X POST $BASE_URL/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "student@test.kz",
    "password": "test123",
    "role": "STUDENT",
    "firstName": "Тест",
    "lastName": "Студентов",
    "phone": "+77001111111",
    "languagePreference": "ru"
  }')

STUDENT_TOKEN=$(echo $STUDENT_RESPONSE | jq -r '.token')
echo "Student Token: $STUDENT_TOKEN"

echo "=== 2. Регистрация работодателя ==="
EMPLOYER_RESPONSE=$(curl -s -X POST $BASE_URL/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "employer@test.kz",
    "password": "test123",
    "role": "EMPLOYER",
    "firstName": "Тест",
    "lastName": "Работодателев",
    "phone": "+77002222222",
    "languagePreference": "ru"
  }')

EMPLOYER_TOKEN=$(echo $EMPLOYER_RESPONSE | jq -r '.token')
echo "Employer Token: $EMPLOYER_TOKEN"

echo "=== 3. Создание вакансии ==="
VACANCY_RESPONSE=$(curl -s -X POST $BASE_URL/vacancies \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $EMPLOYER_TOKEN" \
  -d '{
    "titleRu": "Тестовая вакансия",
    "descriptionRu": "Описание тестовой вакансии",
    "type": "INTERNSHIP",
    "location": "Алматы",
    "salaryMin": 100000,
    "requiredSkills": ["Java"]
  }')

VACANCY_ID=$(echo $VACANCY_RESPONSE | jq -r '.id')
echo "Vacancy ID: $VACANCY_ID"

echo "=== 4. Подача заявки студентом ==="
curl -s -X POST $BASE_URL/applications \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $STUDENT_TOKEN" \
  -d "{
    \"vacancyId\": $VACANCY_ID,
    \"coverLetter\": \"Интересуюсь этой позицией\"
  }" | jq

echo "=== 5. Просмотр заявок работодателем ==="
curl -s $BASE_URL/applications/vacancy/$VACANCY_ID \
  -H "Authorization: Bearer $EMPLOYER_TOKEN" | jq

echo "=== Готово! ==="
```

---

## Postman Collection

Импортируйте файл `Job_Portal_API.postman_collection.json` в Postman для быстрого тестирования всех endpoints.

### Настройка переменных в Postman:
1. Откройте Postman
2. Import → выберите файл коллекции
3. В коллекции найдите Variables
4. Установите:
   - `base_url`: `http://localhost:8080/api`
   - `token`: будет автоматически обновляться после логина

---

## Тестирование производительности

### Apache Benchmark
```bash
# Тест GET запросов (список вакансий)
ab -n 1000 -c 10 http://localhost:8080/api/vacancies/list

# Тест POST запросов (требует токен)
ab -n 100 -c 5 -p register.json -T application/json \
  http://localhost:8080/api/auth/register
```

### JMeter
1. Создайте Thread Group
2. Добавьте HTTP Request Sampler
3. Настройте endpoints
4. Запустите тест

---

**Успешного тестирования! 🎯**

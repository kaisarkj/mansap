-- Initial test data for Job Portal
-- This file contains sample data for testing

-- Note: Uncomment the following lines if you want to insert test data
-- Password for all test users: "password123" (BCrypt hash)

-- Insert test users
-- INSERT INTO users (email, password_hash, role, first_name, last_name, phone, language_preference, is_active) VALUES
-- ('admin@jobportal.kz', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'ADMIN', 'Админ', 'Администраторов', '+77011111111', 'ru', true),
-- ('student1@test.kz', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'STUDENT', 'Айбек', 'Нурланов', '+77012222222', 'kk', true),
-- ('student2@test.kz', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'GRADUATE', 'Мария', 'Петрова', '+77013333333', 'ru', true),
-- ('employer1@test.kz', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'EMPLOYER', 'Сергей', 'Ким', '+77014444444', 'en', true),
-- ('employer2@test.kz', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'EMPLOYER', 'Асель', 'Жумабекова', '+77015555555', 'kk', true);

-- Insert student profiles
-- INSERT INTO student_profiles (user_id, university, faculty, specialization, course, graduation_year, gpa, skills, bio) VALUES
-- (2, 'Назарбаев Университет', 'Инженерия и Цифровые технологии', 'Компьютерные науки', 3, 2026, 3.85, ARRAY['Java', 'Python', 'Spring Boot', 'PostgreSQL'], 'Студент 3 курса, увлекаюсь разработкой веб-приложений'),
-- (3, 'КазНУ им. аль-Фараби', 'Механико-математический факультет', 'Информационные системы', 4, 2024, 3.90, ARRAY['JavaScript', 'React', 'Node.js', 'MongoDB'], 'Выпускница, ищу работу full-stack разработчика');

-- Insert employer profiles
-- INSERT INTO employer_profiles (user_id, company_name, company_description, industry, company_size, website, address, is_verified) VALUES
-- (4, 'Tech Solutions KZ', 'Разработка программного обеспечения и IT консалтинг', 'Информационные технологии', '50-100', 'https://techsolutions.kz', 'г. Алматы, ул. Абая 150', true),
-- (5, 'Kazakh Innovations', 'Инновационная компания в сфере FinTech', 'Финансовые технологии', '20-50', 'https://kzinnovations.kz', 'г. Астана, пр. Мәңгілік Ел 55', true);

-- Insert sample vacancies
-- INSERT INTO vacancies (employer_id, title_ru, title_kk, title_en, description_ru, description_kk, description_en, type, location, salary_min, salary_max, currency, required_skills, experience_years, is_active, deadline) VALUES
-- (1, 'Стажер Java разработчик', 'Java әзірлеуші тәжірибеші', 'Java Developer Intern', 
--  'Ищем мотивированного студента для стажировки в отделе разработки. Вы будете работать над реальными проектами под руководством опытных разработчиков.',
--  'Әзірлеу бөлімінде тәжірибе өту үшін мотивацияланған студентті іздейміз. Сіз тәжірибелі әзірлеушілердің жетекшілігімен нақты жобалар бойынша жұмыс істейсіз.',
--  'Looking for a motivated student for an internship in the development department. You will work on real projects under the guidance of experienced developers.',
--  'INTERNSHIP', 'Алматы', 100000, 150000, 'KZT', ARRAY['Java', 'Spring Boot', 'Git'], 0, true, '2025-12-31'),
  
-- (1, 'Full Stack разработчик', 'Full Stack әзірлеуші', 'Full Stack Developer',
--  'Требуется опытный разработчик для работы над корпоративными веб-приложениями. Работа в офисе или удаленно.',
--  'Корпоративтік веб-қосымшалар бойынша жұмыс істеу үшін тәжірибелі әзірлеуші қажет. Кеңседе немесе қашықтықтан жұмыс.',
--  'Experienced developer required to work on corporate web applications. Office or remote work.',
--  'FULL_TIME', 'Алматы/Удаленно', 400000, 700000, 'KZT', ARRAY['Java', 'Spring Boot', 'React', 'PostgreSQL', 'Docker'], 2, true, '2025-11-30'),

-- (2, 'Frontend разработчик', 'Frontend әзірлеуші', 'Frontend Developer',
--  'Растущая FinTech компания ищет frontend разработчика для создания современных веб-интерфейсов.',
--  'Өсіп келе жатқан FinTech компаниясы заманауи веб-интерфейстерді құру үшін frontend әзірлеушісін іздейді.',
--  'Growing FinTech company is looking for a frontend developer to create modern web interfaces.',
--  'FULL_TIME', 'Астана', 350000, 600000, 'KZT', ARRAY['React', 'TypeScript', 'CSS', 'Redux'], 1, true, '2025-12-15'),

-- (2, 'Data Analyst стажер', 'Data Analyst тәжірибеші', 'Data Analyst Intern',
--  'Предлагаем стажировку для студентов, интересующихся анализом данных и машинным обучением.',
--  'Деректерді талдау және машиналық оқытуға қызығушылық танытатын студенттерге тәжірибе ұсынамыз.',
--  'We offer an internship for students interested in data analysis and machine learning.',
--  'INTERNSHIP', 'Астана', 120000, 180000, 'KZT', ARRAY['Python', 'SQL', 'Excel', 'Statistics'], 0, true, '2026-01-31');

-- Insert sample applications
-- INSERT INTO applications (vacancy_id, student_id, cover_letter, status) VALUES
-- (1, 1, 'Здравствуйте! Я студент 3 курса с большим интересом к Java разработке. Хотел бы получить практический опыт в вашей компании.', 'PENDING'),
-- (3, 2, 'Hello! I am a graduate with experience in React and modern frontend technologies. I would love to join your team.', 'REVIEWED'),
-- (4, 1, 'Сәлеметсіз бе! Мен деректерді талдауға қызығушылық танытатын студентпін. Сіздің командаңызда тәжірибе өткізгім келеді.', 'PENDING');

-- Note: To use this test data:
-- 1. Uncomment the INSERT statements above
-- 2. Restart the application
-- 3. Test users will be available with password: "password123"

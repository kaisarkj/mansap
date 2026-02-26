-- Исправляем ограничение NOT NULL для company_name
-- Это позволит работодателям регистрироваться без указания названия компании
-- Они смогут заполнить эту информацию позже в профиле

ALTER TABLE employer_profiles 
ALTER COLUMN company_name DROP NOT NULL;

-- Проверяем изменения
SELECT column_name, is_nullable, data_type 
FROM information_schema.columns 
WHERE table_name = 'employer_profiles' 
AND column_name = 'company_name';

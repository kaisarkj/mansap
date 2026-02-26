# Database Migration Note

## New Columns Added to `applications` Table

The following columns have been added to support employer messages and interview scheduling:

1. **employer_message** (TEXT, nullable)
   - Stores the message from employer to student when accepting or rejecting an application
   
2. **interview_time** (TIMESTAMP, nullable)
   - Stores the scheduled interview date and time when an application is accepted

## Migration

Since the application uses Hibernate with `spring.jpa.hibernate.ddl-auto=update`, these columns will be automatically created when you restart the application.

If you're using a production database with manual migrations, run:

```sql
ALTER TABLE applications 
ADD COLUMN employer_message TEXT,
ADD COLUMN interview_time TIMESTAMP;
```

## Testing the New Features

1. **For Employers:**
   - Log in as an employer
   - Go to Profile page
   - View your vacancies
   - Click "Посмотреть заявки" on a vacancy with applications
   - Click "✅ Принять" to open accept modal with message and interview time fields
   - Click "❌ Отклонить" to open reject modal with message field
   - Click "🗑️ Деактивировать" to deactivate a vacancy

2. **For Students:**
   - Log in as a student
   - Go to Profile page
   - View "Мои заявки" section
   - See employer messages and interview times displayed in accepted/rejected applications

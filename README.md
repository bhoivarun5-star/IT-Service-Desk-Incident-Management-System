# IT Service Desk & Incident Management System

Full-stack boilerplate built with **Angular 21** (standalone components in per-component folders) and **Spring Boot 4** (Java 25, Spring Security, Spring Data JPA, Validation, MySQL).

## Project Structure

- `backend/` — Spring Boot REST API
  - `src/main/java/com/itservicedesk/backend/controller/` — `AuthController`, `HealthController`
  - `src/main/java/com/itservicedesk/backend/service/` — `AuthService`
  - `src/main/java/com/itservicedesk/backend/model/` — `User`, `Role`
  - `src/main/java/com/itservicedesk/backend/dto/` — `RegisterRequest`, `RegisterResponse`, `LoginRequest`, `LoginResponse`, `ApiErrorResponse`
  - `src/main/java/com/itservicedesk/backend/repository/` — `UserRepository`
  - `src/main/java/com/itservicedesk/backend/config/` — `SecurityConfig` (CORS + BCrypt + stateless security)
  - `src/main/java/com/itservicedesk/backend/exception/` — `GlobalExceptionHandler`, custom exceptions
- `frontend/` — Angular SPA (`ng new` standalone + SCSS)
  - `src/app/components/registration/` — Registration screen (`RegistrationComponent`)
  - `src/app/components/login/` — Login screen (`LoginComponent`)
  - `src/app/components/dashboard/` — Service Desk portal boilerplate (`DashboardComponent`)
  - `src/app/services/auth.service.ts` — HTTP client service for `/api/auth/*`
  - `src/app/models/auth.model.ts` — TypeScript request/response interfaces

## Running Locally

### 1. Start the Spring Boot Backend (`http://localhost:8080`)
Set your MySQL password via `DB_PASSWORD` environment variable or a local `backend/application-local.properties` file:
```powershell
cd backend
$env:DB_PASSWORD="your_mysql_password"
.\mvnw.cmd spring-boot:run
```
- Registration endpoint: `POST http://localhost:8080/api/auth/register`
- Options endpoint: `GET http://localhost:8080/api/auth/options`
- Database: MySQL `jdbc:mysql://localhost:3306/service_desk` (table `users`)

### 2. Start the Angular Frontend (`http://localhost:4200`)
```powershell
cd frontend
npm start
```
Open `http://localhost:4200` in your browser.

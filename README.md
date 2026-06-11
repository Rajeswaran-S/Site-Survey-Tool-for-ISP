# Login & Signup System - Run Instructions

## Prerequisites
- **Java** (JDK 17 or higher)
- **Maven** (Apache Maven)
- **Node.js** (LTS version)
- **MySQL Server**

## Step 1: Database Setup
1. Ensure your MySQL server is running.
2. Log in to your MySQL server:
   ```bash
   mysql -u root -p
   ```
3. Create the database:
   ```sql
   CREATE DATABASE login_system_db;
   ```
4. Update Credentials (Optional): If your MySQL username is not `root` or password is not `password`, update `backend/src/main/resources/application.properties`.

## Step 2: Backend Setup (Spring Boot)
1. Open a terminal and navigate to the `backend` folder:
   ```bash
   cd login-system/backend
   ```
2. Run the application using Maven:
   ```bash
   mvn spring-boot:run
   ```
   *Note: If `mvn` is not recognized, please install Maven or use your IDE (VS Code/IntelliJ) to run the `LoginSystemApplication.java` file.*

   The backend will start on **http://localhost:8080**.

## Step 3: Frontend Setup (React)
1. Open a new terminal and navigate to the `frontend` folder:
   ```bash
   cd login-system/frontend
   ```
2. Install dependencies (if you haven't already):
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   The frontend will start on **http://localhost:5173**.

## Step 4: Verify the Application
1. Open your browser and go to `http://localhost:5173`.
2. Click on "Sign Up" to create a new account.
3. Fill in the details and register.
4. Login with the new credentials.
5. You should be redirected to the dashboard.

## troubleshooting
- **Backend Error**: If you see "Port 8080 already in use", check for other running Java processes.
- **Database Error**: Ensure MySQL is running and the credentials in `application.properties` match your setup.
- **Frontend Error**: Ensure Node.js is installed correctly.

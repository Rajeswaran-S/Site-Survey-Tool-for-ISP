# Site Survey Tool for Telecom / Internet Service Providers

A web-based Site Survey Tool developed to help Internet Service Providers (ISPs) efficiently collect, manage, and analyze site survey data before deploying network infrastructure.

The application enables engineers to manage properties, buildings, floor plans, survey checklists, and generate reports for planning internet installations in residential, commercial, and campus environments.

---

## 📌 Project Overview

Before deploying networking equipment such as routers, switches, Wi-Fi access points, or antennas, ISPs need to perform a detailed site survey.

This application helps engineers to:

- Manage survey locations
- Upload floor plans
- Record survey information
- Organize buildings and floors
- Maintain survey checklists
- Generate reports
- Store survey data securely

---

## 🚀 Features

### Authentication
- User Login
- JWT Authentication
- Role-based Access

### Property Management
- Add Property
- Manage Buildings
- Manage Floors
- Manage Spaces

### Floor Plan Management
- Upload Floor Plans (Image/PDF)
- View Floor Plans

### Survey Management
- Create Survey
- Update Survey
- Survey Checklist
- Save Survey Responses

### Reports
- Generate Survey Reports
- View Survey Summary

### User Management
- Admin Dashboard
- User Roles
- Organization Management

---

## 🛠️ Tech Stack

### Frontend
- React.js
- Tailwind CSS
- React Router
- Axios

### Backend
- Spring Boot
- Spring Security
- JWT Authentication
- REST APIs

### Database
- MySQL

### Build Tools
- Maven
- npm

---

## 📂 Project Structure

```
SiteSurveyTool
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── src/
│   ├── pom.xml
│   └── application.properties
│
└── README.md
```

---

## ⚙️ Installation

### 1. Clone Repository

```bash
git clone https://github.com/Rajeswaran-S/Site-Survey-Tool-for-ISP.git
```

---

### 2. Backend Setup

Navigate to backend folder

```bash
cd backend
```

Configure MySQL database in

```
application.properties
```

Example

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/site_survey
spring.datasource.username=root
spring.datasource.password=your_password

spring.jpa.hibernate.ddl-auto=update
```

Run the Spring Boot application

```bash
mvn spring-boot:run
```

Backend runs on

```
http://localhost:8080
```

---

### 3. Frontend Setup

Navigate to frontend

```bash
cd frontend
```

Install dependencies

```bash
npm install
```

Run project

```bash
npm start
```

Frontend runs on

```
http://localhost:3000
```

---

## 🗄️ Database

Database used:

- MySQL

Main entities include:

- Users
- Organizations
- Properties
- Buildings
- Floors
- Spaces
- Surveys
- Checklists
- Survey Responses

---

## 🔐 Authentication

The project uses:

- JWT Access Token
- Spring Security
- Role-Based Authorization

---

## 📡 REST APIs

Some major APIs include:

- User Authentication
- Property Management
- Building Management
- Floor Management
- Survey Management
- Checklist Management
- Report Generation

---

## 📊 Future Enhancements

- GIS Integration
- RF Signal Visualization
- Offline Survey Support
- Mobile Application
- Cloud File Storage
- Real-time Dashboard
- Email Notifications

---
## 👨‍💻 Developed By

**Rajeswaran S**

Bachelor of Technology (Artificial Intelligence and Data Science)

Project: Site Survey Tool for Telecom / Internet Service Providers

---

## 📄 License

This project is developed for educational and academic purposes.

# Alumni Data Management Platform

A full-stack platform for managing alumni records, built with:

- **Frontend:** HTML, CSS, vanilla JavaScript (Chart.js for analytics)
- **Backend (core API):** Java Spring Boot (auth, CRUD, dashboard, admin)
- **Backend (analytics):** Python Flask + pandas + scikit-learn (trends, predictions, CSV reports)
- **Database:** MySQL

---

## 1. Project Structure

```
alumni-platform/
├── database/
│   └── schema.sql                 # MySQL schema + seed data (6 tables)
│
├── backend-java/                  # Spring Boot REST API (port 8080)
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/alumni/
│       │   ├── AlumniPlatformApplication.java
│       │   ├── config/SecurityConfig.java
│       │   ├── security/JwtUtil.java, JwtFilter.java
│       │   ├── model/User.java, Alumni.java, Notification.java
│       │   ├── repository/UserRepository.java, AlumniRepository.java, NotificationRepository.java
│       │   ├── dto/LoginRequest.java, RegisterRequest.java, AlumniDTO.java, AuthResponse.java, ApiResponse.java
│       │   ├── service/AuthService.java, AlumniService.java, DashboardService.java
│       │   └── controller/AuthController.java, AlumniController.java, DashboardController.java, AdminController.java
│       └── resources/application.properties
│
├── backend-python/                # Flask analytics microservice (port 5000)
│   ├── app.py
│   ├── db.py
│   ├── requirements.txt
│   └── services/analytics_service.py
│
├── frontend/                      # Static site (serve with any web server)
│   ├── index.html                 # Login (alumni + admin)
│   ├── register.html              # Alumni registration
│   ├── dashboard.html             # Stats + charts
│   ├── alumni-list.html           # CRUD table, search/filter, add/edit modal
│   ├── admin.html                 # Approvals + CSV export
│   ├── css/style.css
│   ├── css/dark-mode.css
│   └── js/api.js, main.js, auth.js, dashboard.js, alumni.js, admin.js
│
└── docs/
    └── README.md                  # (this file)
```

---

## 2. How the Pieces Fit Together

```
 Browser (HTML/CSS/JS)
        │
        ├── REST calls (JWT bearer) ───────► Spring Boot API :8080
        │                                       │
        │                                       └── MySQL (alumni_db)
        │
        └── REST calls (analytics only) ──► Flask API :5000
                                                │
                                                └── MySQL (alumni_db, read-only queries)
```

- The **Java backend** owns authentication, alumni CRUD, admin approvals, and the raw dashboard summary (counts).
- The **Python service** is consulted for anything data-science flavored: department/batch distributions with pandas, **linear-regression trend prediction**, and CSV report export. It talks to the same MySQL database directly.
- The **frontend** is framework-free static HTML/CSS/JS so it can be opened directly or served by nginx/Apache/any static host.

---

## 3. Database Setup

```bash
mysql -u root -p < database/schema.sql
```

This creates `alumni_db` with:

| Table | Purpose |
|---|---|
| `users` | Login credentials, role (ALUMNI/ADMIN), approval status |
| `alumni` | Full profile: name, register number, department, batch, contact, company, job role, location, photo |
| `admin` | Extra profile info for admin accounts |
| `analytics` | Cached aggregate metrics (optional, written by scheduled jobs) |
| `notifications` | In-app / email notification log |
| `activity_logs` | Audit trail of user actions |

Default seeded accounts:
- **Admin:** `admin@alumni.edu` / `Admin@123`
- **Sample alumnus:** `john.doe@alumni.edu` / `Alumni@123`

> ⚠️ Change the seeded password hashes / rotate credentials before any real deployment.

---

## 4. Running the Java Backend (Spring Boot)

**Requirements:** JDK 17+, Maven 3.9+, MySQL running locally.

```bash
cd backend-java
# 1. Edit src/main/resources/application.properties
#    - spring.datasource.username / password
#    - app.jwt.secret (use a long random string in production)
#    - spring.mail.* (for email notifications)

# 2. Build and run
mvn clean install
mvn spring-boot:run
```

The API will be available at `http://localhost:8080/api`.

Key endpoints:

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Alumni self-registration (status = PENDING) |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/alumni` | List all alumni (auth required) |
| GET | `/api/alumni/search?name=&department=&batchYear=&company=&location=` | Filtered search |
| POST | `/api/alumni` | Create record |
| PUT | `/api/alumni/{id}` | Update record |
| DELETE | `/api/alumni/{id}` | Delete record |
| GET | `/api/dashboard/summary` | Totals, department/batch breakdown, recent activity |
| GET | `/api/admin/pending-registrations` | List pending users (admin only) |
| PUT | `/api/admin/approve/{userId}` | Approve a registration |
| PUT | `/api/admin/reject/{userId}` | Reject a registration |

Auth: send `Authorization: Bearer <token>` on every protected call. `/api/auth/**` is public; `/api/admin/**` requires `ROLE_ADMIN`.

---

## 5. Running the Python Analytics Service (Flask)

**Requirements:** Python 3.10+.

```bash
cd backend-python
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Edit db.py with your MySQL credentials if different from defaults

python app.py
```

Runs at `http://localhost:5000`.

| Endpoint | Description |
|---|---|
| `GET /api/analytics/summary` | Full aggregate report (totals, dept/batch/location/company breakdowns) |
| `GET /api/analytics/department-distribution` | Alumni count per department |
| `GET /api/analytics/batch-distribution` | Alumni count per batch year |
| `GET /api/analytics/top-companies?limit=10` | Most common employers |
| `GET /api/analytics/top-locations?limit=10` | Most common alumni locations |
| `GET /api/analytics/predict-trend?years=3` | Linear-regression forecast of registrations for the next N years |
| `GET /api/analytics/export-report` | Downloads a CSV report of all alumni |

---

## 6. Running the Frontend

No build step needed — it's plain HTML/CSS/JS.

**Quickest option (VS Code):** install the "Live Server" extension, right-click `frontend/index.html` → "Open with Live Server".

**Or with Python's built-in server:**
```bash
cd frontend
python -m http.server 5500
```
Then open `http://localhost:5500`.

> The frontend calls `http://localhost:8080` (Java) and `http://localhost:5000` (Python) directly — update the `API_BASE` / `ANALYTICS_BASE` constants at the top of `js/api.js` if you deploy the backends elsewhere. Make sure `app.cors.allowed-origins` in `application.properties` includes whatever origin/port you serve the frontend from.

---

## 7. Step-by-Step: First Run Checklist

1. `mysql -u root -p < database/schema.sql`
2. Start Spring Boot: `cd backend-java && mvn spring-boot:run`
3. Start Flask: `cd backend-python && python app.py`
4. Serve the frontend (Live Server or `python -m http.server`)
5. Open the frontend URL → log in with `admin@alumni.edu` / `Admin@123`
6. From `register.html`, create a new alumni account → it lands in `admin.html` under **Pending Registrations**
7. Approve it as admin → the new alumnus can now log in and appears on the dashboard/alumni list

---

## 8. Feature Map (what's implemented where)

| Requirement | Where |
|---|---|
| Alumni/Admin login & registration, JWT sessions | `backend-java/security`, `controller/AuthController.java`, `frontend/index.html`, `register.html` |
| Alumni CRUD | `AlumniController.java` + `alumni-list.html` / `alumni.js` (add/edit via modal) |
| Dashboard counts + charts | `DashboardController.java` + `dashboard.html` / `dashboard.js` (Chart.js bar + doughnut) |
| Search & filter (name/department/batch/company/location) | `AlumniRepository.search()` + `alumni-list.html` filters bar |
| Admin approvals, export, stats | `AdminController.java`, `admin.html` / `admin.js`, CSV export via Flask |
| Python trend analysis & predictive insights | `backend-python/services/analytics_service.py` (`batch_trend_prediction` uses scikit-learn `LinearRegression`) |
| Responsive / sidebar / cards / hover / animation / dark mode | `frontend/css/style.css`, `dark-mode.css` (CSS variables + `[data-theme]`) |
| Email notifications | `spring-boot-starter-mail` dependency wired in `pom.xml`; hook a call to `JavaMailSender` inside `AuthService`/`AdminController` where users are approved (left as a clearly-marked extension point since it needs your real SMTP creds) |
| Activity logs | `activity_logs` table in schema; log writes can be added in each service method (extension point) |
| Profile photo upload | `profile_photo` column + `spring.servlet.multipart.*` config ready; wire a `/api/alumni/{id}/photo` multipart endpoint when you're ready to store files (extension point) |

---

## 9. Deployment Steps (production-style)

### Database
- Provision a managed MySQL instance (e.g., AWS RDS / Azure MySQL).
- Run `schema.sql` against it. Rotate the seeded admin password immediately.

### Java backend
```bash
cd backend-java
mvn clean package -DskipTests
java -jar target/alumni-platform-1.0.0.jar \
  --spring.datasource.url=jdbc:mysql://<db-host>:3306/alumni_db \
  --spring.datasource.username=<user> \
  --spring.datasource.password=<pass> \
  --app.jwt.secret=<long-random-secret>
```
Or containerize with a simple Dockerfile (`FROM eclipse-temurin:17-jre`, `COPY target/*.jar app.jar`, `ENTRYPOINT ["java","-jar","/app.jar"]`) and deploy to any container host (ECS, Cloud Run, Azure App Service).

### Python analytics service
```bash
cd backend-python
pip install -r requirements.txt gunicorn
gunicorn -w 2 -b 0.0.0.0:5000 app:app
```
Containerize similarly (`FROM python:3.11-slim`) or deploy to Cloud Run / Elastic Beanstalk.

### Frontend
- Since it's static, deploy to any static host: Netlify, Vercel, S3+CloudFront, GitHub Pages, or an nginx container.
- Before deploying, update `API_BASE` / `ANALYTICS_BASE` in `js/api.js` to your public backend URLs (HTTPS).
- Update `app.cors.allowed-origins` in the Java backend to the deployed frontend origin.

### Reverse proxy (optional, recommended)
Put nginx in front of both backends so the frontend only talks to one HTTPS origin:
```
/api/*            → Spring Boot :8080
/api/analytics/*  → Flask :5000
/                 → static frontend files
```

---

## 10. Notes & Extension Points

- **Passwords** are hashed with BCrypt (Spring Security `PasswordEncoder`) — never store plaintext.
- **JWT** tokens are stateless; there's no server-side session store, so scaling the Java backend horizontally requires no sticky sessions.
- The **modal-based add/edit form** in `alumni-list.html` covers the "alumni-form" requirement without a page navigation — swap it for a dedicated `alumni-form.html` page if you prefer full-page forms.
- `analytics` and `activity_logs` tables are provisioned in the schema but writing to them is intentionally left as a hook (e.g., a scheduled Spring `@Scheduled` job that snapshots stats into `analytics`, or an `ActivityLogService` invoked from each controller) since the exact logging policy is usually project-specific.
- For real profile-photo storage, either save to local disk under `app.upload.dir` and serve via a static resource handler, or swap in S3/Cloud Storage — the `profile_photo` column just stores the resulting URL/path.

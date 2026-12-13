# JGNM – Jama'a Ga Naku Movement Website

**Official Website of Jama'a Ga Naku Movement for APC Nasarawa State 2027 and Beyond**

## 1. About the Project

The JGNM Website is a web-based platform developed for Jama'a Ga Naku Movement (JGNM), a grassroots-oriented movement focused on unity, development, representation, community engagement and political mobilisation in Nasarawa State.

The platform provides information about the movement, showcases its activities, introduces its leadership and provides online membership and group registration services.

## 2. Main Features

### Public Website
- Responsive homepage for desktop, tablet and mobile devices.
- JGNM introduction and organisational information.
- Mission, vision and objectives.
- Chairman/Director General introduction.
- Leadership and organisational information.
- Election countdown displays.
- Automatic photo gallery.
- Election campaign banner showcase.
- Contact section.

### Membership Management
- Individual membership registration.
- Group registration.
- Member login.
- Group login.
- Member dashboard.
- Group dashboard.
- Automatic account creation after successful registration.
- Membership information and account management.

### Registration Features
- Personal information collection.
- Contact information.
- Location information for Nasarawa State.
- Password and password confirmation.
- Show/hide password controls.
- Registration validation.
- Optional identity information fields for individual registration.

## 3. Technologies Used

### Frontend
- HTML5
- CSS3
- JavaScript

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose

### Security and Supporting Tools
- JSON Web Tokens (JWT)
- Password hashing
- Environment variables
- AES-256-GCM encryption for optional identity information

## 4. Project Structure

```text
JGNM-NEW-WEBSITE/
│
├── frontend/
│   ├── assets/
│   │   └── images/
│   │
│   ├── css/
│   │   └── home-new.css
│   │
│   ├── js/
│   │   └── home-new.js
│   │
│   ├── index-new.html
│   ├── member-register.html
│   ├── group-register.html
│   ├── member-login.html
│   └── group-login.html
│
├── backend/
│   ├── config/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── server.js
│   ├── package.json
│   └── .env
│
└── README.md
```

*Note: The structure above shows the main project areas. Additional files and folders may exist as development continues.*

## 5. Installation and Setup

### Requirements
- Node.js
- npm
- MongoDB Atlas account or MongoDB installation.
- A code editor such as Visual Studio Code.

### Step 1: Open the Project

Open the `JGNM-NEW-WEBSITE` folder in Visual Studio Code.

### Step 2: Install Backend Dependencies

Open the terminal and navigate to the backend folder:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

### Step 3: Configure Environment Variables

Create or update the backend `.env` file with the configuration required by the application.

Keep database credentials, authentication secrets and encryption keys private.

Never upload the `.env` file to a public GitHub repository.

### Step 4: Start the Backend

From the backend folder, run:

```bash
npm run dev
```

The backend API runs on port `5000` in the local development environment.

### Step 5: Open the Website

Use Visual Studio Code Live Server to open:

```text
frontend/index-new.html
```

The local website address used during development is:

```text
http://127.0.0.1:5500/frontend/index-new.html
```

## 6. Database

The application uses MongoDB for storing membership and related application information.

MongoDB Atlas can be used as the cloud database provider.

The database connection must be configured through environment variables on the backend.

## 7. Security

The project incorporates security measures including:

- Password hashing.
- JWT-based authentication.
- Environment-based configuration.
- Encryption of optional individual identity information.
- Validation of registration information.

Sensitive credentials and encryption keys must never be exposed in frontend JavaScript or committed to a public repository.

## 8. Design and Branding

The website uses a green and gold visual identity.

- Primary Green: `#07552D`
- Dark Green: `#043D20`
- Gold: `#D6A000`
- Light Gold: `#F4D47A`

The design aims to provide a modern, professional and accessible experience across different screen sizes.

## 9. Development Status

The project is under active development. Features and improvements are added progressively.

## 10. Project Purpose

The JGNM website is intended to serve as an online information, communication and membership platform for Jama'a Ga Naku Movement.

---

**JGNM – Jama'a Ga Naku Movement**

*Unity, Development, Representation and Community Engagement.*

**For APC Nasarawa State 2027 and Beyond.**
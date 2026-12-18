
# AccessAble – Website Accessibility Analyzer

AccessAble is a web-based application that helps identify accessibility issues on websites. Users can enter a website URL and scan it to find accessibility violations, view an accessibility score, and generate a PDF report.

## Features

- Scan websites using a URL.
- Identify accessibility violations.
- Display an overall accessibility score.
- Classify issues by severity.
- Show affected HTML elements.
- View previous scan history.
- Generate downloadable PDF reports.

## Live Demo

Try AccessAble here:

https://website-accessability-xi.vercel.app/

## Technologies Used

### Frontend
- React.js
- JavaScript
- HTML
- CSS
- jsPDF

### Backend
- Python
- Django
- Django REST Framework
- Playwright
- axe-core

## Project Structure

    AccessAble/
    ├── backend/
    │   ├── backend/
    │   ├── scanner/
    │   ├── manage.py
    │   └── requirements.txt
    │
    ├── frontend/
    │   ├── public/
    │   ├── src/
    │   └── package.json
    │
    └── README.md

## How It Works

1. Enter a website URL in the scanner.
2. The frontend sends the URL to the Django backend.
3. Playwright opens the website in a browser.
4. axe-core checks the website for accessibility violations.
5. The backend processes the scan results and calculates an accessibility score.
6. The results are displayed on the dashboard.
7. Users can view scan history and download PDF reports.

## Installation and Setup

### Prerequisites

- Python
- Node.js and npm
- Git

### 1. Clone the Repository

    git clone https://github.com/nandu-1108/Website-Accessability.git

    cd Website-Accessability

### 2. Backend Setup

Open a terminal:

    cd backend

Create a virtual environment:

    python -m venv venv

Activate the virtual environment (Windows):

    venv\Scripts\activate

Install dependencies:

    pip install -r requirements.txt

Install Playwright browser:

    playwright install chromium

Run database migrations:

    python manage.py migrate

Start the Django server:

    python manage.py runserver

Backend runs at:

    http://127.0.0.1:8000/

### 3. Frontend Setup

Open another terminal from the project root:

    cd frontend

Install dependencies:

    npm install

Start the React application:

    npm start

Frontend runs at:

    http://localhost:3000/

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/test/` | Check backend connection |
| POST | `/api/scan/` | Scan a website |
| GET | `/api/history/` | Retrieve scan history |

## Project Purpose

The main purpose of AccessAble is to make website accessibility testing easier by identifying common accessibility issues and presenting the results in a simple dashboard.

It helps developers understand accessibility problems and improve the usability of their websites.

## Deployment Status

- Frontend: Deployed on Vercel.
- Backend: Source code available on GitHub and can be run locally.

**Live Frontend:**

https://website-accessability-xi.vercel.app/

The complete website scanning functionality requires the Django backend to be running and the frontend to be configured to communicate with it.

## Future Improvements

- Add more accessibility testing features.
- Improve scan performance.
- Provide suggestions for fixing detected issues.
- Add user authentication.
- Improve accessibility score analysis.

## Note

AccessAble currently uses axe-core for automated accessibility testing. It identifies common accessibility violations, but automated testing alone cannot guarantee complete WCAG compliance.

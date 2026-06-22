# BigQuery Release Pulse 🌌

**BigQuery Release Pulse** is a premium, interactive web application built with **Python Flask** and **Vanilla HTML/CSS/JS**. It parses Google Cloud's official BigQuery release notes Atom feed, categorizes individual updates, and allows users to search, filter, and easily tweet about specific changes.

---

## 🚀 Key Features

*   **Granular Update Splitting**: Automatically parses daily release notes, dividing them by `<h3>` tags (e.g., Features, Announcements, Issues, Deprecations) into individual cards.
*   **Aesthetic UI/UX**: Designed with a high-fidelity glassmorphism dark-theme layout, glowing backdrop gradients, customized badges, and hover animations.
*   **Real-time Search & Filter**: Dynamically filter release notes on-the-fly by typing keywords or clicking specific category tabs.
*   **Interactive Tweet Composer**: Automatically drafts customized tweets for any selected update, tracks the 280-character limit, highlights warnings, and links directly to Twitter/X Web Intents.
*   **Asynchronous Synchronization**: Fast, ajax-based sync button with spinning micro-animations to retrieve feed updates without refreshing the browser page.

---

## 🛠️ Tech Stack

*   **Backend**: Python, Flask, requests, BeautifulSoup4
*   **Frontend**: Plain HTML5, Vanilla CSS3 (Custom properties, grid, flexbox, backdrop blur), Vanilla ES6 JavaScript
*   **APIs**: Google Cloud BigQuery Release Notes RSS/Atom Feed, Twitter/X Web Intent API

---

## 📂 Project Directory Structure

```text
bigquery-releases/
│
├── app.py                # Flask server entry point & XML parser
├── requirements.txt      # Python dependencies
├── README.md             # Project documentation (this file)
├── .gitignore            # Git exclusion rules
│
├── templates/
│   └── index.html        # Main web app HTML layout
│
└── static/
    ├── css/
    │   └── style.css     # Premium custom CSS styling
    └── js/
        └── app.js        # Core frontend client scripting
```

---

## 🖥️ Setup & Operations

### 1. Prerequisites
Ensure you have **Python 3.8+** installed on your system.

### 2. Installation
Open your terminal in the project directory (`C:\Users\ASUS\bigquery-releases`) and run:
```bash
pip install -r requirements.txt
```

### 3. Run the Application
Start the Flask development server:
```bash
python app.py
```

By default, the server will start on [http://localhost:5000](http://localhost:5000). Open this link in your web browser to access the app.

---

## 📈 Request-Response Workflow

1.  **Request**: Clicking the **Refresh** button calls the client-side `fetchReleases()` which makes a GET request to `/api/releases`.
2.  **Fetch & Parse**: The Flask server contacts Google's Atom feed, parses it, and uses BeautifulSoup to isolate discrete updates.
3.  **JSON Payload**: The server returns categorized updates back to the browser.
4.  **Render**: JavaScript updates the DOM, renders the list, and binds click events to the Tweet Composer.

---
*Created with Google Antigravity.*

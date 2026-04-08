# Flashcard Learning App

## Overview

This project is a full-stack web application designed to help users create, manage, and study flashcards.

The application allows users to:

* Create flashcards with questions and answers
* Organise flashcards into decks/topics
* Study flashcards by revealing answers
* Mark flashcards as studied
* Filter and search flashcards dynamically

The system follows a **client-server architecture**, where a Node.js backend communicates with a MongoDB database and serves a dynamic frontend.

---

## Technologies Used

### Frontend

* HTML
* CSS
* JavaScript (Vanilla)

### Backend

* Node.js
* Express.js

### Database

* MongoDB Atlas (Cloud Database)
* Mongoose (ODM)

---

## Features

### Core Features

* Create, read, update, and delete (CRUD) flashcards
* Store flashcards in a cloud database (MongoDB Atlas)
* Dynamic UI updates without page reloads

### Advanced Features

* Click-to-reveal flashcard answers
* Mark flashcards as studied (study mode)
* Reset study session
* Search functionality (question, answer, deck)
* Filter by:

  * Deck / Topic
  * Difficulty (Easy, Medium, Hard)
* Real-time statistics:

  * Total cards
  * Studied cards
  * Remaining cards
* Responsive UI design

---

## System Architecture

The application follows a full-stack architecture:

* **Frontend** interacts with the user and sends HTTP requests
* **Backend (Express API)** handles logic and routes
* **MongoDB Atlas** stores flashcard data

Data flow:

```
Frontend → API (Express) → MongoDB → API → Frontend
```

---

## 🚀 How to Run the Application

### 1. Install dependencies

```bash
npm install
```

### 2. Create environment file

Create a `.env` file in the root directory:

```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
```

---

### 3. Start the server

```bash
npm run dev
```

---

### 4. Open the application

```text
http://localhost:5000
```

---

## Database

The application uses **MongoDB Atlas**, a cloud-hosted NoSQL database.

Each flashcard document includes:

* question (String)
* answer (String)
* deck (String)
* difficulty (Easy / Medium / Hard)
* studied (Boolean)
* timestamps

A sample dataset is included:

```text
flashcards.json
```

---

## Security Considerations

* Database credentials are stored in `.env`
* `.env` is excluded using `.gitignore`
* Sensitive information is not exposed in the repository

---

## Future Improvements

* User authentication (login/signup)
* Multiple user accounts
* Spaced repetition algorithm
* Flashcard flipping animations
* Deployment (e.g., Render, Vercel, or Railway)

---

## Author

William Connors

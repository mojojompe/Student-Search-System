# Student Search System

A mini full-stack student lookup system using Node.js, Express, and React (Vite).

## Features
- **Backend**: Parses Excel files (`Software Engineering`, `Information Technology`, `Cybersecurity`) and serves a search API.
- **Frontend**: Modern React UI with glassmorphism design to search for students by Matric Number.
- **Data Source**: Excel files in the project root.

## Prerequisites
- Node.js (v14 or higher)
- npm

## Setup & Run

### 1. Backend
1. Open a terminal.
2. Navigate to the backend folder:
   ```bash
   cd backend
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the server:
   ```bash
   node index.js
   ```
   The server will start at `http://localhost:3000`.

### 2. Frontend
1. Open a new terminal.
2. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
   Address will be shown (usually `http://localhost:5173`).

## Usage
1. Open the frontend URL in your browser.
2. Enter a Matric Number (e.g., from the Excel files).
3. Click "Search" or press Enter.
4. View the student details.

## Project Structure
- **/backend**: Server logic and Excel parsing.
- **/frontend**: React application source code.
- **/*.xlsx**: Student record data.

## Technologies
- **Backend**: Express, xlsx
- **Frontend**: React, TypeScript, Vite, Vanilla CSS, Framer Motion, Axios

# Book Recommendation System

A full-stack book recommendation system built with Node.js (Express) frontend and Python (Flask) backend. The system provides book suggestions based on user preferences and collaborative filtering algorithms.

## Features

- **Book Search**: Real-time book title suggestions
- **Popular Books**: Display top-rated books based on user ratings
- **Personalized Recommendations**: Get book recommendations based on a selected book
- **Responsive Web Interface**: Clean and user-friendly web interface

## Tech Stack

### Frontend
- Node.js with Express.js
- EJS templating engine
- JavaScript (ES6+)
- CSS3

### Backend
- Python with Flask
- Pandas for data manipulation
- Scikit-learn for cosine similarity calculations
- CORS enabled for cross-origin requests

### Data
- Books dataset with ISBN, titles, authors, publication years, and image URLs
- User ratings dataset
- User demographic information

## Project Structure

```
book-recommendation-system/
├── main.py              # Python Flask backend
├── server.js            # Node.js Express frontend
├── package.json         # Node.js dependencies
├── package-lock.json    # Node.js lock file
├── Books.csv           # Book metadata
├── Ratings.csv         # User ratings data
├── Users.csv          # User demographic data
├── image.png          # Project image
├── public/
│   ├── style.css      # Stylesheet
│   └── script.js      # Frontend JavaScript
├── views/
│   └── index.ejs      # Main template
└── README.md          # This file
```

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- Python 3.7+
- pip (Python package manager)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd book-recommendation-system
   ```

2. **Install Node.js dependencies**
   ```bash
   npm install
   ```

3. **Install Python dependencies**
   ```bash
   pip install flask flask-cors pandas scikit-learn
   ```

### Running the Application

1. **Start the Python backend server**
   ```bash
   python main.py
   ```
   The Flask server will run on http://localhost:5000

2. **Start the Node.js frontend server**
   ```bash
   npm start
   ```
   The Express server will run on http://localhost:3000

3. **Open your browser and navigate to http://localhost:3000**

## API Endpoints

### Backend (Flask - Port 5000)
- `GET /search-books?q=<query>` - Get book suggestions
- `GET /popular-books` - Get popular books
- `POST /recommend` - Get book recommendations
- `GET /health-check` - Health check endpoint

### Frontend (Express - Port 3000)
- `GET /` - Main application page
- `GET /api/search-books` - Proxy to backend search
- `GET /api/popular-books` - Proxy to backend popular books
- `POST /api/recommend` - Proxy to backend recommendations

## How It Works

1. The system loads book, rating, and user data from CSV files
2. It preprocesses the data to identify common books and calculate popularity
3. Uses cosine similarity to find books similar to user selections
4. Provides recommendations based on collaborative filtering

## Data Sources

The system uses sample book data including:
- Book titles, authors, publication information
- User ratings and reviews
- User demographic information

## Contributing

Feel free to submit issues and enhancement requests!

## License

This project is licensed under the ISC License.

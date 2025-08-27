document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('book-search');
  const searchBtn = document.getElementById('search-btn');
  const suggestionsContainer = document.getElementById('suggestions-container');
  const recommendationsContainer = document.getElementById('recommendations-container');
  const recommendations = document.getElementById('recommendations');
  const selectedBook = document.getElementById('selected-book');
  const selectedBookTitle = document.getElementById('selected-book-title');
  const loading = document.getElementById('loading');
  const errorMessage = document.getElementById('error-message');
  const numRecommendationsSelect = document.getElementById('num-recommendations');
  const popularBooksContainer = document.getElementById('popular-books-container');
  const popularBooksGrid = document.getElementById('popular-books');

  let debounceTimer;
  const DEBOUNCE_DELAY = 300; // milliseconds

  // Load popular books when page loads
  loadPopularBooks();

  // Event listener for input changes (autocomplete)
  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.trim();
    
    // Clear previous timer
    clearTimeout(debounceTimer);
    
    if (query.length < 2) {
      suggestionsContainer.classList.add('hidden');
      return;
    }
    
    // Set a new timer to fetch suggestions
    debounceTimer = setTimeout(() => {
      fetchSuggestions(query);
    }, DEBOUNCE_DELAY);
  });

  // Event listener for search button click
  searchBtn.addEventListener('click', () => {
    const query = searchInput.value.trim();
    if (query) {
      getRecommendations(query);
    }
  });

  // Event listener for Enter key in search input
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const query = searchInput.value.trim();
      if (query) {
        getRecommendations(query);
      }
    }
  });

  // Event delegation for suggestion clicks
  suggestionsContainer.addEventListener('click', (e) => {
    if (e.target.classList.contains('suggestion')) {
      const bookTitle = e.target.textContent;
      searchInput.value = bookTitle;
      suggestionsContainer.classList.add('hidden');
      getRecommendations(bookTitle);
    }
  });

  // Load popular books from API
  async function loadPopularBooks() {
    try {
      // Show loading spinner
      loading.classList.remove('hidden');
      
      const response = await fetch('/api/popular-books');
      const data = await response.json();
      
      // Hide loading spinner
      loading.classList.add('hidden');
      
      if (data.popular_books && data.popular_books.length > 0) {
        displayPopularBooks(data.popular_books);
      }
    } catch (error) {
      console.error('Error fetching popular books:', error);
      loading.classList.add('hidden');
    }
  }

  // Display popular books
  function displayPopularBooks(books) {
    popularBooksGrid.innerHTML = '';
    
    books.forEach(book => {
      const bookCard = createBookCard(book);
      
      // Add click event listener to each popular book card
      bookCard.addEventListener('click', () => {
        getRecommendations(book.title);
      });
      
      // Add cursor pointer style to indicate the book is clickable
      bookCard.classList.add('clickable');
      
      popularBooksGrid.appendChild(bookCard);
    });
    
    popularBooksContainer.classList.remove('hidden');
  }

  // Fetch autocomplete suggestions
  async function fetchSuggestions(query) {
    try {
      const response = await fetch(`/api/search-books?q=${encodeURIComponent(query)}`);
      const data = await response.json();
      
      if (data.suggestions && data.suggestions.length > 0) {
        displaySuggestions(data.suggestions);
      } else {
        suggestionsContainer.classList.add('hidden');
      }
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      suggestionsContainer.classList.add('hidden');
    }
  }

  // Display autocomplete suggestions
  function displaySuggestions(suggestions) {
    suggestionsContainer.innerHTML = '';
    
    suggestions.forEach(suggestion => {
      const suggestionElement = document.createElement('div');
      suggestionElement.classList.add('suggestion');
      suggestionElement.textContent = suggestion;
      suggestionsContainer.appendChild(suggestionElement);
    });
    
    suggestionsContainer.classList.remove('hidden');
  }

  // Get book recommendations
  async function getRecommendations(bookTitle) {
    // Clear previous results
    recommendations.innerHTML = '';
    recommendationsContainer.classList.add('hidden');
    errorMessage.classList.add('hidden');
    
    // Show loading spinner
    loading.classList.remove('hidden');
    
    try {
      // Get the number of recommendations from select element
      const numRecommendations = parseInt(numRecommendationsSelect.value);
      
      const response = await fetch('/api/recommend', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          bookTitle, 
          numRecommendations 
        })
      });
      
      const data = await response.json();
      
      // Hide loading spinner
      loading.classList.add('hidden');
      
      if (data.error) {
        displayError(data.error);
        return;
      }
      
      if (data.recommendations && data.recommendations.length > 0) {
        displayRecommendations(bookTitle, data.recommendations);
      } else {
        displayError('No recommendations found for this book.');
      }
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      loading.classList.add('hidden');
      displayError('Failed to fetch recommendations. Please try again.');
    }
  }

  // Display recommendations
  function displayRecommendations(bookTitle, recommendationsList) {
    // Show selected book
    selectedBookTitle.textContent = bookTitle;
    selectedBook.classList.remove('hidden');
    
    // Clear and populate recommendations
    recommendations.innerHTML = '';
    
    recommendationsList.forEach(book => {
      const bookCard = createBookCard(book);
      recommendations.appendChild(bookCard);
    });
    
    recommendationsContainer.classList.remove('hidden');
    
    // Scroll to recommendations
    recommendationsContainer.scrollIntoView({ behavior: 'smooth' });
  }

  // Create a book card element
  function createBookCard(book) {
    const bookCard = document.createElement('div');
    bookCard.classList.add('book-card');
    
    const imageContainer = document.createElement('div');
    imageContainer.classList.add('book-image');
    
    const img = document.createElement('img');
    img.src = book.image;
    img.alt = book.title;
    img.onerror = () => {
      img.src = 'https://placehold.co/150x200/e6e6e6/999999?text=No+Cover';
    };
    
    imageContainer.appendChild(img);
    
    const bookInfo = document.createElement('div');
    bookInfo.classList.add('book-info');
    
    const title = document.createElement('h3');
    title.textContent = book.title;
    title.title = book.title; // Add tooltip for long titles
    
    const rating = document.createElement('div');
    rating.classList.add('book-rating');
    
    const stars = document.createElement('span');
    stars.classList.add('stars');
    const ratingValue = Math.round(book.rating * 2) / 2; // Round to nearest 0.5
    
    // Create star rating display
    for (let i = 1; i <= 5; i++) {
      const star = document.createElement('i');
      if (i <= ratingValue) {
        star.className = 'fas fa-star';
      } else if (i - 0.5 === ratingValue) {
        star.className = 'fas fa-star-half-alt';
      } else {
        star.className = 'far fa-star';
      }
      stars.appendChild(star);
    }
    
    const ratingText = document.createElement('span');
    // Make sure the displayed rating never exceeds 9.5
    const displayRating = Math.min(book.rating * 2, 9.5);
    ratingText.textContent = ` ${displayRating.toFixed(1)}/10`;
    
    rating.appendChild(stars);
    rating.appendChild(ratingText);
    
    bookInfo.appendChild(title);
    bookInfo.appendChild(rating);
    
    bookCard.appendChild(imageContainer);
    bookCard.appendChild(bookInfo);
    
    return bookCard;
  }

  // Display error message
  function displayError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
    selectedBook.classList.add('hidden');
    recommendationsContainer.classList.add('hidden');
  }

  // Close suggestions when clicking outside
  document.addEventListener('click', (e) => {
    if (e.target !== searchInput && e.target !== suggestionsContainer) {
      suggestionsContainer.classList.add('hidden');
    }
  });
});
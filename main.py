from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity

app = Flask(__name__)
CORS(app)

# Load datasets
books = pd.read_csv("Books.csv", dtype={"ISBN": str, "Book-Title": str, "Book-Author": str, "Year-Of-Publication": str, "Publisher": str, "Image-URL-S": str, "Image-URL-M": str, "Image-URL-L": str})
ratings = pd.read_csv("Ratings.csv", dtype={"User-ID": int, "ISBN": str, "Book-Rating": int})
users = pd.read_csv("Users.csv", on_bad_lines="skip", engine="python", dtype={"User-ID": int, "Location": str, "Age": float})

df = pd.merge(ratings, books, on="ISBN")

# Identify common books
rating_count = df["Book-Title"].value_counts().reset_index()
rating_count.columns = ["Book-Title", "Count"]
rare_books = rating_count[rating_count["Count"] <= 200]["Book-Title"].tolist()
popular_books = rating_count[rating_count["Count"] > 1000]["Book-Title"].tolist()
common_books = df[~df["Book-Title"].isin(rare_books + popular_books)]

def get_book_suggestions(query):
    query = query.strip().lower()
    suggestions = common_books["Book-Title"].drop_duplicates()
    suggestions = suggestions[suggestions.str.lower().str.startswith(query, na=False)]
    return {"suggestions": suggestions[:10].tolist()}

def get_top_popular_books():
    # Get top 10 popular books based on rating count
    top_books = rating_count.head(11)
    top_books_titles = top_books["Book-Title"].tolist()

    if "Wild Animus" in top_books_titles:
        top_books_titles.remove("Wild Animus")
    
    result = []
    for title in top_books_titles:
        book_data = df[df["Book-Title"] == title]
        avg_rating = round(book_data["Book-Rating"].mean(), 1)
       
        # Get image URL, using fallback if not available
        image_url = book_data[["Image-URL-L", "Image-URL-M", "Image-URL-S"]].bfill(axis=1).iloc[0, 0]
        if pd.isna(image_url):
            image_url = "https://placehold.co/150"
            
        result.append({
            "title": title,
            "image": image_url,
            "rating": avg_rating
        })

    result = sorted(result, key=lambda x: x["rating"], reverse=True)    
    return {"popular_books": result}

def item_based(bookTitle, num_recommendations=5):
    bookTitle = bookTitle.strip()
    df_copy = df.copy()
    df_copy.columns = df_copy.columns.str.strip()

    if bookTitle not in common_books["Book-Title"].tolist():
        return {"error": "Book not found"}

    common_books_pivot = common_books.pivot_table(index="User-ID", columns="Book-Title", values="Book-Rating", fill_value=0)
    common_books_pivot = common_books_pivot.subtract(common_books_pivot.mean(axis=1), axis=0)

    if bookTitle not in common_books_pivot.columns:
        return {"error": "No ratings available for this book"}

    similarity_matrix = cosine_similarity(common_books_pivot.T)
    similarity_df = pd.DataFrame(similarity_matrix, index=common_books_pivot.columns, columns=common_books_pivot.columns)

    recommendations = similarity_df[bookTitle].sort_values(ascending=False).reset_index()
    recommendations.columns = ["Book-Title", "Similarity"]
    recommendations = recommendations[recommendations["Book-Title"] != bookTitle][:num_recommendations]

    result = []
    for _, row in recommendations.iterrows():
        book = row["Book-Title"]
        image_url = df_copy.loc[df_copy["Book-Title"] == book, ["Image-URL-L", "Image-URL-M", "Image-URL-S"]].bfill(axis=1).iloc[:, 0].values
        image_url = image_url[0] if len(image_url) > 0 and pd.notna(image_url[0]) else "https://placehold.co/150"

        result.append({
            "title": book,
            "image": image_url,
            "rating": round(df_copy[df_copy["Book-Title"] == book]["Book-Rating"].mean(), 1)
        })

    return {"recommendations": result}

@app.route("/search-books", methods=["GET"])
def search_books():
    query = request.args.get("q", "").strip()
    if not query:
        return jsonify({"suggestions": []})
    
    suggestions = get_book_suggestions(query)
    return jsonify(suggestions)

@app.route("/popular-books", methods=["GET"])
def popular_books():
    return jsonify(get_top_popular_books())

@app.route("/recommend", methods=["POST"])
def recommend():
    data = request.get_json()
    book_title = data.get("bookTitle", "").strip()
    num_recommendations = data.get("numRecommendations", 5)
    
    # Validate number of recommendations
    try:
        num_recommendations = int(num_recommendations)
        num_recommendations = max(1, min(15, num_recommendations))  # Limit between 1 and 15
    except:
        num_recommendations = 5  # Default if invalid
    
    if not book_title:
        return jsonify({"error": "Please provide a book title"}), 400
    
    recommendations = item_based(book_title, num_recommendations)
    return jsonify(recommendations)

@app.route("/health-check", methods=["GET"])
def health_check():
    return jsonify({"status": "ok"})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

# =====================
# MOVIES DATA
# =====================
movies = [
    {
        "id": 0, "title": "Interstellar", "year": 2014, "rating": 8.7,
        "genre": "Sci-Fi", "mood": "Mind-Trip",
        "director": "Christopher Nolan", "cast": "Matthew McConaughey, Anne Hathaway",
        "desc": "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
        "poster_bg": "#0d1525", "poster_color": "#7aadea", "poster_text": "INTER\nSTELLAR"
    },
    {
        "id": 1, "title": "The Dark Knight", "year": 2008, "rating": 9.0,
        "genre": "Action", "mood": "Pumped",
        "director": "Christopher Nolan", "cast": "Christian Bale, Heath Ledger",
        "desc": "When the menace known as the Joker wreaks havoc on Gotham City, Batman must confront one of the greatest psychological tests.",
        "poster_bg": "#150d05", "poster_color": "#e09040", "poster_text": "THE\nDARK\nKNIGHT"
    },
    {
        "id": 2, "title": "Parasite", "year": 2019, "rating": 8.6,
        "genre": "Thriller", "mood": "Tense",
        "director": "Bong Joon-ho", "cast": "Song Kang-ho, Lee Sun-kyun",
        "desc": "Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.",
        "poster_bg": "#0f1505", "poster_color": "#80b040", "poster_text": "PARA\nSITE"
    },
    {
        "id": 3, "title": "Get Out", "year": 2017, "rating": 7.7,
        "genre": "Horror", "mood": "Tense",
        "director": "Jordan Peele", "cast": "Daniel Kaluuya, Allison Williams",
        "desc": "A young African-American visits his white girlfriend's parents for the weekend, where his uneasiness grows into a nightmare.",
        "poster_bg": "#150505", "poster_color": "#d05050", "poster_text": "GET\nOUT"
    },
    {
        "id": 4, "title": "The Grand Budapest Hotel", "year": 2014, "rating": 8.1,
        "genre": "Comedy", "mood": "Cheerful",
        "director": "Wes Anderson", "cast": "Ralph Fiennes, Tony Revolori",
        "desc": "A writer encounters the owner of an aging European hotel between the wars, who tells him of his early years serving as a lobby boy.",
        "poster_bg": "#1a0e18", "poster_color": "#c080b8", "poster_text": "GRAND\nBUDA\nPEST"
    },
    {
        "id": 5, "title": "Her", "year": 2013, "rating": 8.0,
        "genre": "Romance", "mood": "Emotional",
        "director": "Spike Jonze", "cast": "Joaquin Phoenix, Scarlett Johansson",
        "desc": "In a near future, a lonely writer develops an unlikely relationship with an operating system designed to meet his every need.",
        "poster_bg": "#1a0a0a", "poster_color": "#e08070", "poster_text": "HER"
    },
    {
        "id": 6, "title": "Arrival", "year": 2016, "rating": 7.9,
        "genre": "Sci-Fi", "mood": "Mind-Trip",
        "director": "Denis Villeneuve", "cast": "Amy Adams, Jeremy Renner",
        "desc": "A linguist works with the military to communicate with alien lifeforms after twelve mysterious spacecraft appear around the world.",
        "poster_bg": "#081218", "poster_color": "#50a0c0", "poster_text": "ARRI\nVAL"
    },
    {
        "id": 7, "title": "Whiplash", "year": 2014, "rating": 8.5,
        "genre": "Drama", "mood": "Pumped",
        "director": "Damien Chazelle", "cast": "Miles Teller, J.K. Simmons",
        "desc": "A promising young drummer enrolls at a cut-throat music conservatory where his dreams are mentored by an abusive instructor.",
        "poster_bg": "#120808", "poster_color": "#c07060", "poster_text": "WHIP\nLASH"
    },
    {
        "id": 8, "title": "Mad Max: Fury Road", "year": 2015, "rating": 8.1,
        "genre": "Action", "mood": "Pumped",
        "director": "George Miller", "cast": "Tom Hardy, Charlize Theron",
        "desc": "In a post-apocalyptic wasteland, a woman rebels against a tyrannical ruler in search for her homeland.",
        "poster_bg": "#1a1005", "poster_color": "#d09040", "poster_text": "MAD\nMAX"
    },
    {
        "id": 9, "title": "Knives Out", "year": 2019, "rating": 7.9,
        "genre": "Thriller", "mood": "Cheerful",
        "director": "Rian Johnson", "cast": "Daniel Craig, Ana de Armas",
        "desc": "A detective investigates the death of a patriarch of an eccentric, combative family.",
        "poster_bg": "#0d1008", "poster_color": "#80a060", "poster_text": "KNIVES\nOUT"
    },
    {
        "id": 10, "title": "The Lighthouse", "year": 2019, "rating": 7.5,
        "genre": "Horror", "mood": "Tense",
        "director": "Robert Eggers", "cast": "Robert Pattinson, Willem Dafoe",
        "desc": "Two lighthouse keepers try to maintain their sanity while living on a remote and mysterious New England island in the 1890s.",
        "poster_bg": "#0a0a12", "poster_color": "#8888b8", "poster_text": "THE\nLIGHT\nHOUSE"
    },
    {
        "id": 11, "title": "Marriage Story", "year": 2019, "rating": 7.9,
        "genre": "Drama", "mood": "Emotional",
        "director": "Noah Baumbach", "cast": "Adam Driver, Scarlett Johansson",
        "desc": "A stage director and his actor wife struggle through a grueling, coast-to-coast divorce that pushes them to their personal extremes.",
        "poster_bg": "#100810", "poster_color": "#b080a8", "poster_text": "MARR\nIAGE\nSTORY"
    }
]


# =====================
# ROUTES
# =====================

# Home page
@app.route('/')
def index():
    return render_template('index.html', movies=movies)


# API — Get all movies (with optional genre/mood/search filter)
@app.route('/api/movies')
def get_movies():
    genre  = request.args.get('genre', 'All')
    mood   = request.args.get('mood', '')
    search = request.args.get('search', '').lower()
    sort   = request.args.get('sort', 'default')

    result = movies[:]

    if genre and genre != 'All':
        result = [m for m in result if m['genre'] == genre]

    if mood:
        result = [m for m in result if m['mood'] == mood]

    if search:
        result = [m for m in result if
                  search in m['title'].lower() or
                  search in m['director'].lower() or
                  search in m['cast'].lower() or
                  search in m['genre'].lower()]

    if sort == 'rating':
        result.sort(key=lambda m: m['rating'], reverse=True)
    elif sort == 'year':
        result.sort(key=lambda m: m['year'], reverse=True)
    elif sort == 'title':
        result.sort(key=lambda m: m['title'])

    return jsonify(result)


# API — Get single movie by ID
@app.route('/api/movies/<int:movie_id>')
def get_movie(movie_id):
    movie = next((m for m in movies if m['id'] == movie_id), None)
    if movie:
        return jsonify(movie)
    return jsonify({'error': 'Movie not found'}), 404


# =====================
# RUN
# =====================
if __name__ == '__main__':
    app.run(debug=True)

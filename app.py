
from flask import (
    Flask,
    render_template,
    request,
    redirect,
    url_for,
    session
)
import sqlite3
import os

from flask import jsonify
from flask_socketio import SocketIO

app = Flask(__name__)

app.config["SECRET_KEY"] = "9fK7vP2xL8mQ4zR6wN3cY5hJ1aB0dE7uT6sG9kX2pV8mF4qZ"

socketio = SocketIO(
    app,
    async_mode="threading",
    cors_allowed_origins="*"
)


from werkzeug.security import (
    generate_password_hash,
    check_password_hash
)


# ==========================================
# FLASK CONFIGURATION
# ==========================================

app = Flask(__name__)

app.secret_key = os.environ.get(
    "SECRET_KEY",
    "dev-secret-change-this"
)


# ==========================================
# DATABASE CONFIGURATION
# ==========================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

INSTANCE_DIR = os.path.join(BASE_DIR, "instance")

DB_PATH = os.path.join(
    INSTANCE_DIR,
    "connect4.db"
)


# ==========================================
# DATABASE CONNECTION
# ==========================================

def get_db_connection():

    conn = sqlite3.connect(DB_PATH)

    conn.row_factory = sqlite3.Row

    return conn


# ==========================================
# DATABASE INITIALIZATION
# ==========================================

def init_db():

    os.makedirs(INSTANCE_DIR, exist_ok=True)

    conn = get_db_connection()

    try:

        conn.execute("""
            CREATE TABLE IF NOT EXISTS users (

                id INTEGER PRIMARY KEY AUTOINCREMENT,

                username TEXT NOT NULL UNIQUE,

                email TEXT NOT NULL UNIQUE,

                password TEXT NOT NULL,

                points INTEGER DEFAULT 0,

                wins INTEGER DEFAULT 0,

                matches INTEGER DEFAULT 0,

                is_admin INTEGER DEFAULT 0,

                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

            )
        """)

        conn.commit()

    finally:

        conn.close()


# ==========================================
# HOME PAGE
# ==========================================

@app.route("/")
def home():

    if "user_id" in session:

        return redirect(url_for("dashboard"))

    return redirect(url_for("login"))


# ==========================================
# LOGIN
# ==========================================

@app.route("/login", methods=["GET", "POST"])
def login():

    error = None

    # Already authenticated?
    if "user_id" in session:

        return redirect(url_for("dashboard"))

    if request.method == "POST":

        username = request.form.get(
            "username", ""
        ).strip()

        password = request.form.get(
            "password", ""
        )

        # Validate fields
        if not username or not password:

            error = "Please enter your username and password."

        else:

            conn = get_db_connection()

            try:

                # Find user
                user = conn.execute("""
                    SELECT id, username, password
                    FROM users
                    WHERE username = ?
                """, (username,)).fetchone()

                # Verify password
                if user and check_password_hash(
                    user["password"],
                    password
                ):

                    # Start a fresh authenticated session
                    session.clear()

                    session["user_id"] = user["id"]

                    return redirect(url_for("dashboard"))

                else:

                    error = "Invalid username or password."

            finally:

                conn.close()

    return render_template(
        "index.html",
        error=error
    )


# ==========================================
# SIGNUP
# ==========================================

@app.route("/signup", methods=["GET", "POST"])
def signup():

    error = None
    success = None

    if "user_id" in session:

        return redirect(url_for("dashboard"))

    if request.method == "POST":

        # Get form data
        username = request.form.get(
            "username", ""
        ).strip()

        email = request.form.get(
            "email", ""
        ).strip().lower()

        password = request.form.get(
            "password", ""
        )

        confirm_password = request.form.get(
            "confirm_password", ""
        )

        terms = request.form.get("terms")

        # Validate fields
        if not all([
            username,
            email,
            password,
            confirm_password
        ]):

            error = "All fields are required."

        elif len(username) < 3 or len(username) > 20:

            error = "Username must be between 3 and 20 characters."

        elif len(password) < 8:

            error = "Password must contain at least 8 characters."

        elif password != confirm_password:

            error = "Passwords do not match."

        elif not terms:

            error = "Please accept the operational terms."

        else:

            conn = get_db_connection()

            try:

                # Check duplicate username or email
                existing_user = conn.execute("""
                    SELECT id
                    FROM users
                    WHERE username = ? OR email = ?
                """, (
                    username,
                    email
                )).fetchone()

                if existing_user:

                    error = "Username or email already registered."

                else:

                    # Hash password
                    hashed_password = generate_password_hash(
                        password
                    )

                    # Insert new user
                    conn.execute("""
                        INSERT INTO users
                        (
                            username,
                            email,
                            password,
                            points,
                            wins,
                            matches,
                            is_admin,
                            created_at
                        )
                        VALUES (
                            ?, ?, ?, 0, 0, 0, 0,
                            CURRENT_TIMESTAMP
                        )
                    """, (
                        username,
                        email,
                        hashed_password
                    ))

                    conn.commit()

                    success = (
                        "Registration successful! "
                        "You can now login."
                    )

            except sqlite3.Error as e:

                conn.rollback()

                error = "Registration failed. Please try again."

                print("Database error:", e)

            finally:

                conn.close()

    return render_template(
        "signup.html",
        error=error,
        success=success
    )


# ==========================================
# DASHBOARD
# ==========================================

@app.route("/dashboard")
def dashboard():

    # Authentication check
    if "user_id" not in session:

        return redirect(url_for("login"))

    conn = get_db_connection()

    try:

        # Fetch current user's information
        user = conn.execute("""
            SELECT
                id,
                username,
                points,
                wins,
                matches
            FROM users
            WHERE id = ?
        """, (
            session["user_id"],
        )).fetchone()

    finally:

        conn.close()

    # User not found
    if user is None:

        session.clear()

        return redirect(url_for("login"))

    # Calculate win rate
    win_rate = 0

    if user["matches"] > 0:

        win_rate = round(
            (user["wins"] / user["matches"]) * 100,
            1
        )

    # Render dashboard
    return render_template(
        "dashboard.html",

        username=user["username"],

        user_id=user["id"],

        points=user["points"],

        wins=user["wins"],

        matches=user["matches"],

        win_rate=win_rate
    )


# ==========================================
# GAME
# ==========================================

@app.route("/game")
def game():

    if "user_id" not in session:

        return redirect(url_for("login"))

    return render_template("game.html")


# ==========================================
# LOGOUT
# ==========================================

@app.route("/logout")
def logout():

    session.clear()

    return redirect(url_for("login"))



@app.route("/multiplayer")
def multiplayer():

    if "user_id" not in session:
        return redirect(url_for("login"))

    return render_template("multiplayer.html")


@app.route("/alien")
def alien_game():

    if "user_id" not in session:
        return redirect(url_for("login"))

    return render_template("alien.html")




@app.route("/save_alien_result", methods=["POST"])
def save_alien_result():

    if "user_id" not in session:
        return jsonify({
            "success": False,
            "message": "Please login first."
        }), 401

    data = request.get_json(silent=True) or {}
    result = data.get("result")

    if result not in ["win", "loss", "draw"]:
        return jsonify({
            "success": False,
            "message": "Invalid match result."
        }), 400

    user_id = session["user_id"]

    # Scoring system
    points = {
        "win": 10,
        "loss": 0,
        "draw": 2
    }

    wins = 1 if result == "win" else 0

    conn = sqlite3.connect(
        "instance/connect4.db",
        timeout=30
    )

    try:

        cur = conn.cursor()

        cur.execute("""
            UPDATE users
            SET
                points = points + ?,
                wins = wins + ?,
                matches = matches + 1
            WHERE id = ?
        """, (
            points[result],
            wins,
            user_id
        ))

        if cur.rowcount != 1:
            conn.rollback()

            return jsonify({
                "success": False,
                "message": "User account not found."
            }), 404

        conn.commit()

        cur.execute("""
            SELECT points, wins, matches
            FROM users
            WHERE id = ?
        """, (user_id,))

        user = cur.fetchone()

        total_points, total_wins, total_matches = user

        win_rate = round(
            (total_wins / total_matches) * 100, 1
        ) if total_matches else 0

        return jsonify({
            "success": True,
            "message": "Match statistics updated.",
            "points": total_points,
            "wins": total_wins,
            "matches": total_matches,
            "win_rate": win_rate
        })

    except sqlite3.Error:
        conn.rollback()

        return jsonify({
            "success": False,
            "message": "Database update failed."
        }), 500

    finally:
        conn.close()



# ==========================================
# RUN APPLICATION
# ==========================================

if __name__ == "__main__":

    init_db()

    app.run(debug=True)

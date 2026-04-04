from backend.database import get_db

def init_db():
    db = get_db()
    cursor = db.cursor()
    with open('db/schema.sql', 'r') as f:
        cursor.executescript(f.read())
    db.commit()
    print("Database initialized.")

if __name__ == "__main__":
    init_db()
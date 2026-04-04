import sqlite3

def get_db():
    conn = sqlite3.connect('ophtha_rwe.db')
    conn.row_factory = sqlite3.Row
    return conn
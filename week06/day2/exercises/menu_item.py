# Exercise 1 : Restaurant Menu Manager
# Part 1: MenuItem class — save, delete, and update items in Menu_Items.

import os

import psycopg2


def _load_local_env():
    """Load KEY=VALUE pairs from a local .env file next to this module."""
    env_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env")
    if not os.path.isfile(env_path):
        return

    with open(env_path, encoding="utf-8") as env_file:
        for raw_line in env_file:
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            os.environ.setdefault(key.strip(), value.strip())


_load_local_env()


def get_connection():
    """Open a connection to the restaurant menu database."""
    return psycopg2.connect(
        dbname=os.getenv("PGDATABASE", "restaurant_menu_manager"),
        user=os.getenv("PGUSER", "postgres"),
        password=os.getenv("PGPASSWORD", ""),
        host=os.getenv("PGHOST", "localhost"),
        port=os.getenv("PGPORT", "5432"),
    )


class MenuItem:
    def __init__(self, name, price=0):
        self.name = name
        self.price = price

    def save(self):
        """Insert this item into the Menu_Items table."""
        connection = get_connection()
        cursor = connection.cursor()
        try:
            cursor.execute(
                "INSERT INTO Menu_Items (item_name, item_price) VALUES (%s, %s)",
                (self.name, self.price),
            )
            connection.commit()
            return cursor.rowcount > 0
        except psycopg2.Error:
            connection.rollback()
            return False
        finally:
            cursor.close()
            connection.close()

    def delete(self):
        """Delete this item from the Menu_Items table by name."""
        connection = get_connection()
        cursor = connection.cursor()
        try:
            cursor.execute(
                "DELETE FROM Menu_Items WHERE item_name = %s",
                (self.name,),
            )
            connection.commit()
            return cursor.rowcount > 0
        except psycopg2.Error:
            connection.rollback()
            return False
        finally:
            cursor.close()
            connection.close()

    def update(self, name, price):
        """Update this item's name and price in the Menu_Items table."""
        connection = get_connection()
        cursor = connection.cursor()
        try:
            cursor.execute(
                """
                UPDATE Menu_Items
                SET item_name = %s, item_price = %s
                WHERE item_name = %s
                """,
                (name, price, self.name),
            )
            connection.commit()
            updated = cursor.rowcount > 0
            if updated:
                self.name = name
                self.price = price
            return updated
        except psycopg2.Error:
            connection.rollback()
            return False
        finally:
            cursor.close()
            connection.close()

    def __str__(self):
        return f"{self.name} - {self.price}"

    def __repr__(self):
        return f"MenuItem(name={self.name!r}, price={self.price!r})"

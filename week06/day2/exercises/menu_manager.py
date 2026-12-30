# Exercise 1 : Restaurant Menu Manager
# Part 1: MenuManager class — look up one item or list every item.

from menu_item import MenuItem, get_connection


class MenuManager:
    @classmethod
    def get_by_name(cls, name):
        """Return a MenuItem matching name, or None if it is not in the table."""
        connection = get_connection()
        cursor = connection.cursor()
        try:
            cursor.execute(
                """
                SELECT item_name, item_price
                FROM Menu_Items
                WHERE item_name = %s
                LIMIT 1
                """,
                (name,),
            )
            row = cursor.fetchone()
            if row is None:
                return None
            return MenuItem(row[0], row[1])
        finally:
            cursor.close()
            connection.close()

    @classmethod
    def all_items(cls):
        """Return a list of every MenuItem in the Menu_Items table."""
        connection = get_connection()
        cursor = connection.cursor()
        try:
            cursor.execute(
                """
                SELECT item_name, item_price
                FROM Menu_Items
                ORDER BY item_id
                """
            )
            rows = cursor.fetchall()
            return [MenuItem(name, price) for name, price in rows]
        finally:
            cursor.close()
            connection.close()

    @classmethod
    def all(cls):
        """Alias so MenuManager.all() works the same as all_items()."""
        return cls.all_items()

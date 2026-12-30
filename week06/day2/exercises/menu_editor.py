# Exercise 1 : Restaurant Menu Manager
# Part 2: manager program for viewing, adding, deleting, and updating items.

from menu_item import MenuItem
from menu_manager import MenuManager


def _read_price(prompt):
    while True:
        raw_price = input(prompt).strip()
        try:
            price = int(raw_price)
        except ValueError:
            print("Please enter a whole number for the price.")
            continue
        if price < 0:
            print("Price cannot be negative.")
            continue
        return price


def show_user_menu():
    """Display the program menu, then run the action that matches the user's choice."""
    while True:
        print("\n===== RESTAURANT MENU MANAGER =====")
        print("(V) View an Item")
        print("(A) Add an Item")
        print("(D) Delete an Item")
        print("(U) Update an Item")
        print("(S) Show the Menu")
        print("(X) Exit")

        choice = input("Your choice: ").strip().upper()

        if choice == "V":
            view_item()
        elif choice == "A":
            add_item_to_menu()
        elif choice == "D":
            remove_item_from_menu()
        elif choice == "U":
            update_item_from_menu()
        elif choice == "S":
            show_restaurant_menu()
        elif choice == "X":
            show_restaurant_menu()
            print("Goodbye!")
            break
        else:
            print("That is not a valid option. Please choose V, A, D, U, S, or X.")


def view_item():
    name = input("Enter the item name to view: ").strip()
    item = MenuManager.get_by_name(name)
    if item is None:
        print(f"'{name}' was not found on the menu.")
    else:
        print(item)


def add_item_to_menu():
    name = input("Enter the item name: ").strip()
    if not name:
        print("Item name cannot be empty.")
        return

    price = _read_price("Enter the item price: ")
    item = MenuItem(name, price)
    if item.save():
        print("item was added successfully")
    else:
        print("There was an error.")


def remove_item_from_menu():
    name = input("Enter the name of the item to remove: ").strip()
    item = MenuItem(name)
    if item.delete():
        print("item was deleted successfully")
    else:
        print("There was an error.")


def update_item_from_menu():
    current_name = input("Enter the current item name: ").strip()
    current_price = _read_price("Enter the current item price: ")
    new_name = input("Enter the new item name: ").strip()
    new_price = _read_price("Enter the new item price: ")

    if not new_name:
        print("There was an error.")
        return

    item = MenuItem(current_name, current_price)
    if item.update(new_name, new_price):
        print("item was updated successfully")
    else:
        print("There was an error.")


def show_restaurant_menu():
    items = MenuManager.all_items()
    print("\n===== RESTAURANT MENU =====")
    if not items:
        print("The menu is empty.")
        return

    for item in items:
        print(f"{item.name}: {item.price}")


if __name__ == "__main__":
    show_user_menu()

# Exercise 4: Current Date

# Step 1: Import the datetime module
import datetime


def display_current_date():
    # Step 2: Get the current date
    today = datetime.date.today()

    # Step 3: Display the date
    print(f"Today's date is {today.strftime('%d/%m/%Y')}")


display_current_date()

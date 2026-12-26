# Exercise 5: Amount of time left until January 1st

# Step 1: Import the datetime module
import datetime


def time_until_new_year():
    # Step 2: Get the current date and time
    now = datetime.datetime.now()

    # Step 3: Create a datetime object for January 1st of the next year
    new_year = datetime.datetime(now.year + 1, 1, 1)

    # Step 4: Calculate the time difference
    time_left = new_year - now

    # Step 5: Display the time difference
    hours, remainder = divmod(time_left.seconds, 3600)
    minutes, seconds = divmod(remainder, 60)
    print(f"The 1st of January is in {time_left.days} days, {hours} hours, {minutes} minutes and {seconds} seconds")


time_until_new_year()

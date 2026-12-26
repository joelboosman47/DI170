# Exercise 6: Birthday and minutes

import datetime


def minutes_lived(birthdate):
    birth = datetime.datetime.strptime(birthdate, "%Y-%m-%d")
    now = datetime.datetime.now()

    minutes = int((now - birth).total_seconds() // 60)
    print(f"You have lived {minutes:,} minutes in your life")


minutes_lived("1990-05-15")

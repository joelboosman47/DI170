# Exercise 3: String module

# Step 1: Import the string and random modules
import string
import random

# Step 2: Create a string of all letters
letters = string.ascii_letters

# Step 3: Generate a random string
random_string = ""
for _ in range(5):
    random_string += random.choice(letters)

print(random_string)

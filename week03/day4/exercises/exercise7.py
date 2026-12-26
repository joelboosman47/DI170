# Exercise 7: Faker Module

# Step 1: Install the faker module
# pip install faker

# Step 2: Import the faker module
from faker import Faker

faker = Faker()

# Step 3: Create an empty list of users
users = []


# Step 4: Create a function to add users
def add_users(number_of_users):
    for _ in range(number_of_users):
        user = {
            "name": faker.name(),
            "address": faker.address(),
            "language_code": faker.language_code(),
        }
        users.append(user)


# Step 5: Call the function and print the users list
add_users(3)
print(users)

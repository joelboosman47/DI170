# Instructions: Pagination System

# In web development, pagination helps break large lists into smaller, manageable chunks (pages),
# making it easier to navigate content like search results, product listings, or articles.
#
# Page 1      Page 2      Page 3
# [a, b, c]   [d, e, f]   [g, h, i]

# Goal: Create a Pagination class that simulates a basic pagination system.

# Step 1: Create the Pagination Class
# Define a class called Pagination to represent paginated content.
# It should optionally accept a list of items and a page size when initialized.

# Step 2: Implement the __init__ Method
# Accept two optional parameters:
#   items (default None): a list of items
#   page_size (default 10): number of items per page
# If items is None, initialize it as an empty list.
# Save page_size and set current_idx (current page index) to 0.
# Calculate total number of pages using math.ceil.

# Step 3: Implement the get_visible_items() Method
# This method returns the list of items visible on the current page.
# Use slicing based on the current_idx and page_size.

# Step 4: Implement Navigation Methods
# go_to_page(page_num) -> goes to the specified page number (1-based). Raise ValueError if out of range.
# first_page()         -> navigates to the first page.
# last_page()          -> navigates to the last page.
# next_page()          -> moves one page forward (if not already on the last page).
# previous_page()      -> moves one page backward (if not already on the first page).
# Pages are indexed internally from 0, but user input is expected to start at 1.
# All navigation methods (except go_to_page) should return self to allow method chaining.

# Bonus
# Step 5: Add a Custom __str__() Method
# Return a string displaying the items on the current page, each on a new line.

# Step 6: Test Your Code

# Bonus: upgrade your code so methods can be chained like this:
# p.nextPage().nextPage().nextPage().getVisibleItems()
# output: ['m', 'n', 'o', 'p']

import math


# Step 1: Create the Pagination class
class Pagination:
    # Step 2: Implement the __init__ method
    def __init__(self, items=None, page_size=10):
        if items is None:
            items = []
        self.items = items
        self.page_size = page_size
        self.current_idx = 0
        self.total_pages = math.ceil(len(self.items) / self.page_size)

    # Step 3: Return the items visible on the current page
    def get_visible_items(self):
        start = self.current_idx * self.page_size
        end = start + self.page_size
        return self.items[start:end]

    # Step 4: Navigation methods
    def go_to_page(self, page_num):
        if page_num < 1 or page_num > self.total_pages:
            raise ValueError(f'Page {page_num} is out of range (1-{self.total_pages})')
        self.current_idx = page_num - 1

    def first_page(self):
        self.current_idx = 0
        return self

    def last_page(self):
        self.current_idx = max(self.total_pages - 1, 0)
        return self

    def next_page(self):
        if self.current_idx < self.total_pages - 1:
            self.current_idx += 1
        return self

    def previous_page(self):
        if self.current_idx > 0:
            self.current_idx -= 1
        return self

    # Step 5: Show the current page's items, one per line
    def __str__(self):
        return '\n'.join(str(item) for item in self.get_visible_items())

    # Bonus: camelCase aliases so the chaining example works as written
    nextPage = next_page
    previousPage = previous_page
    firstPage = first_page
    lastPage = last_page
    goToPage = go_to_page
    getVisibleItems = get_visible_items


# Step 6: Test the code
alphabetList = list("abcdefghijklmnopqrstuvwxyz")
p = Pagination(alphabetList, 4)

print(p.get_visible_items())
# ['a', 'b', 'c', 'd']

p.next_page()
print(p.get_visible_items())
# ['e', 'f', 'g', 'h']

p.last_page()
print(p.get_visible_items())
# ['y', 'z']

try:
    p.go_to_page(10)
    print(p.current_idx + 1)
except ValueError as error:
    print(f'ValueError: {error}')

try:
    p.go_to_page(0)
except ValueError as error:
    print(f'ValueError: {error}')

# Bonus: __str__
p.first_page()
print(str(p))
# a
# b
# c
# d

# Bonus: method chaining
p = Pagination(alphabetList, 4)
print(p.nextPage().nextPage().nextPage().getVisibleItems())
# ['m', 'n', 'o', 'p']

import json
import os
import random

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
WORDS_FILE = os.path.join(BASE_DIR, "words.txt")
JSON_FILE = os.path.join(BASE_DIR, "employee.json")


# Exercise 1: Random Sentence Generator

# Step 1: Create the get_words_from_file function
def get_words_from_file(file_path):
    with open(file_path, "r") as file:
        content = file.read()
    return content.split()


# Step 2: Create the get_random_sentence function
def get_random_sentence(length):
    words = get_words_from_file(WORDS_FILE)
    selected_words = [random.choice(words) for _ in range(length)]
    sentence = " ".join(selected_words)
    return sentence.lower()


# Step 3: Create the main function
def main():
    print("This program generates a random sentence of the length you choose (between 2 and 20 words).")
    user_input = input("How many words should the sentence have? ")

    try:
        length = int(user_input)
    except ValueError:
        print(f"Error: '{user_input}' is not a whole number.")
        return

    if not 2 <= length <= 20:
        print(f"Error: {length} is not between 2 and 20.")
        return

    print(get_random_sentence(length))


main()


# Exercise 2: Working with JSON

sampleJson = """{ 
   "company":{ 
      "employee":{ 
         "name":"emma",
         "payable":{ 
            "salary":7000,
            "bonus":800
         }
      }
   }
}"""

# Step 1: Load the JSON string
data = json.loads(sampleJson)

# Step 2: Access the nested "salary" key
salary = data["company"]["employee"]["payable"]["salary"]
print(f"\nEmma's salary: {salary}")

# Step 3: Add the "birth_date" key
data["company"]["employee"]["birth_date"] = "1995-03-21"

# Step 4: Save the JSON to a file
with open(JSON_FILE, "w") as file:
    json.dump(data, file, indent=4)

print(f"Modified JSON saved to {JSON_FILE}")

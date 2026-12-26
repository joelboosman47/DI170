# Use python to create a Hangman game.

# Instructions
# The computer choose a random word and mark stars for each letter of each word.
# Then the player will guess a letter.
# If that letter is in the word(s) then the computer fills the letter in all the correct positions of the word.
# If the letter isn’t in the word(s) then add a body part to the gallows (head, body, left arm, right arm, left leg, right leg).
# The player will continue guessing letters until they can either solve the word(s) (or phrase) or all six body parts are on the gallows.
# The player can’t guess the same letter twice.

# Starter code
# Here is a piece of code that will give you a random word.

import random

wordslist = [
    "correction",
    "childish",
    "beach",
    "python",
    "assertive",
    "interference",
    "complete",
    "share",
    "credit card",
    "rush",
    "south",
]
word = random.choice(wordslist)

### YOUR CODE STARTS FROM HERE ###

BODY_PARTS = ["head", "body", "left arm", "right arm", "left leg", "right leg"]

GALLOWS_STAGES = [
    """
     +---+
     |   |
         |
         |
         |
         |
    =========""",
    """
     +---+
     |   |
     O   |
         |
         |
         |
    =========""",
    """
     +---+
     |   |
     O   |
     |   |
         |
         |
    =========""",
    """
     +---+
     |   |
     O   |
    /|   |
         |
         |
    =========""",
    """
     +---+
     |   |
     O   |
    /|\\  |
         |
         |
    =========""",
    """
     +---+
     |   |
     O   |
    /|\\  |
    /    |
         |
    =========""",
    """
     +---+
     |   |
     O   |
    /|\\  |
    / \\  |
         |
    =========""",
]


def display_word(word, guessed_letters):
    return " ".join(
        letter if letter == " " or letter in guessed_letters else "*"
        for letter in word
    )


def play_hangman(word):
    guessed_letters = set()
    wrong_guesses = 0

    print("Welcome to Hangman!")

    while wrong_guesses < len(BODY_PARTS):
        print(GALLOWS_STAGES[wrong_guesses])
        print(f"\nWord: {display_word(word, guessed_letters)}")
        if guessed_letters:
            print(f"Guessed letters: {', '.join(sorted(guessed_letters))}")

        guess = input("Guess a letter: ").strip().lower()

        if len(guess) != 1 or not guess.isalpha():
            print("Please enter a single letter.")
            continue

        if guess in guessed_letters:
            print(f"You already guessed '{guess}'. Try a different letter.")
            continue

        guessed_letters.add(guess)

        if guess in word:
            print(f"Nice! '{guess}' is in the word.")
            if all(letter == " " or letter in guessed_letters for letter in word):
                print(f"\nYou won! The word was: {word}")
                return
        else:
            print(f"Sorry, '{guess}' is not in the word. Adding the {BODY_PARTS[wrong_guesses]}.")
            wrong_guesses += 1

    print(GALLOWS_STAGES[wrong_guesses])
    print(f"\nGame over! The word was: {word}")


play_hangman(word)

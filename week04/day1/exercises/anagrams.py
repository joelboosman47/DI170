from anagram_checker import AnagramChecker


def show_menu():
    print("\n===== ANAGRAM CHECKER =====")
    print("1. Enter a word")
    print("2. Exit")
    return input("Choose an option (1-2): ").strip()


def get_valid_word():
    user_input = input("Enter a word: ").strip()

    if not user_input:
        print("Error: you didn't type anything.")
        return None
    if len(user_input.split()) > 1:
        print("Error: please enter only a single word.")
        return None
    if not user_input.isalpha():
        print("Error: only alphabetic characters are allowed (no numbers or special characters).")
        return None

    return user_input


def display_word_info(checker, word):
    print(f'\nYOUR WORD : "{word.upper()}"')

    if checker.is_valid_word(word):
        print("This is a valid English word.")
    else:
        print("This is not a valid English word.")

    anagrams = checker.get_anagrams(word)
    if anagrams:
        print(f"Anagrams for your word: {', '.join(anagrams)}.")
    else:
        print("No anagrams found for your word.")


def main():
    checker = AnagramChecker()

    while True:
        choice = show_menu()

        if choice == "1":
            word = get_valid_word()
            if word:
                display_word_info(checker, word)
        elif choice == "2":
            print("Goodbye!")
            break
        else:
            print("Invalid option, please choose 1 or 2.")


if __name__ == "__main__":
    main()

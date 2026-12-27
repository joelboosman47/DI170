from game import Game

MENU_OPTIONS = {"g": "Play a new game", "s": "Show scores", "q": "Quit"}


def get_user_menu_choice():
    print("\n===== ROCK PAPER SCISSORS =====")
    for key, description in MENU_OPTIONS.items():
        print(f"({key}) {description}")

    choice = input("Your choice: ").strip().lower()
    if choice not in MENU_OPTIONS:
        print(f"'{choice}' is not a valid option.")
        return None
    return choice


def print_results(results):
    total = sum(results.values())
    print("\n===== GAME SUMMARY =====")
    print(f"Games played: {total}")
    print(f"You won:      {results['win']}")
    print(f"You lost:     {results['loss']}")
    print(f"You drew:     {results['draw']}")
    print("\nThank you for playing!")


def main():
    results = {"win": 0, "loss": 0, "draw": 0}

    while True:
        choice = get_user_menu_choice()

        if choice == "g":
            game = Game()
            result = game.play()
            results[result] += 1
        elif choice == "s":
            print(f"\nScores so far - wins: {results['win']}, losses: {results['loss']}, draws: {results['draw']}")
        elif choice == "q":
            print_results(results)
            break


if __name__ == "__main__":
    main()

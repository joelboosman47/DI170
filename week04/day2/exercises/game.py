import random


class Game:
    ITEMS = ["rock", "paper", "scissors"]
    BEATS = {"rock": "scissors", "paper": "rock", "scissors": "paper"}

    def get_user_item(self):
        while True:
            user_item = input("Select an item (rock/paper/scissors): ").strip().lower()
            if user_item in self.ITEMS:
                return user_item
            print(f"'{user_item}' is not a valid item. Please type rock, paper or scissors.")

    def get_computer_item(self):
        return random.choice(self.ITEMS)

    def get_game_result(self, user_item, computer_item):
        if user_item == computer_item:
            return "draw"
        if self.BEATS[user_item] == computer_item:
            return "win"
        return "loss"

    def play(self):
        user_item = self.get_user_item()
        computer_item = self.get_computer_item()
        result = self.get_game_result(user_item, computer_item)

        messages = {"win": "You win!", "draw": "You drew!", "loss": "You lose."}
        print(f"You selected {user_item}. The computer selected {computer_item}. {messages[result]}")

        return result

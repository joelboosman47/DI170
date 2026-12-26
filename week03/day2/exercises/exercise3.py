# Exercise 3: Dogs Domesticated

import random

# Step 1: Import the Dog class
from exercise2 import Dog


# Step 2: Create the PetDog class
class PetDog(Dog):
    def __init__(self, name, age, weight, trained=False):
        super().__init__(name, age, weight)
        self.trained = trained

    def train(self):
        print(self.bark())
        self.trained = True

    def play(self, *args):
        names = [self.name] + [dog.name for dog in args]
        print(f"{', '.join(names)} all play together")

    def do_a_trick(self):
        if self.trained:
            tricks = ["does a barrel roll", "stands on his back legs", "shakes your hand", "plays dead"]
            print(f"{self.name} {random.choice(tricks)}")
        else:
            print(f"{self.name} is not trained yet")


# Step 3: Test PetDog methods
my_dog = PetDog("Fido", 2, 10)
buddy = PetDog("Buddy", 3, 15)
max_dog = PetDog("Max", 5, 25)

my_dog.do_a_trick()
my_dog.train()
my_dog.play(buddy, max_dog)
my_dog.do_a_trick()
my_dog.do_a_trick()

# Exercise 2: Dogs

class Dog:
    def __init__(self, name, age, weight):
        self.name = name
        self.age = age
        self.weight = weight

    def bark(self):
        return f"{self.name} is barking"

    def run_speed(self):
        return self.weight / self.age * 10

    def fight(self, other_dog):
        my_power = self.run_speed() * self.weight
        other_power = other_dog.run_speed() * other_dog.weight

        if my_power > other_power:
            return f"{self.name} won the fight against {other_dog.name}"
        elif my_power < other_power:
            return f"{other_dog.name} won the fight against {self.name}"
        else:
            return f"{self.name} and {other_dog.name} are evenly matched - it's a tie"


# Only runs when this file is executed directly, not when Dog is imported
if __name__ == "__main__":
    # Step 2: Create dog instances
    dog1 = Dog("Rex", 4, 30)
    dog2 = Dog("Bella", 2, 12)
    dog3 = Dog("Max", 6, 40)

    # Step 3: Test dog methods
    print(dog1.bark())
    print(dog2.bark())
    print(dog3.bark())

    print(f"{dog1.name}'s run speed: {dog1.run_speed()}")
    print(f"{dog2.name}'s run speed: {dog2.run_speed()}")
    print(f"{dog3.name}'s run speed: {dog3.run_speed()}")

    print(dog1.fight(dog2))
    print(dog2.fight(dog3))
    print(dog3.fight(dog1))

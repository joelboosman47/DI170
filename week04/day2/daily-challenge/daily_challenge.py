# Instructions
# Part 1 : Quizz :
# Answer the following questions

# What is a class?
# A class is a blueprint (template) for creating objects. It defines the attributes (data)
# and methods (behavior) that every object created from it will have.

# What is an instance?
# An instance is a concrete object created from a class. Each instance has its own values
# for the attributes defined by the class (e.g. Card("Hearts", "A") is an instance of Card).

# What is encapsulation?
# Encapsulation is bundling data and the methods that work on that data inside one class,
# and restricting direct access to the internal state (e.g. with _protected or __private
# attributes) so it can only be changed through the class's own methods.

# What is abstraction?
# Abstraction is hiding the complex implementation details and only exposing a simple
# interface. The user of a class knows WHAT a method does, not HOW it does it
# (e.g. deck.shuffle() without knowing the shuffling algorithm).

# What is inheritance?
# Inheritance lets a class (child) reuse and extend the attributes and methods of another
# class (parent). The child can add new behavior or override the parent's behavior.

# What is multiple inheritance?
# Multiple inheritance is when a class inherits from more than one parent class at the same
# time (e.g. class FlyingCar(Car, Airplane)), getting the attributes and methods of all of them.

# What is polymorphism?
# Polymorphism means "many forms": different classes can have methods with the same name,
# and each class implements it in its own way. The same call (e.g. animal.speak()) gives a
# different result depending on the object's class.

# What is method resolution order or MRO?
# MRO is the order in which Python searches the classes in an inheritance hierarchy to find
# a method or attribute. It matters mostly with multiple inheritance. You can view it with
# ClassName.__mro__ or ClassName.mro().


# Part 2: Create a deck of cards class.
# The Deck of cards class should NOT inherit from a Card class.

# The requirements are as follows:

# The Card class should have a suit (Hearts, Diamonds, Clubs, Spades) and a value (A,2,3,4,5,6,7,8,9,10,J,Q,K)
# The Deck class :
# should have a shuffle method which makes sure the deck of cards has all 52 cards and then rearranges them randomly.
# should have a method called deal which deals a single card from the deck. After a card is dealt, it should be removed from the deck.

import random


class Card:
    SUITS = ["Hearts", "Diamonds", "Clubs", "Spades"]
    VALUES = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"]

    def __init__(self, suit, value):
        if suit not in self.SUITS:
            raise ValueError(f"Invalid suit: {suit}")
        if value not in self.VALUES:
            raise ValueError(f"Invalid value: {value}")
        self.suit = suit
        self.value = value

    def __repr__(self):
        return f"{self.value} of {self.suit}"


class Deck:
    def __init__(self):
        self.cards = []
        self._build()

    def _build(self):
        self.cards = [Card(suit, value) for suit in Card.SUITS for value in Card.VALUES]

    def shuffle(self):
        self._build()
        random.shuffle(self.cards)

    def deal(self):
        if not self.cards:
            return None
        return self.cards.pop()

    def __len__(self):
        return len(self.cards)


deck = Deck()
print(f"New deck: {len(deck)} cards")

deck.shuffle()
print(f"Shuffled deck: {len(deck)} cards")

hand = [deck.deal() for _ in range(5)]
print(f"Dealt 5 cards: {hand}")
print(f"Cards left in deck: {len(deck)}")

deck.shuffle()
print(f"After shuffling again: {len(deck)} cards")

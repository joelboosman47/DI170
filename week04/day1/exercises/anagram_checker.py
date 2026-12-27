import os

WORD_LIST_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "sowpods.txt")


class AnagramChecker:
    def __init__(self, file_path=WORD_LIST_FILE):
        with open(file_path, "r") as file:
            self.words = {word.lower() for word in file.read().split()}

    def is_valid_word(self, word):
        return word.lower() in self.words

    def is_anagram(self, word1, word2):
        word1, word2 = word1.lower(), word2.lower()
        return word1 != word2 and sorted(word1) == sorted(word2)

    def get_anagrams(self, word):
        word = word.lower()
        anagrams = [
            candidate for candidate in self.words
            if len(candidate) == len(word) and self.is_anagram(word, candidate)
        ]
        return sorted(anagrams)

# Daily Challenge: Text Analysis

import os
import re
import string

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SAMPLE_FILE = os.path.join(BASE_DIR, "sample.txt")


# Part I: Analyzing a Simple String

# Step 1: Create the Text Class
class Text:
    def __init__(self, text):
        self.text = text

    def _words(self):
        return [word.strip(string.punctuation).lower() for word in self.text.split() if word.strip(string.punctuation)]

    # Step 2: Implement word_frequency Method
    def word_frequency(self, word):
        count = self._words().count(word.lower())
        if count == 0:
            return f"The word '{word}' was not found in the text."
        return count

    # Step 3: Implement most_common_word Method
    def most_common_word(self):
        frequencies = {}
        for word in self._words():
            frequencies[word] = frequencies.get(word, 0) + 1

        if not frequencies:
            return None
        return max(frequencies, key=frequencies.get)

    # Step 4: Implement unique_words Method
    def unique_words(self):
        return list(set(self._words()))

    # Part II: Analyzing Text from a File

    # Step 5: Implement from_file Class Method
    @classmethod
    def from_file(cls, file_path):
        with open(file_path, "r") as file:
            content = file.read()
        return cls(content)


# Bonus: Text Modification

STOP_WORDS = {
    "a", "an", "the", "and", "or", "but", "if", "of", "at", "by", "for", "with",
    "about", "to", "from", "in", "on", "is", "are", "was", "were", "be", "been",
    "being", "it", "its", "this", "that", "these", "those", "i", "you", "he",
    "she", "we", "they", "me", "him", "her", "us", "them", "my", "your", "his",
    "our", "their", "not", "no", "so", "too", "very", "can", "will", "just",
    "do", "does", "did", "have", "has", "had", "as", "than", "then", "there",
    "here", "most", "more", "some", "such", "every", "all", "any", "each",
}


# Step 6: Create the TextModification Class
class TextModification(Text):
    # Step 7: Implement remove_punctuation Method
    def remove_punctuation(self):
        return self.text.translate(str.maketrans("", "", string.punctuation))

    # Step 8: Implement remove_stop_words Method
    def remove_stop_words(self):
        words = self.text.split()
        kept_words = [word for word in words if word.strip(string.punctuation).lower() not in STOP_WORDS]
        return " ".join(kept_words)

    # Step 9: Implement remove_special_characters Method
    def remove_special_characters(self):
        return re.sub(r"[^A-Za-z0-9\s]", "", self.text)


# Test Part I
print("--- Part I: Simple string ---")
text = Text("A good book would sometimes cost as much as a good house.")
print(f"Frequency of 'good': {text.word_frequency('good')}")
print(f"Frequency of 'car': {text.word_frequency('car')}")
print(f"Most common word: {text.most_common_word()}")
print(f"Unique words: {sorted(text.unique_words())}")

# Test Part II
print("\n--- Part II: Text from a file ---")
file_text = Text.from_file(SAMPLE_FILE)
print(f"Frequency of 'python': {file_text.word_frequency('python')}")
print(f"Most common word: {file_text.most_common_word()}")
print(f"Number of unique words: {len(file_text.unique_words())}")

# Test Bonus
print("\n--- Bonus: Text modification ---")
modifier = TextModification.from_file(SAMPLE_FILE)
print(f"Original:\n{modifier.text}")
print(f"Without punctuation:\n{modifier.remove_punctuation()}\n")
print(f"Without stop words:\n{modifier.remove_stop_words()}\n")
print(f"Without special characters:\n{modifier.remove_special_characters()}")

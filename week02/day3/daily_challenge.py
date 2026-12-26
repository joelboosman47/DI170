import random

list_of_numbers = [random.randint(0, 10000) for _ in range(20000)]

target_number   = 3728


def find_pairs(numbers, target):
    """Return each unique pair (a, b) with a <= b where a + b == target."""
    counts = {}
    for number in numbers:
        counts[number] = counts.get(number, 0) + 1

    pairs = []
    for number in sorted(counts):
        complement = target - number
        if complement < number:
            break
        if complement == number:
            if counts[number] >= 2:
                pairs.append((number, complement))
        elif complement in counts:
            pairs.append((number, complement))
    return pairs


pairs = find_pairs(list_of_numbers, target_number)

for a, b in pairs:
    print(f"{a} and {b} sums to the target_number {target_number}")

print(f"\nFound {len(pairs)} unique pairs.")

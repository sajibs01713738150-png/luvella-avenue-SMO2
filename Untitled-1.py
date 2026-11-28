def count_chars(text):
    counts = {}
    for char in text:
        counts[char] += 1
    return counts

print(count_chars("Hello World"))

# Daily Challenge: Circle

import math


class Circle:
    def __init__(self, radius=None, diameter=None):
        if radius is None and diameter is None:
            raise ValueError("Provide either a radius or a diameter")
        if radius is not None and diameter is not None:
            raise ValueError("Provide either a radius or a diameter, not both")

        if radius is not None:
            self.radius = radius
        else:
            self.diameter = diameter

    @property
    def radius(self):
        return self._radius

    @radius.setter
    def radius(self, value):
        if value <= 0:
            raise ValueError("Radius must be positive")
        self._radius = value

    @property
    def diameter(self):
        return self._radius * 2

    @diameter.setter
    def diameter(self, value):
        self.radius = value / 2

    @classmethod
    def from_diameter(cls, diameter):
        return cls(diameter=diameter)

    def area(self):
        return math.pi * self._radius ** 2

    def __str__(self):
        return f"Circle with radius {self.radius}, diameter {self.diameter} and area {self.area():.2f}"

    def __repr__(self):
        return f"Circle(radius={self.radius})"

    def __add__(self, other):
        if not isinstance(other, Circle):
            raise TypeError(f"Cannot add Circle and {type(other).__name__}")
        return Circle(radius=self.radius + other.radius)

    def __gt__(self, other):
        return self.radius > other.radius

    def __lt__(self, other):
        return self.radius < other.radius

    def __eq__(self, other):
        if not isinstance(other, Circle):
            return NotImplemented
        return self.radius == other.radius


# Bonus: draw the sorted circles with turtle
def draw_circles(circles):
    import turtle

    screen = turtle.Screen()
    screen.title("Sorted circles")
    pen = turtle.Turtle()
    pen.speed(0)
    pen.hideturtle()

    scale = 20
    x = -screen.window_width() / 2 + 20
    for circle in circles:
        radius = circle.radius * scale
        pen.penup()
        pen.goto(x + radius, -100)
        pen.pendown()
        pen.circle(radius)
        pen.penup()
        pen.goto(x + radius, -130)
        pen.write(f"r={circle.radius}", align="center")
        x += radius * 2 + 10

    screen.exitonclick()


if __name__ == "__main__":
    c1 = Circle(radius=3)
    c2 = Circle(diameter=10)
    c3 = Circle.from_diameter(4)
    c4 = Circle(radius=5)

    print("--- Attributes ---")
    print(c1)
    print(c2)
    print(c3)
    print(f"c2 radius: {c2.radius}, c2 diameter: {c2.diameter}")

    print("\n--- Area ---")
    print(f"c1 area: {c1.area():.2f}")

    print("\n--- Addition ---")
    c5 = c1 + c3
    print(f"{c1!r} + {c3!r} = {c5!r}")

    print("\n--- Comparisons ---")
    print(f"c1 > c3: {c1 > c3}")
    print(f"c1 > c2: {c1 > c2}")
    print(f"c2 == c4: {c2 == c4}")
    print(f"c1 == c3: {c1 == c3}")

    print("\n--- Sorting ---")
    circles = [c4, c1, c5, c3, Circle(radius=1)]
    print(f"Before: {circles}")
    circles.sort()
    print(f"After:  {circles}")

    if input("\nDraw the sorted circles? (y/n): ").strip().lower() == "y":
        draw_circles(circles)

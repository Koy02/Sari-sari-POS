
from PIL import Image, ImageDraw
import os

os.makedirs("icons", exist_ok=True)

def create_icon(size):

    image = Image.new(
        "RGB", (size, size), "#0f172a"
    )

    draw = ImageDraw.Draw(image)

    def p(value):
        return int(value * size / 100)

    # Store building
    draw.rounded_rectangle(
        (p(25), p(43), p(75), p(78)),
        radius=p(3),
        fill="white"
    )

    # Store roof
    draw.polygon(
        [
            (p(20), p(43)),
            (p(30), p(25)),
            (p(70), p(25)),
            (p(80), p(43))
        ],
        fill="#2563eb"
    )

    # Awning
    for i in range(5):

        x = 20 + i * 12

        draw.rounded_rectangle(
            (p(x), p(40), p(x + 12), p(53)),
            radius=p(5),
            fill="#2563eb" if i % 2 == 0
            else "#93c5fd"
        )

    # Door
    draw.rectangle(
        (p(46), p(59), p(61), p(78)),
        fill="#0f172a"
    )

    # Window
    draw.rectangle(
        (p(31), p(59), p(41), p(69)),
        fill="#2563eb"
    )

    image.save(f"icons/icon-{size}.png")


for size in [180, 192, 512]:
    create_icon(size)

print("App icons created successfully.")

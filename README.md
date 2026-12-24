# Santa Barbara Group website

## Add a post

1. Copy `posts/five-features.md` and rename it. The file name becomes the web address.
2. Change the lines at the top. The first tag decides which group the post joins on the map.
3. Write the text in Markdown. Equations go between `$` signs, or `$$` for a line of their own.
4. If you like, add a picture for the card with the same name, ending in `.svg`, `.png` or `.jpg`.
5. Run `python3 build.py`. It needs [pandoc](https://pandoc.org).

The pages in `research/` are made by `build.py`, so change the files in `posts/` instead.

Also run `python3 build.py` after changing a `.css` or `.js` file in `assets/`. It marks the file as new, so visitors don't get an old saved copy.

The font is made from STIX Two Text; its license is in `assets/fonts/OFL.txt`.

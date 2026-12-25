# Santa Barbara Group website

## Add a post

1. Copy `posts/five-features.md` and rename it. The file name becomes the web address.
2. Change the lines at the top. The first tag decides which group the post joins on the map.
3. Write the text in Markdown. Equations go between `$` signs, or `$$` for a line of their own.
4. If you like, add pictures (see below).
5. Run `python3 build.py`. It needs [pandoc](https://pandoc.org).

## Add pictures to a post

Put the picture files in `posts/`. Photos about 2000 pixels wide are large enough.

- **On the card:** give the picture the same name as the post, ending in `.svg`, `.png` or `.jpg`. For example, `my-post.jpg` goes with `my-post.md`. An `.svg` drawing is shown whole. The others are cropped to a wide shape, keeping the middle.
- **In the post:** write `![A short caption](photo.jpg)` on a line of its own, with the file name alone. The words in the brackets appear under the picture and are also read aloud to people who can't see it.

If a picture in the text is missing, `build.py` stops and names the post and the file. Capital letters count: `Photo.JPG` and `photo.jpg` are different files.

## Good to know

The pages in `research/` are made by `build.py`, so change the files in `posts/` instead.

Also run `python3 build.py` after changing a `.css` or `.js` file in `assets/`. It marks the file as new, so visitors don't get an old saved copy.

The font is made from STIX Two Text; its license is in `assets/fonts/OFL.txt`.

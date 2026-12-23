# Important Save Website

This is my Chrome bookmarks as a simple static website. It has all my bookmarks, sorted into 19 categories. Each category has some suggested sites too.

## What it does

- Browse categories on the home page.
- Click a category to see its links.
- Use the search box to find a bookmark by name, link, or category.
- Links marked **Suggested** are extra sites I did not save myself.

## Numbers

- 19 categories
- 433 saved bookmarks in the site. The Chrome export has 450 web links. 17 links were exact copies, so they were merged into one.
- 99 suggested sites
- 532 links in total

## Open the site

Option 1: Open `index.html` in your browser. This works directly from your computer.

Option 2: Open the live site: https://abdulahadserfraz.github.io/important-save-website/

The live site uses GitHub Pages. It serves the `main` branch from the `/ (root)` folder. GitHub Pages is already on for this repo. When you push a change to `main`, the live site updates in about 1 minute.

## Files

| File | What it does |
| --- | --- |
| `index.html` | The page. It loads the styles, the data, and the app. |
| `styles.css` | All the styles. |
| `app.js` | Shows the categories and links. Handles search and page links. |
| `bookmarks.js` | The data: all categories and links. This file is generated. Do not edit it by hand. |
| `build.py` | Reads the Chrome export and writes `bookmarks.js`. |
| `topics.py` | Category names, category text, and suggested sites. Edit this to change categories. |
| `url_categories.py` | Maps each saved link to a category. |
| `bookmarks_12_23_26.html` | The Chrome bookmark export file. |

## Rebuild the data

You need Python 3. Then run:

```
python build.py
```

The script reads the newest `bookmarks*.html` file and writes `bookmarks.js`. It also prints a count for each category.

To use a different export file, give its name:

```
python build.py my-bookmarks.html
```

## Change categories or suggested sites

1. Edit `topics.py`. Each category has a `name`, an `about` line, and a `suggested` list of `(title, url)` pairs.
2. Run `python build.py`.
3. Reload the site.

## Add new bookmarks

1. Export your bookmarks from Chrome as an HTML file.
2. Run `python build.py your-export.html`.
3. New links that are not in `url_categories.py` go to **Misc & Personal**. The script lists them at the end. To move them, add them to `url_categories.py` and run the script again.

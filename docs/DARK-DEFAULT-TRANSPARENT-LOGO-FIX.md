# Dark Default and Transparent Logo Correction

- The homepage and both legal pages declare `data-theme="dark"` as the initial theme.
- The theme storage key was advanced to `thommic-tech-theme-v3`, so an old saved light-mode value from the earlier release does not override the dark default on first use of this version.
- After a visitor chooses Light or Dark, the new choice is saved and reused on later visits.
- The exact owner-supplied T monogram is used for the header, footer, favicon and Apple touch icon.
- The logo PNGs retain alpha transparency. The CSS no longer adds a white gradient tile, background, border, rounded box or box shadow behind the logo.

The logo remains visible over the site's dark navy and white theme backgrounds without an added image background.

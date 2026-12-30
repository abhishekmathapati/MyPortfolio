# Abhishek M. — Personal Portfolio Website

Clean, modern, beginner-friendly personal portfolio built with **HTML5**, **CSS3**, and **vanilla JavaScript** (dark navy & blue theme with Lucide icons).

## Folder Structure
```text
portfolio/
├── index.html                  # Main webpage content and sections
├── style.css                   # Dark navy & blue theme, layout, and responsive styles
├── script.js                   # Menu, scroll reveal, photo reveal, modal, FormSubmit form
├── README.md                   # Quick customization guide
└── assets/
    ├── profile-cutout.png      # Background-removed portrait (tap/click to reveal)
    ├── profile.jpg             # Original photo backup
    ├── profile-placeholder.svg # Original placeholder (unused)
    ├── project-blood-cell.svg  # Project illustration
    ├── cert-android.svg        # Replace with your EduSkills certificate image
    └── cert-python.svg         # Replace with your Python training certificate image
```

## Quick Customization Notes
1. **Certificates:** Save your real certificate images inside `assets/` and update both `src` and `data-cert-src` inside `#certifications` in `index.html`.
2. **Project Links:** Replace `href="#"` on the `Source Code (Soon)` and `Colab Notebook (Soon)` buttons inside `#projects` with your GitHub repo and Google Colab links, and remove `is-placeholder`.
3. **Contact Form Notifications:** Wired to `abhishekmathapati21@gmail.com` via [FormSubmit](https://formsubmit.co/). Host the site online (e.g., GitHub Pages) or run it via VS Code Live Server, submit one test message, and click **Activate Form** in the email sent to your inbox.
4. **Colors & Fonts:** Edit the variables inside `:root { ... }` at the top of `style.css`.

## Local Preview
Open `index.html` in any web browser.

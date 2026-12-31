# Hack the New Year 2027

> The future is yours to exploit. Ethically.

A New Year command center built with plain HTML, CSS and JavaScript. No backend, no build step, no dependencies.

## Run it

Open `index.html` in a browser. To use a local server instead:

```
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy it

**GitHub Pages**

1. Push these files to the root of a GitHub repository.
2. Open Settings, then Pages. Choose "Deploy from a branch", then `main` and `/ (root)`.
3. The site appears at `https://<username>.github.io/<repository>/`.

**Vercel**

1. Import the repository at vercel.com/new.
2. Choose the "Other" framework preset and leave the build command empty.
3. Deploy.

The `og:image` tag in `index.html` points at the GitHub Pages address. If you deploy somewhere else, change it to the full address of `og.png` there, so LinkedIn and other sites can show the preview picture.

## What is inside

| File | Purpose |
| --- | --- |
| `index.html` | Page structure |
| `css/style.css` | All styling; colours are variables at the top |
| `js/data.js` | Editable text: quotes, missions, ranks, identities, log lines, site address |
| `js/core.js` | Storage, toasts, sound and clipboard helpers |
| `js/effects.js` | Digital rain and fireworks |
| `js/identity.js` | Identity generator and ID card image |
| `js/missions.js` | Mission tracker |
| `js/terminal.js` | Terminal commands |
| `js/app.js` | Intro, countdown, logs, sharing, shortcuts |

## Terminal

`help` `whoami` `date` `about` `missions` `skills` `quote` `matrix` `clear` `celebrate`

`missions done 3` marks mission 3 complete.

<details>
<summary>Hidden commands (spoilers)</summary>

`sudo celebrate` runs the secret show. Also try `ls`, `ls -a`, `cat .flag`, `neofetch`, `nmap`, `hack`, `rm`, `coffee`, `exit` and `sudo make me a sandwich`.

</details>

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `1` to `5` | Jump to a section |
| `/` | Focus the terminal |
| `F` | Launch fireworks |
| `N` | Next quote |
| `E` | Effects on or off |
| `S` | Sound on or off |
| `?` | Show the shortcut list |
| `Esc` | Close a window or leave the terminal |

## Good to know

- The countdown targets midnight on 1 January 2027 in each visitor's own timezone. At zero the secret show starts by itself.
- To rehearse midnight, open the site with `?countdown=10`.
- Mission progress, the last identity and the effects setting are saved in the visitor's browser with localStorage.
- Visitors who ask their device for reduced motion start with effects off.
- Instagram has no web address for sharing a link, so its button copies a caption and opens Instagram.
- System log lines and the `nmap` command are simulated. Nothing is scanned.

## Credits

Created by Mithlesh Rana. Cybersecurity Enthusiast | Linux Lover | Future Security Researcher.

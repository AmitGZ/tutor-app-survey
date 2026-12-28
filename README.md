# Name and needs survey

A two-minute survey, in Hebrew and English, for a new app for private tutors and their students. It does three things:

- **Tests names head to head.** Each person sees 6 random pairs of names and picks one in each, then says which name is hardest to say. Many small "this or that" choices from many people add up to a fair ranking, even for a name nobody saw against every other.
- **Asks only what fits the person.** Tutors, students, parents and everyone else each get their own short set of questions. Tutors are asked what they would use, including how much money handling they want in the app.
- **Collects ideas:** a name idea, suggestions, and (tutors only) a phone or email to try the app first.

Answers go to a Google Sheet. The results page (`results.html`) ranks the names and charts every answer, and anyone with the results key can open it.

## Files

| File | What it is |
|---|---|
| `index.html`, `app.js`, `style.css` | The survey |
| `survey-data.js` | The names, the questions and every text, in Hebrew and English. Change names or questions here |
| `results.html`, `results.js`, `results.css` | The results page |
| `config.js` | The address of the Google Apps Script that saves the answers |
| `apps-script/Code.gs` | That script: paste it into the Google Sheet (below) |

## Connect it to a Google Sheet (once, about 3 minutes)

1. Make a new Google Sheet, for example "Tutor app survey".
2. In the Sheet: **Extensions → Apps Script**. Delete what is there, paste all of `apps-script/Code.gs`, and save.
3. **Project Settings** (the gear) → **Script properties** → **Add script property**: name `RESULTS_KEY`, value any long password you choose. The results page asks for it.
4. **Deploy → New deployment**. Type: **Web app**. Execute as: **Me**. Who has access: **Anyone**. Click **Deploy**, allow access with your Google account, and copy the **Web app URL** (it ends in `/exec`).
5. Put that URL in `config.js` as `SURVEY_ENDPOINT`, then commit and push.

The script makes the `Responses` and `Duels` sheets on the first answer. "Anyone" lets people send answers without a Google account. Reading them back needs the results key, and contact details never leave the Sheet.

After changing `Code.gs`, deploy again: **Deploy → Manage deployments → edit → Version: New version**. The URL stays the same.

## Sharing the link

- Hebrew is the default for people whose phone is in Hebrew; add `?lang=en` or `?lang=he` to choose.
- Add `?ref=` to see where people came from, for example `?ref=fb-tutors` for a Facebook tutors group or `?ref=wa-family` for a WhatsApp group. The results page counts each one.
- Someone who already answered sees a thank-you screen when they come back. `?again` lets you take it again yourself.

## Changing the names

Edit `NAMES` in `survey-data.js`. Keep the `id` of a name that stays, so its earlier answers still count. Remove a name's earlier answers in the `Duels` sheet if you want it judged again from scratch.

## Trying it on your computer

Open `index.html` through any local web server, for example `python3 -m http.server`. Without `SURVEY_ENDPOINT` the survey runs but says the answers were not saved, and logs them in the browser console.

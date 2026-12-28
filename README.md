# Name and needs survey

A two-minute survey, in Hebrew and English, for a new app for private tutors and their students.

1. **The questions that matter first.** The person says who they are (tutor, student, parent, or none of these) and gets only that role's short set of questions. Tutors are asked what they would use, including how much money handling they want in the app. Then come suggestions, and for tutors an optional phone or email to try the app first. These answers are sent on their own, so they count even if the person stops here.
2. **Then, only if they want: the name test.** "One more minute?" Those who agree pick between 8 random pairs of names, say which name is hardest to say, and can suggest a name. They can also leave a phone or email to vote on the design later. Many small "this or that" choices from many people add up to a fair ranking, even for names nobody saw side by side.

Answers go to a Google Sheet. The results page (`results.html`) charts every answer and ranks the names; it needs the results key.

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

The script makes three sheets as answers come in: `Responses` (the questions, one row per person), `Names` (one row per person who helped with the names, with the same id) and `Duels` (one row per pair of names shown). "Anyone" lets people send answers without a Google account. Reading them back needs the results key, and contact details never leave the Sheet.

After changing `Code.gs`, deploy again: **Deploy → Manage deployments → edit → Version: New version**. The URL stays the same.

## Sharing the link

- Hebrew is the default for people whose phone is in Hebrew; add `?lang=en` or `?lang=he` to choose.
- Add `?ref=` to see where people came from, for example `?ref=fb-tutors` for a Facebook tutors group or `?ref=wa-family` for a WhatsApp group. The results page counts each one.
- Someone who answered the questions but left before the name test is offered it again when they come back; after that, or after "no thanks", they see a thank-you. `?again` lets you take the survey again yourself.

## Changing the names

Edit `NAMES` in `survey-data.js` (and `DUELS`, the number of pairs each person sees). Keep the `id` of a name that stays, so its earlier answers still count. Remove a name's earlier answers in the `Duels` sheet if you want it judged again from scratch.

## Trying it on your computer

Open `index.html` through any local web server, for example `python3 -m http.server`. Without `SURVEY_ENDPOINT` the survey runs but says the answers were not saved, and logs them in the browser console.

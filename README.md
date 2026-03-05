# Experiment Copilot

A Heidi growth challenge demo that turns a rough brief into:

- 10 copy variants
- a practical experiment plan
- a tracking checklist
- adoption guidance
- a before/after workflow story

## Run locally

Create `.env.local`:

```bash
OPENAI_API_KEY=your_key_here
OPENAI_MODEL=gpt-4.1-mini
```

Then start the app:
# use powershell
```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Demo flow

1. Use the prefilled Heidi example or paste your own brief.
2. Click `Generate experiment pack`.
3. Review the structured output.
4. Copy Markdown into Notion or Jira for the walkthrough.

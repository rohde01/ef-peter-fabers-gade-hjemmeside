# AGENTS.md

Website for Ejerforeningen Peter Fabers Gade 16–22. See `README.md` for structure and commands.

## Language

- All text on the site, code comments and commit messages are written in Danish.
- Docs like `README.md` and `AGENTS.md` are written in English.
- Code, identifiers and Conventional Commit types are in English, e.g. `feat: tilføj svar om affald`.

## Content

- Text belongs in `src/content`, not in the components. New answers and rules are new files with a number in front of the name.
- Addresses and phone numbers live only in `src/content/kontakter`. Buttons refer to a contact by its id.
- Give new answers `keywords` with the words a resident would search for.
- The schemas in `src/content.config.ts` define which fields exist.

## Code

- The site must stay plain static HTML. Browser JavaScript lives in `src/scripts` and only enhances the page, which must be readable without it.
- Don't add dependencies without good reason.
- All styling lives in `src/styles/site.css` and uses the color variables in `:root`.
- The site must work on mobile and be accessible by keyboard and screen reader.

## Branches

- `main` deploys to the live site through Cloudflare Workers Builds. Never commit directly to it.
- Build every feature or change on its own branch, e.g. `feat/astro`.
- Changes reach `main` through a pull request. Every branch gets a preview URL from Cloudflare.

## Before you're done

- Run `npm run format`. Content in `src/content` is left out on purpose.
- Run `npm run build`. It typechecks and validates content against the schemas.
- Check changes in the browser with `npm run dev` when they affect layout or search.

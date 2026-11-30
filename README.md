# Peter Fabers Gade 16–22

Website for Ejerforeningen Peter Fabers Gade 16–22, 2200 København N. The site presents the owners' association to the outside world and is a reference for residents, with help for everyday issues, house rules and contact details.

## Development

The site is built with [Astro](https://astro.build) and compiles to plain static HTML. It needs the Node version in `.nvmrc`.

```sh
npm install
npm run dev      # local server
npm run build    # typecheck and build
npm run format   # format code with Prettier
```

Every pull request must pass the Check workflow and the Cloudflare build before it can be merged. Dependabot opens a grouped update PR once a month.

## Structure

```
src/
├── content/            content, written by the board
│   ├── hjaelp/
│   ├── husorden/
│   ├── kontakter/
│   └── steder.yaml
├── content.config.ts   schemas
├── data/               site name and the shortcuts below the search field
├── pages/index.astro   the page itself
├── layouts/Base.astro  HTML framework
├── components/         page components, e.g. search field, answers, contacts and map
├── lib/                helpers for links, icons and sorting
├── scripts/            search and Leaflet map in the browser
├── styles/site.css     styling
└── assets/             images
```

## Hosting

The site is hosted as a Cloudflare Worker, configured in `wrangler.jsonc`. Every change to `main` is built by Cloudflare and put online. Other branches get a preview URL.

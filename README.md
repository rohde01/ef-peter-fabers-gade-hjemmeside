# Peter Fabers Gade 16–22

Hjemmeside for Ejerforeningen Peter Fabers Gade 16–22, 2200 København N. Siden præsenterer foreningen udadtil og er et opslagsværk for beboere med hjælp til hverdagen, husorden og kontaktoplysninger.

## Udvikling

Siden er bygget med [Astro](https://astro.build) og bliver til ren statisk HTML.

```sh
npm install
npm run dev      # lokal server
npm run build    # typecheck
```

## Opbygning

```
src/
├── content/            indhold. skrives af bestyrelsen 
│   ├── hjaelp/         
│   ├── husorden/       
│   ├── kontakter/      
│   └── steder.yaml     
├── content.config.ts   skemaer
├── data/               sidens navn og genvejene under søgefeltet
├── pages/index.astro   siden selv
├── layouts/Base.astro  HTML-framework
├── components/         sidens komponenter, fx søgefelt, svar, kontakter og kort
├── lib/                helpers til links, ikoner og sortering
├── scripts/            søgning og Leaflet-kort i browseren
├── styles/site.css     styling
└── assets/             billeder
```
## Hosting

Siden hostes som en Cloudflare Worker, sat op i `wrangler.jsonc`. Hver gang `main` ændres, bygger Cloudflare siden og lægger den online. Andre branches får en preview-adresse.

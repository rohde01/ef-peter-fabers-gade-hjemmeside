import type { LatLngTuple, Map as LeafletMap } from 'leaflet';
import leafletCss from 'leaflet/dist/leaflet.css?url';

export interface Place {
  name: string;
  text: string;
  icon: string;
  lat: number;
  lon: number;
  home: boolean;
}

function loadStylesheet(href: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href });
    link.onload = () => resolve();
    link.onerror = reject;
    document.head.append(link);
  });
}

// Tegner kortet med stederne i kvarteret. Leaflet hentes først her, så det kun indlæses, når nogen åbner kortet.
export async function createMap(box: HTMLElement, places: Place[], isPhone: () => boolean): Promise<LeafletMap> {
  const [{ default: L }] = await Promise.all([import('leaflet'), loadStylesheet(leafletCss)]);

  const canvas = document.createElement('div');
  canvas.className = 'map-canvas';
  box.replaceChildren(canvas);

  const home = places.find((p) => p.home) ?? places[0];
  const map = L.map(canvas, { zoomControl: false, zoomSnap: 0.25 }).setView([home.lat, home.lon], 16);
  L.control.zoom({ position: 'topright' }).addTo(map);
  // Esris gadekort virker uden nøgle.
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 19,
    attribution: 'Kort: &copy; Esri og bidragydere',
  }).addTo(map);

  const points: LatLngTuple[] = places.map((p) => {
    const icon = L.divIcon({
      className: '',
      html: `<span class="mk${p.home ? ' home' : ''}">${p.icon}</span>`,
      iconSize: [40, 40],
      iconAnchor: [20, 20],
      popupAnchor: [0, -22],
    });
    const popup = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = p.name;
    const text = document.createElement('span');
    text.textContent = p.text;
    popup.append(name, text);
    L.marker([p.lat, p.lon], { icon, title: p.name, zIndexOffset: p.home ? 500 : 0 })
      .addTo(map)
      .bindPopup(popup);
    return [p.lat, p.lon];
  });

  // På mobil ligger kortet bag toplinjen og skyderen, så nålene samles i det frie felt imellem.
  const fit = () => {
    const phone = isPhone();
    map.invalidateSize();
    map.fitBounds(points, { paddingTopLeft: [30, phone ? 70 : 30], paddingBottomRight: [30, phone ? 110 : 90] });
  };
  setTimeout(fit, 60);
  setTimeout(fit, 1100); // igen, når billedet er færdigt med at zoome ud

  return map;
}

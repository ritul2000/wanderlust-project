

console.log("Map JS Loaded");

mapboxgl.accessToken = mapToken;

// coordinates from database
const coordinates = listing.geometry.coordinates;

// create map
const map = new mapboxgl.Map({
  container: "map",
  style: "mapbox://styles/mapbox/streets-v11",
  center: listing.geometry.coordinates,
  zoom: 9
});

// popup
const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(
  `<h4>${listing.title}</h4>
   <p>${listing.location}, ${listing.country}</p>`
);

// marker
new mapboxgl.Marker({ color: "red" })
.setLngLat(listing.geometry.coordinates)
.setPopup(new mapboxgl.Popup({offset: 25})
.setHTML(
  `<h4>${listing.title}</h4><p>Exact Location Provided after booking</p>`))
.addTo(map);
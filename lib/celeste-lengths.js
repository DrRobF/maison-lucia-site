// One-of-a-kind pieces confirmed for custom sizing.
const bracelets = new Set([
  'aa58c32a-1f17-4e73-9001-187cf98619c0', // Smoky Silver
  'f398e1c3-4f9f-4630-9984-7a701f08c06e', // Midnight Aurora
  '2467cdf1-1dd9-49e2-b565-4dbeddd72dbd', // Lagoon Glow
  '8989159a-553f-4838-a317-a5cc98937122', // Midnight Weave
  '928731ea-e663-4f98-8d02-61bb64efb2a6', // Midnight Champagne
  '2edd1b70-c924-44ea-a955-e8d93444b971', // Azure Mosaic
  'ed702340-1a39-42f3-bd0f-54ba67d287a0', // Champagne After Dark
]);
const necklaces = new Set([
  'b48f66ab-39c5-4be7-a8e3-6018f93a66d8', // Ocean Faith
  'e646c483-e88a-4556-ac65-26216401d183', // Silver Halo
  '34dfb84c-6e8a-47d4-8c37-ed7f151dbf17', // Sunset Sparkle
  'c7050f89-f5c9-4423-aaee-c74bcded9ef7', // Midnight Tide
  '9f03040c-a149-4065-a406-8d35977ad159', // Garden Gaze
  '3ea6ecbd-a0de-4a18-aa8c-7ed374a966fb', // Golden Sands
  '595ce698-4dcb-4139-a205-f446ac55e3cc', // Honey Dunes
  'cd8d9956-0fcc-4578-bdcb-56f95d53a894', // Seaside Dusk
  'a76b94b3-986a-4cc1-9c70-ec95a6ba1156', // Scarlet Soirée
  '41014323-fbd8-4c18-ac33-6178252df711', // Tropical Blush
  '953d0120-085b-430e-ab89-1d3acbb5e831', // Violet Twilight
]);
const necklaceLengths = Array.from({length:25}, (_,i)=>16+i/2);
const braceletLengths = Array.from({length:9}, (_,i)=>6+i/4);
function lengthsFor(id) {
  return bracelets.has(id) ? braceletLengths : necklaces.has(id) ? necklaceLengths : [];
}
module.exports = { lengthsFor };

// The numbers the story quotes, worked out from what each source gives, never typed into the text; test-data.mjs works them out again.
// A file of helpers, not a set. CHANGE: your numbers and where each comes from.
const STARTER_FILM_DATA = (() => {
  const across = 7.82;                 // a red cell, micrometres (Evans and Fung, Microvasc Res 4:335, 1972)
  const gram = 29e-12, litre = 90e-15; // the haemoglobin in one, and its volume: the middle of the usual ranges, 27 to 33 pg and 80 to 100 fL
  const weight = 64500, mole = 6.022e23, sheet = 100;   // haemoglobin, grams a mole; a sheet of paper, micrometres thick
  const many = gram / weight * mole, room = litre * 1e24 / many;   // how many in one cell; the room each has, cubic nanometres
  return { facts: { across, row: Math.round(sheet / across), millions: 10 * Math.round(many / 1e7), seats: 4, room: Math.round(room), apart: Math.cbrt(room) } };
})();
if (typeof module !== 'undefined') module.exports = { STARTER_FILM_DATA };

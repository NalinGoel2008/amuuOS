// The app directory. Replace these three PNGs with the Gemini artwork later.
// Increment a revision whenever an app or item gets new content: its blue dot returns.
const APPS = [
  {
    id: "edits",
    title: "Edits",
    icon: "assets/icons/edits.png",
    revision: 1,
    emptyText: "no edits yet ♡",
    items: []
  },
  {
    id: "letters",
    title: "Letters",
    icon: "assets/icons/letters.png",
    revision: 2,
    emptyText: "no letters yet ♡",
    items: [
      {
        id: "15-day-letter",
        title: "15 Day Letter",
        icon: "assets/icons/letters.png",
        revision: 1,
        type: "letter",
        content: LETTER_15_DAY_TEXT
      }
    ]
  },
  {
    id: "arcade",
    title: "Arcade",
    icon: "assets/icons/arcade.png",
    revision: 9,
    emptyText: "no games yet ♡",
    items: [
      {
        id: "whack-a-nalin",
        title: "Whack-a-Nalin",
        icon: "apps/arcade/whack-a-nalin/assets/nalin.png",
        revision: 1,
        url: "apps/arcade/whack-a-nalin/index.html?embedded=1"
      },
      {
        id: "little-universe",
        title: "Amuu's Little Universe",
        icon: "assets/icons/universe.png",
        revision: 3,
        url: "apps/arcade/little-universe/index.html?embedded=1"
      },
      {
        id: "journey",
        title: "1:07 AM — A Journey with Avii",
        icon: "assets/icons/journey.png",
        revision: 5,
        url: "apps/arcade/journey/index.html?embedded=1&v=107-startup"
      }
    ]
  }
];

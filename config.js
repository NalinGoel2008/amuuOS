// Midnight on Amuu's birthday, Indian Standard Time.
const BIRTHDAY_ISO = "2027-01-07T00:00:00+05:30";
const MUSIC_FILE = "assets/music.mp3";
function birthdayRemaining(now = Date.now()) {
  const milliseconds = Math.max(0, Date.parse(BIRTHDAY_ISO) - now);
  const total = Math.floor(milliseconds / 1000);
  return {
    milliseconds, days: Math.floor(total / 86400),
    hours: Math.floor(total % 86400 / 3600),
    minutes: Math.floor(total % 3600 / 60), seconds: total % 60,
    daysToGo: Math.ceil(milliseconds / 86400000)
  };
}

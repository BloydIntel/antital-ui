// Keep the font contract local to the app. `next/font/google` downloads and
// parses Google CSS during production builds, which makes deploys dependent
// on the availability and response format of the Google Fonts service.
export const rethinkSans = {
  variable: 'font-rethink-sans',
  className: 'font-rethink-sans',
}

export const dmSans = {
  variable: 'font-dm-sans',
  className: 'font-dm-sans',
}

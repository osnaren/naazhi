/** Today's date in India. Kept apart from the calendar engine, because every page draws a kolam. */
export const dayInIndia = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());

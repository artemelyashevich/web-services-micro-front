const formatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const shortDate = new Intl.DateTimeFormat('ru', { dateStyle: 'medium', timeZone: 'UTC' });

export const money = (cents: number) => formatter.format(cents / 100);
export const cents = (usd: string) => Math.round(Number(usd) * 100);
export const date = (value: string) => shortDate.format(new Date(value + 'T00:00:00Z'));
export const nights = (start: string, end: string) => (Date.parse(end) - Date.parse(start)) / 86400000;
export const today = () => {
  const local = new Date();
  return new Date(local.getTime() - local.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
export const wordForm = (number: number, forms: [string, string, string]) =>
  forms[number % 100 >= 11 && number % 100 <= 14 ? 2 :
    number % 10 === 1 ? 0 : number % 10 >= 2 && number % 10 <= 4 ? 1 : 2];

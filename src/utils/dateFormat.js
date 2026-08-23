import { format, isValid, parseISO } from "date-fns";

const parseSlashDate = (value) => {
  // supports "DD/MM/YYYY" (and also D/M/YYYY)
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(value).trim());
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(year, month - 1, day);
  return isValid(date) ? date : null;
};

export const toDate = (value) => {
  if (!value) return null;
  if (value instanceof Date) return isValid(value) ? value : null;
  if (typeof value === "number") {
    const date = new Date(value);
    return isValid(date) ? date : null;
  }

  const asString = String(value).trim();
  if (!asString) return null;

  const slashDate = parseSlashDate(asString);
  if (slashDate) return slashDate;

  // ISO-ish: "YYYY-MM-DD" / "YYYY-MM-DDTHH:mm:ss..."
  if (/^\d{4}-\d{2}-\d{2}/.test(asString)) {
    const isoParsed = parseISO(asString);
    if (isValid(isoParsed)) return isoParsed;
  }

  const fallback = new Date(asString);
  return isValid(fallback) ? fallback : null;
};

export const formatDateDMY = (value, fallback = "—") => {
  const date = toDate(value);
  if (!date) return fallback;
  return format(date, "dd/MM/yyyy");
};

export const formatDateISO = (value, fallback = "") => {
  const date = toDate(value);
  if (!date) return fallback;
  return format(date, "yyyy-MM-dd");
};

export const formatDateReadable = (value, fallback = "—") => {
  const date = toDate(value);
  if (!date) return fallback;

  const day = format(date, "dd");
  const month = format(date, "MMM");
  const year = format(date, "yyyy");

  return `${day} ${month} ${year}`;
};
